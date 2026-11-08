"use client";

import { useState, useEffect } from "react";
import Sidebar from "@/components/layout/Sidebar";
import TopBar from "@/components/layout/TopBar";
import {
  ShieldAlert, Search, AlertTriangle, CheckCircle2, UserX,
  Plus, Phone, Calendar, ExternalLink, RefreshCw, FileText,
  Trash2, RotateCcw
} from "lucide-react";

interface ConsortiumProfileData {
  id: string;
  phone: string;
  telecomOperator: string;
  totalOrders: number;
  successfulOrders: number;
  rtoRefusalCount: number;
  isBlacklisted: boolean;
  riskScore: number;
  lastRtoReason?: string | null;
  updatedAt: string;
}

export default function BlacklistPage() {
  const [profiles, setProfiles] = useState<ConsortiumProfileData[]>([]);
  const [filter, setFilter] = useState<"ALL" | "BLACKLISTED" | "WATCHLIST" | "CLEAN">("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Search single phone
  const [searchPhone, setSearchPhone] = useState("");
  const [singleResult, setSingleResult] = useState<ConsortiumProfileData | null>(null);
  const [searchingPhone, setSearchingPhone] = useState(false);
  const [searched, setSearched] = useState(false);

  // New report modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newPhone, setNewPhone] = useState("");
  const [newReason, setNewReason] = useState("");
  const [newOrderNo, setNewOrderNo] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Remove / Un-blacklist states
  const [phoneToRemove, setPhoneToRemove] = useState<string | null>(null);
  const [removing, setRemoving] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchProfiles(filter);
  }, [filter]);

  async function fetchProfiles(riskFilter: string) {
    setLoading(true);
    try {
      const res = await fetch(`/api/consortium?risk=${riskFilter}`, { method: "PUT" });
      const data = await res.json();
      if (data.profiles) setProfiles(data.profiles);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirmRemove() {
    if (!phoneToRemove) return;
    setRemoving(true);
    try {
      const res = await fetch(`/api/consortium?phone=${phoneToRemove}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setToastMessage(`✓ ${phoneToRemove} लाई सफलतापूर्वक ठगी सूचीबाट हटाइयो र Clean बनाइयो। (Removed from Fraud Consortium)`);
        setTimeout(() => setToastMessage(null), 5000);

        if (singleResult?.phone === phoneToRemove) {
          setSingleResult(null);
          setSearched(false);
        }

        setPhoneToRemove(null);
        await fetchProfiles(filter);
      } else {
        const errData = await res.json();
        alert(errData.error || "Failed to remove phone from fraud list");
      }
    } catch (err) {
      console.error(err);
      alert("Network error while removing phone");
    } finally {
      setRemoving(false);
    }
  }

  async function handleSearchPhone(e: React.FormEvent) {
    e.preventDefault();
    if (!searchPhone.trim()) return;
    setSearchingPhone(true);
    setSearched(true);
    try {
      const res = await fetch(`/api/consortium?phone=${searchPhone.trim()}`);
      const data = await res.json();
      setSingleResult(data.profile);
    } catch {
      setSingleResult(null);
    } finally {
      setSearchingPhone(false);
    }
  }

  async function handleAddReport(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/consortium", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buyerPhone: newPhone.trim(),
          reportedByMerchantId: "cmw7fk55j0000pmczrb07tljh",
          orderNumber: newOrderNo.trim() || `ORD-REF-${Date.now()}`,
          rtoReason: newReason.trim(),
          photoProofUrl: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400",
        }),
      });
      if (res.ok) {
        setShowAddModal(false);
        setNewPhone("");
        setNewReason("");
        setNewOrderNo("");
        fetchProfiles(filter);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  }

  const filteredList = profiles.filter((p) => {
    if (!search.trim()) return true;
    return p.phone.includes(search.trim()) || (p.lastRtoReason && p.lastRtoReason.toLowerCase().includes(search.toLowerCase()));
  });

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
                <ShieldAlert className="w-6 h-6 text-red-600" />
                <h1 className="text-xl font-bold text-gray-800">
                  Consortium Blacklist & Fraud Shield
                </h1>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Shared threat intelligence across 50,000+ social commerce merchants in Nepal.
              </p>
            </div>

            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              Report Malicious Buyer
            </button>
          </div>

          {/* Toast Notification Banner */}
          {toastMessage && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center justify-between font-semibold shadow-xs">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{toastMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => setToastMessage(null)}
                className="text-emerald-700 hover:text-emerald-900 text-sm ml-2 font-bold"
              >
                ×
              </button>
            </div>
          )}

          {/* Quick Phone Lookup Card */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-800 mb-2">Live Buyer Phone Check</h2>
            <p className="text-xs text-gray-500 mb-3">
              Type any 10-digit Nepali mobile number to instantly query the consortium database before dispatch.
            </p>

            <form onSubmit={handleSearchPhone} className="flex gap-2 max-w-md">
              <div className="relative flex-1">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="tel"
                  value={searchPhone}
                  onChange={(e) => setSearchPhone(e.target.value)}
                  placeholder="98XXXXXXXX"
                  className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 font-mono"
                  maxLength={10}
                />
              </div>
              <button
                type="submit"
                disabled={searchingPhone || searchPhone.length !== 10}
                className="bg-slate-800 hover:bg-slate-900 disabled:bg-gray-300 text-white text-xs font-semibold px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors"
              >
                {searchingPhone ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                Check Risk Score
              </button>
            </form>

            {searched && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                {singleResult ? (
                  <div className={`p-4 rounded-xl border text-xs flex items-center justify-between ${
                    singleResult.isBlacklisted
                      ? "bg-red-50 border-red-200 text-red-800"
                      : singleResult.rtoRefusalCount > 0
                      ? "bg-yellow-50 border-yellow-200 text-yellow-800"
                      : "bg-green-50 border-green-200 text-green-800"
                  }`}>
                    <div>
                      <div className="font-bold text-sm flex items-center gap-2">
                        <span>{singleResult.phone} ({singleResult.telecomOperator})</span>
                        <span className="text-xs px-2 py-0.5 rounded-full font-semibold uppercase">
                          {singleResult.isBlacklisted ? "🚫 BLACKLISTED" : singleResult.rtoRefusalCount > 0 ? "⚠️ WATCHLIST" : "✅ CLEAN"}
                        </span>
                      </div>
                      <div className="mt-1 space-x-3 text-xs">
                        <span>Risk Score: <strong>{singleResult.riskScore}/100</strong></span>
                        <span>RTO Refusals: <strong>{singleResult.rtoRefusalCount}</strong></span>
                        <span>Total Orders: <strong>{singleResult.totalOrders}</strong></span>
                      </div>
                      {singleResult.lastRtoReason && (
                        <div className="mt-1 text-[11px] italic">
                          Last Refusal: &ldquo;{singleResult.lastRtoReason}&rdquo;
                        </div>
                      )}
                    </div>

                    <div className="text-right flex flex-col items-end gap-2">
                      <div>
                        <div className="font-bold text-xs uppercase tracking-wider">Required Rule</div>
                        <div className="text-xs font-semibold mt-0.5">
                          {singleResult.isBlacklisted
                            ? "100% Prepayment Required"
                            : singleResult.rtoRefusalCount > 0
                            ? "15% Advance Deposit Required"
                            : "Standard रू 100 Token Deposit"}
                        </div>
                      </div>

                      {(singleResult.isBlacklisted || singleResult.rtoRefusalCount > 0) && (
                        <button
                          type="button"
                          onClick={() => setPhoneToRemove(singleResult.phone)}
                          className="inline-flex items-center gap-1.5 px-3 py-1 bg-white hover:bg-rose-50 text-rose-700 border border-rose-300 font-bold rounded-lg text-xs shadow-xs transition-colors"
                        >
                          <RotateCcw className="w-3.5 h-3.5 text-rose-600" />
                          <span>हटाउनुहोस् (Remove from Blacklist)</span>
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-green-800 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
                    <span>Number is clean! No RTO refusals reported across the merchant network.</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Profiles Table */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between gap-4">
              {/* Filter Tabs */}
              <div className="flex gap-1.5 text-xs">
                {(["ALL", "BLACKLISTED", "WATCHLIST", "CLEAN"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setFilter(tab)}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                      filter === tab
                        ? "bg-slate-800 text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Search in list */}
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search phone or reason…"
                  className="w-full pl-8 pr-3 py-1.5 text-xs border border-gray-200 rounded-lg focus:ring-2 focus:ring-slate-500"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 text-left">
                    <th className="px-4 py-3 font-semibold uppercase">Phone & Operator</th>
                    <th className="px-4 py-3 font-semibold uppercase">Risk Tier</th>
                    <th className="px-4 py-3 font-semibold uppercase">Risk Score</th>
                    <th className="px-4 py-3 font-semibold uppercase">RTO Refusals</th>
                    <th className="px-4 py-3 font-semibold uppercase">Success Rate</th>
                    <th className="px-4 py-3 font-semibold uppercase">Last Refusal Reason</th>
                    <th className="px-4 py-3 font-semibold uppercase text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="text-center py-8 text-gray-400">
                        <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-1 text-gray-400" />
                        Loading database…
                      </td>
                    </tr>
                  ) : filteredList.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-8 text-gray-400">
                        No profiles found
                      </td>
                    </tr>
                  ) : (
                    filteredList.map((p) => (
                      <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 font-mono font-medium text-gray-800">
                          {p.phone}
                          <span className="ml-1.5 text-[10px] text-gray-400 font-sans">({p.telecomOperator})</span>
                        </td>
                        <td className="px-4 py-3">
                          {p.isBlacklisted ? (
                            <span className="bg-red-50 text-red-700 border border-red-200 px-2 py-0.5 rounded-full font-semibold text-[10px]">
                              🚫 BLACKLISTED
                            </span>
                          ) : p.rtoRefusalCount > 0 ? (
                            <span className="bg-yellow-50 text-yellow-700 border border-yellow-200 px-2 py-0.5 rounded-full font-semibold text-[10px]">
                              ⚠️ WATCHLIST
                            </span>
                          ) : (
                            <span className="bg-green-50 text-green-700 border border-green-200 px-2 py-0.5 rounded-full font-semibold text-[10px]">
                              ✅ CLEAN
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-semibold">
                          <div className="flex items-center gap-1.5">
                            <span>{p.riskScore}/100</span>
                            <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                              <div
                                className={`h-full ${p.riskScore >= 70 ? "bg-red-500" : p.riskScore >= 30 ? "bg-yellow-500" : "bg-green-500"}`}
                                style={{ width: `${p.riskScore}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-semibold text-red-600">
                          {p.rtoRefusalCount}
                        </td>
                        <td className="px-4 py-3 text-gray-600">
                          {p.totalOrders > 0
                            ? `${Math.round((p.successfulOrders / p.totalOrders) * 100)}% (${p.successfulOrders}/${p.totalOrders})`
                            : "0%"}
                        </td>
                        <td className="px-4 py-3 text-gray-500 max-w-xs truncate">
                          {p.lastRtoReason || "—"}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setPhoneToRemove(p.phone)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:text-rose-900 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors shadow-xs"
                            title="Remove from Fraud Shield"
                          >
                            <Trash2 className="w-3 h-3 text-rose-600" />
                            <span>Remove</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {/* Add Report Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-base font-bold text-gray-800 mb-1 flex items-center gap-2">
              <UserX className="w-5 h-5 text-red-600" />
              Report Malicious COD Refusal
            </h3>
            <p className="text-xs text-gray-500 mb-4">
              Reporting a phone adds them to the consortium watchlist. Two reports permanently blacklist them across Nepal.
            </p>

            <form onSubmit={handleAddReport} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Buyer Mobile Number (10 digits)</label>
                <input
                  type="tel"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="98XXXXXXXX"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs font-mono"
                  maxLength={10}
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Order Reference Number</label>
                <input
                  type="text"
                  value={newOrderNo}
                  onChange={(e) => setNewOrderNo(e.target.value)}
                  placeholder="e.g. ORD-2083-0005"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Refusal Reason</label>
                <textarea
                  value={newReason}
                  onChange={(e) => setNewReason(e.target.value)}
                  placeholder="e.g. Customer ordered, rider called 4 times, customer refused at door claiming they never ordered."
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-xs"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || newPhone.length !== 10}
                  className="bg-red-600 hover:bg-red-700 text-white font-semibold px-4 py-2 rounded-lg disabled:opacity-50"
                >
                  {submitting ? "Submitting…" : "Submit Report"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Remove / Un-blacklist Confirmation Modal */}
      {phoneToRemove && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-100">
            <div className="flex items-center gap-2 text-rose-600 font-bold text-base mb-2">
              <AlertTriangle className="w-5 h-5 text-rose-600" />
              Remove Number from Fraud Consortium?
            </div>
            <p className="text-xs text-gray-600 mb-4 leading-relaxed">
              के तपाईं <strong className="font-mono text-gray-900 font-bold">{phoneToRemove}</strong> लाई ठगी सूची (Consortium Blacklist) बाट हटाउन चाहनुहुन्छ?
              <br /><br />
              This will permanently delete all RTO refusal reports and restore this customer to <strong>CLEAN</strong> status across Nepal so they can place normal orders with the standard रू 100 token deposit.
            </p>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPhoneToRemove(null)}
                disabled={removing}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 text-xs font-semibold"
              >
                रद्द गर्नुहोस् (Cancel)
              </button>
              <button
                type="button"
                onClick={handleConfirmRemove}
                disabled={removing}
                className="bg-rose-600 hover:bg-rose-700 text-white font-semibold px-4 py-2 rounded-lg text-xs flex items-center gap-1.5 transition-colors shadow-sm disabled:opacity-50"
              >
                {removing ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    हटाउँदैछ…
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    हटाउनुहोस् (Yes, Remove)
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

