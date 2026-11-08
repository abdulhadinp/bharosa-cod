/**
 * BharosaCOD Nepal — 4-Gate Cross-Check Engine
 * Implements the deterministic 4-gate order verification system.
 * A shipping waybill cannot be unlocked unless gate1Passed && gate2Passed && gate3Passed.
 */

import { getCourierZone, isKathmanduValley, COURIER_INFO, type CourierName } from "./nepal-geo-data";

// ═══════════════════════════════════════════════════════════════════════════════
// SHARED TYPES
// ═══════════════════════════════════════════════════════════════════════════════

export type TelecomOperator = "NTC" | "NCELL" | "SMART" | "UNKNOWN";
export type BuyerRiskFlag = "CLEAN" | "WATCHLIST" | "BLACKLISTED";

export interface Gate1Result {
  passed: boolean;
  normalizedPhone: string;
  operator: TelecomOperator;
  riskFlag: BuyerRiskFlag;
  requiredDepositNpr: number;
  errorMessage?: string;
  errorMessageNp?: string;
  consortiumProfile?: ConsortiumProfile | null;
}

export interface Gate2Result {
  passed: boolean;
  landmarkConfidence: number; // 0–100
  errorMessage?: string;
  errorMessageNp?: string;
  failedFields: string[];
}

export interface Gate3Result {
  passed: boolean;
  netCodCollectibleNpr: number;
  depositPaidNpr: number;
  requiredDepositNpr: number;
  paymentGateway?: string;
  gatewayTransactionId?: string;
  depositVerifiedAt?: Date;
}

export interface Gate4Result {
  passed: boolean;
  assignedCourier: CourierName;
  courierLabel: string;
  courierHub: string;
  estimatedSla: string;
  tariffNpr: number;
  netCodCollectibleNpr: number;
}

export interface ConsortiumProfile {
  phone: string;
  rtoRefusalCount: number;
  isBlacklisted: boolean;
  riskScore: number;
  totalOrders: number;
  successfulOrders: number;
  lastRtoReason?: string;
}

// ═══════════════════════════════════════════════════════════════════════════════
// GATE 1: TELECOM REGEX & CONSORTIUM BLACKLIST CHECK
// ═══════════════════════════════════════════════════════════════════════════════

/** NTC valid prefixes: 984, 985, 986, 974, 975, 976 */
const NTC_REGEX = /^(98[456]|97[456])\d{7}$/;
/** Ncell valid prefixes: 980, 981, 982 */
const NCELL_REGEX = /^98[012]\d{7}$/;
/** Smart Telecom valid prefixes: 961, 962, 988 */
const SMART_REGEX = /^(96[12]|988)\d{7}$/;

/** Dummy/repeated digit patterns that look like test numbers */
const DUMMY_PATTERNS = [
  /^(\d)\1{9}$/, // All same digit: 9999999999
  /^9800000000$/,
  /^9841111111$/,
  /^9841234567$/, // Common fake test number — treat as dummy in production
];

/**
 * Normalizes a Nepali mobile number by stripping +977, 977, spaces, dashes.
 */
export function normalizePhone(raw: string): string {
  return raw
    .replace(/\s+/g, "")
    .replace(/-/g, "")
    .replace(/^\+977/, "")
    .replace(/^977/, "")
    .trim();
}

/**
 * Detects the telecom operator from a normalized 10-digit phone number.
 */
export function detectOperator(phone: string): TelecomOperator {
  if (NTC_REGEX.test(phone)) return "NTC";
  if (NCELL_REGEX.test(phone)) return "NCELL";
  if (SMART_REGEX.test(phone)) return "SMART";
  return "UNKNOWN";
}

/**
 * Returns true if the phone number looks like a dummy/fake test number.
 */
function isDummyNumber(phone: string): boolean {
  return DUMMY_PATTERNS.some((p) => p.test(phone));
}

