"use client";

import { useState } from "react";
import { useAppStore, DELIVERY_STATUS_CONFIG, RISK_FLAG_CONFIG, CHANNEL_CONFIG } from "@/lib/store";
import type { OrderSummary } from "@/lib/store";
import { formatNpr, getT } from "@/lib/nepal-localization";
import {
  X, CheckCircle2, AlertCircle, RefreshCw, Printer, ShieldAlert,
  MapPin, Phone, CreditCard, Truck, User, Calendar, ExternalLink,
  MessageCircle, Copy, Check, ShieldCheck, ArrowRight, RotateCcw
} from "lucide-react";
import WaybillModal from "@/components/waybill/WaybillModal";
import Link from "next/link";

interface OrderDetailModalProps {
  order: OrderSummary;
  onClose: () => void;
  onOrderUpdated?: () => void;
}

export default function OrderDetailModal({ order: initialOrder, onClose, onOrderUpdated }: OrderDetailModalProps) {
  const locale = useAppStore((s) => s.locale);
  const updateOrder = useAppStore((s) => s.updateOrder);
  const t = getT(locale);

  const [order, setOrder] = useState<OrderSummary>(initialOrder);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [showWaybill, setShowWaybill] = useState(false);
  const [reportModal, setShowReportModal] = useState(false);
  const [rtoReason, setRtoReason] = useState("Customer refused parcel at door without reason");
  const [photoProofUrl, setPhotoProofUrl] = useState("https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400");
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [removingConsortium, setRemovingConsortium] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const statusCfg = DELIVERY_STATUS_CONFIG[order.deliveryStatus];
  const riskCfg = RISK_FLAG_CONFIG[order.buyerRiskFlag];
  const channelCfg = CHANNEL_CONFIG[order.channel];

  function showToast(msg: string) {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  }

  const originUrl = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
  const checkoutUrl = `${originUrl}/checkout/${order.orderNumber}`;

  function copyPaymentLink() {
    navigator.clipboard.writeText(checkoutUrl);
    setCopiedLink(true);
    showToast("Magic payment link copied to clipboard!");
    setTimeout(() => setCopiedLink(false), 2500);
  }

  const depositMsgText = `नमस्ते ${order.buyerName} जी! तपाईंको "${order.productTitle}" अर्डर सुरक्षित गर्न तलको BharosaCOD लिंकबाट रू १०० टोकन धरौटी भुक्तानी गर्नुहोला (यो रकम डेलिभरीमा कुल बिलबाट घट्नेछ): ${checkoutUrl}`;
  const whatsappPayUrl = `https://wa.me/977${order.buyerPhone}?text=${encodeURIComponent(depositMsgText)}`;

  const rescheduleMsgText = `नमस्ते ${order.buyerName} जी! हाम्रो राइडरले आज तपाईंको सामान डेलिभरी गर्न प्रयास गर्दा सम्पर्क हुन सकेन। कृपया नयाँ मिति र समय छनोट गर्न तलको लिंक खोल्नुहोस्: ${originUrl}/reschedule/${order.id}`;
  const whatsappRescheduleUrl = `https://wa.me/977${order.buyerPhone}?text=${encodeURIComponent(rescheduleMsgText)}`;

  // Mark Deposit Paid Manually (Cash / Bank Transfer / Fonepay offline)
  async function handleMarkDepositPaidManual() {
    setActionLoading("manual-pay");
    try {
      const res = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gateway: "MANUAL_OVERRIDE",
          orderId: order.id,
          amount: order.requiredDepositNpr || 100,
          transactionId: `MANUAL-${Date.now().toString(36).toUpperCase()}`,
        }),
      });

      const data = await res.json();
      if (res.ok && data.order) {
        const updated: OrderSummary = {
          ...order,
          depositPaidNpr: data.order.depositPaidNpr,
          netCodCollectibleNpr: data.order.netCodCollectibleNpr,
          gate3Passed: true,
          paymentGateway: "MANUAL_OVERRIDE",
          gatewayTransactionId: data.order.gatewayTransactionId,
          assignedCourier: data.order.assignedCourier,
          courierHubDestination: data.order.courierHubDestination,
          deliveryStatus: "READY_TO_DISPATCH",
        };
        setOrder(updated);
        updateOrder(order.id, updated);
        showToast("Deposit marked as paid! Order is now Ready to Dispatch.");
      } else {
        showToast(data.error || "Failed to mark deposit paid");
      }
    } catch {
      showToast("Network error marking deposit paid");
    } finally {
      setActionLoading(null);
    }
  }

  // Book courier via API
  async function handleDispatchCourier() {
    setActionLoading("courier-book");
    try {
      const res = await fetch("/api/couriers/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id }),
      });
      const data = await res.json();
      if (res.ok && data.order) {
        setOrder(data.order);
        updateOrder(order.id, data.order);
        showToast(`Dispatched with ${data.courier}! Tracking ID: ${data.trackingId}`);
      } else {
        showToast(data.error || "Courier dispatch failed");
      }
    } catch {
      showToast("Network error dispatching courier");
    } finally {
      setActionLoading(null);
    }
  }

  // Submit RTO report to Consortium
  async function handleSubmitRtoReport() {
    setReportSubmitting(true);
    try {
      const res = await fetch("/api/consortium", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buyerPhone: order.buyerPhone,
          reportedByMerchantId: order.merchantId || "cmw7om3cy0000jr1zuay0ch7r",
          orderNumber: order.orderNumber,
          rtoReason,
          photoProofUrl,
          telecomOperator: order.telecomOperator,
        }),
      });
      if (res.ok) {
        showToast("Report submitted! Buyer added to shared Consortium Blacklist.");
        setShowReportModal(false);
        const updated = {
          ...order,
          reportedToConsortium: true,
          buyerRiskFlag: "BLACKLISTED" as const,
        };
        setOrder(updated);
        updateOrder(order.id, updated);
        if (onOrderUpdated) onOrderUpdated();
      }
    } catch {
      showToast("Failed to submit report");
    } finally {
      setReportSubmitting(false);
    }
  }

  // Remove mistakenly added phone from Consortium Blacklist
  async function handleRemoveFromConsortium() {
    if (!order.buyerPhone) return;
    if (
      !confirm(
        `के तपाईं +977 ${order.buyerPhone} (${order.buyerName}) लाई ठगी सूची (Consortium Blacklist) बाट हटाउन चाहनुहुन्छ?\n\nThis will remove this number from the shared blacklist and restore their status to CLEAN across Nepal.`
      )
    ) {
      return;
    }

    setRemovingConsortium(true);
    try {
      const res = await fetch(`/api/consortium?phone=${order.buyerPhone}`, {
        method: "DELETE",
      });
      if (res.ok) {
        showToast(`✓ ${order.buyerPhone} लाई सफलतापूर्वक ठगी सूचीबाट हटाइयो र Clean बनाइयो।`);
        const updated = {
          ...order,
          gate1Passed: true,
          buyerRiskFlag: "CLEAN" as const,
          reportedToConsortium: false,
          requiredDepositNpr: 100,
        };
        setOrder(updated);
        updateOrder(order.id, updated);
        if (onOrderUpdated) onOrderUpdated();
      } else {
        const data = await res.json();
        showToast(data.error || "Failed to remove from blacklist");
      }
    } catch {
      showToast("Network error while removing from blacklist");
    } finally {
      setRemovingConsortium(false);
    }
  }

  const isAddressPending = !order.nearestLandmark || order.municipality === "Pending Buyer Input";

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
        <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full my-8 overflow-hidden flex flex-col max-h-[92vh]">
          {/* Header */}
          <div className="bg-blue-950 text-white px-6 py-4 flex items-center justify-between flex-shrink-0">
            <div>
              <div className="flex items-center gap-3">
                <span className="text-xl font-black tracking-tight">{order.orderNumber}</span>
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${statusCfg?.bgColor} ${statusCfg?.color} ${statusCfg?.borderColor}`}>
                  {statusCfg?.icon} {statusCfg?.label}
                </span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${riskCfg?.bgColor} ${riskCfg?.color}`}>
                  {riskCfg?.icon} {riskCfg?.label}
                </span>
              </div>
              <p className="text-blue-300 text-xs mt-1">
                {order.bsDateFormatted} B.S. • Created via {channelCfg?.icon} {channelCfg?.label}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-blue-300 hover:text-white p-1 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Toast */}
          {toastMessage && (
            <div className="bg-emerald-600 text-white text-xs px-4 py-2 font-medium flex items-center justify-between">
              <span>{toastMessage}</span>
              <button onClick={() => setToastMessage(null)} className="text-emerald-200 hover:text-white">✕</button>
            </div>
          )}

          {/* Scrollable Content */}
          <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm text-gray-700">
            {/* Top Cards: Buyer Profile & Financial Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Buyer Profile Card */}
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
                  <User className="w-4 h-4 text-blue-600" /> Buyer Profile
                </div>
                <div className="text-base font-bold text-gray-900">{order.buyerName}</div>
                <div className="flex items-center gap-2 text-xs font-mono text-gray-700">
                  <Phone className="w-3.5 h-3.5 text-gray-400" />
                  +977 {order.buyerPhone} ({order.telecomOperator})
                </div>
                <div className="flex items-start gap-2 text-xs text-gray-600">
                  <MapPin className="w-3.5 h-3.5 text-gray-400 flex-shrink-0 mt-0.5" />
                  <span>
                    {isAddressPending ? (
                      <span className="italic text-amber-600 font-medium">Pending Buyer Address Input</span>
                    ) : (
                      `Ward ${order.wardNumber}, ${order.toleChowk}, ${order.municipality}, ${order.district}`
                    )}
                  </span>
                </div>
                {order.nearestLandmark && (
                  <div className="p-2 bg-yellow-50 rounded-lg border border-yellow-200 text-xs text-gray-800">
                    <span className="font-bold text-amber-900">Landmark: </span>
                    {order.nearestLandmark}
                  </div>
                )}
              </div>

              {/* Financial Ledger Card */}
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
                  <CreditCard className="w-4 h-4 text-emerald-600" /> Financial & COD Balance
                </div>
                <div className="text-xs text-gray-700 font-medium truncate">{order.productTitle} (×{order.quantity})</div>
                <div className="flex justify-between items-center text-xs pt-1">
                  <span className="text-gray-500">Total Order Amount:</span>
                  <span className="font-bold text-gray-900">{formatNpr(order.totalAmountNpr)}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-500">Token Pre-Deposit:</span>
                  <span className="font-bold text-emerald-700">{formatNpr(order.requiredDepositNpr)}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-500">Deposit Status:</span>
                  <span className={`font-bold ${order.gate3Passed ? "text-emerald-700" : "text-amber-600"}`}>
                    {order.gate3Passed ? `Paid (${order.paymentGateway || "Verified"})` : "Awaiting Payment"}
                  </span>
                </div>
                <div className="pt-2 border-t border-gray-200 flex justify-between items-center text-sm font-black">
                  <span className="text-blue-950">Net COD Collectible at Door:</span>
                  <span className="text-blue-700">{formatNpr(order.netCodCollectibleNpr)}</span>
                </div>
              </div>
            </div>

            {/* ── 4-GATE VERIFICATION STATUS TIMELINE ─────────────────────── */}
            <div className="border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="bg-slate-100 px-5 py-3 font-bold text-xs text-slate-800 uppercase tracking-wider flex items-center justify-between">
                <span>4-Gate Multi-Step Status Timeline</span>
                <span className="text-[10px] text-slate-500 font-mono">AUTOMATED VERIFICATION PIPELINE</span>
              </div>

              <div className="divide-y divide-gray-100 bg-white">
                {/* Gate 1: Telecom & Risk */}
                <div className="p-4 flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 ${
                      order.gate1Passed ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"
                    }`}>
                      1
                    </div>
                    <div>
                      <div className="font-bold text-gray-800 flex items-center gap-2">
                        Gate 1: Telecom Regex & Consortium Fraud Check
                        {order.gate1Passed ? (
                          <span className="text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-bold border border-emerald-200">
                            PASSED
                          </span>
                        ) : (
                          <span className="text-[11px] text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full font-bold border border-rose-200">
                            BLOCKED
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Telecom: <strong className="text-gray-700">{order.telecomOperator}</strong> | Risk Flag: <strong className="text-gray-700">{order.buyerRiskFlag}</strong>
                      </p>
                      {(order.buyerRiskFlag !== "CLEAN" || order.reportedToConsortium) && (
                        <button
                          type="button"
                          onClick={handleRemoveFromConsortium}
                          disabled={removingConsortium}
                          className="mt-2 text-[11px] font-semibold text-rose-700 hover:text-rose-900 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-2.5 py-1 rounded-lg inline-flex items-center gap-1.5 transition-colors shadow-xs"
                        >
                          {removingConsortium ? (
                            <RefreshCw className="w-3 h-3 animate-spin" />
                          ) : (
                            <RotateCcw className="w-3 h-3 text-rose-600" />
                          )}
                          Remove from Blacklist (गलतीले थपिएको भए हटाउनुहोस्)
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Gate 2: Address & Landmark */}
                <div className="p-4 flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 ${
                      order.gate2Passed ? "bg-emerald-500 text-white" : "bg-amber-500 text-white"
                    }`}>
                      2
                    </div>
                    <div>
                      <div className="font-bold text-gray-800 flex items-center gap-2">
                        Gate 2: Nepal Address & Landmark Quality Scorer
                        {order.gate2Passed ? (
                          <span className="text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-bold border border-emerald-200">
                            PASSED
                          </span>
                        ) : (
                          <span className="text-[11px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full font-bold border border-amber-200">
                            PENDING BUYER INPUT
                          </span>
                        )}
                      </div>

                      {isAddressPending ? (
                        <p className="text-xs text-amber-700 mt-1">
                          ⏳ Waiting for buyer to fill address via magic checkout link.
                        </p>
                      ) : (
                        <div className="mt-1 space-y-1">
                          <p className="text-xs text-gray-600">
                            {order.municipality}, Ward {order.wardNumber}, {order.toleChowk}
                          </p>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                              {order.landmarkConfidence}/100 Landmark Quality
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Gate 3: Pre-Deposit Token Escrow */}
                <div className="p-4 flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 ${
                      order.gate3Passed ? "bg-emerald-500 text-white" : "bg-amber-500 text-white"
                    }`}>
                      3
                    </div>
                    <div>
                      <div className="font-bold text-gray-800 flex items-center gap-2">
                        Gate 3: Deductible Token Pre-Deposit Escrow
                        {order.gate3Passed ? (
                          <span className="text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-bold border border-emerald-200">
                            VERIFIED (PAID)
                          </span>
                        ) : (
                          <span className="text-[11px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full font-bold border border-amber-200">
                            AWAITING DEPOSIT
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Deposit: <strong className="text-gray-700">{formatNpr(order.requiredDepositNpr)}</strong> • Paid: <strong className="text-emerald-700">{formatNpr(order.depositPaidNpr)}</strong>
                        {order.gatewayTransactionId && ` (${order.paymentGateway || "Online"} Txn: ${order.gatewayTransactionId})`}
                      </p>
                    </div>
                  </div>

                  {/* Actions for Gate 3 */}
                  {!order.gate3Passed && (
                    <div className="flex flex-col sm:flex-row gap-2">
                      <button
                        onClick={copyPaymentLink}
                        className="text-xs bg-slate-800 hover:bg-slate-900 text-white font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors shadow-sm"
                      >
                        {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedLink ? "Link Copied" : "Copy Payment Link"}
                      </button>

                      <a
                        href={whatsappPayUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 transition-colors shadow-sm"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        Send on WhatsApp
                      </a>

                      <button
                        onClick={handleMarkDepositPaidManual}
                        disabled={actionLoading === "manual-pay"}
                        title="Mark paid if buyer sent money via direct bank transfer or shop QR"
                        className="text-xs bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 font-bold px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                      >
                        {actionLoading === "manual-pay" ? "Verifying…" : "Mark Paid Manually"}
                      </button>
                    </div>
                  )}
                </div>

                {/* Gate 4: Multi-Courier Dispatch */}
                <div className="p-4 flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 ${
                      order.assignedCourier ? "bg-emerald-500 text-white" : "bg-gray-300 text-gray-500"
                    }`}>
                      4
                    </div>
                    <div>
                      <div className="font-bold text-gray-800 flex items-center gap-2">
                        Gate 4: Courier Orchestration & Dispatch
                        {order.assignedCourier ? (
                          <span className="text-[11px] text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full font-bold border border-blue-200">
                            ROUTED: {order.assignedCourier}
                          </span>
                        ) : (
                          <span className="text-[11px] text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full font-medium">
                            UNROUTED (PENDING GATE 3)
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Assigned Courier: <strong className="text-gray-800">{order.assignedCourier || "Pending"}</strong> | Hub: <strong className="text-gray-800">{order.courierHubDestination || "Pending"}</strong>
                        {order.courierTrackingId && (
                          <span className="ml-1 text-blue-600 font-mono font-bold">({order.courierTrackingId})</span>
                        )}
                      </p>
                      {order.rescheduleNote && (
                        <p className="text-xs text-purple-800 bg-purple-50 p-2 rounded-lg mt-1.5 border border-purple-200 font-medium">
                          📌 {order.rescheduleNote}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions for Gate 4 */}
                  <div className="flex flex-wrap gap-2">
                    {order.gate3Passed && !order.courierTrackingId && (
                      <button
                        onClick={handleDispatchCourier}
                        disabled={actionLoading === "courier-book"}
                        className="text-xs bg-blue-700 hover:bg-blue-800 text-white font-bold px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 flex items-center gap-1.5 shadow-sm"
                      >
                        <Truck className="w-3.5 h-3.5" />
                        {actionLoading === "courier-book" ? "Dispatching…" : `Dispatch with ${order.assignedCourier || "Courier"}`}
                      </button>
                    )}

                    {(order.deliveryStatus === "READY_TO_DISPATCH" || order.deliveryStatus === "DISPATCHED") && (
                      <button
                        onClick={() => setShowWaybill(true)}
                        className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Print Thermal Waybill
                      </button>
                    )}

                    {order.deliveryStatus === "ATTEMPT_1_FAILED" && (
                      <a
                        href={whatsappRescheduleUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs bg-purple-700 hover:bg-purple-800 text-white font-bold px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 transition-colors shadow-sm"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WhatsApp Reschedule
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex items-center justify-between flex-shrink-0">
            {order.buyerRiskFlag !== "CLEAN" || order.reportedToConsortium ? (
              <button
                onClick={handleRemoveFromConsortium}
                disabled={removingConsortium}
                className="flex items-center gap-1.5 text-xs text-rose-700 hover:text-rose-900 bg-rose-50 hover:bg-rose-100 border border-rose-200 font-bold px-3 py-1.5 rounded-lg shadow-xs transition-colors"
              >
                {removingConsortium ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <RotateCcw className="w-3.5 h-3.5 text-rose-600" />
                )}
                Remove from Blacklist / Reset to Clean (गलतीले थपिएको भए हटाउनुहोस्)
              </button>
            ) : (
              <button
                onClick={() => setShowReportModal(true)}
                className="flex items-center gap-1.5 text-xs text-rose-600 hover:text-rose-700 font-bold"
              >
                <ShieldAlert className="w-4 h-4" />
                Report Malicious COD Refusal to Consortium
              </button>
            )}

            <div className="flex items-center gap-3">
              <button
                onClick={onClose}
                className="px-5 py-2 border border-gray-300 rounded-xl text-xs text-gray-700 hover:bg-gray-100 font-bold transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Child Waybill Modal */}
      {showWaybill && (
        <WaybillModal order={order} onClose={() => setShowWaybill(false)} />
      )}

      {/* Report to Consortium Modal */}
      {reportModal && (
        <div className="fixed inset-0 z-60 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center gap-2 text-rose-600 font-bold text-base mb-2">
              <ShieldAlert className="w-5 h-5" />
              Report to Consortium Blacklist
            </div>
            <p className="text-xs text-gray-500 mb-4">
              Add {order.buyerPhone} ({order.buyerName}) to the shared merchant blacklist across Nepal.
            </p>

            <div className="space-y-3 mb-6">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">RTO Refusal Reason</label>
                <textarea
                  value={rtoReason}
                  onChange={(e) => setRtoReason(e.target.value)}
                  className="w-full text-xs border border-gray-300 rounded-xl p-2.5 focus:ring-2 focus:ring-rose-500"
                  rows={2}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Photo Proof URL</label>
                <input
                  type="url"
                  value={photoProofUrl}
                  onChange={(e) => setPhotoProofUrl(e.target.value)}
                  className="w-full text-xs border border-gray-300 rounded-xl px-3 py-2 focus:ring-2 focus:ring-rose-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowReportModal(false)}
                className="px-4 py-2 text-xs border border-gray-300 rounded-xl text-gray-700 font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitRtoReport}
                disabled={reportSubmitting}
                className="px-4 py-2 text-xs bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl disabled:opacity-50"
              >
                {reportSubmitting ? "Submitting…" : "Confirm Blacklist Report"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
