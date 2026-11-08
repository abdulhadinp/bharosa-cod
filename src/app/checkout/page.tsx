"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, ArrowRight, ShoppingBag, Search } from "lucide-react";
import Link from "next/link";

export default function CheckoutFallbackPage() {
  const router = useRouter();
  const [orderNum, setOrderNum] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = orderNum.trim().toUpperCase();
    if (cleaned) {
      router.push(`/checkout/${cleaned}`);
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-gray-200 p-6 sm:p-8 text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-700 to-emerald-500 text-white flex items-center justify-center mx-auto text-2xl font-black shadow-lg shadow-blue-600/20">
          भ
        </div>

        <div>
          <h1 className="text-xl font-black text-gray-900">भरोसा COD Checkout</h1>
          <p className="text-xs text-gray-500 mt-1">
            नेपालको सुरक्षित COD अर्डर भेरिफिकेसन पोर्टल (Verified Buyer Checkout)
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-left">
          <label className="block text-xs font-semibold text-gray-700">
            Enter Order Number (अर्डर नम्बर लेख्नुहोस्):
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={orderNum}
              onChange={(e) => setOrderNum(e.target.value)}
              placeholder="e.g. ORD-2083-0001"
              className="w-full pl-9 pr-3 py-2.5 text-xs font-mono uppercase border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-blue-700 hover:bg-blue-800 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2 transition-colors shadow-md"
          >
            Continue to Order Checkout <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="border-t border-gray-100 pt-4 text-xs text-gray-400 space-y-2">
          <div>Or quick-test with a seeded demo order:</div>
          <div className="flex flex-wrap justify-center gap-2">
            {["ORD-2083-0001", "ORD-2083-0002", "ORD-2083-0003"].map((id) => (
              <Link
                key={id}
                href={`/checkout/${id}`}
                className="text-[11px] font-mono font-semibold bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 px-2.5 py-1 rounded-lg transition-colors"
              >
                {id}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
