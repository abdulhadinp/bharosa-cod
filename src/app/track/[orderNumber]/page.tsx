"use client";

import { Suspense, useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { formatNpr } from "@/lib/nepal-localization";
import {
  ShieldCheck, Truck, Package, CheckCircle2, Clock, MapPin,
  Phone, MessageCircle, AlertCircle, RefreshCw, ArrowLeft
} from "lucide-react";

const MILESTONES = [
  { key: "PENDING_VERIFICATION", label: "Order Created", labelNp: "अर्डर प्राप्त भयो", desc: "Awaiting phone & address check" },
  { key: "AWAITING_DEPOSIT", label: "Pre-Deposit Pending", labelNp: "धरौटी भुक्तानी बाँकी", desc: "Awaiting रू 100 confirmation" },
  { key: "READY_TO_DISPATCH", label: "100% Verified", labelNp: "प्रमाणिकरण सम्पन्न", desc: "Parcel packed & labeled for dispatch" },
  { key: "DISPATCHED", label: "Dispatched to Courier", labelNp: "कुरियरमा पठाइयो", desc: "Handed over to courier hub" },
  { key: "DELIVERED", label: "Delivered & COD Settled", labelNp: "डेलिभरी सम्पन्न", desc: "Delivered to recipient" },
];

function TrackContent() {
  const params = useParams();
  const orderNumber = params?.orderNumber as string;

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderNumber) return;
    fetch(`/api/track/${orderNumber}`)
      .then((r) => r.json())
      .then((data) => {
        if (!data.error) setOrder(data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [orderNumber]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="text-center text-sm text-gray-500">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-700 mb-2" />
          Fetching live tracking details…
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 text-center max-w-sm shadow-xl border border-gray-200">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h1 className="text-lg font-bold text-gray-800">Order Not Found</h1>
          <p className="text-xs text-gray-500 mt-1">
            Tracking code <span className="font-mono font-bold">{orderNumber}</span> was not found. Please verify your order number.
          </p>
        </div>
      </div>
    );
  }

  const isDelivered = order.deliveryStatus === "DELIVERED";
  const isDispatched = order.deliveryStatus === "DISPATCHED" || isDelivered;
  const isReady = order.deliveryStatus === "READY_TO_DISPATCH" || isDispatched;

  const whatsappStoreUrl = `https://wa.me/977${order.storePhone}?text=${encodeURIComponent(
    `नमस्ते! मेरो अर्डर ${order.orderNumber} को बारेमा केही सोध्नु थियो।`
  )}`;

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-3 sm:p-6">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-gray-200 overflow-hidden flex flex-col">
        {/* Banner */}
        <div className="bg-blue-950 text-white p-5 text-center relative">
          <div className="flex items-center justify-center gap-1.5 mb-1">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <span className="font-bold text-sm tracking-tight">भरोसा COD</span>
            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 px-2 py-0.5 rounded-full font-semibold">
              VERIFIED SHIPMENT
            </span>
          </div>
          <div className="text-lg font-mono font-black tracking-wider">{order.orderNumber}</div>
          <div className="text-[11px] text-blue-300 mt-0.5">
            Store: {order.storeName} • {order.bsDateFormatted} B.S.
          </div>
        </div>

        {/* Live Status Timeline */}
        <div className="p-5 space-y-4 text-xs">
          {/* Collect at door Callout Box */}
          <div className="p-4 bg-emerald-50 border-2 border-emerald-300 rounded-2xl flex items-center justify-between">
            <div>
              <div className="text-[10px] font-black uppercase tracking-wider text-emerald-800">
                CASH TO PAY RIDER (ढोकामा तिर्नुपर्ने)
              </div>
              <div className="text-xs text-gray-600">
                Total {formatNpr(order.totalAmountNpr)} - {formatNpr(order.depositPaidNpr)} Token Paid
              </div>
            </div>
            <div className="text-xl font-black text-emerald-900">
              {formatNpr(order.netCodCollectibleNpr)}
            </div>
          </div>

          {/* Delivery Details */}
          <div className="p-3.5 bg-gray-50 border border-gray-200 rounded-2xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-gray-600">Recipient:</span>
              <span className="font-bold text-gray-800">{order.buyerName}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-gray-600">Contact:</span>
              <span className="font-mono text-gray-800">{order.maskedPhone}</span>
            </div>
            <div className="flex items-start justify-between">
              <span className="font-semibold text-gray-600">Destination:</span>
              <span className="text-right font-medium text-gray-800 max-w-[200px]">{order.destination}</span>
            </div>
            <div className="p-2 bg-yellow-100/70 border border-yellow-300 rounded-xl text-[11px] text-gray-800 flex items-start gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-yellow-700 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Landmark for Rider: </span>
                <span>{order.nearestLandmark}</span>
              </div>
            </div>
          </div>

          {/* Courier Details */}
          {order.assignedCourier && (
            <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-2xl flex items-center justify-between">
              <div>
                <div className="text-[10px] font-bold text-blue-900 uppercase">Assigned Courier</div>
                <div className="font-black text-sm text-blue-950">{order.assignedCourier}</div>
                {order.courierTrackingId && (
                  <div className="text-[10px] font-mono text-blue-700">Track: {order.courierTrackingId}</div>
                )}
              </div>
              <div className="text-right text-[11px]">
                <div className="text-gray-500">Hub:</div>
                <div className="font-bold text-gray-800">{order.courierHubDestination || "Kathmandu Hub"}</div>
              </div>
            </div>
          )}

          {/* Milestone Step Progress */}
          <div>
            <div className="text-[11px] font-bold text-gray-800 mb-3 uppercase tracking-wider">
              Shipment Progress
            </div>

            <div className="space-y-3 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-200">
              {/* Step 1 */}
              <div className="flex items-start gap-3 relative">
                <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-xs z-10">
                  ✓
                </div>
                <div>
                  <div className="font-bold text-gray-800">Phone & Landmark Verified</div>
                  <div className="text-[10px] text-gray-500">Passed Gate 1 & Gate 2 Address Sanitization</div>
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex items-start gap-3 relative">
                <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-xs z-10">
                  ✓
                </div>
                <div>
                  <div className="font-bold text-gray-800">रू {order.depositPaidNpr} Pre-Deposit Received</div>
                  <div className="text-[10px] text-gray-500">
                    Confirmed via {order.paymentGateway || "eSewa"} (Deducted from door balance)
                  </div>
                </div>
              </div>

              {/* Step 3 */}
              <div className="flex items-start gap-3 relative">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs z-10 ${
                  isDispatched ? "bg-emerald-500 text-white" : isReady ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-400"
                }`}>
                  {isDispatched ? "✓" : "3"}
                </div>
                <div>
                  <div className="font-bold text-gray-800">
                    {isDispatched ? "Dispatched to Courier Hub" : "Ready for Dispatch"}
                  </div>
                  <div className="text-[10px] text-gray-500">
                    {order.assignedCourier ? `Routed to ${order.assignedCourier}` : "Auto-routing optimal courier"}
                  </div>
                </div>
              </div>

              {/* Step 4 */}
              <div className="flex items-start gap-3 relative">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs z-10 ${
                  isDelivered ? "bg-emerald-500 text-white" : "bg-gray-200 text-gray-400"
                }`}>
                  {isDelivered ? "✓" : "4"}
                </div>
                <div>
                  <div className="font-bold text-gray-800">
                    {isDelivered ? "Delivered & COD Collected" : "Out for Doorstep Delivery"}
                  </div>
                  <div className="text-[10px] text-gray-500">
                    Rider will call {order.maskedPhone} upon arrival
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* WhatsApp Merchant Support */}
          <div className="pt-2">
            <a
              href={whatsappStoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2 text-xs transition-colors shadow-sm"
            >
              <MessageCircle className="w-4 h-4" />
              Need Help? WhatsApp {order.storeName}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
          <div className="text-center text-sm text-gray-500">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-700 mb-2" />
            Loading live shipment tracker…
          </div>
        </div>
      }
    >
      <TrackContent />
    </Suspense>
  );
}

