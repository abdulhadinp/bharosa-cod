"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { formatNpr, getCurrentBsDate, getCurrentFiscalYear } from "@/lib/nepal-localization";
import Sidebar from "@/components/layout/Sidebar";
import TopBar from "@/components/layout/TopBar";
import {
  CreditCard, CheckCircle2, Zap, FileText, Download,
  Check, ArrowRight, ShieldCheck, RefreshCw
} from "lucide-react";

const PLANS = [
  {
    id: "STARTER",
    name: "Starter Plan",
    baseNpr: 2500,
    ordersLimit: "Up to 150 orders/month",
    smsIncluded: 100,
    features: [
      "Gate 1-4 Full Verification",
      "Consortium Blacklist Lookup",
      "Thermal Waybill Printer (80mm)",
      "Single Dispatch User",
      "Standard Email Support",
    ],
  },
  {
    id: "GROWTH",
    name: "Growth Plan",
    baseNpr: 5650,
    ordersLimit: "Up to 800 orders/month",
    smsIncluded: 500,
    popular: true,
    features: [
      "Everything in Starter",
      "Automated eSewa/Khalti Pre-Deposit Webhooks",
      "Multi-Courier Auto-Routing (Pathao + NCM)",
      "Attempt-1 SMS/WhatsApp Exception Recovery",
      "Up to 3 Dispatcher Staff Logins",
      "Live ROI & Cash Saved Dashboard",
    ],
  },
  {
    id: "ENTERPRISE",
    name: "Enterprise Plan",
    baseNpr: 12000,
    ordersLimit: "Unlimited orders/month",
    smsIncluded: 2000,
    features: [
      "Everything in Growth",
      "Unlimited Multi-Branch Accounts",
      "Custom Courier Tariff Negotiator",
      "Custom Branded WhatsApp Business API",
      "Dedicated Account Manager in Kathmandu",
      "IRD Real-Time Sync & Custom VAT Invoicing",
    ],
  },
];

const SMS_PACKS = [
  { credits: 500, priceNpr: 745, ratePerSms: "रू 1.49" },
  { credits: 1000, priceNpr: 1490, ratePerSms: "रू 1.49", popular: true },
  { credits: 2500, priceNpr: 3725, ratePerSms: "रू 1.49" },
];

