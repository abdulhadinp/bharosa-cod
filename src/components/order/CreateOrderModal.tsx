"use client";

import { useState, useEffect } from "react";
import { useAppStore } from "@/lib/store";
import type { OrderSummary } from "@/lib/store";
import { formatNpr } from "@/lib/nepal-localization";
import {
  X, Copy, Check, Share2, AlertCircle, ShoppingBag, Phone,
  MessageCircle, ExternalLink, ShieldCheck, AlertTriangle, RefreshCw
} from "lucide-react";

interface CreateOrderModalProps {
  onClose: () => void;
  onOrderCreated: (order: OrderSummary) => void;
}

export default function CreateOrderModal({ onClose, onOrderCreated }: CreateOrderModalProps) {
  const merchant = useAppStore((s) => s.merchant);

  // Form State - Simplified for Social Sellers
  const [channel, setChannel] = useState<string>("INSTAGRAM");
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [productTitle, setProductTitle] = useState("Nepal Heritage Dhaka Jacket");
  const [productSku, setProductSku] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [unitPriceNpr, setUnitPriceNpr] = useState(3800);

  // Gate 1 Live Check State
  const [gate1Check, setGate1Check] = useState<{
    loading: boolean;
    operator: string;
    riskFlag: string;
    passed: boolean;
    warning?: string;
  } | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Success state: Shareable link
  const [createdOrder, setCreatedOrder] = useState<OrderSummary | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedDm, setCopiedDm] = useState(false);

  const totalAmountNpr = unitPriceNpr * quantity;

  // Run Gate 1 check immediately when phone reaches 10 digits
  useEffect(() => {
    const cleaned = buyerPhone.replace(/\D/g, "");
    if (cleaned.length === 10) {
      setGate1Check({ loading: true, operator: "", riskFlag: "CLEAN", passed: true });
      fetch("/api/gate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gate: 1,
          phone: cleaned,
          totalAmountNpr,
        }),
      })
        .then((r) => r.json())
        .then((data) => {
          setGate1Check({
            loading: false,
            operator: data.operator || "NTC",
            riskFlag: data.riskFlag || "CLEAN",
            passed: data.passed !== false,
            warning: data.errorMessage,
          });
        })
        .catch(() => {
          setGate1Check({
            loading: false,
            operator: "NTC",
            riskFlag: "CLEAN",
            passed: true,
          });
        });
    } else {
      setGate1Check(null);
    }
  }, [buyerPhone, totalAmountNpr]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const cleanedPhone = buyerPhone.replace(/\D/g, "");

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          merchantId: merchant?.id,
          channel,
          buyerName: buyerName.trim(),
          buyerPhone: cleanedPhone,
          telecomOperator: gate1Check?.operator || "NTC",
          gate1Passed: gate1Check?.passed ?? true,
          buyerRiskFlag: gate1Check?.riskFlag || "CLEAN",
          // Pending Address placeholder - will be completed by the buyer via Magic Link
          province: "Bagmati",
          district: "Kathmandu",
          municipality: "Pending Buyer Input",
          wardNumber: 1,
          toleChowk: "Pending Buyer Input",
          nearestLandmark: "",
          landmarkConfidence: 0,
          gate2Passed: false,
          productTitle: productTitle.trim(),
          productSku: productSku.trim() || null,
          quantity: Number(quantity),
          totalAmountNpr,
          requiredDepositNpr: 100,
          depositPaidNpr: 0,
          netCodCollectibleNpr: totalAmountNpr,
          deliveryStatus: "PENDING_VERIFICATION",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create order");
        return;
      }

      setCreatedOrder(data.order);
      onOrderCreated(data.order);
    } catch {
      setError("Network error while creating order");
    } finally {
      setLoading(false);
    }
  }

  const originUrl = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
  const shareableUrl = createdOrder ? `${originUrl}/checkout/${createdOrder.orderNumber}` : "";

  const dmTemplate = createdOrder
    ? `नमस्ते ${createdOrder.buyerName || "Customer"} जी! तपाईंको "${createdOrder.productTitle}" अर्डर कन्फर्म गर्न तलको सुरक्षित BharosaCOD लिंकबाट आफ्नो डेलिभरी ठेगाना भरी रू १०० टोकन धरौटी भुक्तानी गर्नुहोला (यो रकम डेलिभरीमा कुल बिलबाट घट्नेछ): ${shareableUrl}`
    : "";

  const whatsappShareUrl = createdOrder
    ? `https://wa.me/977${createdOrder.buyerPhone}?text=${encodeURIComponent(dmTemplate)}`
    : "";

  function copyLinkOnly() {
    if (shareableUrl) {
      navigator.clipboard.writeText(shareableUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  }

  function copyDmText() {
    if (dmTemplate) {
      navigator.clipboard.writeText(dmTemplate);
      setCopiedDm(true);
      setTimeout(() => setCopiedDm(false), 2500);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full my-6 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-blue-950 text-white px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div>
            <h2 className="text-base font-bold flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-emerald-400" />
              Create Quick Magic Order Link
            </h2>
            <p className="text-xs text-blue-300 mt-0.5">
              Enter buyer details & generate a verified payment link in 5 seconds.
            </p>
          </div>
          <button onClick={onClose} className="text-blue-300 hover:text-white p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs text-gray-700">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {createdOrder ? (
            /* Shareable Link Success Screen */
            <div className="text-center space-y-4 py-2">
              <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <Check className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">Order {createdOrder.orderNumber} Created!</h3>
                <p className="text-xs text-gray-500 mt-1">
                  Send this dynamic magic link to <strong className="text-gray-800">{createdOrder.buyerName}</strong> on {channel}.
                </p>
              </div>

              {/* Dynamic URL Card */}
              <div className="p-3 bg-slate-50 border border-gray-300 rounded-xl space-y-2 text-left">
                <div className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                  Dynamic Buyer Checkout Link
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={shareableUrl}
                    className="bg-white border border-gray-200 rounded-lg text-xs text-blue-700 font-mono flex-1 px-3 py-2 focus:outline-none"
                  />
                  <button
                    onClick={copyLinkOnly}
                    className="bg-slate-800 hover:bg-slate-900 text-white font-semibold px-3 py-2 rounded-lg text-xs flex items-center gap-1 transition-colors flex-shrink-0"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedLink ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-1">
                <a
                  href={whatsappShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 text-xs transition-colors shadow-md shadow-emerald-600/20"
                >
                  <MessageCircle className="w-4 h-4" />
                  Send via WhatsApp (+977 {createdOrder.buyerPhone})
                </a>

                <button
                  onClick={copyDmText}
                  className="w-full bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-900 font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 text-xs transition-colors"
                >
                  {copiedDm ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-blue-700" />}
                  {copiedDm ? "DM Reply Copied!" : "Copy Instagram / Messenger DM Reply"}
                </button>
              </div>

              {/* Pre-written DM preview */}
              <div className="p-3 bg-gray-50 border border-gray-200 rounded-xl text-left text-[11px] text-gray-600 italic">
                &ldquo;{dmTemplate}&rdquo;
              </div>

              <div className="pt-2">
                <button
                  onClick={onClose}
                  className="text-xs text-gray-500 hover:text-gray-800 font-medium underline"
                >
                  Close & Return to Dashboard
                </button>
              </div>
            </div>
          ) : (
            /* Order Capture Form */
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Channel Selector */}
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Sales Channel</label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: "INSTAGRAM", label: "📸 Instagram" },
                    { id: "FACEBOOK", label: "📘 Facebook" },
                    { id: "TIKTOK", label: "🎵 TikTok" },
                    { id: "WHATSAPP", label: "💬 WhatsApp" },
                  ].map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setChannel(ch.id)}
                      className={`py-2 px-1 rounded-xl font-bold text-[11px] border text-center transition-all ${
                        channel === ch.id
                          ? "bg-blue-50 border-blue-600 text-blue-900 shadow-sm"
                          : "border-gray-200 text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      {ch.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Buyer Phone & Immediate Gate 1 Check */}
              <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200 space-y-3">
                <div className="font-bold text-gray-800 text-xs flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-blue-700" /> Buyer Contact (with Live Fraud Check)
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Nepali Mobile Number (10 digits)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-gray-400 text-xs">+977</span>
                    <input
                      type="tel"
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      placeholder="98XXXXXXXX"
                      className="w-full pl-14 pr-3 py-2 border border-gray-300 rounded-lg text-xs font-mono focus:ring-2 focus:ring-blue-500"
                      maxLength={10}
                      required
                    />
                  </div>

                  {/* Immediate Gate 1 Check Feedback */}
                  {gate1Check && (
                    <div className="mt-2 text-[11px]">
                      {gate1Check.loading ? (
                        <div className="flex items-center gap-1 text-gray-500">
                          <RefreshCw className="w-3 h-3 animate-spin text-blue-600" />
                          Checking Consortium Blacklist…
                        </div>
                      ) : gate1Check.riskFlag === "BLACKLISTED" ? (
                        <div className="p-2.5 bg-rose-50 border border-rose-300 rounded-lg text-rose-800 flex items-start gap-1.5">
                          <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold">⚠️ High Risk / Blacklisted: </span>
                            This phone has multiple recorded COD refusals in the merchant consortium.
                          </div>
                        </div>
                      ) : gate1Check.riskFlag === "WATCHLIST" ? (
                        <div className="p-2 bg-amber-50 border border-amber-300 rounded-lg text-amber-800 flex items-start gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold">Watchlist Buyer: </span>
                            Previous delivery exceptions recorded. Token pre-deposit is mandatory.
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Valid {gate1Check.operator} Number • Risk Clean</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Buyer Name
                  </label>
                  <input
                    type="text"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="e.g. Sujan Shrestha"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              {/* Product & Price */}
              <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200 space-y-3">
                <div className="font-bold text-gray-800 text-xs flex items-center gap-1.5">
                  <ShoppingBag className="w-3.5 h-3.5 text-blue-700" /> Product & Price
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">Product Title</label>
                  <input
                    type="text"
                    value={productTitle}
                    onChange={(e) => setProductTitle(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs"
                    required
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-700 mb-1">SKU (Optional)</label>
                    <input
                      type="text"
                      value={productSku}
                      onChange={(e) => setProductSku(e.target.value)}
                      placeholder="e.g. DHK-01"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-700 mb-1">Qty</label>
                    <input
                      type="number"
                      min={1}
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value))}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-700 mb-1">Price (NPR)</label>
                    <input
                      type="number"
                      value={unitPriceNpr}
                      onChange={(e) => setUnitPriceNpr(Number(e.target.value))}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs font-bold"
                    />
                  </div>
                </div>

                <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between text-xs">
                  <span className="text-blue-900 font-medium">Total Order Value:</span>
                  <span className="font-bold text-blue-950 text-sm">{formatNpr(totalAmountNpr)}</span>
                </div>
              </div>

              {/* Note on Address */}
              <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl text-[11px] text-amber-900 flex items-start gap-2">
                <span className="text-base">📍</span>
                <div>
                  <span className="font-bold">No Address Required Now: </span>
                  Your customer will fill their detailed Landmark, Tole, and Ward when paying the रू १०० deposit on the dynamic checkout link!
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-xl font-medium text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || buyerPhone.replace(/\D/g, "").length !== 10 || !buyerName.trim()}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 text-white font-bold px-6 py-2 rounded-xl transition-colors shadow-md text-xs flex items-center gap-1.5"
                >
                  {loading ? "Generating Link…" : "Generate Magic Link →"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
