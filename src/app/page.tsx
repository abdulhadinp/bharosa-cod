"use client";

import { useState } from "react";
import Link from "next/link";
import { formatNpr } from "@/lib/nepal-localization";
import {
  ShieldCheck, Zap, Truck, QrCode, TrendingUp, CheckCircle2,
  ArrowRight, Smartphone, AlertTriangle, Calculator, FileText,
  Lock, Users, MapPin, ChevronRight, Play, ExternalLink, HelpCircle
} from "lucide-react";

export default function LandingPage() {
  // Interactive ROI Calculator State
  const [monthlyOrders, setMonthlyOrders] = useState<number>(300);
  const [rtoRate, setRtoRate] = useState<number>(32);
  const [avgReturnLoss, setAvgReturnLoss] = useState<number>(450);

  // Math: 32% RTO -> 5.8% with BharosaCOD
  const rawRtoParcels = Math.round((monthlyOrders * rtoRate) / 100);
  const rawRtoLoss = rawRtoParcels * avgReturnLoss;
  const protectedRtoParcels = Math.round((monthlyOrders * 5.8) / 100);
  const protectedLoss = protectedRtoParcels * avgReturnLoss;
  const netSavings = rawRtoLoss - protectedLoss;

  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const FAQS = [
    {
      q: "के रू १०० धरौटी (Token Deposit) माग्दा ग्राहकले अर्डर क्यान्सिल गर्दैनन्?",
      a: "वास्तविक र किन्न चाहने ग्राहकले १००% खुशीसाथ इसेवा, खल्ती वा फोनपेबाट रू १०० धरौटी तिर्छन् किनभने यो रकम डेलिभरी हुँदा कुल बिलबाट घटाइन्छ। धरौटी नतिर्नेहरू त्यस्ता व्यक्ति हुन् जसले सामान डेलिभरी हुँदा फोन नउठाउने वा इन्कार गर्ने सम्भावना ९५% हुन्थ्यो। यसले तपाईंको रू ४५० देखि रू ६७० को दुई-तर्फी कुरियर चार्ज तुरुन्तै जोगाउँछ।"
    },
    {
      q: "नेपालमा जिप कोड (Postal Code) छैन, BharosaCOD ले ठेगाना कसरी भेरिफाई गर्छ?",
      a: "हाम्रो Gate 2 Landmark NLP इन्जिन विशेष रूपमा नेपालका ७७ जिल्लाका लागि बनाइएको हो। यसले जिप कोड माग्दैन — यसले ७ प्रदेश, ७७ जिल्ला, पालिका, वडा नं (१-३५), चोक, टोल र नजिकको चर्चित ल्यान्डमार्क (जस्तै: मन्दिर, स्कुल, बैंक, अस्पताल) अनिवार्य गराउँछ।"
    },
    {
      q: "हामीले हाल प्रयोग गरिरहेको कुरियर (Pathao, NCM, Upaya) सँग यो कसरी चल्छ?",
      a: "BharosaCOD ले कुरियर विस्थापित गर्दैन — यसले कुरियरलाई अझ प्रभावकारी बनाउँछ! काठमाडौं उपत्यकाका अर्डर Pathao/Upaya मा र उपत्यका बाहिरका अर्डर Nepal Can Move (NCM) मा १-क्लिकमा अटो-रूट हुन्छन्। साथै राइडरले सजिलै बुझ्ने बोल्ड ल्यान्डमार्कसहितको ८०mm थर्मल लेबल वे-बिल प्रिन्ट हुन्छ।"
    },
    {
      q: "यदि डेलिभरीको पहिलो प्रयासमा ग्राहकले फोन उठाएन भने के हुन्छ?",
      a: "Attempt-1 Unreachable हुने बित्तिकै हाम्रो सिस्टमले ग्राहकको मोबाइलमा स्वचालित रूपमा १-क्लिक WhatsApp र Sparrow SMS रि-सेड्युल लिंक पठाउँछ। ग्राहकले आफैँ नयाँ मिति र समय छनोट गर्न सक्छन्, जसले गर्दा RTO हुन पाउँदैन।"
    }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-emerald-500 selection:text-white font-sans">
      {/* Top Bar Announcement */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-emerald-600 text-white text-xs py-2 px-4 text-center font-medium flex items-center justify-center gap-2">
        <span className="bg-white/20 px-2 py-0.5 rounded-full font-bold uppercase text-[10px] tracking-wider">
          NEPAL FIRST
        </span>
        <span>नेपालको पहिलो 4-Gate COD Pre-Deposit र Landmark Verification SaaS प्लेटफर्म</span>
        <Link href="/login" className="underline font-bold hover:text-emerald-200 ml-2 inline-flex items-center gap-1">
          Live Demo <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {/* Main Navbar */}
      <nav className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-emerald-400 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-500/30">
              भ
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-xl tracking-tight text-white">भरोसा COD</span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 px-2 py-0.5 rounded-full font-bold">
                  v2.0
                </span>
              </div>
              <div className="text-[10px] text-slate-400 font-mono -mt-0.5">BHAROSACOD.COM.NP</div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <a href="#how-it-works" className="hover:text-emerald-400 transition-colors">4-Gate Engine</a>
            <a href="#calculator" className="hover:text-emerald-400 transition-colors">ROI Calculator</a>
            <a href="#pricing" className="hover:text-emerald-400 transition-colors">Pricing (मूल्य)</a>
            <a href="#faqs" className="hover:text-emerald-400 transition-colors">FAQs</a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-xs font-semibold px-4 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition-all"
            >
              Log In
            </Link>
            <Link
              href="/dashboard"
              className="text-xs font-bold px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 hover:from-emerald-400 hover:to-teal-400 transition-all shadow-lg shadow-emerald-500/20 flex items-center gap-1.5"
            >
              Open App <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
        {/* Background Glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-blue-600/15 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-1/3 left-1/3 w-[300px] h-[250px] bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="text-center relative z-10 max-w-4xl mx-auto">
          {/* Trust Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900 border border-slate-700/80 text-xs font-medium text-slate-300 mb-6 shadow-inner">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>नेपालका ५०+ D2C स्टोरहरूले RTO घटाएर मासिक रू १ लाख+ बचत गर्दैछन्</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-[1.15] mb-6">
            Stop Nepal’s <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-amber-400">32% COD Return Loss</span>.
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-blue-400">
              Verify Before You Ship.
            </span>
          </h1>

          {/* Subheading */}
          <p className="text-lg sm:text-xl text-slate-300 font-normal leading-relaxed mb-10 max-w-2xl mx-auto">
            फेक अर्डर र अनडेलिभर्ड पार्सलको अन्त्य गर्नुहोस्। 
            <strong className="text-white font-semibold"> रू १०० धरौटी (Token Deposit)</strong>,
            <strong className="text-white font-semibold"> ल्यान्डमार्क भेरिफिकेसन</strong> र
            <strong className="text-white font-semibold"> Pathao/NCM अटो-रूटिङ</strong> मार्फत तपाईंको RTO सिधै <span className="text-emerald-400 font-bold underline decoration-emerald-500">५.८%</span> मा झार्नुहोस्।
          </p>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link
              href="/dashboard"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 text-slate-950 font-black text-base shadow-xl shadow-emerald-500/25 hover:shadow-emerald-500/40 hover:scale-[1.02] transition-all flex items-center justify-center gap-2"
            >
              Start Free Trial (निःशुल्क सुरु गर्नुहोस्)
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/checkout"
              className="w-full sm:w-auto px-7 py-4 rounded-2xl bg-slate-900 border border-slate-700 text-white font-bold text-sm hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
            >
              <Smartphone className="w-4 h-4 text-emerald-400" />
              Try Buyer Checkout Simulator
            </Link>
          </div>

          {/* Social Proof Stats Banner */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-6 bg-slate-900/60 border border-slate-800 rounded-3xl backdrop-blur-md shadow-2xl">
            <div className="text-center p-2">
              <div className="text-3xl font-black text-rose-400">32% → 5.8%</div>
              <div className="text-xs text-slate-400 mt-1 font-medium">Average RTO Drop</div>
            </div>
            <div className="text-center p-2 border-l border-slate-800">
              <div className="text-3xl font-black text-emerald-400">रू १,२८,४५०</div>
              <div className="text-xs text-slate-400 mt-1 font-medium">Avg. Monthly Savings</div>
            </div>
            <div className="text-center p-2 border-l border-slate-800">
              <div className="text-3xl font-black text-blue-400">77 Districts</div>
              <div className="text-xs text-slate-400 mt-1 font-medium">Coverage Across Nepal</div>
            </div>
            <div className="text-center p-2 border-l border-slate-800">
              <div className="text-3xl font-black text-purple-400">&lt; 30 Seconds</div>
              <div className="text-xs text-slate-400 mt-1 font-medium">QR Pre-Deposit Speed</div>
            </div>
          </div>
        </div>
      </section>

      {/* Integration Logos */}
      <section className="border-y border-slate-800/80 bg-slate-900/30 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="text-xs font-mono uppercase tracking-widest text-slate-400 mb-6">
            POWERED BY NEPAL&apos;S LEADING PAYMENT RAILS & LAST-MILE COURIERS
          </div>
          <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-14 text-sm font-black text-slate-300">
            <div className="flex items-center gap-2 bg-slate-900/80 px-4 py-2 rounded-xl border border-slate-800">
              <span className="text-emerald-400 text-lg font-black">e</span>
              <span>eSewa EPAY V2</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-900/80 px-4 py-2 rounded-xl border border-slate-800">
              <span className="text-purple-400 text-lg font-black">K</span>
              <span>Khalti</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-900/80 px-4 py-2 rounded-xl border border-slate-800">
              <span className="text-rose-400 text-lg font-black">F</span>
              <span>Fonepay Dynamic QR</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-900/80 px-4 py-2 rounded-xl border border-slate-800">
              <span className="text-red-400 text-lg font-black">P</span>
              <span>Pathao Courier</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-900/80 px-4 py-2 rounded-xl border border-slate-800">
              <span className="text-blue-400 text-lg font-black">N</span>
              <span>Nepal Can Move (NCM)</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-900/80 px-4 py-2 rounded-xl border border-slate-800">
              <span className="text-amber-400 text-lg font-black">U</span>
              <span>Upaya City Cargo</span>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works: The 4-Gate Engine */}
      <section id="how-it-works" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="text-xs font-mono font-bold text-emerald-400 tracking-widest uppercase mb-2">
            PROPRIETARY 4-GATE VERIFICATION ARCHITECTURE
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-white">
            कसरी काम गर्छ ४-गेट इन्जिनले?
          </h2>
          <p className="text-slate-400 text-base mt-3">
            अर्डर आउने बित्तिकै प्याक गरेर पठाउने गल्ती नगर्नुहोस्। हाम्रो ४-गेट सिस्टमले प्रत्येक अर्डरलाई डिस्प्याच हुनुभन्दा अगाडि नै १००% सुरक्षित बनाउँछ।
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Gate 1 */}
          <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-3xl relative overflow-hidden flex flex-col justify-between hover:border-slate-700 transition-all shadow-xl">
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl" />
            <div>
              <div className="w-12 h-12 rounded-2xl bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center font-black text-lg mb-4">
                G1
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Telecom & Risk Check</h3>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                NTC (984/985), Ncell (980/981), र Smart (961) १०-अंकको भ्यालिडेसन। साथै ५०+ व्यापारीहरूको साझा <strong>Consortium Blacklist</strong> मार्फत सिरियल RTO नम्बरहरू तुरुन्तै ब्लक।
              </p>
            </div>
            <div className="text-[11px] font-mono text-blue-400 bg-blue-950/40 border border-blue-900/50 p-2.5 rounded-xl">
              ✓ 10-Digit Telecom Regex<br />
              ✓ Shared Consortium Blacklist
            </div>
          </div>

          {/* Gate 2 */}
          <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-3xl relative overflow-hidden flex flex-col justify-between hover:border-slate-700 transition-all shadow-xl">
            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl" />
            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center font-black text-lg mb-4">
                G2
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Landmark Sanitizer</h3>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                नेपालमा जिप कोड हुँदैन! हाम्रो NLP ले प्रदेश, जिल्ला, पालिका, वडा नं (१-३५), टोल, चोक र नजिकको चर्चित ल्यान्डमार्क (मन्दिर, बैंक, स्कुल) अनिवार्य गराउँछ।
              </p>
            </div>
            <div className="text-[11px] font-mono text-amber-400 bg-amber-950/40 border border-amber-900/50 p-2.5 rounded-xl">
              ✓ Ward 1-35 Validation<br />
              ✓ Bold Landmark for Riders
            </div>
          </div>

          {/* Gate 3 */}
          <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-3xl relative overflow-hidden flex flex-col justify-between hover:border-slate-700 transition-all shadow-xl">
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl" />
            <div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-black text-lg mb-4">
                G3
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Token Pre-Deposit</h3>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                अर्डर कन्फर्म गर्न ग्राहकले eSewa, Khalti वा Fonepay Dynamic QR बाट <strong>रू १०० धरौटी</strong> तिर्छन्। यो रकम डेलिभरी हुँदा ढोकामा तिर्ने कुल बिलबाट घटाइन्छ।
              </p>
            </div>
            <div className="text-[11px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-900/50 p-2.5 rounded-xl">
              ✓ eSewa / Khalti / Fonepay<br />
              ✓ Auto-Deducted from Door COD
            </div>
          </div>

          {/* Gate 4 */}
          <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-3xl relative overflow-hidden flex flex-col justify-between hover:border-slate-700 transition-all shadow-xl">
            <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl" />
            <div>
              <div className="w-12 h-12 rounded-2xl bg-purple-500/20 text-purple-400 border border-purple-500/30 flex items-center justify-center font-black text-lg mb-4">
                G4
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Courier Orchestrator</h3>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                उपत्यकाभित्र <strong>Pathao/Upaya</strong> र उपत्यका बाहिर <strong>Nepal Can Move (NCM)</strong> मा १-क्लिक अटो-रूटिङ। साथै ल्यान्डमार्कसहितको ८०mm थर्मल लेबल वे-बिल प्रिन्ट।
              </p>
            </div>
            <div className="text-[11px] font-mono text-purple-400 bg-purple-950/40 border border-purple-900/50 p-2.5 rounded-xl">
              ✓ 80mm Printable Waybill<br />
              ✓ 1-Click WhatsApp Reschedule
            </div>
          </div>
        </div>
      </section>

      {/* Interactive ROI Savings Calculator */}
      <section id="calculator" className="py-20 bg-slate-900/60 border-y border-slate-800 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-mono font-bold mb-3 border border-emerald-500/30">
              <Calculator className="w-3.5 h-3.5" /> ROI SIMULATOR
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-white">
              तपाईंको स्टोरले कति रुपैयाँ जोगाउन सक्छ?
            </h2>
            <p className="text-slate-400 text-sm mt-2">
              आफ्नो मासिक अर्डर संख्या र रिटर्न कस्ट राखेर हेर्नुहोस्:
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-slate-950 p-8 rounded-3xl border border-slate-800 shadow-2xl">
            {/* Sliders (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-semibold text-slate-300">मासिक COD अर्डर संख्या (Monthly Orders):</span>
                  <span className="text-lg font-black text-white font-mono">{monthlyOrders} अर्डर</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="3000"
                  step="50"
                  value={monthlyOrders}
                  onChange={(e) => setMonthlyOrders(Number(e.target.value))}
                  className="w-full accent-emerald-500 bg-slate-800 h-2 rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-semibold text-slate-300">हालको RTO दर (Current Failure Rate):</span>
                  <span className="text-lg font-black text-rose-400 font-mono">{rtoRate}%</span>
                </div>
                <input
                  type="range"
                  min="15"
                  max="50"
                  step="1"
                  value={rtoRate}
                  onChange={(e) => setRtoRate(Number(e.target.value))}
                  className="w-full accent-rose-500 bg-slate-800 h-2 rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-semibold text-slate-300">प्रति फिर्ता पार्सल घाटा (Courier Loss per RTO):</span>
                  <span className="text-lg font-black text-amber-400 font-mono">रू {avgReturnLoss}</span>
                </div>
                <input
                  type="range"
                  min="250"
                  max="800"
                  step="25"
                  value={avgReturnLoss}
                  onChange={(e) => setAvgReturnLoss(Number(e.target.value))}
                  className="w-full accent-amber-500 bg-slate-800 h-2 rounded-lg cursor-pointer"
                />
              </div>

              <div className="pt-2 text-xs text-slate-500 font-mono">
                * Note: Two-way shipping charges for out-of-valley returns typically range from रू 375 to रू 670 in Nepal.
              </div>
            </div>

            {/* Result Box (5 cols) */}
            <div className="lg:col-span-5 bg-gradient-to-br from-emerald-950/60 to-slate-900 border-2 border-emerald-500/40 p-6 rounded-2xl flex flex-col justify-between text-center relative overflow-hidden shadow-2xl">
              <div className="space-y-4">
                <div className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-widest">
                  ESTIMATED MONTHLY SAVINGS
                </div>
                <div className="text-4xl font-black text-emerald-400 font-mono tracking-tight">
                  {formatNpr(netSavings)}
                </div>
                <div className="text-xs text-slate-300 leading-relaxed">
                  BharosaCOD प्रयोग गर्दा तपाईंको RTO दर <span className="line-through text-rose-400 font-bold">{rtoRate}%</span> बाट घटेर <span className="text-emerald-400 font-bold">5.8%</span> मा झर्छ।
                </div>

                <div className="border-t border-slate-800 pt-4 space-y-2 text-xs text-left">
                  <div className="flex justify-between text-slate-400">
                    <span>हालको मासिक RTO नोक्सानी:</span>
                    <span className="text-rose-400 font-bold font-mono">{formatNpr(rawRtoLoss)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>BharosaCOD पछिको नोक्सानी:</span>
                    <span className="text-emerald-400 font-bold font-mono">{formatNpr(protectedLoss)}</span>
                  </div>
                </div>
              </div>

              <Link
                href="/dashboard"
                className="mt-6 w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs transition-colors shadow-lg shadow-emerald-500/20"
              >
                Save This Money Now →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="text-xs font-mono font-bold text-emerald-400 tracking-widest uppercase mb-2">
            SIMPLE, TRANSPARENT SUBSCRIPTION
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-white">
            सुलभ मासिक शुल्क, अतुलनीय बचत
          </h2>
          <p className="text-slate-400 text-sm mt-3">
            कुनै लुकेको चार्ज छैन। नेपालको आन्तरिक राजस्व विभाग (IRD) अनुसार १३% भ्याट सहित पारदर्शी बिलिङ।
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Starter Plan */}
          <div className="bg-slate-900/80 border border-slate-800 p-8 rounded-3xl flex flex-col justify-between hover:border-slate-700 transition-all">
            <div>
              <div className="text-sm font-bold text-slate-300 mb-1">Starter (स्टार्टर)</div>
              <div className="text-xs text-slate-400 mb-6">नयाँ वा मध्यम D2C इन्स्टाग्राम स्टोरहरूका लागि</div>
              <div className="text-3xl font-black text-white mb-1">
                रू २,५०० <span className="text-xs font-normal text-slate-400">/ महिना</span>
              </div>
              <div className="text-[11px] text-slate-500 mb-6">+ १३% भ्याट (रू ३२५)</div>

              <ul className="space-y-3 text-xs text-slate-300 border-t border-slate-800 pt-6">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>प्रति महिना २०० अर्डर सम्म</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Gate 1, 2, 3 र 4 पूर्ण भेरिफिकेसन</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>eSewa, Khalti र Fonepay QR धरौटी</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Pathao र NCM अटो-रूटिङ</span>
                </li>
              </ul>
            </div>

            <Link
              href="/billing"
              className="mt-8 w-full py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs text-center transition-colors border border-slate-700"
            >
              Choose Starter
            </Link>
          </div>

          {/* Growth Plan (Popular) */}
          <div className="bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-emerald-500 p-8 rounded-3xl flex flex-col justify-between relative shadow-2xl shadow-emerald-500/10">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-emerald-500 text-slate-950 text-[10px] font-black uppercase px-4 py-1 rounded-full tracking-wider">
              MOST POPULAR IN NEPAL
            </div>
            <div>
              <div className="text-sm font-bold text-emerald-400 mb-1">Growth (ग्रोथ)</div>
              <div className="text-xs text-slate-400 mb-6">बढ्दो अनलाइन ब्रान्ड र फेसन स्टोरहरूका लागि</div>
              <div className="text-3xl font-black text-white mb-1">
                रू ५,६५० <span className="text-xs font-normal text-slate-400">/ महिना</span>
              </div>
              <div className="text-[11px] text-slate-500 mb-6">+ १३% भ्याट (रू ७३४.५०)</div>

              <ul className="space-y-3 text-xs text-slate-300 border-t border-slate-800 pt-6">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span className="font-bold text-white">प्रति महिना ८०० अर्डर सम्म</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>८०mm थर्मल वे-बिल प्रिन्टर सपोर्ट</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Attempt-1 WhatsApp & SMS रि-सेड्युल</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>साझा Consortium Blacklist प्रोटेक्सन</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>लाइभ पार्सल ट्र्याकिङ पोर्टल</span>
                </li>
              </ul>
            </div>

            <Link
              href="/billing"
              className="mt-8 w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black rounded-xl text-xs text-center transition-all shadow-lg shadow-emerald-500/25"
            >
              Start 14-Day Free Trial
            </Link>
          </div>

          {/* Scale Plan */}
          <div className="bg-slate-900/80 border border-slate-800 p-8 rounded-3xl flex flex-col justify-between hover:border-slate-700 transition-all">
            <div>
              <div className="text-sm font-bold text-slate-300 mb-1">Scale (स्केल)</div>
              <div className="text-xs text-slate-400 mb-6">दैनिक १००+ पार्सल पठाउने ठूला ई-कमर्सका लागि</div>
              <div className="text-3xl font-black text-white mb-1">
                रू १२,००० <span className="text-xs font-normal text-slate-400">/ महिना</span>
              </div>
              <div className="text-[11px] text-slate-500 mb-6">+ १३% भ्याट (रू १,५६०)</div>

              <ul className="space-y-3 text-xs text-slate-300 border-t border-slate-800 pt-6">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>असीमित (Unlimited) अर्डरहरू</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Direct Courier API Dispatch Hook</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Dedicated WhatsApp Support Manager</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>कस्टम डोमेन ह्वाइट-लेबल पोर्टल</span>
                </li>
              </ul>
            </div>

            <Link
              href="/billing"
              className="mt-8 w-full py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs text-center transition-colors border border-slate-700"
            >
              Choose Scale
            </Link>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section id="faqs" className="py-20 bg-slate-900/40 border-t border-slate-800 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <div className="text-xs font-mono font-bold text-emerald-400 tracking-widest uppercase mb-2">
              FREQUENTLY ASKED QUESTIONS
            </div>
            <h2 className="text-3xl font-black text-white">
              प्रायः सोधिने प्रश्नहरू (FAQs)
            </h2>
          </div>

          <div className="space-y-4">
            {FAQS.map((faq, i) => (
              <div
                key={i}
                className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden transition-all"
              >
                <button
                  onClick={() => setActiveFaq(activeFaq === i ? null : i)}
                  className="w-full p-5 text-left flex items-center justify-between font-bold text-sm text-white hover:text-emerald-400 transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronRight
                    className={`w-4 h-4 text-slate-400 transition-transform ${
                      activeFaq === i ? "rotate-90 text-emerald-400" : ""
                    }`}
                  />
                </button>
                {activeFaq === i && (
                  <div className="px-5 pb-5 text-xs text-slate-300 leading-relaxed border-t border-slate-800/60 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-12 px-4 sm:px-6 lg:px-8 bg-slate-950">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-emerald-400 flex items-center justify-center text-white font-black text-sm">
              भ
            </div>
            <div>
              <div className="font-bold text-sm text-white">भरोसा COD (BharosaCOD)</div>
              <div className="text-[11px] text-slate-500 font-mono">
                Kathmandu, Nepal • PAN: 609823412 • IRD 13% VAT Compliant
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-500 flex flex-wrap items-center justify-center gap-6">
            <Link href="/dashboard" className="hover:text-slate-300">Merchant Dashboard</Link>
            <Link href="/checkout" className="hover:text-slate-300">Checkout Simulator</Link>
            <Link href="/blacklist" className="hover:text-slate-300">Consortium Blacklist</Link>
            <Link href="/billing" className="hover:text-slate-300">Subscription Plans</Link>
            <span>B.S. 2083 Kartik • Asia/Kathmandu (+05:45)</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
