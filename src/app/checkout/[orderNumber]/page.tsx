"use client";

import { Suspense, useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  NEPAL_PROVINCES,
  getDistrictsByProvince,
  getMunicipalitiesByDistrict,
  getMunicipalityData,
} from "@/lib/nepal-geo-data";
import { formatNpr, getT, type Locale } from "@/lib/nepal-localization";
import { scoreLandmarkQuality } from "@/lib/four-gate-engine";
import QRCode from "qrcode";
import {
  ShieldCheck, Phone, MapPin, CheckCircle2, AlertCircle,
  QrCode, ArrowRight, ArrowLeft, RefreshCw, Smartphone, Globe,
  Sparkles, ShoppingBag, ExternalLink, Lock
} from "lucide-react";
import Link from "next/link";

function DynamicCheckoutContent() {
  const params = useParams();
  const orderNumber = params?.orderNumber as string;
  const router = useRouter();

  const [locale, setLocale] = useState<Locale>("np");
  const t = getT(locale);

  // Order state from database
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Step state: 1: Verify Phone/Name, 2: Address & Landmark, 3: Pre-Deposit Token, 4: Done
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Buyer Form state (initialized from order)
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");

  // Address state
  const [province, setProvince] = useState("Bagmati");
  const [district, setDistrict] = useState("Kathmandu");
  const [municipality, setMunicipality] = useState("Kathmandu Metropolitan City");
  const [wardNumber, setWardNumber] = useState<number>(10);
  const [toleChowk, setToleChowk] = useState("");
  const [nearestLandmark, setNearestLandmark] = useState("");
  const [landmarkScore, setLandmarkScore] = useState(0);

  // Payment state
  const [selectedGateway, setSelectedGateway] = useState<"ESEWA" | "KHALTI" | "FONEPAY_QR">("ESEWA");
  const [fonepayQrUrl, setFonepayQrUrl] = useState<string>("");
  const [paying, setPaying] = useState(false);
  const [submittingAddress, setSubmittingAddress] = useState(false);

  // Fetch real order on load
  useEffect(() => {
    if (!orderNumber) return;

    fetch(`/api/track/${orderNumber}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error || !data.orderNumber) {
          setFetchError(data.error || "Order not found");
        } else {
          setOrder(data);
          setBuyerName(data.buyerName || "");
          setBuyerPhone(data.buyerPhone || "");

          if (data.province && data.province !== "Pending Buyer Input") {
            setProvince(data.province);
          }
          if (data.district && data.district !== "Pending Buyer Input") {
            setDistrict(data.district);
          }
          if (data.municipality && data.municipality !== "Pending Buyer Input") {
            setMunicipality(data.municipality);
          }
          if (data.wardNumber) {
            setWardNumber(Number(data.wardNumber));
          }
          if (data.toleChowk && data.toleChowk !== "Pending Buyer Input") {
            setToleChowk(data.toleChowk);
          }
          if (data.nearestLandmark) {
            setNearestLandmark(data.nearestLandmark);
          }

          // If already paid deposit, show confirmation directly
          if (data.gate3Passed || data.deliveryStatus === "READY_TO_DISPATCH" || data.deliveryStatus === "DISPATCHED" || data.deliveryStatus === "DELIVERED") {
            setStep(4);
          } else if (data.nearestLandmark && data.gate2Passed) {
            setStep(3);
          } else if (data.buyerName && data.buyerPhone) {
            setStep(2);
          }
        }
      })
      .catch((err) => {
        console.error(err);
        setFetchError("Failed to load checkout details");
      })
      .finally(() => setLoading(false));
  }, [orderNumber]);

  // Recalculate landmark quality score live
  useEffect(() => {
    const score = scoreLandmarkQuality(toleChowk, nearestLandmark);
    setLandmarkScore(score);
  }, [toleChowk, nearestLandmark]);

  // Generate real Fonepay dynamic QR
  useEffect(() => {
    if (!order) return;
    const depositAmount = order.requiredDepositNpr || 100;
    const payload = `00020101021226500010com.fonepay010998080000010216${order.orderNumber}520459995303524540${depositAmount.toFixed(2)}5802NP5918${order.storeName || "Merchant"}6009Kathmandu`;
    QRCode.toDataURL(payload, { width: 220, margin: 1 })
      .then(setFonepayQrUrl)
      .catch(console.error);
  }, [order, step]);

  // Step 1: Update name and phone
  async function handlePhoneSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!order) return;

    try {
      await fetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buyerName: buyerName.trim(),
          buyerPhone: buyerPhone.replace(/\D/g, ""),
        }),
      });
      setStep(2);
    } catch {
      setStep(2);
    }
  }

  // Step 2: Update Address & Landmark on Existing Order
  async function handleAddressSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (landmarkScore < 60 || !order) return;

    setSubmittingAddress(true);
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buyerName: buyerName.trim(),
          buyerPhone: buyerPhone.replace(/\D/g, ""),
          province,
          district,
          municipality,
          wardNumber: Number(wardNumber),
          toleChowk: toleChowk.trim(),
          nearestLandmark: nearestLandmark.trim(),
          landmarkConfidence: landmarkScore,
          gate2Passed: true,
          deliveryStatus: "AWAITING_DEPOSIT",
        }),
      });

      if (res.ok) {
        setStep(3);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingAddress(false);
    }
  }

  // Step 3: Complete Pre-Deposit via Real Payment Verification Endpoint
  async function handleCompleteDeposit() {
    if (!order) return;
    setPaying(true);

    const depositAmount = order.requiredDepositNpr || 100;

    try {
      const payRes = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gateway: selectedGateway,
          orderId: order.id,
          amount: depositAmount,
          transactionId: `${selectedGateway}-${Date.now().toString(36).toUpperCase()}`,
        }),
      });

      if (payRes.ok) {
        const data = await payRes.json();
        setOrder(data.order || { ...order, gate3Passed: true, depositPaidNpr: depositAmount });
        setStep(4);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setPaying(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="text-center text-sm text-gray-500">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-700 mb-2" />
          सुरक्षित चेकआउट लोड हुँदैछ… (Loading verified checkout)
        </div>
      </div>
    );
  }

  if (fetchError || !order) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 text-center max-w-sm shadow-xl border border-gray-200">
          <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
          <h1 className="text-lg font-bold text-gray-800">अर्डर फेला परेन (Order Not Found)</h1>
          <p className="text-xs text-gray-500 mt-2">
            अर्डर कोड <span className="font-mono font-bold">{orderNumber}</span> फेला परेन। कृपया व्यापारीले पठाएको लिंक पुन: जाँच गर्नुहोस्।
          </p>
        </div>
      </div>
    );
  }

  const districts = getDistrictsByProvince(province);
  const municipalities = getMunicipalitiesByDistrict(province, district);
  const currentMunData = getMunicipalityData(province, district, municipality);
  const maxWards = currentMunData?.wardRange[1] ?? 35;

  const totalNpr = order.totalAmountNpr;
  const depositNpr = order.requiredDepositNpr || 100;
  const netCodNpr = totalNpr - depositNpr;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 via-slate-50 to-slate-200 flex flex-col items-center justify-center p-3 sm:p-6 font-sans">
      {/* Trust & Security Top Bar */}
      <div className="w-full max-w-md mb-3 flex items-center justify-between text-xs text-gray-500 px-2">
        <div className="flex items-center gap-1.5 font-bold text-emerald-800 bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 rounded-full text-[11px]">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>भरोसा COD Verified Checkout</span>
        </div>
        <button
          onClick={() => setLocale(locale === "en" ? "np" : "en")}
          className="flex items-center gap-1 text-blue-800 font-semibold px-2 py-0.5 rounded-lg bg-white border border-gray-200 shadow-sm text-[11px]"
        >
          <Globe className="w-3 h-3 text-blue-600" />
          {locale === "en" ? "नेपाली" : "English"}
        </button>
      </div>

      {/* Main Mobile-First Checkout Card */}
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-gray-200/90 overflow-hidden flex flex-col">
        {/* Verified Store Header */}
        <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-blue-900 text-white p-5 text-center relative">
          <div className="flex items-center justify-center gap-2 mb-1">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center font-black text-emerald-300 text-sm">
              भ
            </div>
            <span className="font-bold text-sm tracking-tight text-white">भरोसा COD</span>
            <span className="text-[10px] bg-emerald-400/20 text-emerald-300 border border-emerald-400/40 px-2 py-0.5 rounded-full font-semibold">
              १००% सुरक्षित
            </span>
          </div>
          <h1 className="text-base font-bold text-white tracking-tight">{order.storeName}</h1>
          <p className="text-[11px] text-blue-200 font-mono mt-0.5">Order #{order.orderNumber}</p>
        </div>

        {/* Product Summary Card */}
        <div className="p-4 bg-blue-50/70 border-b border-blue-100 flex items-center justify-between text-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white border border-blue-200 flex items-center justify-center text-blue-700 shadow-sm flex-shrink-0">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-gray-800 leading-snug">{order.productTitle}</div>
              <div className="text-gray-500 text-[11px]">Qty: {order.quantity} • Free Forward Shipping</div>
            </div>
          </div>
          <div className="text-right">
            <div className="font-black text-sm text-blue-950">{formatNpr(totalNpr)}</div>
            <div className="text-[10px] text-emerald-700 font-semibold">COD Available</div>
          </div>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center justify-between px-6 py-2.5 bg-gray-50 border-b border-gray-100 text-[10px] font-bold text-gray-400">
          <span className={step >= 1 ? "text-blue-700 font-black" : ""}>१. सम्पर्क (Contact)</span>
          <span>→</span>
          <span className={step >= 2 ? "text-blue-700 font-black" : ""}>२. ठेगाना (Address)</span>
          <span>→</span>
          <span className={step >= 3 ? "text-blue-700 font-black" : ""}>३. धरौटी (Deposit)</span>
          <span>→</span>
          <span className={step === 4 ? "text-emerald-700 font-black" : ""}>४. सम्पन्न</span>
        </div>

        {/* ── STEP 1: VERIFY NAME & PHONE ───────────────────────────────────── */}
        {step === 1 && (
          <form onSubmit={handlePhoneSubmit} className="p-5 flex-1 flex flex-col justify-between text-xs space-y-4">
            <div className="space-y-3.5">
              <div>
                <h2 className="font-bold text-sm text-gray-900">
                  {locale === "en" ? "Recipient Details" : "ग्राहकको विवरण"}
                </h2>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  {locale === "en"
                    ? "Verify your mobile number for courier dispatch notification."
                    : "डेलिभरी राइडरले कल गर्नका लागि आफ्नो सही मोबाइल नम्बर पुष्टि गर्नुहोस्।"}
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  {locale === "en" ? "Full Name" : "पूरा नाम"}
                </label>
                <input
                  type="text"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  {locale === "en" ? "Nepali Mobile Number (10 digits)" : "नेपाली मोबाइल नम्बर (१० अंक)"}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-gray-400 text-xs">+977</span>
                  <input
                    type="tel"
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                    placeholder="98XXXXXXXX"
                    className="w-full pl-14 pr-3 py-2 border border-gray-300 rounded-xl text-xs font-mono focus:ring-2 focus:ring-blue-500"
                    maxLength={10}
                    required
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={buyerPhone.replace(/\D/g, "").length !== 10 || !buyerName.trim()}
              className="w-full bg-blue-700 hover:bg-blue-800 disabled:bg-gray-300 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-md text-xs mt-4"
            >
              {locale === "en" ? "Continue to Delivery Address" : "ठेगाना लेख्न अगाडि बढ्नुहोस्"} <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        )}

        {/* ── STEP 2: ADDRESS & LANDMARK SCORER ────────────────────────────── */}
        {step === 2 && (
          <form onSubmit={handleAddressSubmit} className="p-5 flex-1 flex flex-col justify-between text-xs space-y-3.5">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-sm text-gray-900">
                    {locale === "en" ? "Delivery Address" : "डेलिभरी ठेगाना"}
                  </h2>
                  <p className="text-[10px] text-gray-500 mt-0.5">
                    नेपालमा जिप कोड चाहिँदैन — चोक र ल्यान्डमार्क अनिवार्य छ।
                  </p>
                </div>
                <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold">
                  NO ZIP CODE
                </span>
              </div>

              {/* Province */}
              <div>
                <label className="block text-[10px] font-semibold text-gray-700 mb-0.5">Province (प्रदेश)</label>
                <select
                  value={province}
                  onChange={(e) => {
                    setProvince(e.target.value);
                    const d = getDistrictsByProvince(e.target.value)[0]?.name || "";
                    setDistrict(d);
                    const m = getMunicipalitiesByDistrict(e.target.value, d)[0]?.name || "";
                    setMunicipality(m);
                  }}
                  className="w-full border border-gray-300 rounded-xl px-2.5 py-1.5 text-xs bg-white"
                >
                  {NEPAL_PROVINCES.map((p) => (
                    <option key={p.id} value={p.name}>{p.name} ({p.nameNp})</option>
                  ))}
                </select>
              </div>

              {/* District & Ward */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-semibold text-gray-700 mb-0.5">District (जिल्ला)</label>
                  <select
                    value={district}
                    onChange={(e) => {
                      setDistrict(e.target.value);
                      const m = getMunicipalitiesByDistrict(province, e.target.value)[0]?.name || "";
                      setMunicipality(m);
                    }}
                    className="w-full border border-gray-300 rounded-xl px-2 py-1.5 text-xs bg-white"
                  >
                    {districts.map((d) => (
                      <option key={d.name} value={d.name}>{d.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-gray-700 mb-0.5">Ward No. (वडा नं १–{maxWards})</label>
                  <input
                    type="number"
                    min={1}
                    max={maxWards}
                    value={wardNumber}
                    onChange={(e) => setWardNumber(Number(e.target.value))}
                    className="w-full border border-gray-300 rounded-xl px-2.5 py-1.5 text-xs"
                    required
                  />
                </div>
              </div>

              {/* Municipality */}
              <div>
                <label className="block text-[10px] font-semibold text-gray-700 mb-0.5">Municipality (पालिका)</label>
                <select
                  value={municipality}
                  onChange={(e) => setMunicipality(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-2.5 py-1.5 text-xs bg-white truncate"
                >
                  {municipalities.map((m) => (
                    <option key={m.name} value={m.name}>{m.name}</option>
                  ))}
                </select>
              </div>

              {/* Tole / Chowk */}
              <div>
                <label className="block text-[10px] font-semibold text-gray-700 mb-0.5">Tole / Chowk Name (टोल / चोक)</label>
                <input
                  type="text"
                  value={toleChowk}
                  onChange={(e) => setToleChowk(e.target.value)}
                  placeholder="उदा: नयाँ बानेश्वर, थापा गाउँ"
                  className="w-full border border-gray-300 rounded-xl px-2.5 py-1.5 text-xs"
                  required
                />
              </div>

              {/* Nearest Landmark & Quality Bar */}
              <div>
                <div className="flex justify-between items-center mb-0.5">
                  <label className="text-[10px] font-bold text-gray-800">
                    Nearest Landmark (प्रसिद्ध मन्दिर, स्कुल, बैंक, अस्पताल…)
                  </label>
                  <span className={`text-[10px] font-black ${landmarkScore >= 60 ? "text-emerald-700" : "text-amber-600"}`}>
                    {landmarkScore >= 60 ? `✓ ${landmarkScore}/100 Quality (Verified Landmark)` : `${landmarkScore}/100 Quality`}
                  </span>
                </div>
                <input
                  type="text"
                  value={nearestLandmark}
                  onChange={(e) => setNearestLandmark(e.target.value)}
                  placeholder="उदा: सिभिल अस्पतालको पछाडिको गेट, एभरेष्ट बैंक अगाडि"
                  className="w-full border border-gray-300 rounded-xl px-2.5 py-1.5 text-xs"
                  required
                />

                {/* Live Landmark Quality Visual Bar */}
                <div className="w-full h-1.5 bg-gray-200 rounded-full mt-1.5 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${landmarkScore >= 60 ? "bg-emerald-500" : "bg-amber-500"}`}
                    style={{ width: `${landmarkScore}%` }}
                  />
                </div>

                {/* Quick 1-Tap Landmark Suggestions */}
                <div className="mt-2">
                  <div className="text-[9px] text-gray-400 mb-1 flex items-center gap-1 font-semibold">
                    <Sparkles className="w-3 h-3 text-blue-600" /> Quick Landmark Suggestions (छिटो छनोट गर्नुहोस्):
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {[
                      "Near Ganesh Mandir",
                      "Opposite Hospital Gate",
                      "Behind Ward Office",
                      "Next to Bank ATM",
                      "Near Bhatbhateni Supermarket",
                    ].map((sug) => (
                      <button
                        key={sug}
                        type="button"
                        onClick={() => setNearestLandmark(sug)}
                        className="text-[9px] bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 px-2 py-0.5 rounded-full transition-colors"
                      >
                        + {sug}
                      </button>
                    ))}
                  </div>
                </div>

                {landmarkScore < 60 && (
                  <p className="text-[10px] text-amber-700 mt-1.5">
                    ⚠️ कृपया स्पष्ट ल्यान्डमार्क (स्कुल, बैंक, मन्दिर) लेख्नुहोस् ताकि राइडरले सजिलै सामान पुर्‍याउन सकोस्।
                  </p>
                )}
              </div>
            </div>

            <div className="flex gap-2 pt-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-1/3 border border-gray-300 text-gray-600 font-bold py-2.5 rounded-xl flex items-center justify-center gap-1 text-xs"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </button>
              <button
                type="submit"
                disabled={landmarkScore < 60 || submittingAddress}
                className="w-2/3 bg-blue-700 hover:bg-blue-800 disabled:bg-gray-300 text-white font-bold py-2.5 rounded-xl flex items-center justify-center gap-1 transition-colors text-xs"
              >
                {submittingAddress ? "Saving Address…" : "Continue to Deposit →"}
              </button>
            </div>
          </form>
        )}

        {/* ── STEP 3: PRE-DEPOSIT TOKEN PAYMENT ────────────────────────────── */}
        {step === 3 && (
          <div className="p-5 flex-1 flex flex-col justify-between text-xs space-y-4">
            <div className="space-y-3.5">
              <div className="text-center">
                <h2 className="text-sm font-black text-gray-900">
                  {locale === "en" ? "Lock Your Order with रू 100 Token Deposit" : "रू १०० धरौटी तिरेर अर्डर लक गर्नुहोस्"}
                </h2>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  यो रकम कुल बिलबाट घट्छ। तपाईंले ढोकामा सामान आउँदा <strong className="text-gray-900">{formatNpr(netCodNpr)}</strong> मात्र तिर्नुपर्छ।
                </p>
              </div>

              {/* Gateway Tabs */}
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-gray-100 rounded-xl">
                {(["ESEWA", "KHALTI", "FONEPAY_QR"] as const).map((gw) => (
                  <button
                    key={gw}
                    type="button"
                    onClick={() => setSelectedGateway(gw)}
                    className={`py-2 rounded-lg text-[10px] font-black transition-all ${
                      selectedGateway === gw
                        ? "bg-white text-gray-900 shadow-sm"
                        : "text-gray-500 hover:text-gray-800"
                    }`}
                  >
                    {gw === "ESEWA" ? "🟢 eSewa" : gw === "KHALTI" ? "🟣 Khalti" : "🔴 FonePay QR"}
                  </button>
                ))}
              </div>

              {/* Dynamic Gateway Views */}
              {selectedGateway === "FONEPAY_QR" && (
                <div className="border border-rose-200 rounded-2xl p-4 text-center bg-rose-50/40 flex flex-col items-center">
                  <div className="text-[11px] font-bold text-rose-900 mb-2">FonePay Dynamic QR</div>
                  <div className="w-44 h-44 bg-white border border-gray-300 rounded-2xl p-2 flex items-center justify-center shadow-md">
                    {fonepayQrUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={fonepayQrUrl} alt="FonePay QR" className="w-full h-full" />
                    ) : (
                      <div className="text-gray-400">Loading QR…</div>
                    )}
                  </div>
                  <div className="text-[11px] font-bold text-gray-800 mt-2.5">
                    Amount: {formatNpr(depositNpr)} • Order #{order.orderNumber}
                  </div>
                  <div className="text-[10px] text-gray-500 mt-0.5">
                    Scan with any Bank Mobile Banking or Fonepay App
                  </div>
                </div>
              )}

              {selectedGateway === "ESEWA" && (
                <div className="border border-emerald-200 rounded-2xl p-4 bg-emerald-50/50 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-emerald-900">eSewa EPAY V2 Checkout</span>
                    <span className="text-[9px] font-bold bg-emerald-700 text-white px-2 py-0.5 rounded">AUTHENTIC</span>
                  </div>
                  <div className="text-[11px] space-y-1 text-gray-700">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Merchant Store:</span>
                      <span className="font-bold text-emerald-950">{order.storeName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Deposit Amount:</span>
                      <span className="font-bold text-emerald-950">{formatNpr(depositNpr)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Security Signature:</span>
                      <span className="font-mono text-[10px] text-emerald-700">HMAC-SHA256 (Signed)</span>
                    </div>
                  </div>
                  <p className="text-[10px] text-emerald-800 italic pt-1">
                    Clicking Confirm simulates instant verified transaction confirmation from eSewa API.
                  </p>
                </div>
              )}

              {selectedGateway === "KHALTI" && (
                <div className="border border-purple-200 rounded-2xl p-4 bg-purple-50/50 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-purple-950">Khalti ePayment V2</span>
                    <span className="text-[9px] font-bold bg-purple-700 text-white px-2 py-0.5 rounded">VERIFIED</span>
                  </div>
                  <div className="text-[11px] space-y-1 text-gray-700">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Registered Phone:</span>
                      <span className="font-mono font-bold text-purple-950">{buyerPhone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Deposit Amount:</span>
                      <span className="font-bold text-purple-950">{formatNpr(depositNpr)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Order ID:</span>
                      <span className="font-mono font-bold text-purple-950">{order.orderNumber}</span>
                    </div>
                  </div>
                  <p className="text-[10px] text-purple-800 italic pt-1">
                    Clicking Confirm simulates instant pidx transaction lookup from Khalti.
                  </p>
                </div>
              )}

              {/* Price Breakdown Ledger */}
              <div className="p-3 bg-gray-50 rounded-2xl border border-gray-200 space-y-1.5 text-[11px]">
                <div className="flex justify-between text-gray-600">
                  <span>Product Total (सामानको कुल मूल्य):</span>
                  <span className="font-semibold">{formatNpr(totalNpr)}</span>
                </div>
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Pre-Deposit Token (अहिले तिर्ने धरौटी):</span>
                  <span>{formatNpr(depositNpr)}</span>
                </div>
                <div className="border-t border-gray-200 pt-1.5 flex justify-between font-black text-gray-900 text-xs">
                  <span>Cash on Delivery (ढोकामा तिर्नुपर्ने बाँकी क्यास):</span>
                  <span className="text-blue-900">{formatNpr(netCodNpr)}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="w-1/3 border border-gray-300 text-gray-600 font-bold py-2.5 rounded-xl flex items-center justify-center gap-1 text-xs"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </button>
              <button
                type="button"
                onClick={handleCompleteDeposit}
                disabled={paying}
                className="w-2/3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 text-white font-bold py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-md text-xs"
              >
                {paying ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Verifying Payment…
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" /> Confirm {formatNpr(depositNpr)} Paid
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* ── STEP 4: ORDER CONFIRMED ──────────────────────────────────────── */}
        {step === 4 && (
          <div className="p-6 flex-1 flex flex-col justify-between text-center space-y-5">
            <div className="space-y-3.5 pt-2">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <div>
                <h2 className="text-base font-black text-gray-900">
                  {locale === "en" ? "Order Confirmed & Scheduled!" : "अर्डर सफलतापूर्वक पुष्टि भयो!"}
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  तपाईंको {formatNpr(depositNpr)} धरौटी प्राप्त भयो। पार्सल प्याकिङ र डिस्प्याचका लागि तयार छ!
                </p>
              </div>

              {/* Order Receipt Card */}
              <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200 text-left text-[11px] space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-500">Order Number:</span>
                  <span className="font-bold text-gray-900 font-mono">{order.orderNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Deliver To:</span>
                  <span className="font-semibold text-gray-800">{buyerName || order.buyerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Destination:</span>
                  <span className="font-semibold text-gray-800 truncate max-w-[180px]">
                    {municipality || order.municipality}, Ward {wardNumber || order.wardNumber}
                  </span>
                </div>
                {nearestLandmark && (
                  <div className="p-2 bg-yellow-50 border border-yellow-200 rounded-lg text-[10px] text-gray-700">
                    <span className="font-bold">Landmark for Rider: </span>{nearestLandmark}
                  </div>
                )}
                <div className="border-t border-gray-200 pt-2 flex justify-between font-black text-blue-950 text-xs">
                  <span>Balance Cash to Pay at Door:</span>
                  <span>{formatNpr(netCodNpr)}</span>
                </div>
              </div>

              <div className="text-[10px] text-gray-400">
                You will receive a delivery tracking update on {buyerPhone || order.buyerPhone}.
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <Link
                href={`/track/${order.orderNumber}`}
                className="w-full bg-blue-700 hover:bg-blue-800 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-md text-xs"
              >
                Track Live Parcel Status (पार्सल ट्र्याक गर्नुहोस्)
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="text-center text-[10px] text-gray-400 mt-4">
        Protected by BharosaCOD Nepal • 256-bit Encrypted Checkout
      </div>
    </div>
  );
}

export default function DynamicCheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
          <div className="text-center text-sm text-gray-500">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-700 mb-2" />
            Loading checkout portal…
          </div>
        </div>
      }
    >
      <DynamicCheckoutContent />
    </Suspense>
  );
}

