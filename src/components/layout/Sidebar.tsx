"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppStore } from "@/lib/store";
import { getT } from "@/lib/nepal-localization";
import {
  LayoutDashboard, Package, ShieldAlert, CreditCard, Settings,
  LogOut, ShieldCheck, Zap,
} from "lucide-react";

const NAV_ITEMS = [
  { key: "dashboard", href: "/dashboard", icon: LayoutDashboard },
  { key: "orders", href: "/orders", icon: Package },
  { key: "blacklist", href: "/blacklist", icon: ShieldAlert },
  { key: "billing", href: "/billing", icon: CreditCard },
  { key: "settings", href: "/settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const locale = useAppStore((s) => s.locale);
  const merchant = useAppStore((s) => s.merchant);
  const setMerchant = useAppStore((s) => s.setMerchant);
  const t = getT(locale);

  const labelMap: Record<string, string> = {
    dashboard: t("dashboard"),
    orders: t("orders"),
    blacklist: t("blacklist"),
    billing: t("billing"),
    settings: t("settings"),
  };

  return (
    <aside className="w-60 bg-blue-950 text-white flex flex-col h-full border-r border-blue-900 flex-shrink-0">
      {/* Logo */}
      <div className="px-4 py-5 border-b border-blue-900">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-bold text-sm leading-tight">भरोसा COD</div>
            <div className="text-blue-400 text-xs">Nepal COD Shield</div>
          </div>
        </div>
      </div>

      {/* Store info */}
      {merchant && (
        <div className="px-4 py-3 border-b border-blue-900">
          <div className="text-xs text-blue-400 uppercase tracking-wider mb-1">Store</div>
          <div className="text-sm font-medium text-white leading-tight truncate">{merchant.storeName}</div>
          <div className="flex items-center gap-1.5 mt-1.5">
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
              merchant.planTier === "ENTERPRISE"
                ? "bg-purple-500/20 text-purple-300"
                : merchant.planTier === "GROWTH"
                ? "bg-blue-500/20 text-blue-300"
                : "bg-gray-500/20 text-gray-300"
            }`}>
              {merchant.planTier}
            </span>
            <span className="text-xs text-blue-400">
              <Zap className="w-3 h-3 inline mr-0.5" />
              {merchant.smsCredits} SMS
            </span>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ key, href, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={key}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? "bg-blue-700 text-white"
                  : "text-blue-300 hover:bg-blue-900 hover:text-white"
              }`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {labelMap[key]}
            </Link>
          );
        })}
      </nav>

      {/* Bottom: Buyer checkout simulator link */}
      <div className="px-3 pb-3 space-y-1 border-t border-blue-900 pt-3">
        <Link
          href="/checkout"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-emerald-300 hover:bg-blue-900 hover:text-white transition-colors"
        >
          <Package className="w-4 h-4 flex-shrink-0" />
          Buyer Checkout Demo
        </Link>

        <button
          onClick={() => setMerchant(null)}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-blue-400 hover:bg-blue-900 hover:text-white transition-colors"
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          {t("logout")}
        </button>
      </div>
    </aside>
  );
}