export default function BillingPage() {
  const merchant = useAppStore((s) => s.merchant);
  const setMerchant = useAppStore((s) => s.setMerchant);

  const [activePlan, setActivePlan] = useState(merchant?.planTier || "GROWTH");
  const [selectedPack, setSelectedPack] = useState(1000);
  const [topUpLoading, setTopUpLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [fy, setFy] = useState("2083/84");

  function showToast(msg: string) {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  }

  function handleTopUpSms(pack: typeof SMS_PACKS[0]) {
    setTopUpLoading(true);
    setTimeout(() => {
      if (merchant) {
        setMerchant({
          ...merchant,
          smsCredits: merchant.smsCredits + pack.credits,
        });
        showToast(`Success! Added ${pack.credits} SMS credits via eSewa. New balance: ${merchant.smsCredits + pack.credits}`);
      }
      setTopUpLoading(false);
    }, 1200);
  }

  function handleChangePlan(planId: string) {
    if (merchant) {
      setMerchant({ ...merchant, planTier: planId });
      setActivePlan(planId);
      showToast(`Subscription updated to ${planId} plan.`);
    }
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <CreditCard className="w-6 h-6 text-blue-700" />
                <h1 className="text-xl font-bold text-gray-800">
                  SaaS Subscription & SMS Billing
                </h1>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Tax Invoicing for B.S. Fiscal Year {fy} • All prices subject to 13% Government VAT.
              </p>
            </div>

            {/* Current SMS Balance */}
            <div className="bg-white border border-gray-200 rounded-xl px-4 py-2.5 shadow-sm text-right">
              <div className="text-[10px] text-gray-400 uppercase font-semibold">Active SMS Balance</div>
              <div className="text-lg font-bold text-blue-900 flex items-center justify-end gap-1">
                <Zap className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                {merchant?.smsCredits ?? 850} Credits
              </div>
            </div>
          </div>

          {toastMessage && (
            <div className="bg-emerald-600 text-white text-xs px-4 py-2.5 rounded-lg font-medium flex items-center justify-between shadow-sm">
              <span>{toastMessage}</span>
              <button onClick={() => setToastMessage(null)} className="text-emerald-200 hover:text-white">✕</button>
            </div>
          )}

          {/* Subscription Plans */}
          <div>
            <h2 className="text-sm font-bold text-gray-800 mb-3">Merchant Subscription Tier</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {PLANS.map((plan) => {
                const vat = Math.round(plan.baseNpr * 0.13);
                const total = plan.baseNpr + vat;
                const isCurrent = activePlan === plan.id;

                return (
                  <div
                    key={plan.id}
                    className={`bg-white rounded-2xl border-2 p-5 shadow-sm flex flex-col justify-between relative ${
                      isCurrent
                        ? "border-blue-700 ring-2 ring-blue-500/20"
                        : "border-gray-200"
                    }`}
                  >
                    {plan.popular && (
                      <span className="absolute -top-3 right-4 bg-blue-700 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                        Most Popular
                      </span>
                    )}

                    <div>
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-gray-800 text-base">{plan.name}</h3>
                        {isCurrent && (
                          <span className="text-[10px] font-bold bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">
                            CURRENT
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-gray-400 mt-0.5">{plan.ordersLimit}</div>

                      {/* Pricing */}
                      <div className="mt-4 pb-3 border-b border-gray-100">
                        <div className="text-2xl font-black text-gray-900">
                          {formatNpr(plan.baseNpr)}
                          <span className="text-xs font-normal text-gray-500"> /month</span>
                        </div>
                        <div className="text-[11px] text-gray-500 mt-0.5">
                          + 13% VAT ({formatNpr(vat)}) = <strong className="text-gray-700">{formatNpr(total)}</strong>
                        </div>
                      </div>

                      {/* Feature List */}
                      <div className="mt-4 space-y-2">
                        {plan.features.map((feat, idx) => (
                          <div key={idx} className="flex items-start gap-2 text-xs text-gray-600">
                            <Check className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => handleChangePlan(plan.id)}
                      disabled={isCurrent}
                      className={`w-full mt-6 py-2.5 rounded-xl text-xs font-bold transition-all ${
                        isCurrent
                          ? "bg-gray-100 text-gray-400 cursor-default"
                          : "bg-blue-700 hover:bg-blue-800 text-white shadow-sm"
                      }`}
                    >
                      {isCurrent ? "Active Plan" : `Switch to ${plan.name}`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SMS Top-Up Section */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h2 className="text-sm font-bold text-gray-800">
                  SMS Credit Top-Up (eSewa / Khalti)
                </h2>
                <p className="text-xs text-gray-500">
                  Dispatches OTPs, Gate 3 Pre-Deposit payment links, and Attempt-1 Missed Call recovery links at NPR 1.49/SMS.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
              {SMS_PACKS.map((pack) => (
                <div
                  key={pack.credits}
                  className="border border-gray-200 rounded-xl p-4 text-center hover:border-blue-500 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="text-xs font-bold text-blue-900">{pack.credits} SMS Credits</div>
                    <div className="text-xl font-black text-gray-800 my-1">{formatNpr(pack.priceNpr)}</div>
                    <div className="text-[10px] text-gray-400">{pack.ratePerSms} per SMS (no expiry)</div>
                  </div>

                  <button
                    onClick={() => handleTopUpSms(pack)}
                    disabled={topUpLoading}
                    className="w-full mt-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold py-2 rounded-lg transition-colors flex items-center justify-center gap-1"
                  >
                    {topUpLoading ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      "Top Up with eSewa"
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* IRD-Ready Tax Invoices */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-gray-800">IRD-Compliant VAT Invoices</h3>
                <p className="text-xs text-gray-400">
                  Seller PAN: {merchant?.panNumber || "609845123"} • Fiscal Year {fy} B.S.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 text-left">
                    <th className="px-4 py-3 font-semibold uppercase">Invoice #</th>
                    <th className="px-4 py-3 font-semibold uppercase">Date (B.S.)</th>
                    <th className="px-4 py-3 font-semibold uppercase">Description</th>
                    <th className="px-4 py-3 font-semibold uppercase text-right">Taxable (NPR)</th>
                    <th className="px-4 py-3 font-semibold uppercase text-right">13% VAT</th>
                    <th className="px-4 py-3 font-semibold uppercase text-right">Total (NPR)</th>
                    <th className="px-4 py-3 font-semibold uppercase text-center">Status</th>
                    <th className="px-4 py-3 font-semibold uppercase text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  <tr className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono font-medium">INV-2083-001</td>
                    <td className="px-4 py-3">2083 Kartik 01</td>
                    <td className="px-4 py-3">Growth Plan Subscription (Monthly)</td>
                    <td className="px-4 py-3 text-right font-mono">{formatNpr(5650)}</td>
                    <td className="px-4 py-3 text-right font-mono text-gray-500">{formatNpr(735)}</td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-gray-800">{formatNpr(6385)}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="bg-green-50 text-green-700 border border-green-200 px-2 py-0.5 rounded-full text-[10px] font-semibold">
                        PAID
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => showToast("Downloading PDF invoice...")}
                        className="text-blue-700 hover:text-blue-800 font-semibold inline-flex items-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" /> PDF
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
