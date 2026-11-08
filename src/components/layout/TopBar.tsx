"use client";

import { useState, useEffect } from "react";
import { useAppStore } from "@/lib/store";
import { getT } from "@/lib/nepal-localization";
import { getCurrentBsDate, getCurrentNepalTime, getCurrentFiscalYear, type BsDate } from "@/lib/nepal-localization";
import { Globe, Bell } from "lucide-react";
import type { Locale } from "@/lib/nepal-localization";

export default function TopBar() {
  const locale = useAppStore((s) => s.locale);
  const setLocale = useAppStore((s) => s.setLocale);
  const merchant = useAppStore((s) => s.merchant);
  const t = getT(locale);

  const [bs, setBs] = useState<BsDate | null>(null);
  const [time, setTime] = useState("");
  const [fy, setFy] = useState("2083/84");

  useEffect(() => {
    setBs(getCurrentBsDate());
    setTime(getCurrentNepalTime());
    setFy(getCurrentFiscalYear());

    const timer = setInterval(() => {
      setTime(getCurrentNepalTime());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  function toggleLocale() {
    setLocale(locale === "en" ? "np" : "en" as Locale);
  }

  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center px-6 gap-4 flex-shrink-0">
      {/* B.S. Date + Nepal Time */}
      <div className="flex items-center gap-4 text-xs text-gray-500">
        <div className="flex items-center gap-1.5">
          <span className="font-medium text-gray-700">
            {bs ? (locale === "en" ? bs.formatted : bs.formattedNp) : "2083 Kartik 22"}
          </span>
          <span className="text-gray-400">B.S.</span>
        </div>
        <div className="w-px h-3 bg-gray-300" />
        <div>{time || "10:30 AM NST"}</div>
        <div className="w-px h-3 bg-gray-300" />
        <div className="text-gray-500">FY {fy} B.S.</div>
      </div>

      <div className="flex-1" />

      {/* Locale Toggle */}
      <button
        onClick={toggleLocale}
        className="flex items-center gap-1.5 text-xs font-medium text-gray-600 hover:text-blue-700 border border-gray-200 rounded-lg px-3 py-1.5 transition-colors"
      >
        <Globe className="w-3.5 h-3.5" />
        {locale === "en" ? "नेपाली" : "English"}
      </button>

      {/* SMS Credits */}
      {merchant && (
        <div className="flex items-center gap-1.5 text-xs text-gray-500 border border-gray-200 rounded-lg px-3 py-1.5">
          <span className="font-medium text-gray-700">{merchant.smsCredits}</span>
          <span>SMS Credits</span>
        </div>
      )}

      {/* Bell */}
      <button className="relative p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-50 transition-colors">
        <Bell className="w-4 h-4" />
        <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-red-500 rounded-full" />
      </button>

      {/* Avatar */}
      {merchant && (
        <div className="w-8 h-8 bg-blue-700 rounded-full flex items-center justify-center text-white text-xs font-bold">
          {merchant.storeName[0]}
        </div>
      )}
    </header>
  );
}

