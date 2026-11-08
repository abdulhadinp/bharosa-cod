"use client";

import { Suspense, useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { formatNpr } from "@/lib/nepal-localization";
import {
  Truck, Clock, MapPin, Phone, CheckCircle2, AlertCircle,
  RefreshCw, ArrowRight
} from "lucide-react";

const TIME_SLOTS = [
  "Today: 12:00 PM – 2:00 PM",
  "Today: 2:00 PM – 4:00 PM",
  "Today: 4:00 PM – 6:00 PM",
  "Tomorrow: 10:00 AM – 1:00 PM",
  "Tomorrow: 2:00 PM – 5:00 PM",
];

function RescheduleContent() {
  const params = useParams();
  const id = params?.id as string;

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSlot, setSelectedSlot] = useState(TIME_SLOTS[1]);
  const [alternatePhone, setAlternatePhone] = useState("");
  const [alternateLandmark, setAlternateLandmark] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/orders/${id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.order) {
          setOrder(d.order);
          setAlternateLandmark(d.order.nearestLandmark || "");
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  async function handleConfirmReschedule(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`/api/orders/${id}/reschedule`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rescheduleTimeSlot: selectedSlot,
          alternatePhone: alternatePhone.trim() || undefined,
          alternateLandmark: alternateLandmark.trim() || undefined,
        }),
      });

      if (res.ok) {
        setSuccess(true);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="text-center text-sm text-gray-500">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-700 mb-2" />
          Loading delivery details…
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl p-6 text-center max-w-sm shadow">
          <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-2" />
          <h2 className="font-bold text-gray-800">Order Not Found</h2>
          <p className="text-xs text-gray-500 mt-1">This delivery link may have expired or is invalid.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-3 sm:p-6">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-gray-200 overflow-hidden flex flex-col">
        {/* Banner */}
        <div className="bg-gradient-to-r from-orange-600 to-amber-600 text-white p-5 text-center">
          <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-2 border border-white/20">
            <Truck className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-lg font-bold">Delivery Missed — Reschedule Now</h1>
          <p className="text-xs text-orange-100 mt-0.5">
            हाम्रो कुरियर दाइ आइपुग्नुभएको थियो तर सम्पर्क हुन सकेन।
          </p>
        </div>

        {success ? (
          <div className="p-6 text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h2 className="text-base font-bold text-gray-800">Delivery Rescheduled!</h2>
            <p className="text-xs text-gray-500">
              The rider in <strong className="text-gray-700">{order.municipality}</strong> has been notified to re-attempt during your chosen slot:
            </p>
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl font-bold text-xs text-blue-900">
              ⏰ {selectedSlot}
            </div>
            <p className="text-[11px] text-gray-400">
              Please keep your phone ({order.buyerPhone}) reachable. The remaining balance to collect is {formatNpr(order.netCodCollectibleNpr)}.
            </p>
          </div>
        ) : (
          <form onSubmit={handleConfirmReschedule} className="p-5 space-y-4 text-xs">
            {/* Order summary box */}
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
              <div className="flex justify-between">
                <span className="text-gray-500">Order:</span>
                <span className="font-bold text-gray-800 font-mono">{order.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Recipient:</span>
                <span className="font-semibold text-gray-700">{order.buyerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Delivery Address:</span>
                <span className="font-semibold text-gray-700 truncate max-w-[180px]">
                  Ward {order.wardNumber}, {order.toleChowk}
                </span>
              </div>
              <div className="flex justify-between pt-1 border-t border-gray-200 font-bold text-blue-900">
                <span>COD to pay rider:</span>
                <span>{formatNpr(order.netCodCollectibleNpr)}</span>
              </div>
            </div>

            {/* Time Slot Picker */}
            <div>
              <label className="block font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-blue-700" />
                Select Preferred Delivery Time Slot
              </label>
              <div className="space-y-1.5">
                {TIME_SLOTS.map((slot) => (
                  <label
                    key={slot}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer transition-all ${
                      selectedSlot === slot
                        ? "bg-blue-50 border-blue-600 text-blue-900 font-semibold"
                        : "border-gray-200 hover:bg-gray-50 text-gray-700"
                    }`}
                  >
                    <input
                      type="radio"
                      name="slot"
                      value={slot}
                      checked={selectedSlot === slot}
                      onChange={() => setSelectedSlot(slot)}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span>{slot}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Alternate phone */}
            <div>
              <label className="block font-semibold text-gray-700 mb-1 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-blue-700" />
                Alternate Phone Number (Optional)
              </label>
              <input
                type="tel"
                value={alternatePhone}
                onChange={(e) => setAlternatePhone(e.target.value)}
                placeholder="Family member or colleague phone"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs font-mono"
                maxLength={10}
              />
            </div>

            {/* Updated landmark */}
            <div>
              <label className="block font-semibold text-gray-700 mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-blue-700" />
                More Detailed Landmark for Courier
              </label>
              <textarea
                value={alternateLandmark}
                onChange={(e) => setAlternateLandmark(e.target.value)}
                placeholder="e.g. Near Big Mart, white gate opposite Ganesh Mandir"
                rows={2}
                className="w-full border border-gray-300 rounded-lg p-2.5 text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-1.5 text-xs shadow-md"
            >
              {submitting ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Updating Hub…
                </>
              ) : (
                <>
                  Confirm Attempt 2 Delivery Window <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function ReschedulePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
          <div className="text-center text-sm text-gray-500">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-700 mb-2" />
            Loading…
          </div>
        </div>
      }
    >
      <RescheduleContent />
    </Suspense>
  );
}
