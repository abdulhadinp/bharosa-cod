"use client";

import { useState, useMemo } from "react";
import { useAppStore, DELIVERY_STATUS_CONFIG, CHANNEL_CONFIG, RISK_FLAG_CONFIG } from "@/lib/store";
import type { OrderSummary } from "@/lib/store";
import { getT, formatNpr } from "@/lib/nepal-localization";
import { Search, Filter, Plus, Eye, Printer, RefreshCw, AlertTriangle, CheckCircle2, Truck } from "lucide-react";
import OrderDetailModal from "@/components/order/OrderDetailModal";
import WaybillModal from "@/components/waybill/WaybillModal";
import CreateOrderModal from "@/components/order/CreateOrderModal";
import { exportToPathaoCsv, exportToNcmCsv } from "@/lib/courier-apis";

const PIPELINE_STAGES = [
  { key: "ALL", label: "All Orders", color: "text-gray-700" },
  { key: "PENDING_VERIFICATION", label: "⏳ Pending Verification", color: "text-orange-600" },
  { key: "AWAITING_DEPOSIT", label: "💰 Awaiting Deposit", color: "text-yellow-600" },
  { key: "READY_TO_DISPATCH", label: "✅ Ready to Dispatch", color: "text-green-600" },
  { key: "DISPATCHED", label: "🚚 Dispatched", color: "text-blue-600" },
  { key: "ATTEMPT_1_FAILED", label: "⚠️ Attempt 1 Exception", color: "text-red-600" },
  { key: "DELIVERED", label: "📦 Delivered", color: "text-emerald-600" },
  { key: "RTO_RETURNED", label: "↩️ RTO Returned", color: "text-gray-600" },
  { key: "CANCELLED_FAKE", label: "🚫 Cancelled Fake", color: "text-red-800" },
];

