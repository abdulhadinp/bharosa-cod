import { formatNpr } from "./nepal-localization";

export interface MessagePayload {
  smsText: string;
  smsTextNp: string;
  whatsappUrl: string;
  whatsappText: string;
}

/**
 * Normalizes phone number to international 977 format for WhatsApp links
 */
export function toInternationalNepaliPhone(phone: string): string {
  const clean = phone.replace(/\D/g, "");
  if (clean.startsWith("977")) return clean;
  if (clean.length === 10) return `977${clean}`;
  return clean;
}

/**
 * 1. Gate 3 Pre-Deposit Lock Message
 */
export function createDepositRequestMessage(
  buyerName: string,
  buyerPhone: string,
  productTitle: string,
  totalAmountNpr: number,
  depositNpr: number,
  checkoutUrl: string
): MessagePayload {
  const intlPhone = toInternationalNepaliPhone(buyerPhone);
  const remainingCod = totalAmountNpr - depositNpr;

  const smsText = `Hi ${buyerName}, thank you for ordering ${productTitle}! Please confirm with रू ${depositNpr} token deposit: ${checkoutUrl} (Remaining रू ${remainingCod} to pay at door). - BharosaCOD`;
  
  const smsTextNp = `नमस्ते ${buyerName} जी, ${productTitle} को अर्डर सुरक्षित गर्न रू ${depositNpr} टोकन धरौटी यहाँ तिर्नुहोस्: ${checkoutUrl} । बाँकी रू ${remainingCod} सामान आउँदा तिर्नुहोला। - BharosaCOD`;

  const whatsappText = `नमस्ते *${buyerName}* जी! 🙏\n\nतपाईंले *${productTitle}* को लागि अर्डर गर्नुभएकोमा धन्यवाद।\n\n📌 *कुल रकम:* ${formatNpr(totalAmountNpr)}\n💰 *अग्रिम धरौटी:* ${formatNpr(depositNpr)} (eSewa / Khalti मार्फत)\n📦 *ढोकामा तिर्नुपर्ने बाँकी:* ${formatNpr(remainingCod)}\n\n👇 तलको सुरक्षित लिंकमा क्लिक गरेर रू १०० धरौटी तिरी आफ्नो अर्डर कन्फर्म गर्नुहोस्:\n${checkoutUrl}\n\n_यो धरौटी तपाईंको कुल बिलबाट घटाइनेछ।_`;

  const whatsappUrl = `https://wa.me/${intlPhone}?text=${encodeURIComponent(whatsappText)}`;

  return { smsText, smsTextNp, whatsappUrl, whatsappText };
}

/**
 * 2. Gate 4 Parcel Dispatched Notification
 */
export function createDispatchedMessage(
  buyerName: string,
  buyerPhone: string,
  courierName: string,
  trackingId: string,
  netCodNpr: number,
  landmark: string
): MessagePayload {
  const intlPhone = toInternationalNepaliPhone(buyerPhone);

  const smsText = `Your BharosaCOD parcel is dispatched via ${courierName}! Tracking: ${trackingId}. Please keep ${formatNpr(netCodNpr)} cash ready at delivery near ${landmark}.`;
  
  const smsTextNp = `तपाईंको पार्सल ${courierName} मार्फत पठाइयो! ट्र्याकिङ: ${trackingId}। कृपया डेलिभरीमा ${formatNpr(netCodNpr)} क्यास तयार राख्नुहोला।`;

  const whatsappText = `🚚 *पार्सल डिस्प्याच भयो!*\n\nनमस्ते *${buyerName}* जी,\nतपाईंको अर्डर *${courierName}* मार्फत पठाइसकिएको छ।\n\n📋 *ट्र्याकिङ नम्बर:* ${trackingId}\n📍 *डेलिभरी ठेगाना:* ${landmark}\n💵 *ढोकामा तिर्नुपर्ने COD:* *${formatNpr(netCodNpr)}*\n\nहाम्रो कुरियर दाइले आइपुग्दा यसै नम्बरमा फोन गर्नुहुनेछ। कृपया फोन उठाउनुहोला!`;

  const whatsappUrl = `https://wa.me/${intlPhone}?text=${encodeURIComponent(whatsappText)}`;

  return { smsText, smsTextNp, whatsappUrl, whatsappText };
}

/**
 * 3. Attempt-1 Missed Call Recovery Message
 */
export function createAttempt1RecoveryMessage(
  buyerName: string,
  buyerPhone: string,
  municipality: string,
  rescheduleUrl: string
): MessagePayload {
  const intlPhone = toInternationalNepaliPhone(buyerPhone);

  const smsText = `Missed your courier call in ${municipality}! Don't worry, click to pick a new 2-hour delivery time: ${rescheduleUrl} - BharosaCOD`;

  const smsTextNp = `तपाईंको पार्सल डेलिभरीमा छ तर सम्पर्क हुन सकेन। कृपया यहाँबाट नयाँ डेलिभरी समय रोज्नुहोस्: ${rescheduleUrl} - BharosaCOD`;

  const whatsappText = `⚠️ *डेलिभरी सम्पर्क हुन सकेन*\n\nनमस्ते *${buyerName}* जी,\nहाम्रो कुरियर दाइ तपाईंको ठेगानामा आइपुग्नुभएको थियो तर फोनमा सम्पर्क हुन सकेन।\n\nपार्सल फिर्ता हुन नदिन, कृपया तलको लिंकबाट आजै उपयुक्त समय रोज्नुहोस्:\n${rescheduleUrl}\n\n⏰ २ घण्टाभित्र नयाँ समय तय गर्न सक्नुहुन्छ।`;

  const whatsappUrl = `https://wa.me/${intlPhone}?text=${encodeURIComponent(whatsappText)}`;

  return { smsText, smsTextNp, whatsappUrl, whatsappText };
}

