"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useAppStore, DELIVERY_STATUS_CONFIG, CHANNEL_CONFIG } from "@/lib/store";
import type { OrderSummary } from "@/lib/store";
import Sidebar from "@/components/layout/Sidebar";
import TopBar from "@/components/layout/TopBar";
import RoiBanner from "@/components/dashboard/RoiBanner";
import { formatNpr } from "@/lib/nepal-localization";
import {
  Zap, Plus, Copy, Check, MessageCircle, ArrowRight, Truck,
  Printer, AlertTriangle, CheckCircle2, ShieldCheck, Sparkles,
  ShoppingBag, Phone, RefreshCw, Eye
} from "lucide-react";
import Link from "next/link";
import OrderDetailModal from "@/components/order/OrderDetailModal";
import WaybillModal from "@/components/waybill/WaybillModal";

export default function DashboardPage() {
  const router = useRouter();
  const merchant = useAppStore((s) => s.merchant);
  const orders = useAppStore((s) => s.orders);
  const setOrders = useAppStore((s) => s.setOrders);
  const addOrder = useAppStore((s) => s.addOrder);
  const [loading, setLoading] = useState(true);

  // Quick Magic Link Generator Form State
  const [quickPhone, setQuickPhone] = useState("");
  const [quickName, setQuickName] = useState("");
  const [quickProduct, setQuickProduct] = useState("Himalayan Yak Wool Shawl");
  const [quickPrice, setQuickPrice] = useState(3500);
  const [quickChannel, setQuickChannel] = useState("INSTAGRAM");
  const [quickSubmitting, setQuickSubmitting] = useState(false);
  const [lastCreatedOrder, setLastCreatedOrder] = useState<OrderSummary | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedDm, setCopiedDm] = useState(false);

  // Selected Order for Modal
  const [selectedOrder, setSelectedOrder] = useState<OrderSummary | null>(null);
  const [waybillOrder, setWaybillOrder] = useState<OrderSummary | null>(null);

  useEffect(() => {
    if (!merchant) {
      router.replace("/login");
      return;
    }

    // Load orders
    fetch("/api/orders")
      .then((r) => r.json())
      .then((data) => {
        if (data.orders) setOrders(data.orders);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [merchant, router, setOrders]);

  // Action Required Orders: READY_TO_DISPATCH and ATTEMPT_1_FAILED
  const actionRequiredOrders = useMemo(() => {
    return orders.filter(
      (o) => o.deliveryStatus === "READY_TO_DISPATCH" || o.deliveryStatus === "ATTEMPT_1_FAILED"
    );
  }, [orders]);

  // Channel Breakdown Counts
  const channelBreakdown = useMemo(() => {
    const counts: Record<string, number> = { INSTAGRAM: 0, FACEBOOK: 0, TIKTOK: 0, WHATSAPP: 0 };
    for (const o of orders) {
      if (counts[o.channel] !== undefined) {
        counts[o.channel]++;
      }
    }
    return counts;
  }, [orders]);

  // Quick Magic Link Submission
  async function handleQuickLinkSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanedPhone = quickPhone.replace(/\D/g, "");
    if (cleanedPhone.length !== 10 || !quickName.trim()) return;

    setQuickSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          merchantId: merchant?.id,
          channel: quickChannel,
          buyerName: quickName.trim(),
          buyerPhone: cleanedPhone,
          telecomOperator: "NTC",
          gate1Passed: true,
          buyerRiskFlag: "CLEAN",
          province: "Bagmati",
          district: "Kathmandu",
          municipality: "Pending Buyer Input",
          wardNumber: 1,
          toleChowk: "Pending Buyer Input",
          nearestLandmark: "",
          landmarkConfidence: 0,
          gate2Passed: false,
          productTitle: quickProduct.trim(),
          quantity: 1,
          totalAmountNpr: Number(quickPrice),
          requiredDepositNpr: 100,
          depositPaidNpr: 0,
          netCodCollectibleNpr: Number(quickPrice),
          deliveryStatus: "PENDING_VERIFICATION",
        }),
      });

      const data = await res.json();
      if (res.ok && data.order) {
        addOrder(data.order);
        setLastCreatedOrder(data.order);
        setQuickName("");
        setQuickPhone("");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setQuickSubmitting(false);
    }
  }

  const originUrl = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
  const quickShareUrl = lastCreatedOrder ? `${originUrl}/checkout/${lastCreatedOrder.orderNumber}` : "";
  const quickDmTemplate = lastCreatedOrder
    ? `नमस्ते ${lastCreatedOrder.buyerName} जी! तपाईंको "${lastCreatedOrder.productTitle}" अर्डर कन्फर्म गर्न तलको लिंकबाट ठेगाना भरी रू १०० टोकन धरौटी भुक्तानी गर्नुहोला (यो रकम डेलिभरीमा कुल बिलबाट घट्नेछ): ${quickShareUrl}`
    : "";
  const quickWhatsappUrl = lastCreatedOrder
    ? `https://wa.me/977${lastCreatedOrder.buyerPhone}?text=${encodeURIComponent(quickDmTemplate)}`
    : "";

  function copyQuickLink() {
    if (quickShareUrl) {
      navigator.clipboard.writeText(quickShareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  }

  function copyQuickDm() {
    if (quickDmTemplate) {
      navigator.clipboard.writeText(quickDmTemplate);
      setCopiedDm(true);
      setTimeout(() => setCopiedDm(false), 2500);
    }
  }

  if (!merchant) return null;

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-700 rounded-full animate-spin mx-auto mb-3" />
                <p className="text-sm text-gray-500">Loading executive overview…</p>
              </div>
            </div>
          ) : (
            <>
              {/* Top Executive ROI Banner */}
              <RoiBanner />

              {/* Middle Section: Quick Magic Link Generator + Channel Summary */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* 5-Second Magic Link Generator Card (7 cols) */}
                <div className="lg:col-span-7 bg-white rounded-2xl border border-gray-200/90 p-5 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold">
                        <Zap className="w-4 h-4" />
                      </div>
                      <div>
                        <h2 className="text-sm font-bold text-gray-900">Quick Magic Link Generator</h2>
                        <p className="text-[11px] text-gray-500">
                          Create an instant verified checkout link for your customer in 5 seconds.
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                      5 SEC CREATION
                    </span>
                  </div>

                  {/* Form */}
                  <form onSubmit={handleQuickLinkSubmit} className="space-y-3 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                          Buyer Nepali Mobile (10 digits)
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-mono text-xs">+977</span>
                          <input
                            type="tel"
                            value={quickPhone}
                            onChange={(e) => setQuickPhone(e.target.value)}
                            placeholder="98XXXXXXXX"
                            className="w-full pl-13 pr-3 py-2 border border-gray-300 rounded-xl text-xs font-mono focus:ring-2 focus:ring-blue-500"
                            maxLength={10}
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                          Buyer Name
                        </label>
                        <input
                          type="text"
                          value={quickName}
                          onChange={(e) => setQuickName(e.target.value)}
                          placeholder="e.g. Binod Karki"
                          className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                          Product Name
                        </label>
                        <input
                          type="text"
                          value={quickProduct}
                          onChange={(e) => setQuickProduct(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                          Price (NPR)
                        </label>
                        <input
                          type="number"
                          value={quickPrice}
                          onChange={(e) => setQuickPrice(Number(e.target.value))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs font-bold"
                          required
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] text-gray-500 font-medium">Channel:</span>
                        {(["INSTAGRAM", "FACEBOOK", "TIKTOK", "WHATSAPP"] as const).map((ch) => (
                          <button
                            key={ch}
                            type="button"
                            onClick={() => setQuickChannel(ch)}
                            className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-colors ${
                              quickChannel === ch
                                ? "bg-blue-50 border-blue-600 text-blue-900"
                                : "border-gray-200 text-gray-600 hover:bg-gray-50"
                            }`}
                          >
                            {ch === "INSTAGRAM" ? "📸 IG" : ch === "FACEBOOK" ? "📘 FB" : ch === "TIKTOK" ? "🎵 TT" : "💬 WA"}
                          </button>
                        ))}
                      </div>

                      <button
                        type="submit"
                        disabled={quickSubmitting || quickPhone.replace(/\D/g, "").length !== 10 || !quickName.trim()}
                        className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 text-white font-bold px-5 py-2 rounded-xl text-xs transition-colors shadow-md flex items-center gap-1.5"
                      >
                        {quickSubmitting ? "Generating…" : "Generate Link →"}
                      </button>
                    </div>
                  </form>

                  {/* Generated Magic Link Output Banner */}
                  {lastCreatedOrder && (
                    <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2 text-xs">
                      <div className="flex items-center justify-between text-emerald-900 font-bold">
                        <span>✓ Link Generated for #{lastCreatedOrder.orderNumber} ({lastCreatedOrder.buyerName})</span>
                        <span>{formatNpr(lastCreatedOrder.totalAmountNpr)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          readOnly
                          value={quickShareUrl}
                          className="w-full bg-white border border-emerald-200 px-3 py-1.5 rounded-lg text-[11px] font-mono text-emerald-950 focus:outline-none"
                        />
                        <button
                          onClick={copyQuickLink}
                          className="bg-slate-900 hover:bg-black text-white font-bold px-3 py-1.5 rounded-lg text-[11px] flex items-center gap-1 flex-shrink-0"
                        >
                          {copiedLink ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          {copiedLink ? "Copied" : "Copy"}
                        </button>
                        <a
                          href={quickWhatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-lg text-[11px] flex items-center gap-1 flex-shrink-0"
                        >
                          <MessageCircle className="w-3 h-3" /> WhatsApp
                        </a>
                      </div>
                    </div>
                  )}
                </div>

                {/* Sales Channel & Courier Overview Card (5 cols) */}
                <div className="lg:col-span-5 bg-white rounded-2xl border border-gray-200/90 p-5 shadow-sm flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                      <h2 className="text-sm font-bold text-gray-900">Social Commerce Ingestion</h2>
                      <span className="text-[10px] text-gray-500 font-mono">REAL-TIME LEADS</span>
                    </div>

                    <div className="space-y-2.5">
                      {Object.entries(channelBreakdown).map(([ch, count]) => {
                        const cfg = CHANNEL_CONFIG[ch];
                        const total = orders.length || 1;
                        const pct = Math.round((count / total) * 100);
                        return (
                          <div key={ch} className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span className="font-semibold text-gray-700 flex items-center gap-1.5">
                                <span>{cfg?.icon}</span> {cfg?.label}
                              </span>
                              <span className="font-bold text-gray-900 font-mono">{count} orders ({pct}%)</span>
                            </div>
                            <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  ch === "INSTAGRAM"
                                    ? "bg-rose-500"
                                    : ch === "FACEBOOK"
                                    ? "bg-blue-600"
                                    : ch === "TIKTOK"
                                    ? "bg-slate-900"
                                    : "bg-emerald-500"
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-100 mt-4 flex items-center justify-between text-xs text-gray-600">
                    <span className="font-medium">Multi-Courier Routing:</span>
                    <span className="font-bold text-blue-900">Pathao (Valley) • NCM (All 77 Districts)</span>
                  </div>
                </div>
              </div>

              {/* Bottom Section: Action Required Mini-List */}
              <div className="bg-white rounded-2xl border border-gray-200/90 p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                        Action Required Orders
                        <span className="text-xs bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded-full">
                          {actionRequiredOrders.length} Urgent
                        </span>
                      </h2>
                      <p className="text-[11px] text-gray-500">
                        Orders with verified deposits ready for dispatch, or Attempt-1 missed deliveries needing reschedule.
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/orders"
                    className="text-xs font-bold text-blue-700 hover:text-blue-800 flex items-center gap-1 bg-blue-50 px-3 py-1.5 rounded-xl transition-colors"
                  >
                    View Full Pipeline ({orders.length} orders) <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {actionRequiredOrders.length === 0 ? (
                  <div className="p-8 text-center text-gray-400 text-xs">
                    <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                    All caught up! No urgent dispatch or reschedule actions pending right now.
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {actionRequiredOrders.slice(0, 6).map((order) => {
                      const statusCfg = DELIVERY_STATUS_CONFIG[order.deliveryStatus];
                      const isReadyToDispatch = order.deliveryStatus === "READY_TO_DISPATCH";
                      const isAttempt1Failed = order.deliveryStatus === "ATTEMPT_1_FAILED";

                      return (
                        <div key={order.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                          <div className="flex items-start gap-3">
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 font-bold ${
                              isReadyToDispatch ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                            }`}>
                              {isReadyToDispatch ? <Truck className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                            </div>

                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-gray-900">{order.orderNumber}</span>
                                <span className="text-gray-600 font-semibold">• {order.buyerName}</span>
                                <span className="text-gray-400 font-mono">({order.buyerPhone})</span>
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${statusCfg?.bgColor} ${statusCfg?.color} ${statusCfg?.borderColor}`}>
                                  {statusCfg?.label}
                                </span>
                              </div>
                              <div className="text-[11px] text-gray-500 mt-0.5">
                                {order.productTitle} • {order.municipality}, Ward {order.wardNumber} • Assigned: <strong className="text-gray-700">{order.assignedCourier || "Optimal Courier"}</strong>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 self-end sm:self-auto">
                            <div className="text-right mr-2 hidden sm:block">
                              <div className="font-bold text-gray-900">{formatNpr(order.totalAmountNpr)}</div>
                              <div className="text-[10px] text-emerald-600 font-semibold">{formatNpr(order.depositPaidNpr)} Deposit Paid</div>
                            </div>

                            {isReadyToDispatch && (
                              <button
                                onClick={() => setWaybillOrder(order)}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 shadow-sm"
                              >
                                <Printer className="w-3.5 h-3.5" />
                                Waybill
                              </button>
                            )}

                            {isAttempt1Failed && (
                              <a
                                href={`https://wa.me/977${order.buyerPhone}?text=${encodeURIComponent(
                                  `नमस्ते ${order.buyerName} जी! हाम्रो राइडरले आज तपाईंको सामान डेलिभरी गर्न प्रयास गर्दा सम्पर्क हुन सकेन। कृपया नयाँ मिति र समय छनोट गर्न तलको लिंक खोल्नुहोस्: ${originUrl}/reschedule/${order.id}`
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-purple-700 hover:bg-purple-800 text-white font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 shadow-sm"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                Reschedule
                              </a>
                            )}

                            <button
                              onClick={() => setSelectedOrder(order)}
                              className="border border-gray-200 hover:bg-gray-50 text-gray-700 px-2.5 py-1.5 rounded-lg text-xs font-semibold"
                            >
                              Details
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </main>
      </div>

      {/* Modals */}
      {selectedOrder && (
        <OrderDetailModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
      )}
      {waybillOrder && (
        <WaybillModal order={waybillOrder} onClose={() => setWaybillOrder(null)} />
      )}
    </div>
  );
}