/**
 * Calculates required deposit based on buyer risk flag and order value.
 */
export function calculateRequiredDeposit(
  riskFlag: BuyerRiskFlag,
  totalAmountNpr: number,
  highValueThreshold = 5000,
  highValuePercent = 10
): number {
  if (riskFlag === "BLACKLISTED") {
    return totalAmountNpr; // 100% prepayment
  }
  if (riskFlag === "WATCHLIST") {
    return Math.max(200, Math.round(totalAmountNpr * 0.15)); // 15% advance
  }
  // CLEAN: NPR 100 token or 10% if high-value order
  if (totalAmountNpr >= highValueThreshold) {
    return Math.round(totalAmountNpr * (highValuePercent / 100));
  }
  return 100; // Standard NPR 100 token deposit
}

/**
 * GATE 1: Validates phone number and checks consortium blacklist.
 * @param rawPhone Raw phone input from buyer
 * @param totalAmountNpr Total order amount in NPR
 * @param consortiumLookup Optional function to look up consortium profile (server-side)
 */
export async function runGate1(
  rawPhone: string,
  totalAmountNpr: number,
  consortiumLookup?: (phone: string) => Promise<ConsortiumProfile | null>
): Promise<Gate1Result> {
  const normalizedPhone = normalizePhone(rawPhone);

  // Length check
  if (normalizedPhone.length !== 10) {
    return {
      passed: false,
      normalizedPhone,
      operator: "UNKNOWN",
      riskFlag: "CLEAN",
      requiredDepositNpr: 100,
      errorMessage: `Invalid phone number. Must be exactly 10 digits (got ${normalizedPhone.length}).`,
      errorMessageNp: `अमान्य फोन नम्बर। ठ्याक्कै १० अंक हुनुपर्छ (${normalizedPhone.length} अंक पाइयो)।`,
    };
  }

  // Operator detection
  const operator = detectOperator(normalizedPhone);
  if (operator === "UNKNOWN") {
    return {
      passed: false,
      normalizedPhone,
      operator,
      riskFlag: "CLEAN",
      requiredDepositNpr: 100,
      errorMessage: "Please enter a valid 10-digit Nepali mobile number starting with 984/985/986/974/975 (NTC), 980/981/982 (Ncell), or 961/962/988 (Smart).",
      errorMessageNp: "कृपया मान्य १०-अंकको नेपाली मोबाइल नम्बर दिनुहोस् — NTC: 984/985/986/974/975, Ncell: 980/981/982, Smart: 961/962/988।",
    };
  }

  // Dummy number check
  if (isDummyNumber(normalizedPhone)) {
    return {
      passed: false,
      normalizedPhone,
      operator,
      riskFlag: "CLEAN",
      requiredDepositNpr: 100,
      errorMessage: "This appears to be a test/dummy phone number. Please enter a real Nepali mobile number.",
      errorMessageNp: "यो परीक्षण नम्बर जस्तो देखिन्छ। कृपया वास्तविक मोबाइल नम्बर दिनुहोस्।",
    };
  }

  // Consortium blacklist lookup
  let consortiumProfile: ConsortiumProfile | null = null;
  if (consortiumLookup) {
    consortiumProfile = await consortiumLookup(normalizedPhone);
  }

  let riskFlag: BuyerRiskFlag = "CLEAN";
  if (consortiumProfile) {
    if (consortiumProfile.rtoRefusalCount >= 2 || consortiumProfile.isBlacklisted) {
      riskFlag = "BLACKLISTED";
    } else if (consortiumProfile.rtoRefusalCount === 1) {
      riskFlag = "WATCHLIST";
    }
  }

  const requiredDepositNpr = calculateRequiredDeposit(riskFlag, totalAmountNpr);

  return {
    passed: true,
    normalizedPhone,
    operator,
    riskFlag,
    requiredDepositNpr,
    consortiumProfile,
    ...(riskFlag === "BLACKLISTED" && {
      errorMessage: "This number has a history of refusing COD deliveries. Full prepayment is required.",
      errorMessageNp: "यो नम्बरले पहिले COD डेलिभरी अस्वीकार गरेको छ। पूर्ण अग्रिम भुक्तानी आवश्यक छ।",
    }),
    ...(riskFlag === "WATCHLIST" && {
      errorMessage: "This number is on watchlist. A 15% advance deposit is required.",
      errorMessageNp: "यो नम्बर निगरानी सूचीमा छ। १५% अग्रिम धरौटी आवश्यक छ।",
    }),
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// GATE 2: HIERARCHICAL NEPAL LANDMARK GEO-PARSER
// ═══════════════════════════════════════════════════════════════════════════════

/** Spatial anchor tokens in English, Romanized Nepali, and Devanagari */
const SPATIAL_ANCHORS = [
  "near", "nearby", "opposite", "opp", "behind", "beside", "in front of", "front",
  "next to", "adjacent", "close to", "back", "side", "inside", "outside", "corner",
  "crossing", "gate", "entry", "entrance", "road", "street", "galli", "lane",
  "chowk", "tole", "square", "marg", "sadak", "highway", "bato",
  "agadi", "pachhadi", "pachhi", "najik", "chheu", "cheu", "sangai", "muni",
  "mathi", "tala", "bhitra", "bahira", "mod",
  "छेउ", "अगाडि", "पछाडि", "गल्ली", "चोक", "बाटो", "नजिक", "सामुन्ने", "सँगै", "मुनि", "माथि", "तल", "भित्र", "बाहिर", "मोड", "सडक", "मार्ग"
];

/** Physical landmark anchor tokens */
const PHYSICAL_LANDMARKS = [
  "school", "college", "campus", "university", "vidyalaya", "academy", "montessori",
  "hospital", "clinic", "pharmacy", "medical", "health post", "nursing home", "healthcare", "aushadhalaya",
  "bank", "atm", "cooperative", "sahakari", "finance", "bittiya",
  "mandir", "temple", "stupa", "gumba", "bihar", "church", "mosque", "masjid",
  "mart", "supermarket", "bhatbhateni", "bhatbhatini", "bigmart", "big mart", "salesberry", "saleways", "miniso", "store", "pasal", "shop", "dukan", "dokan",
  "mall", "complex", "building", "tower", "cinema", "hall", "qfx", "palace", "party palace", "banquet", "durbar", "darbar", "center", "centre",
  "hotel", "lodge", "resort", "cafe", "restaurant", "bakery", "guest house",
  "petrol pump", "petrolpump", "fuel", "station", "stationery",
  "bus park", "buspark", "bus stop", "airport", "bimanasthal",
  "police", "thana", "chowki", "ward office", "ward", "wada", "municipality", "nagarpalika", "mahanagarpalika", "gaunpalika", "post office", "hulak", "office", "headquarters",
  "bridge", "pul", "pool", "park", "ground", "stadium", "zoo", "height", "heights", "mandala",
  "lake", "fewa", "pokhari", "tal", "river", "khola", "dhara", "pani tanki", "water tank", "tank", "inar",
  "ring road", "highway", "factory", "workshop", "showroom", "house", "ghar", "dhoka", "dwar", "gate",
  "स्कुल", "विद्यालय", "अस्पताल", "क्लिनिक", "फार्मेसी", "बैंक", "एटिएम", "मन्दिर", "स्तुप", "गुम्बा", "मस्जिद", "चर्च",
  "भाटभटेनी", "मार्ट", "सुपरमार्केट", "कलेज", "विश्वविद्यालय", "होटल", "पुल", "कार्यालय", "पेट्रोल पम्प",
  "प्रहरी", "चौकी", "वडा", "पोखरी", "धारा", "गेट", "ढोका", "घर", "पसल", "विमानस्थल", "बसपार्क", "बस पार्क", "दरबार", "मण्डला", "सेन्टर", "हुलाक"
];

/** Vague single-word rejections */
const VAGUE_PATTERNS = [
  /^kathmandu$/i, /^pokhara$/i, /^newroad$/i, /^new road$/i,
  /^home$/i, /^chowk$/i, /^na$/i, /^n\/a$/i, /^call me$/i,
  /^same$/i, /^above$/i, /^nepal$/i, /^here$/i, /^near$/i,
  /^none$/i, /^test$/i, /^yes$/i, /^no$/i, /^ok$/i,
  /^घर$/i, /^नेपाल$/i, /^काठमाडौं$/i, /^पोखरा$/i
];

/**
 * NLP Landmark Quality Scorer
 * Returns a confidence score 0–100.
 * Gate 2 passes when score >= 70 (or >= 60 for buyer forms).
 */
export function scoreLandmarkQuality(tole: string, landmark: string): number {
  const cleanTole = (tole || "").toLowerCase().trim();
  const cleanLandmark = (landmark || "").toLowerCase().trim();
  const combined = `${cleanTole} ${cleanLandmark}`.trim();

  // If landmark is empty or too short (< 3 chars)
  if (!cleanLandmark || cleanLandmark.length < 3) return 0;

  // Reject vague single-word inputs
  for (const pattern of VAGUE_PATTERNS) {
    if (pattern.test(cleanLandmark.trim()) || pattern.test(combined.trim())) {
      return 20;
    }
  }

  // If input is purely punctuation or dummy text
  if (!/[a-z0-9\u0900-\u097F]/i.test(cleanLandmark)) return 0;

  let score = 25; // Base score for providing a genuine non-vague landmark

  // Tole context bonus (indicates neighborhood/chowk is provided)
  if (cleanTole.length >= 3 && !VAGUE_PATTERNS.some((p) => p.test(cleanTole))) {
    score += 10;
  }

  // Physical landmark match (the primary anchor for couriers & delivery riders)
  const landmarkMatches = PHYSICAL_LANDMARKS.filter((l) => combined.includes(l.toLowerCase()));
  if (landmarkMatches.length > 0) {
    score += 45; // 1st physical landmark gives substantial confidence (Base 25 + 45 = 70)
    if (landmarkMatches.length > 1) {
      score += 15; // Additional physical landmark
    }
  }

  // Spatial anchor match (near, opposite, behind, agadi, pachhadi, etc.)
  const spatialMatches = SPATIAL_ANCHORS.filter((a) => combined.includes(a.toLowerCase()));
  if (spatialMatches.length > 0) {
    score += 20; // 1st spatial anchor
    if (spatialMatches.length > 1) {
      score += 10; // Additional spatial anchor
    }
  }

  // Length & detail bonus
  if (cleanLandmark.length >= 15) score += 5;
  if (cleanLandmark.split(/\s+/).length >= 3) score += 5;

  // Devanagari script bonus (indicates authentic local Nepali input)
  if (/[\u0900-\u097F]/.test(combined)) score += 5;

  // House / Building / Ward number bonus
  if (/\d+/.test(combined)) score += 5;

  return Math.min(100, Math.max(0, score));
}

export interface AddressInput {
  province: string;
  district: string;
  municipality: string;
  wardNumber: number | string;
  toleChowk: string;
  nearestLandmark: string;
}

/**
 * GATE 2: Validates the Nepal hierarchical address.
 */
export function runGate2(address: AddressInput, municipality?: string): Gate2Result {
  const failedFields: string[] = [];

  // Required field checks
  if (!address.province?.trim()) failedFields.push("province");
  if (!address.district?.trim()) failedFields.push("district");
  if (!address.municipality?.trim()) failedFields.push("municipality");
  if (!address.toleChowk?.trim() || address.toleChowk.trim().length < 3) failedFields.push("toleChowk");
  if (!address.nearestLandmark?.trim()) failedFields.push("nearestLandmark");

  // Ward number validation: must be integer 1–35
  const ward = Number(address.wardNumber);
  if (!Number.isInteger(ward) || ward < 1 || ward > 35) {
    failedFields.push("wardNumber");
  }

  if (failedFields.length > 0) {
    return {
      passed: false,
      landmarkConfidence: 0,
      failedFields,
      errorMessage: `Missing or invalid fields: ${failedFields.join(", ")}. Please complete all address fields.`,
      errorMessageNp: `${failedFields.join(", ")} फिल्ड अधुरो वा अमान्य छ। कृपया सबै ठेगाना फिल्ड भर्नुहोस्।`,
    };
  }

  // NLP landmark quality score
  const landmarkConfidence = scoreLandmarkQuality(address.toleChowk, address.nearestLandmark);
  const mun = municipality ?? address.municipality.split(" ")[0];

  if (landmarkConfidence < 60) {
    return {
      passed: false,
      landmarkConfidence,
      failedFields: ["nearestLandmark"],
      errorMessage: `Courier riders in ${mun} Ward ${ward} need a specific landmark (like a nearby school, bank, mandir, or hospital) so your parcel isn't delayed. Please add one! (confidence: ${landmarkConfidence}/100)`,
      errorMessageNp: `${mun} वडा ${ward} मा कुरियर दाइलाई सजिलो होस् भनेर नजिकको स्कुल, बैंक, मन्दिर वा अस्पतालको नाम लेख्नुहोस्! (स्कोर: ${landmarkConfidence}/100)`,
    };
  }

  return { passed: true, landmarkConfidence, failedFields: [] };
}

// ═══════════════════════════════════════════════════════════════════════════════
// GATE 3: NPR 100 TOKEN DEPOSIT / ESCROW PROTOCOL
// ═══════════════════════════════════════════════════════════════════════════════

export type PaymentGateway = "ESEWA" | "KHALTI" | "FONEPAY_QR" | "MANUAL_OVERRIDE";

export interface ESewaPayload {
  amount: number;
  tax_amount: number;
  total_amount: number;
  transaction_uuid: string;
  product_code: string; // Merchant's eSewa merchant code
  product_service_charge: number;
  product_delivery_charge: number;
  success_url: string;
  failure_url: string;
  signed_field_names: string;
  signature: string; // HMAC-SHA256
}

export interface KhaltiPayload {
  return_url: string;
  website_url: string;
  amount: number; // In paisa (NPR * 100)
  purchase_order_id: string;
  purchase_order_name: string;
  customer_info: { name: string; email?: string; phone: string };
}

export interface FonepayQrPayload {
  merchantPan: string;
  orderId: string;
  amount: number; // In NPR
  remarks: string;
  prn: string; // Payment Reference Number
}

/**
 * Generates eSewa payment payload (EPAY V2).
 * Note: Actual HMAC-SHA256 signature must be computed server-side.
 */
export function generateESewaPayload(
  orderId: string,
  depositAmountNpr: number,
  merchantCode: string,
  successUrl: string,
  failureUrl: string
): ESewaPayload {
  const uuid = `${orderId}-${Date.now()}`;
  // Signature field: "total_amount,transaction_uuid,product_code" (computed server-side with HMAC-SHA256)
  return {
    amount: depositAmountNpr,
    tax_amount: 0,
    total_amount: depositAmountNpr,
    transaction_uuid: uuid,
    product_code: merchantCode,
    product_service_charge: 0,
    product_delivery_charge: 0,
    success_url: successUrl,
    failure_url: failureUrl,
    signed_field_names: "total_amount,transaction_uuid,product_code",
    signature: "SERVER_SIDE_HMAC_SHA256", // Placeholder — computed by API route
  };
}

/**
 * Generates Khalti ePayment V2 initiation payload.
 * Amount is in PAISA (NPR × 100).
 */
export function generateKhaltiPayload(
  orderId: string,
  depositAmountNpr: number,
  buyerName: string,
  buyerPhone: string,
  returnUrl: string,
  websiteUrl: string
): KhaltiPayload {
  return {
    return_url: returnUrl,
    website_url: websiteUrl,
    amount: depositAmountNpr * 100, // convert to paisa
    purchase_order_id: orderId,
    purchase_order_name: `BharosaCOD Token Deposit - Order ${orderId}`,
    customer_info: { name: buyerName, phone: buyerPhone },
  };
}

/**
 * Generates a Fonepay Dynamic QR payload.
 * PRN = unique payment reference number.
 */
export function generateFonepayQrPayload(
  orderId: string,
  depositAmountNpr: number,
  merchantPan: string
): FonepayQrPayload {
  return {
    merchantPan,
    orderId,
    amount: depositAmountNpr,
    remarks: `BharosaCOD Token Deposit for Order ${orderId}`,
    prn: `BHR-${orderId}-${Date.now().toString(36).toUpperCase()}`,
  };
}

/**
 * GATE 3: Verifies deposit payment and calculates net COD collectible.
 * This is called by the server-side webhook handler after payment confirmation.
 */
export function runGate3Verification(
  totalAmountNpr: number,
  requiredDepositNpr: number,
  depositPaidNpr: number,
  gatewayTransactionId: string,
  paymentGateway: PaymentGateway
): Gate3Result {
  const passed = depositPaidNpr >= requiredDepositNpr;
  const netCodCollectibleNpr = Math.max(0, totalAmountNpr - depositPaidNpr);

  return {
    passed,
    netCodCollectibleNpr,
    depositPaidNpr,
    requiredDepositNpr,
    paymentGateway,
    gatewayTransactionId,
    depositVerifiedAt: passed ? new Date() : undefined,
  };
}

/**
 * Returns true if the deposit window has expired (default 24 hours).
 * Used to auto-cancel fake/impulse orders.
 */
export function isDepositExpired(orderCreatedAt: Date, windowHours = 24): boolean {
  const expiryMs = windowHours * 60 * 60 * 1000;
  return Date.now() - orderCreatedAt.getTime() > expiryMs;
}

// ═══════════════════════════════════════════════════════════════════════════════
// GATE 4: MULTI-COURIER AUTO-ROUTING & ATTEMPT-1 EXCEPTION LOOP
// ═══════════════════════════════════════════════════════════════════════════════

export interface CourierRoutingInput {
  province: string;
  district: string;
  municipality: string;
  totalAmountNpr: number;
  depositPaidNpr: number;
  weightKg?: number; // For bulky orders (>5kg → Upaya)
}

/**
 * GATE 4: Assigns the optimal courier based on delivery zone.
 * Logic:
 *   - Kathmandu Valley (KTM/LTP/BKT) + weight <= 5kg → PATHAO
 *   - Kathmandu Valley + weight > 5kg → UPAYA
 *   - Major Out-of-Valley Regional Hubs → NCM or DASH
 *   - Rural / Hill / Mountain → GAUBESI or NCM Rural
 */
export function assignOptimalCourier(input: CourierRoutingInput): Gate4Result {
  const zone = getCourierZone(input.province, input.district, input.municipality);
  const weightKg = input.weightKg ?? 1;
  const netCodCollectibleNpr = Math.max(0, input.totalAmountNpr - input.depositPaidNpr);

  let assignedCourier: CourierName;
  let courierHub: string;

  if (zone === "KTM_VALLEY") {
    assignedCourier = weightKg > 5 ? "UPAYA" : "PATHAO";
    courierHub = "Kathmandu Valley Dispatch";
  } else if (zone === "OUT_OF_VALLEY_HUB") {
    // Terai districts → DASH, Hills/others → NCM
    const teraiDistricts = ["Parsa", "Bara", "Rautahat", "Sarlahi", "Mahottari", "Dhanusha", "Siraha", "Saptari", "Sunsari", "Morang", "Jhapa", "Kapilvastu", "Rupandehi", "Nawalparasi", "Kailali", "Kanchanpur"];
    assignedCourier = teraiDistricts.includes(input.district) ? "DASH" : "NCM";
    courierHub = `${input.district} Regional Hub`;
  } else {
    // RURAL
    assignedCourier = "GAUBESI";
    courierHub = `${input.district} Branch / Rural Pickup`;
  }

  const courierInfo = COURIER_INFO[assignedCourier];

  return {
    passed: true,
    assignedCourier,
    courierLabel: courierInfo.label,
    courierHub,
    estimatedSla: courierInfo.sla,
    tariffNpr: courierInfo.tariffNpr,
    netCodCollectibleNpr,
  };
}

/**
 * Attempt-1 Exception: Generates an SMS/WhatsApp reschedule link
 * when a courier logs ATTEMPT_1_UNREACHABLE.
 */
export interface AttemptRecoveryPayload {
  rescheduleUrl: string;
  smsBody: string;
  smsBodyNp: string;
  whatsappBody: string;
}

export function generateAttempt1RecoveryPayload(
  orderId: string,
  buyerName: string,
  buyerPhone: string,
  baseUrl: string,
  municipality: string,
  wardNumber: number
): AttemptRecoveryPayload {
  const rescheduleUrl = `${baseUrl}/reschedule/${orderId}`;
  const smsBody = `Hi ${buyerName}, your BharosaCOD parcel is waiting! Our courier tried to reach you but couldn't. Click to reschedule delivery: ${rescheduleUrl} - Reply STOP to cancel.`;
  const smsBodyNp = `नमस्ते ${buyerName}, तपाईंको BharosaCOD पार्सल प्रतीक्षामा छ! कुरियर दाइ पुग्न सकेन। डेलिभरी पुनः निर्धारण गर्न: ${rescheduleUrl}`;
  const whatsappBody = `🚚 *BharosaCOD Delivery Update*\n\nनमस्ते *${buyerName}* जी,\n\nहाम्रो कुरियर दाइले ${municipality} वडा ${wardNumber} मा तपाईंसँग सम्पर्क गर्न सकेन।\n\n👇 तलको लिंकमा क्लिक गरेर डेलिभरी समय तय गर्नुहोस्:\n${rescheduleUrl}\n\n⏰ यो लिंक २ घण्टाभित्र उपलब्ध छ।`;

  return { rescheduleUrl, smsBody, smsBodyNp, whatsappBody };
}

// ═══════════════════════════════════════════════════════════════════════════════
// UNIFIED 4-GATE ENGINE RUNNER
// ═══════════════════════════════════════════════════════════════════════════════

export interface FourGateRunResult {
  gate1: Gate1Result;
  gate2: Gate2Result;
  gate3: Gate3Result | null;
  gate4: Gate4Result | null;
  allGatesPassed: boolean;
  blockedAt: 1 | 2 | 3 | 4 | null;
}

export interface RunFourGateInput {
  rawPhone: string;
  address: AddressInput;
  totalAmountNpr: number;
  depositPaidNpr?: number;
  gatewayTransactionId?: string;
  paymentGateway?: PaymentGateway;
  weightKg?: number;
  consortiumLookup?: (phone: string) => Promise<ConsortiumProfile | null>;
}

/**
 * Runs all 4 gates sequentially. Stops at first failure.
 */
export async function runFourGateEngine(input: RunFourGateInput): Promise<FourGateRunResult> {
  // Gate 1
  const gate1 = await runGate1(input.rawPhone, input.totalAmountNpr, input.consortiumLookup);
  if (!gate1.passed && gate1.riskFlag === "CLEAN") {
    // Hard block: invalid phone format
    return { gate1, gate2: { passed: false, landmarkConfidence: 0, failedFields: [] }, gate3: null, gate4: null, allGatesPassed: false, blockedAt: 1 };
  }

  // Gate 2
  const gate2 = runGate2(input.address);
  if (!gate2.passed) {
    return { gate1, gate2, gate3: null, gate4: null, allGatesPassed: false, blockedAt: 2 };
  }

  // Gate 3: Check deposit payment
  const depositPaid = input.depositPaidNpr ?? 0;
  const gate3: Gate3Result = runGate3Verification(
    input.totalAmountNpr,
    gate1.requiredDepositNpr,
    depositPaid,
    input.gatewayTransactionId ?? "",
    input.paymentGateway ?? "MANUAL_OVERRIDE"
  );
  if (!gate3.passed) {
    return { gate1, gate2, gate3, gate4: null, allGatesPassed: false, blockedAt: 3 };
  }

  // Gate 4: Courier routing
  const gate4 = assignOptimalCourier({
    province: input.address.province,
    district: input.address.district,
    municipality: input.address.municipality,
    totalAmountNpr: input.totalAmountNpr,
    depositPaidNpr: depositPaid,
    weightKg: input.weightKg,
  });

  return {
    gate1,
    gate2,
    gate3,
    gate4,
    allGatesPassed: gate1.passed && gate2.passed && gate3.passed && gate4.passed,
    blockedAt: null,
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// ROI CALCULATOR
// ═══════════════════════════════════════════════════════════════════════════════

export interface RoiMetrics {
  merchant: {
    avgForwardFee: number;
    avgReturnPenalty: number;
    avgAdSpendPerOrder: number;
    avgPackagingCost: number;
  };
  totalOrders: number;
  unverifiedRtoRate: number;  // e.g. 0.32 for 32%
  bhaarosaRtoRate: number;    // e.g. 0.058 for 5.8%
}

export interface RoiResult {
  ordersBlocked: number;
  unverifiedRtoOrders: number;
  bhaarosaRtoOrders: number;
  costPerRtoNpr: number;
  unverifiedRtoCostNpr: number;
  bhaarosaRtoCostNpr: number;
  netCashSavedNpr: number;
  netCashSavedLabel: string;
  rtoRateImprovement: string;
}

export function calculateRoi(metrics: RoiMetrics): RoiResult {
  const { avgForwardFee, avgReturnPenalty, avgAdSpendPerOrder, avgPackagingCost } = metrics.merchant;
  const costPerRtoNpr = avgForwardFee + avgReturnPenalty + avgAdSpendPerOrder + avgPackagingCost;

  const unverifiedRtoOrders = Math.round(metrics.totalOrders * metrics.unverifiedRtoRate);
  const bhaarosaRtoOrders = Math.round(metrics.totalOrders * metrics.bhaarosaRtoRate);
  const ordersBlocked = unverifiedRtoOrders - bhaarosaRtoOrders;

  const unverifiedRtoCostNpr = unverifiedRtoOrders * costPerRtoNpr;
  const bhaarosaRtoCostNpr = bhaarosaRtoOrders * costPerRtoNpr;
  const netCashSavedNpr = unverifiedRtoCostNpr - bhaarosaRtoCostNpr;

  // Format as "रू X,XX,XXX"
  const formatted = netCashSavedNpr >= 100000
    ? `रू ${(netCashSavedNpr / 100000).toFixed(2)}L`
    : `रू ${netCashSavedNpr.toLocaleString("en-IN")}`;

  return {
    ordersBlocked,
    unverifiedRtoOrders,
    bhaarosaRtoOrders,
    costPerRtoNpr,
    unverifiedRtoCostNpr,
    bhaarosaRtoCostNpr,
    netCashSavedNpr,
    netCashSavedLabel: formatted,
    rtoRateImprovement: `${(metrics.unverifiedRtoRate * 100).toFixed(0)}% → ${(metrics.bhaarosaRtoRate * 100).toFixed(1)}%`,
  };
}

