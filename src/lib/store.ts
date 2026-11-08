/**
 * BharosaCOD Nepal — Global State Store (Zustand)
 * Manages locale, merchant session, and order pipeline state.
 */

"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Locale } from "@/lib/nepal-localization";

// ─── TYPES ────────────────────────────────────────────────────────────────────

export interface OrderSummary {
  id: string;
  merchantId?: string;
  orderNumber: string;
  bsDate: string;
  bsDateFormatted: string;
  channel: string;
  buyerName: string;
  buyerPhone: string;
  telecomOperator: string;
  gate1Passed: boolean;
  gate2Passed: boolean;
  gate3Passed: boolean;
  buyerRiskFlag: string;
  province: string;
  district: string;
  municipality: string;
  wardNumber: number;
  toleChowk: string;
  nearestLandmark: string;
  landmarkConfidence: number;
  productTitle: string;
  quantity: number;
  totalAmountNpr: number;
  requiredDepositNpr: number;
  depositPaidNpr: number;
  netCodCollectibleNpr: number;
  paymentGateway?: string;
  gatewayTransactionId?: string;
  assignedCourier?: string;
  courierTrackingId?: string;
  courierHubDestination?: string;
  deliveryStatus: string;
  attemptCount: number;
  rescheduleNote?: string;
  reportedToConsortium?: boolean;
  createdAt: string;
}

export interface MerchantSession {
  id: string;
  storeName: string;
  storeSlug: string;
  panNumber?: string;
  phone: string;
  email: string;
  planTier: string;
  smsCredits: number;
  defaultTokenAmount?: number;
  highValueThreshold?: number;
  highValuePercent?: number;
  avgForwardFee: number;
  avgReturnPenalty: number;
  avgAdSpendPerOrder: number;
  avgPackagingCost: number;
}

interface AppState {
  locale: Locale;
  merchant: MerchantSession | null;
  orders: OrderSummary[];
  selectedOrderId: string | null;
  activeTab: string;

  // Actions
  setLocale: (locale: Locale) => void;
  setMerchant: (merchant: MerchantSession | null) => void;
  setOrders: (orders: OrderSummary[]) => void;
  updateOrder: (id: string, updates: Partial<OrderSummary>) => void;
  addOrder: (order: OrderSummary) => void;
  setSelectedOrderId: (id: string | null) => void;
  setActiveTab: (tab: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      locale: "en",
      merchant: null,
      orders: [],
      selectedOrderId: null,
      activeTab: "dashboard",

      setLocale: (locale) => set({ locale }),
      setMerchant: (merchant) => set({ merchant }),
      setOrders: (orders) => set({ orders }),
      updateOrder: (id, updates) =>
        set((state) => ({
          orders: state.orders.map((o) => (o.id === id ? { ...o, ...updates } : o)),
        })),
      addOrder: (order) =>
        set((state) => ({ orders: [order, ...state.orders] })),
      setSelectedOrderId: (selectedOrderId) => set({ selectedOrderId }),
      setActiveTab: (activeTab) => set({ activeTab }),
    }),
    {
      name: "bharosa-cod-state",
      partialize: (state) => ({ locale: state.locale, merchant: state.merchant }),
    }
  )
);

// ─── DELIVERY STATUS CONFIG ────────────────────────────────────────────────────

export const DELIVERY_STATUS_CONFIG: Record<string, {
  label: string;
  labelNp: string;
  color: string;
  bgColor: string;
  borderColor: string;
  icon: string;
}> = {
  PENDING_VERIFICATION: {
    label: "Pending Verification",
    labelNp: "प्रमाणिकरण बाँकी",
    color: "text-orange-700",
    bgColor: "bg-orange-50",
    borderColor: "border-orange-200",
    icon: "⏳",
  },
  AWAITING_DEPOSIT: {
    label: "Awaiting NPR 100 Deposit",
    labelNp: "रू १०० धरौटी बाँकी",
    color: "text-yellow-700",
    bgColor: "bg-yellow-50",
    borderColor: "border-yellow-200",
    icon: "💰",
  },
  READY_TO_DISPATCH: {
    label: "Ready to Dispatch ✓",
    labelNp: "पठाउन तयार ✓",
    color: "text-green-700",
    bgColor: "bg-green-50",
    borderColor: "border-green-200",
    icon: "✅",
  },
  DISPATCHED: {
    label: "Dispatched",
    labelNp: "पठाइसकिएको",
    color: "text-blue-700",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    icon: "🚚",
  },
  ATTEMPT_1_FAILED: {
    label: "Attempt 1 Exception",
    labelNp: "पहिलो प्रयास असफल",
    color: "text-red-600",
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
    icon: "⚠️",
  },
  RESCHEDULED: {
    label: "Rescheduled",
    labelNp: "पुनः समय तय",
    color: "text-purple-700",
    bgColor: "bg-purple-50",
    borderColor: "border-purple-200",
    icon: "🔄",
  },
  DELIVERED: {
    label: "Delivered ✓",
    labelNp: "डेलिभरी भयो ✓",
    color: "text-emerald-700",
    bgColor: "bg-emerald-50",
    borderColor: "border-emerald-200",
    icon: "📦",
  },
  RTO_RETURNED: {
    label: "RTO Returned",
    labelNp: "फिर्ता आयो",
    color: "text-gray-700",
    bgColor: "bg-gray-50",
    borderColor: "border-gray-200",
    icon: "↩️",
  },
  CANCELLED_FAKE: {
    label: "Cancelled — Fake Order",
    labelNp: "रद्द — नक्कली अर्डर",
    color: "text-red-800",
    bgColor: "bg-red-100",
    borderColor: "border-red-300",
    icon: "🚫",
  },
};

export const CHANNEL_CONFIG: Record<string, { label: string; color: string; icon: string }> = {
  FACEBOOK: { label: "Facebook", color: "text-blue-600", icon: "📘" },
  INSTAGRAM: { label: "Instagram", color: "text-pink-600", icon: "📸" },
  TIKTOK: { label: "TikTok", color: "text-black", icon: "🎵" },
  WHATSAPP: { label: "WhatsApp", color: "text-green-600", icon: "💬" },
  WEBSITE: { label: "Website", color: "text-indigo-600", icon: "🌐" },
  MANUAL: { label: "Manual", color: "text-gray-600", icon: "✍️" },
};

export const RISK_FLAG_CONFIG: Record<string, { label: string; color: string; bgColor: string; icon: string }> = {
  CLEAN: { label: "Clean", color: "text-green-700", bgColor: "bg-green-50", icon: "✅" },
  WATCHLIST: { label: "Watchlist", color: "text-yellow-700", bgColor: "bg-yellow-50", icon: "⚠️" },
  BLACKLISTED: { label: "Blacklisted", color: "text-red-700", bgColor: "bg-red-50", icon: "🚫" },
};

