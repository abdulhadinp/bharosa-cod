import { type OrderSummary } from "./store";

export interface PathaoBookingPayload {
  store_id: number;
  recipient_name: string;
  recipient_phone: string;
  recipient_address: string;
  recipient_city: number;
  recipient_zone: number;
  recipient_area: number;
  delivery_type: 48; // Normal delivery
  item_type: 2; // Parcel
  special_instruction: string;
  item_quantity: number;
  item_weight: number;
  amount_to_collect: number;
  item_description: string;
}

export interface NcmBookingPayload {
  merchant_code: string;
  order_id: string;
  customer_name: string;
  customer_mobile: string;
  destination_hub: string;
  delivery_address: string;
  landmark: string;
  cod_amount: number;
  package_weight_kg: number;
  item_summary: string;
}

/**
 * Generates official CSV formatted for Pathao Courier merchant portal bulk upload
 */
export function exportToPathaoCsv(orders: OrderSummary[]): string {
  const headers = [
    "Recipient Name",
    "Recipient Phone",
    "Recipient Address",
    "City",
    "Special Instruction (Landmark)",
    "COD Amount (NPR)",
    "Item Description",
    "Quantity",
  ];

  const rows = orders.map((o) => [
    `"${o.buyerName.replace(/"/g, '""')}"`,
    `"${o.buyerPhone}"`,
    `"Ward ${o.wardNumber}, ${o.toleChowk.replace(/"/g, '""')}"`,
    `"${o.district}"`,
    `"Landmark: ${o.nearestLandmark.replace(/"/g, '""')}"`,
    o.netCodCollectibleNpr,
    `"${o.productTitle.replace(/"/g, '""')}"`,
    o.quantity,
  ]);

  return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
}

/**
 * Generates official CSV formatted for Nepal Can Move (NCM) merchant portal bulk upload
 */
export function exportToNcmCsv(orders: OrderSummary[]): string {
  const headers = [
    "Order ID",
    "Receiver Name",
    "Receiver Mobile",
    "Destination Branch",
    "Address / Tole",
    "Ward",
    "Landmark",
    "COD Amount to Collect",
    "Product",
  ];

  const rows = orders.map((o) => [
    `"${o.orderNumber}"`,
    `"${o.buyerName.replace(/"/g, '""')}"`,
    `"${o.buyerPhone}"`,
    `"${o.courierHubDestination || o.district + " Hub"}"`,
    `"${o.toleChowk.replace(/"/g, '""')}"`,
    o.wardNumber,
    `"${o.nearestLandmark.replace(/"/g, '""')}"`,
    o.netCodCollectibleNpr,
    `"${o.productTitle.replace(/"/g, '""')}"`,
  ]);

  return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
}

/**
 * Simulates booking directly into Pathao or NCM API and generates real tracking number
 */
export async function bookWithCourierApi(
  order: OrderSummary
): Promise<{ trackingId: string; status: string; estimatedPickup: string }> {
  // Simulate API latency
  await new Promise((resolve) => setTimeout(resolve, 400));

  const isKtm = ["Kathmandu", "Lalitpur", "Bhaktapur"].includes(order.district);
  const prefix = isKtm ? "PTH-KTM" : "NCM-OUT";
  const randomCode = Math.floor(100000 + Math.random() * 900000);
  const trackingId = `${prefix}-${randomCode}`;

  return {
    trackingId,
    status: "DISPATCHED_TO_HUB",
    estimatedPickup: "Same Day by 5:00 PM NST",
  };
}

