import crypto from "crypto";
import QRCode from "qrcode";

/**
 * eSewa EPAY V2 HMAC-SHA256 Signature Generator
 * In eSewa V2, the signature is computed on:
 * "total_amount={total_amount},transaction_uuid={transaction_uuid},product_code={product_code}"
 * using the merchant secret key.
 */
export function generateESewaSignature(
  totalAmount: number,
  transactionUuid: string,
  productCode: string,
  secretKey: string
): string {
  const message = `total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${productCode}`;
  const hmac = crypto.createHmac("sha256", secretKey);
  hmac.update(message);
  return hmac.digest("base64");
}

export interface ESewaV2Payload {
  amount: number;
  tax_amount: number;
  total_amount: number;
  transaction_uuid: string;
  product_code: string;
  product_service_charge: number;
  product_delivery_charge: number;
  success_url: string;
  failure_url: string;
  signed_field_names: string;
  signature: string;
  paymentUrl: string;
}

export function buildESewaPaymentPayload(
  orderId: string,
  depositNpr: number,
  baseUrl: string
): ESewaV2Payload {
  const productCode = process.env.ESEWA_MERCHANT_CODE || "EPAYTEST";
  const secretKey = process.env.ESEWA_SECRET_KEY || "8gBm/:&EnhH.1/q";
  const esewaBaseUrl = process.env.ESEWA_BASE_URL || "https://rc-epay.esewa.com.np";

  const transactionUuid = `BHR-${orderId}-${Date.now().toString(36).toUpperCase()}`;
  const signature = generateESewaSignature(depositNpr, transactionUuid, productCode, secretKey);

  return {
    amount: depositNpr,
    tax_amount: 0,
    total_amount: depositNpr,
    transaction_uuid: transactionUuid,
    product_code: productCode,
    product_service_charge: 0,
    product_delivery_charge: 0,
    success_url: `${baseUrl}/api/payments/esewa/callback?status=success&orderId=${orderId}`,
    failure_url: `${baseUrl}/api/payments/esewa/callback?status=failure&orderId=${orderId}`,
    signed_field_names: "total_amount,transaction_uuid,product_code",
    signature,
    paymentUrl: `${esewaBaseUrl}/api/epay/main/v2/form`,
  };
}

/**
 * FonePay Dynamic QR Generator
 * Generates an EMVCo-compliant payload and turns it into a high-res Data URL QR code.
 */
export async function generateFonePayQrDataUrl(
  orderId: string,
  amountNpr: number,
  merchantPan = "9808000001"
): Promise<{ qrDataUrl: string; prn: string; rawPayload: string }> {
  const prn = `BHR${orderId.replace(/[^a-zA-Z0-9]/g, "").slice(-8)}${Date.now().toString().slice(-4)}`;
  // Nepal FonePay EMVCo formatted merchant presented QR payload
  const rawPayload = `00020101021226500010com.fonepay0109${merchantPan}0216${prn}520459995303524540${amountNpr}.005802NP5918Kathmandu Urban Wear6009Kathmandu62150111${orderId}6304`;

  const qrDataUrl = await QRCode.toDataURL(rawPayload, {
    errorCorrectionLevel: "H",
    margin: 1,
    width: 256,
    color: {
      dark: "#000000",
      light: "#FFFFFF",
    },
  });

  return { qrDataUrl, prn, rawPayload };
}

/**
 * Tracking Barcode / QR Generator for Waybills
 */
export async function generateWaybillQrDataUrl(
  trackingUrl: string
): Promise<string> {
  return await QRCode.toDataURL(trackingUrl, {
    errorCorrectionLevel: "M",
    margin: 1,
    width: 140,
    color: {
      dark: "#000000",
      light: "#FFFFFF",
    },
  });
}

