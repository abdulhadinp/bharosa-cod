"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { formatNpr, getCurrentFiscalYear } from "@/lib/nepal-localization";
import Sidebar from "@/components/layout/Sidebar";
import TopBar from "@/components/layout/TopBar";
import {
  Settings, Building2, ShieldCheck, Truck, Key,
  Save, CheckCircle2, RefreshCw
} from "lucide-react";

export default function SettingsPage() {
  const merchant = useAppStore((s) => s.merchant);
  const setMerchant = useAppStore((s) => s.setMerchant);

  // Form State
  const [storeName, setStoreName] = useState(merchant?.storeName || "Kathmandu Urban Wear & Gadgets");
  const [panNumber, setPanNumber] = useState(merchant?.panNumber || "609845123");
  const [phone, setPhone] = useState(merchant?.phone || "9841500100");
  const [email, setEmail] = useState(merchant?.email || "owner@kathmanduurbangadgets.com.np");

  // Thresholds
  const [defaultTokenAmount, setDefaultTokenAmount] = useState(merchant?.defaultTokenAmount || 100);
  const [highValueThreshold, setHighValueThreshold] = useState(merchant?.highValueThreshold || 5000);
  const [highValuePercent, setHighValuePercent] = useState(merchant?.highValuePercent || 10);

  // Unit costs for ROI calculator
  const [avgForwardFee, setAvgForwardFee] = useState(merchant?.avgForwardFee || 135);
  const [avgReturnPenalty, setAvgReturnPenalty] = useState(merchant?.avgReturnPenalty || 75);
  const [avgAdSpendPerOrder, setAvgAdSpendPerOrder] = useState(merchant?.avgAdSpendPerOrder || 250);
  const [avgPackagingCost, setAvgPackagingCost] = useState(merchant?.avgPackagingCost || 45);

  // Courier API accounts
  const [pathaoApiKey, setPathaoApiKey] = useState("pth_live_9841500100_ktm");
  const [ncmApiKey, setNcmApiKey] = useState("ncm_live_kathmandu_urban_609845123");
  const [upayaApiKey, setUpayaApiKey] = useState("upaya_live_token_77districts");

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      if (merchant) {
        setMerchant({
          ...merchant,
          storeName,
          panNumber,
          phone,
          email,
          defaultTokenAmount,
          highValueThreshold,
          highValuePercent,
          avgForwardFee,
          avgReturnPenalty,
          avgAdSpendPerOrder,
          avgPackagingCost,
        });
      }
      setSaving(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }, 600);
  }

  const [fy] = useState("2083/84");

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Settings className="w-6 h-6 text-blue-700" />
                <h1 className="text-xl font-bold text-gray-800">
                  Store Settings & Courier Integrations
                </h1>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Configure Nepal localization parameters, courier credentials, and RTO risk thresholds for FY {fy} B.S.
              </p>
            </div>

            {saved && (
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg shadow-sm">
                <CheckCircle2 className="w-4 h-4" />
                Settings updated successfully!
              </div>
            )}
          </div>

          <form onSubmit={handleSave} className="space-y-6">
            {/* Store Information */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4 text-xs">
              <h2 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-blue-700" />
                Store Profile & IRD Tax Credentials
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Registered Store Name</label>
                  <input
                    type="text"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    9-Digit IRD PAN / VAT Number
                  </label>
                  <input
                    type="text"
                    value={panNumber}
                    onChange={(e) => setPanNumber(e.target.value)}
                    placeholder="e.g. 609845123"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs font-mono"
                    maxLength={9}
                  />
                  <p className="text-[10px] text-gray-400 mt-0.5">Printed on 80mm thermal waybills for tax compliance</p>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Dispatch Contact Mobile</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Store Notification Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Gate 3 Pre-Deposit Rules */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4 text-xs">
              <h2 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Gate 3 Pre-Deposit & Blacklist Rules
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Standard Token Deposit</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-gray-500">रू</span>
                    <input
                      type="number"
                      value={defaultTokenAmount}
                      onChange={(e) => setDefaultTokenAmount(Number(e.target.value))}
                      className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg text-xs font-bold"
                    />
                  </div>
                  <p className="text-[10px] text-gray-400 mt-0.5">Deductible advance required from clean buyers</p>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">High-Value Order Threshold</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-gray-500">रू</span>
                    <input
                      type="number"
                      value={highValueThreshold}
                      onChange={(e) => setHighValueThreshold(Number(e.target.value))}
                      className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg text-xs font-bold"
                    />
                  </div>
                  <p className="text-[10px] text-gray-400 mt-0.5">Orders above this require % percentage advance</p>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">High-Value Deposit %</label>
                  <div className="relative">
                    <input
                      type="number"
                      value={highValuePercent}
                      onChange={(e) => setHighValuePercent(Number(e.target.value))}
                      className="w-full pr-8 pl-3 py-2 border border-gray-300 rounded-lg text-xs font-bold"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 font-bold text-gray-500">%</span>
                  </div>
                  <p className="text-[10px] text-gray-400 mt-0.5">e.g. 10% on a रू 10,000 order = रू 1,000</p>
                </div>
              </div>
            </div>

            {/* ROI Metrics Calculator Calibration */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4 text-xs">
              <h2 className="text-sm font-bold text-gray-800">
                RTO Cost Parameters (Calibrates Net Cash Saved Widget)
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Avg Forward Fee</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">रू</span>
                    <input
                      type="number"
                      value={avgForwardFee}
                      onChange={(e) => setAvgForwardFee(Number(e.target.value))}
                      className="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-lg text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Avg Return Penalty</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">रू</span>
                    <input
                      type="number"
                      value={avgReturnPenalty}
                      onChange={(e) => setAvgReturnPenalty(Number(e.target.value))}
                      className="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-lg text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Avg Ad CAC per Order</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">रू</span>
                    <input
                      type="number"
                      value={avgAdSpendPerOrder}
                      onChange={(e) => setAvgAdSpendPerOrder(Number(e.target.value))}
                      className="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-lg text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Avg Packaging Cost</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">रू</span>
                    <input
                      type="number"
                      value={avgPackagingCost}
                      onChange={(e) => setAvgPackagingCost(Number(e.target.value))}
                      className="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-lg text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="p-3 bg-blue-50 rounded-xl text-blue-900 text-xs">
                Total loss per unverified RTO parcel in your store:{" "}
                <strong>
                  {formatNpr(avgForwardFee + avgReturnPenalty + avgAdSpendPerOrder + avgPackagingCost)}
                </strong>
              </div>
            </div>

            {/* Courier API Credentials */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4 text-xs">
              <h2 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                <Truck className="w-4 h-4 text-blue-700" />
                Multi-Courier API Keys (Nepal Orchestrator)
              </h2>

              <div className="space-y-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Pathao Courier API Key (Kathmandu Valley Ring Road)
                  </label>
                  <input
                    type="password"
                    value={pathaoApiKey}
                    onChange={(e) => setPathaoApiKey(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Nepal Can Move (NCM) Merchant API Key (Out-of-Valley Hubs)
                  </label>
                  <input
                    type="password"
                    value={ncmApiKey}
                    onChange={(e) => setNcmApiKey(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Upaya City Cargo Token (Bulky Valley Deliveries)
                  </label>
                  <input
                    type="password"
                    value={upayaApiKey}
                    onChange={(e) => setUpayaApiKey(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="bg-blue-700 hover:bg-blue-800 text-white font-semibold text-xs px-6 py-3 rounded-xl flex items-center gap-2 transition-colors shadow-md disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Saving…
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" /> Save Configuration
                  </>
                )}
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
