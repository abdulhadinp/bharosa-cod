"use client";

import { useMemo } from "react";
import { useAppStore } from "@/lib/store";
import { getT, formatNpr } from "@/lib/nepal-localization";
import { calculateRoi } from "@/lib/four-gate-engine";
import { TrendingDown, ShieldCheck, DollarSign, AlertTriangle } from "lucide-react";

export default function RoiBanner() {
  const locale = useAppStore((s) => s.locale);
  const merchant = useAppStore((s) => s.merchant);
  const orders = useAppStore((s) => s.orders);
  const t = getT(locale);

  const stats = useMemo(() => {
    const totalOrders = orders.length;
    if (!merchant || totalOrders === 0) return null;

    const roi = calculateRoi({
      merchant: {
        avgForwardFee: merchant.avgForwardFee,
        avgReturnPenalty: merchant.avgReturnPenalty,
        avgAdSpendPerOrder: merchant.avgAdSpendPerOrder,
        avgPackagingCost: merchant.avgPackagingCost,
      },
      totalOrders,
      unverifiedRtoRate: 0.32,
      bhaarosaRtoRate: 0.058,
    });

    const fakeBlocked = orders.filter((o) => o.deliveryStatus === "CANCELLED_FAKE").length;
    const readyToDispatch = orders.filter((o) => o.deliveryStatus === "READY_TO_DISPATCH").length;
    const delivered = orders.filter((o) => o.deliveryStatus === "DELIVERED").length;
    const attempt1 = orders.filter((o) => o.deliveryStatus === "ATTEMPT_1_FAILED").length;

    return { roi, fakeBlocked, readyToDispatch, delivered, attempt1, totalOrders };
  }, [merchant, orders]);

  if (!stats) return null;

  const cards = [
    {
      icon: <ShieldCheck className="w-5 h-5" />,
      iconBg: "bg-green-100 text-green-700",
      label: locale === "en" ? t("ordersBlocked") : "नक्कली अर्डर रोकिए",
      value: stats.fakeBlocked.toString(),
      sub: `${stats.roi.ordersBlocked} RTO orders prevented`,
      border: "border-green-200",
    },
    {
      icon: <TrendingDown className="w-5 h-5" />,
      iconBg: "bg-blue-100 text-blue-700",
      label: locale === "en" ? t("rtoRateLabel") : "RTO दर",
      value: stats.roi.rtoRateImprovement,
      sub: "BharosaCOD vs. unverified baseline",
      border: "border-blue-200",
    },
    {
      icon: <DollarSign className="w-5 h-5" />,
      iconBg: "bg-emerald-100 text-emerald-700",
      label: locale === "en" ? t("netCashSaved") : "कुल बचत",
      value: formatNpr(stats.roi.netCashSavedNpr),
      sub: `From ${stats.totalOrders} total orders (est.)`,
      border: "border-emerald-200",
    },
    {
      icon: <AlertTriangle className="w-5 h-5" />,
      iconBg: "bg-orange-100 text-orange-700",
      label: "Attempt 1 Exceptions",
      value: stats.attempt1.toString(),
      sub: "SMS reschedule links sent",
      border: "border-orange-200",
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">{t("roiTitle")}</h2>
          <p className="text-sm text-gray-500">
            {locale === "en"
              ? `Real-time cash protection across ${stats.totalOrders} orders`
              : `${stats.totalOrders} अर्डरमा वास्तविक समयको नगद सुरक्षा`}
          </p>
        </div>
        <div className="text-right">
          <div className="text-xs text-gray-400">Cost per RTO</div>
          <div className="font-bold text-gray-700">{formatNpr(stats.roi.costPerRtoNpr)}</div>
          <div className="text-xs text-gray-400">courier + return + ad + packaging</div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((card, i) => (
          <div key={i} className={`bg-white rounded-xl border ${card.border} p-4 shadow-sm`}>
            <div className={`inline-flex p-2 rounded-lg ${card.iconBg} mb-3`}>{card.icon}</div>
            <div className="text-xl font-bold text-gray-800 leading-tight">{card.value}</div>
            <div className="text-sm font-medium text-gray-600 mt-0.5">{card.label}</div>
            <div className="text-xs text-gray-400 mt-1">{card.sub}</div>
          </div>
        ))}
      </div>

      {/* ROI Breakdown Bar */}
      <div className="mt-4 bg-white rounded-xl border border-gray-200 shadow-sm p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-gray-700">RTO Rate Comparison</span>
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm bg-red-400" />
              <span className="text-gray-500">Before (32%)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm bg-green-500" />
              <span className="text-gray-500">BharosaCOD (5.8%)</span>
            </div>
          </div>
        </div>
        <div className="space-y-2">
          <div>
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>Unverified (Baseline)</span><span className="font-medium text-red-600">32%</span>
            </div>
            <div className="h-5 bg-red-100 rounded-full overflow-hidden">
              <div className="h-full bg-red-400 rounded-full" style={{ width: "32%" }} />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>BharosaCOD Verified</span><span className="font-medium text-green-600">5.8%</span>
            </div>
            <div className="h-5 bg-green-100 rounded-full overflow-hidden">
              <div className="h-full bg-green-500 rounded-full" style={{ width: "5.8%" }} />
            </div>
          </div>
        </div>
        <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
          <span className="text-xs text-gray-500">Estimated Net Cash Saved This Period</span>
          <span className="font-bold text-emerald-700">{formatNpr(stats.roi.netCashSavedNpr)}</span>
        </div>
      </div>
    </div>
  );
}