export default function OrderPipeline() {
  const locale = useAppStore((s) => s.locale);
  const orders = useAppStore((s) => s.orders);
  const updateOrder = useAppStore((s) => s.updateOrder);
  const t = getT(locale);

  const [activeStage, setActiveStage] = useState("ALL");
  const [search, setSearch] = useState("");
  const [channelFilter, setChannelFilter] = useState("ALL");
  const [selectedOrder, setSelectedOrder] = useState<OrderSummary | null>(null);
  const [waybillOrder, setWaybillOrder] = useState<OrderSummary | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const addOrder = useAppStore((s) => s.addOrder);

  function downloadCsv(content: string, filename: string) {
    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function handleExportPathao() {
    const target = orders.filter((o) => o.deliveryStatus === "READY_TO_DISPATCH" || o.deliveryStatus === "DISPATCHED");
    const csv = exportToPathaoCsv(target);
    downloadCsv(csv, `Pathao-Courier-Manifest-${Date.now()}.csv`);
  }

  function handleExportNcm() {
    const target = orders.filter((o) => o.deliveryStatus === "READY_TO_DISPATCH" || o.deliveryStatus === "DISPATCHED");
    const csv = exportToNcmCsv(target);
    downloadCsv(csv, `NCM-Courier-Manifest-${Date.now()}.csv`);
  }

  const filtered = useMemo(() => {
    let list = [...orders];
    if (activeStage !== "ALL") list = list.filter((o) => o.deliveryStatus === activeStage);
    if (channelFilter !== "ALL") list = list.filter((o) => o.channel === channelFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((o) =>
        o.buyerName.toLowerCase().includes(q) ||
        o.buyerPhone.includes(q) ||
        o.orderNumber.toLowerCase().includes(q) ||
        o.productTitle.toLowerCase().includes(q)
      );
    }
    return list;
  }, [orders, activeStage, channelFilter, search]);

  const stageCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: orders.length };
    for (const o of orders) {
      counts[o.deliveryStatus] = (counts[o.deliveryStatus] ?? 0) + 1;
    }
    return counts;
  }, [orders]);

  async function simulateDepositPayment(order: OrderSummary) {
    setActionLoading(order.id);
    try {
      const res = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gateway: "MANUAL_OVERRIDE",
          orderId: order.id,
          amount: order.requiredDepositNpr,
          transactionId: `SIM-${Date.now()}`,
        }),
      });
      const data = await res.json();
      if (data.order) {
        updateOrder(order.id, {
          depositPaidNpr: data.order.depositPaidNpr,
          netCodCollectibleNpr: data.order.netCodCollectibleNpr,
          gate3Passed: true,
          deliveryStatus: "READY_TO_DISPATCH",
          assignedCourier: data.order.assignedCourier,
          courierHubDestination: data.order.courierHubDestination,
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  }

  async function triggerAttempt1Recovery(order: OrderSummary) {
    setActionLoading(order.id);
    try {
      const res = await fetch(`/api/orders/${order.id}/reschedule`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id }),
      });
      if (res.ok) {
        updateOrder(order.id, { deliveryStatus: "RESCHEDULED", rescheduleNote: "SMS reschedule link sent to buyer" });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  }

  return (
    <div>
      {/* Header Row */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-800">4-Gate Order Pipeline</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportPathao}
            title="Download CSV formatted for Pathao Merchant Panel"
            className="flex items-center gap-1.5 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-xs font-semibold px-3 py-2 rounded-lg transition-colors"
          >
            Pathao Manifest (CSV)
          </button>
          <button
            onClick={handleExportNcm}
            title="Download CSV formatted for Nepal Can Move Panel"
            className="flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs font-semibold px-3 py-2 rounded-lg transition-colors"
          >
            NCM Manifest (CSV)
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            New Order
          </button>
        </div>
      </div>

      {/* Pipeline Stage Tabs */}
      <div className="flex gap-1 overflow-x-auto pb-2 mb-4 no-scrollbar">
        {PIPELINE_STAGES.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActiveStage(key)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
              activeStage === key
                ? "bg-blue-700 text-white"
                : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
            }`}
          >
            {label}
            {stageCounts[key] !== undefined && (
              <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-xs ${
                activeStage === key ? "bg-white/20 text-white" : "bg-gray-100 text-gray-500"
              }`}>
                {stageCounts[key]}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Filters Row */}
      <div className="flex gap-3 mb-4">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={locale === "en" ? "Search by name, phone, order…" : "नाम, फोन, अर्डर खोज्नुस्…"}
            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          />
        </div>

        <select
          value={channelFilter}
          onChange={(e) => setChannelFilter(e.target.value)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-600"
        >
          <option value="ALL">All Channels</option>
          {Object.entries(CHANNEL_CONFIG).map(([k, v]) => (
            <option key={k} value={k}>{v.icon} {v.label}</option>
          ))}
        </select>

        <div className="text-sm text-gray-500 flex items-center gap-1 px-3 py-2 border border-gray-200 rounded-lg bg-white">
          <Filter className="w-3.5 h-3.5" />
          {filtered.length} orders
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Order</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Buyer & Phone</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Gates</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Product</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Courier</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-gray-400">
                    <div className="text-4xl mb-2">📦</div>
                    <div className="text-sm">No orders found</div>
                  </td>
                </tr>
              )}
              {filtered.map((order) => {
                const statusCfg = DELIVERY_STATUS_CONFIG[order.deliveryStatus];
                const riskCfg = RISK_FLAG_CONFIG[order.buyerRiskFlag];
                const channelCfg = CHANNEL_CONFIG[order.channel];
                const isLoading = actionLoading === order.id;

                return (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                    {/* Order # + Channel */}
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-800">{order.orderNumber}</div>
                      <div className="text-xs text-gray-400">{order.bsDateFormatted} B.S.</div>
                      <div className={`text-xs mt-0.5 ${channelCfg?.color ?? "text-gray-500"}`}>
                        {channelCfg?.icon} {channelCfg?.label}
                      </div>
                    </td>

                    {/* Buyer */}
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-800">{order.buyerName}</div>
                      <div className="text-xs text-gray-500 font-mono">{order.buyerPhone}</div>
                      <div className={`text-xs mt-0.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full ${riskCfg?.bgColor} ${riskCfg?.color}`}>
                        {riskCfg?.icon} {riskCfg?.label}
                      </div>
                    </td>

                    {/* Gates */}
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        {[
                          { n: 1, p: order.gate1Passed },
                          { n: 2, p: order.gate2Passed },
                          { n: 3, p: order.gate3Passed },
                          { n: 4, p: !!order.assignedCourier },
                        ].map(({ n, p }) => (
                          <div
                            key={n}
                            title={`Gate ${n}: ${p ? "Passed" : "Pending"}`}
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                              p ? "bg-green-500 text-white" : "bg-gray-200 text-gray-500"
                            }`}
                          >
                            {n}
                          </div>
                        ))}
                      </div>
                    </td>

                    {/* Product */}
                    <td className="px-4 py-3 max-w-[200px]">
                      <div className="text-gray-800 truncate">{order.productTitle}</div>
                      <div className="text-xs text-gray-400">Qty: {order.quantity}</div>
                    </td>

                    {/* Amount */}
                    <td className="px-4 py-3 text-right">
                      <div className="font-semibold text-gray-800">{formatNpr(order.totalAmountNpr)}</div>
                      {order.depositPaidNpr > 0 && (
                        <div className="text-xs text-green-600">-{formatNpr(order.depositPaidNpr)} paid</div>
                      )}
                      {order.gate3Passed && (
                        <div className="text-xs text-blue-600 font-medium">
                          COD: {formatNpr(order.netCodCollectibleNpr)}
                        </div>
                      )}
                    </td>

                    {/* Courier */}
                    <td className="px-4 py-3">
                      {order.assignedCourier ? (
                        <>
                          <div className="text-xs font-medium text-gray-700">{order.assignedCourier}</div>
                          <div className="text-xs text-gray-400 truncate max-w-[120px]">{order.courierHubDestination}</div>
                          {order.courierTrackingId && (
                            <div className="text-xs font-mono text-blue-500">{order.courierTrackingId}</div>
                          )}
                        </>
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full border ${statusCfg?.bgColor} ${statusCfg?.color} ${statusCfg?.borderColor}`}>
                        {statusCfg?.icon} {statusCfg?.label}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          title="View Details & Gate Inspector"
                          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        {order.deliveryStatus === "READY_TO_DISPATCH" && (
                          <button
                            onClick={() => setWaybillOrder(order)}
                            title="Print Waybill"
                            className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                        )}

                        {order.deliveryStatus === "AWAITING_DEPOSIT" && (
                          <button
                            onClick={() => simulateDepositPayment(order)}
                            disabled={isLoading}
                            title="Simulate eSewa/Khalti Deposit Webhook"
                            className="p-1.5 text-gray-400 hover:text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors disabled:opacity-50"
                          >
                            {isLoading ? (
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}

                        {order.deliveryStatus === "ATTEMPT_1_FAILED" && (
                          <button
                            onClick={() => triggerAttempt1Recovery(order)}
                            disabled={isLoading}
                            title="Send Reschedule SMS/WhatsApp"
                            className="p-1.5 text-gray-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors disabled:opacity-50"
                          >
                            {isLoading ? (
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Truck className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}

                        {order.deliveryStatus === "RTO_RETURNED" && !order.reportedToConsortium && (
                          <button
                            onClick={() => setSelectedOrder(order)}
                            title="Report to Consortium Blacklist"
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <AlertTriangle className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      {showCreateModal && (
        <CreateOrderModal
          onClose={() => setShowCreateModal(false)}
          onOrderCreated={(newOrder) => {
            addOrder(newOrder);
          }}
        />
      )}
      {selectedOrder && (
        <OrderDetailModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
      )}
      {waybillOrder && (
        <WaybillModal order={waybillOrder} onClose={() => setWaybillOrder(null)} />
      )}
    </div>
  );
}

