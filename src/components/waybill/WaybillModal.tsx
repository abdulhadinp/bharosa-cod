"use client";

import { useState, useEffect } from "react";
import { useAppStore } from "@/lib/store";
import type { OrderSummary } from "@/lib/store";
import { formatNpr } from "@/lib/nepal-localization";
import { generateWaybillQrDataUrl } from "@/lib/payment-signatures";
import { X, Printer, ShieldCheck, MapPin, Phone, Building2, QrCode } from "lucide-react";

interface WaybillModalProps {
  order: OrderSummary;
  onClose: () => void;
}

export default function WaybillModal({ order, onClose }: WaybillModalProps) {
  const merchant = useAppStore((s) => s.merchant);
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");
  const [printFormat, setPrintFormat] = useState<"80mm" | "A6">("80mm");

  useEffect(() => {
    // Generate real QR code linking to tracking / IRD verification
    const trackingUrl = `https://bharosacod.com.np/track/${order.orderNumber}`;
    generateWaybillQrDataUrl(trackingUrl)
      .then(setQrCodeUrl)
      .catch(console.error);
  }, [order.orderNumber]);

  function handlePrint() {
    window.print();
  }

  const barcodeNumber = order.courierTrackingId || `BC-${order.orderNumber.replace("ORD-", "")}`;

  return (
    <div className="fixed inset-0 z-60 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className={`bg-white rounded-2xl shadow-2xl w-full overflow-hidden my-4 transition-all ${
        printFormat === "A6" ? "max-w-lg" : "max-w-md"
      }`}>
        {/* Modal Controls (Hidden in print) */}
        <div className="print:hidden bg-slate-900 text-white px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Printer className="w-4 h-4 text-emerald-400" />
            <span className="text-sm font-semibold">Thermal Shipping Waybill</span>
          </div>

          <div className="flex items-center gap-2">
            {/* Format toggle */}
            <div className="flex bg-slate-800 rounded-lg p-0.5 text-xs font-medium">
              <button
                onClick={() => setPrintFormat("80mm")}
                className={`px-2 py-1 rounded-md transition-all ${
                  printFormat === "80mm" ? "bg-blue-600 text-white" : "text-gray-300 hover:text-white"
                }`}
              >
                80mm Roll
              </button>
              <button
                onClick={() => setPrintFormat("A6")}
                className={`px-2 py-1 rounded-md transition-all ${
                  printFormat === "A6" ? "bg-blue-600 text-white" : "text-gray-300 hover:text-white"
                }`}
              >
                A6 Sheet
              </button>
            </div>

            <button
              onClick={handlePrint}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Printer className="w-3.5 h-3.5" />
              Print
            </button>
            <button onClick={onClose} className="text-gray-400 hover:text-white p-1 rounded-lg">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ─── THERMAL LABEL CONTAINER ────────────────────────────────────── */}
        <div id="thermal-waybill" className="p-6 bg-white text-black font-sans text-xs space-y-3">
          {/* Header */}
          <div className="border-b-2 border-black pb-2 text-center">
            <div className="flex items-center justify-center gap-1.5 text-base font-black tracking-tight">
              <span>भरोसा COD</span>
              <span className="text-[10px] font-black bg-black text-white px-1.5 py-0.5 rounded">
                VERIFIED
              </span>
            </div>
            <div className="text-[10px] uppercase font-bold tracking-wider mt-0.5">
              Omnichannel Courier Waybill & Dispatch Label
            </div>
            <div className="flex justify-between items-center text-[10px] mt-1 text-gray-700">
              <span>Date: {order.bsDateFormatted} B.S.</span>
              <span>Hub: {order.courierHubDestination || "KTM Valley Dispatch"}</span>
            </div>
          </div>

          {/* Barcode & Real Scannable QR Code */}
          <div className="flex items-center justify-between border border-black rounded p-2 bg-gray-50">
            <div className="text-left">
              <div className="text-xs font-mono font-black tracking-wider text-black">{order.orderNumber}</div>
              {/* Barcode bars */}
              <div className="flex items-center gap-[2px] h-7 my-1">
                {[3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5, 8, 9, 7, 9, 3, 2, 3, 8, 4, 6, 2, 6, 4, 3, 3, 8, 3, 2, 7, 9, 5].map((w, i) => (
                  <div key={i} className="bg-black h-full" style={{ width: `${(w % 3) + 1}px` }} />
                ))}
              </div>
              <div className="text-[9px] font-mono text-gray-600">
                Track: {barcodeNumber}
              </div>
            </div>

            {/* Real QR Code */}
            {qrCodeUrl && (
              <div className="text-center pl-2 border-l border-gray-300">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qrCodeUrl} alt="Waybill QR Code" className="w-16 h-16 mx-auto" />
                <span className="text-[8px] text-gray-500 font-mono">Scan for Portal</span>
              </div>
            )}
          </div>

          {/* Courier Routing Callout */}
          <div className="bg-black text-white p-2 rounded flex justify-between items-center">
            <div>
              <div className="text-[9px] uppercase tracking-wider font-semibold text-gray-300">Assigned Courier</div>
              <div className="text-sm font-black tracking-wide">{order.assignedCourier || "PATHAO COURIER"}</div>
            </div>
            <div className="text-right">
              <div className="text-[9px] uppercase tracking-wider text-gray-300">Destination Hub</div>
              <div className="text-xs font-black">{order.district?.toUpperCase()}</div>
            </div>
          </div>

          {/* Deliver To (Buyer) */}
          <div className="border border-black rounded p-2.5 space-y-1">
            <div className="text-[9px] uppercase font-black tracking-wider text-gray-600">
              Deliver To (पाउने व्यक्ति)
            </div>
            <div className="text-sm font-black">{order.buyerName}</div>
            <div className="font-mono font-bold text-xs">📞 {order.buyerPhone}</div>
            <div className="text-[11px] leading-tight font-medium">
              Ward No. <span className="font-bold underline">{order.wardNumber}</span>, {order.toleChowk}
            </div>
            <div className="text-[11px] font-bold text-gray-800">
              {order.municipality}, {order.district}, {order.province}
            </div>

            {/* BOLD HIGH-CONTRAST LANDMARK BOX */}
            <div className="mt-2 p-2 bg-yellow-200 border-2 border-black rounded shadow-sm">
              <div className="text-[9px] font-black uppercase tracking-wider text-black flex items-center gap-1">
                <MapPin className="w-3 h-3 fill-black text-yellow-200" />
                NEAREST LANDMARK (नजिकको लँडमार्क — यहाँ पुर्याउने)
              </div>
              <div className="text-xs font-black text-black mt-0.5 leading-snug">
                {order.nearestLandmark || "Near Main Chowk / Ward Office"}
              </div>
            </div>
          </div>

          {/* Product Description */}
          <div className="border border-gray-300 rounded p-2 text-[11px] flex justify-between items-center bg-gray-50">
            <div>
              <span className="font-bold">{order.productTitle}</span>
              <span className="text-gray-600 ml-1">× {order.quantity}</span>
            </div>
            <div className="font-mono text-xs font-bold">{formatNpr(order.totalAmountNpr)}</div>
          </div>

          {/* FINANCIAL COD LEDGER BOX */}
          <div className="border-2 border-black rounded p-2.5 space-y-1 bg-gray-50">
            <div className="flex justify-between text-[11px]">
              <span>Total Item & Shipping:</span>
              <span className="font-bold">{formatNpr(order.totalAmountNpr)}</span>
            </div>
            <div className="flex justify-between text-[11px] text-green-700 font-semibold">
              <span>Less: Pre-Deposit Paid (Gate 3):</span>
              <span>-{formatNpr(order.depositPaidNpr)}</span>
            </div>
            <div className="border-t-2 border-black pt-1.5 flex justify-between items-center">
              <div>
                <div className="text-[9px] uppercase font-black text-red-700">
                  COLLECT AT DOOR (ढोकामा लिने)
                </div>
                <div className="text-xs font-bold text-gray-700">Cash on Delivery</div>
              </div>
              <div className="text-base font-black text-black">
                {formatNpr(order.netCodCollectibleNpr)}
              </div>
            </div>
          </div>

          {/* Seller IRD PAN & Details */}
          <div className="border-t border-gray-300 pt-2 text-[10px] text-gray-600 space-y-0.5">
            <div className="flex justify-between">
              <span className="font-bold">{merchant?.storeName || "Kathmandu Urban Wear & Gadgets"}</span>
              <span className="font-mono font-bold">PAN: {merchant?.panNumber || "609845123"}</span>
            </div>
            <div className="flex justify-between">
              <span>Seller Phone: {merchant?.phone || "9841500100"}</span>
              <span>Standard Tax Invoice</span>
            </div>
            <div className="text-center text-[9px] text-gray-500 pt-1 font-medium">
              Protected by BharosaCOD Nepal • Gate 1-4 100% Cross-Checked Delivery
            </div>
          </div>
        </div>

        {/* Modal Close Footer (Hidden in print) */}
        <div className="print:hidden bg-gray-50 px-5 py-3 border-t border-gray-200 flex justify-between items-center">
          <span className="text-[11px] text-gray-500">
            Optimized for 58mm/80mm POS thermal printers & A6 sticker sheets
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-100"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
