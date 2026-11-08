"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/lib/store";
import Sidebar from "@/components/layout/Sidebar";
import TopBar from "@/components/layout/TopBar";
import OrderPipeline from "@/components/dashboard/OrderPipeline";

export default function OrdersPage() {
  const router = useRouter();
  const merchant = useAppStore((s) => s.merchant);
  const setOrders = useAppStore((s) => s.setOrders);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!merchant) {
      router.replace("/login");
      return;
    }

    fetch("/api/orders")
      .then((r) => r.json())
      .then((data) => {
        if (data.orders) setOrders(data.orders);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [merchant, router, setOrders]);

  if (!merchant) return null;

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-700 rounded-full animate-spin mx-auto mb-3" />
                <p className="text-sm text-gray-500">Loading orders…</p>
              </div>
            </div>
          ) : (
            <OrderPipeline />
          )}
        </main>
      </div>
    </div>
  );
}

