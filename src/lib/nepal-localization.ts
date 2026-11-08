/**
 * BharosaCOD Nepal — Nepal Localization Utilities
 * Timezone: Asia/Kathmandu (UTC+05:45)
 * Currency: NPR (रू) with South Asian Lakh/Crore formatting
 * Calendar: Bikram Sambat (B.S.) + Gregorian (A.D.) dual-calendar
 */

// ─── NPR CURRENCY FORMATTER ──────────────────────────────────────────────────

/**
 * Formats a number into Nepal's Lakh/Crore system with रू prefix.
 * Examples:
 *   49920   → "रू 49,920"
 *   150000  → "रू 1,50,000"
 *   10000000 → "रू 1,00,00,000"
 */
export function formatNpr(amount: number): string {
  if (isNaN(amount)) return "रू 0";
  const isNegative = amount < 0;
  const abs = Math.abs(Math.round(amount));
  const str = abs.toString();
  const len = str.length;

  let formatted = "";
  if (len <= 3) {
    formatted = str;
  } else if (len <= 5) {
    // e.g. 40560 → 40,560
    formatted = str.slice(0, len - 3) + "," + str.slice(len - 3);
  } else {
    // South Asian grouping: last 3 digits, then groups of 2
    const last3 = str.slice(len - 3);
    const remaining = str.slice(0, len - 3);
    const groups: string[] = [];
    let i = remaining.length;
    while (i > 0) {
      const start = Math.max(0, i - 2);
      groups.unshift(remaining.slice(start, i));
      i = start;
    }
    formatted = groups.join(",") + "," + last3;
  }
  return (isNegative ? "-" : "") + "रू " + formatted;
}

/**
 * Returns a compact label for display in tight UI slots, e.g. "रू 1.5L" or "रू 12K"
 */
export function formatNprCompact(amount: number): string {
  if (amount >= 10_000_000) return `रू ${(amount / 10_000_000).toFixed(1)}Cr`;
  if (amount >= 100_000) return `रू ${(amount / 100_000).toFixed(2)}L`;
  if (amount >= 1_000) return `रू ${(amount / 1_000).toFixed(1)}K`;
  return formatNpr(amount);
}

// ─── BIKRAM SAMBAT (B.S.) CALENDAR CONVERTER ─────────────────────────────────

/**
 * Nepali month names in English and Devanagari
 */
export const BS_MONTHS_EN = [
  "Baisakh", "Jestha", "Ashadh", "Shrawan", "Bhadra", "Ashwin",
  "Kartik", "Mangsir", "Poush", "Magh", "Falgun", "Chaitra",
];

export const BS_MONTHS_NP = [
  "बैशाख", "जेठ", "असार", "श्रावण", "भाद्र", "आश्विन",
  "कार्तिक", "मंसिर", "पौष", "माघ", "फाल्गुन", "चैत्र",
];

/**
 * Nepali digits (०-९)
 */
const NP_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];

function toNepaliDigits(n: number): string {
  return n.toString().split("").map((d) => NP_DIGITS[parseInt(d)] ?? d).join("");
}

/**
 * B.S. year data: each entry is [year_bs, year_ad, days_in_each_of_12_months]
 * This covers A.D. 2000–2033 (B.S. 2057–2090)
 */
const BS_YEAR_DATA: [number, number, number[]][] = [
  [2057, 2000, [30,32,31,32,31,30,30,30,29,30,29,31]],
  [2058, 2001, [31,31,32,31,31,31,30,29,30,29,30,30]],
  [2059, 2002, [31,31,32,32,31,30,30,29,30,29,30,30]],
  [2060, 2003, [31,32,31,32,31,30,30,30,29,29,30,31]],
  [2061, 2004, [30,32,31,32,31,30,30,30,29,30,29,31]],
  [2062, 2005, [31,31,32,32,31,30,30,29,30,29,30,30]],
  [2063, 2006, [31,31,32,31,31,30,30,29,30,29,30,30]],
  [2064, 2007, [31,32,31,32,31,30,30,30,29,29,30,31]],
  [2065, 2008, [30,32,31,32,31,30,30,30,29,30,29,31]],
  [2066, 2009, [31,31,32,31,31,31,30,29,30,29,30,30]],
  [2067, 2010, [31,31,32,32,31,30,30,29,30,29,30,30]],
  [2068, 2011, [31,32,31,32,31,30,30,30,29,29,30,31]],
  [2069, 2012, [31,31,31,32,31,31,29,30,30,29,29,31]],
  [2070, 2013, [31,31,32,31,31,31,30,29,30,29,30,30]],
  [2071, 2014, [31,31,32,32,31,30,30,29,30,29,30,30]],
  [2072, 2015, [31,32,31,32,31,30,30,30,29,29,30,31]],
  [2073, 2016, [31,31,31,32,31,31,30,29,30,29,30,30]],
  [2074, 2017, [31,31,32,31,31,31,30,29,30,29,30,30]],
  [2075, 2018, [31,32,31,32,31,30,30,30,29,29,30,30]],
  [2076, 2019, [31,32,31,32,31,30,30,30,29,30,29,31]],
  [2077, 2020, [30,32,31,32,31,30,30,30,29,30,29,31]],
  [2078, 2021, [31,31,32,31,31,31,30,29,30,29,30,30]],
  [2079, 2022, [31,31,32,32,31,30,30,29,30,29,30,30]],
  [2080, 2023, [31,32,31,32,31,30,30,30,29,29,30,31]],
  [2081, 2024, [31,31,31,32,31,31,29,30,30,29,29,31]],
  [2082, 2025, [31,31,32,31,31,31,30,29,30,29,30,30]],
  [2083, 2026, [31,31,32,32,31,30,30,29,30,29,30,30]],
  [2084, 2027, [31,32,31,32,31,30,30,30,29,29,30,31]],
  [2085, 2028, [31,31,31,32,31,31,30,29,30,29,30,30]],
  [2086, 2029, [31,31,32,31,31,31,30,29,30,29,30,30]],
  [2087, 2030, [31,32,31,32,31,30,30,30,29,29,30,30]],
  [2088, 2031, [31,32,31,32,31,30,30,30,29,30,29,31]],
  [2089, 2032, [31,31,32,31,31,31,30,29,30,29,30,30]],
  [2090, 2033, [31,31,32,32,31,30,30,29,30,29,30,30]],
];

export interface BsDate {
  year: number;
  month: number; // 1-12
  day: number;
  monthNameEn: string;
  monthNameNp: string;
  formatted: string;       // "2083 Kartik 22"
  formattedNp: string;     // "२०८३ कार्तिक २२"
  iso: string;             // "2083-07-22"
}

/**
 * Converts an A.D. Date to Bikram Sambat (B.S.) date.
 * Uses Nepal Timezone (UTC+05:45) for all comparisons.
 */
export function adToBs(date: Date): BsDate {
  // Nepal offset: +05:45 = 345 minutes
  const nepalOffset = 345;
  const utcMs = date.getTime() + date.getTimezoneOffset() * 60000;
  const nepalMs = utcMs + nepalOffset * 60000;
  const nepalDate = new Date(nepalMs);

  const adYear = nepalDate.getFullYear();
  const adMonth = nepalDate.getMonth() + 1; // 1-12
  const adDay = nepalDate.getDate();

  // B.S. epoch: 1 Baisakh 2057 = 14 April 2000 (A.D.)
  const epochAd = new Date(2000, 3, 14); // April 14 2000
  const epochUtcMs = epochAd.getTime() + epochAd.getTimezoneOffset() * 60000;

  // Days since epoch
  let daysSinceEpoch = Math.floor((nepalMs - epochUtcMs) / 86400000);

  // Walk through BS_YEAR_DATA
  let bsYear = 2057;
  let bsMonth = 1;
  let bsDay = 1;

  for (const [yr, , months] of BS_YEAR_DATA) {
    bsYear = yr;
    for (let m = 0; m < 12; m++) {
      const daysInMonth = months[m];
      if (daysSinceEpoch < daysInMonth) {
        bsMonth = m + 1;
        bsDay = daysSinceEpoch + 1;
        return buildBsDate(bsYear, bsMonth, bsDay);
      }
      daysSinceEpoch -= daysInMonth;
    }
  }
  // Fallback for dates beyond table
  return buildBsDate(bsYear, bsMonth, bsDay);
}

function buildBsDate(year: number, month: number, day: number): BsDate {
  const monthNameEn = BS_MONTHS_EN[month - 1] ?? "Unknown";
  const monthNameNp = BS_MONTHS_NP[month - 1] ?? "?";
  return {
    year,
    month,
    day,
    monthNameEn,
    monthNameNp,
    formatted: `${year} ${monthNameEn} ${day}`,
    formattedNp: `${toNepaliDigits(year)} ${monthNameNp} ${toNepaliDigits(day)}`,
    iso: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
  };
}

/**
 * Returns the current B.S. date using Nepal's timezone.
 */
export function getCurrentBsDate(): BsDate {
  return adToBs(new Date());
}

/**
 * Returns the current Nepal time as a formatted string.
 * e.g. "10:30 AM NST (UTC+05:45)"
 */
export function getCurrentNepalTime(): string {
  const now = new Date();
  const nepalOffset = 345;
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
  const nepalMs = utcMs + nepalOffset * 60000;
  const nepalDate = new Date(nepalMs);

  const h = nepalDate.getHours();
  const m = nepalDate.getMinutes();
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, "0")} ${ampm} NST`;
}

/**
 * Returns the current fiscal year string in B.S.
 * Nepal fiscal year runs Shrawan (month 4) → Ashadh (month 3)
 * e.g. if current is B.S. 2083 Kartik → fiscal year "2083/84"
 */
export function getCurrentFiscalYear(): string {
  const bs = getCurrentBsDate();
  // Fiscal year starts Shrawan (month 4)
  if (bs.month >= 4) {
    return `${bs.year}/${(bs.year + 1).toString().slice(-2)}`;
  } else {
    return `${bs.year - 1}/${bs.year.toString().slice(-2)}`;
  }
}

// ─── BILINGUAL TRANSLATION DICTIONARY ────────────────────────────────────────

export type Locale = "en" | "np";

export interface TranslationDict {
  // Nav & General
  dashboard: string;
  orders: string;
  blacklist: string;
  billing: string;
  settings: string;
  logout: string;
  language: string;
  search: string;
  filter: string;
  export: string;
  print: string;
  save: string;
  cancel: string;
  confirm: string;
  close: string;
  loading: string;
  success: string;
  error: string;
  warning: string;

  // Order stages
  pendingVerification: string;
  awaitingDeposit: string;
  readyToDispatch: string;
  dispatched: string;
  attempt1Failed: string;
  rescheduled: string;
  delivered: string;
  rtoReturned: string;
  cancelledFake: string;

  // Gate labels
  gate1Label: string;
  gate2Label: string;
  gate3Label: string;
  gate4Label: string;
  gatePassed: string;
  gateFailed: string;
  gatePending: string;

  // Buyer checkout
  checkoutTitle: string;
  buyerName: string;
  buyerPhone: string;
  province: string;
  district: string;
  municipality: string;
  wardNumber: string;
  toleChowk: string;
  nearestLandmark: string;
  productName: string;
  quantity: string;
  totalAmount: string;
  depositAmount: string;
  netCodAmount: string;
  payNow: string;
  payViaESewa: string;
  payViaKhalti: string;
  payViaFonepay: string;
  orderConfirmed: string;
  orderConfirmedMsg: string;

  // Validation errors
  invalidPhone: string;
  blacklistedPhone: string;
  watchlistPhone: string;
  vagueLandmark: string;
  validWardRange: string;

  // Waybill
  waybillTitle: string;
  seller: string;
  buyer: string;
  deliverTo: string;
  codToCollect: string;
  lessDeposit: string;
  netCod: string;
  courierHub: string;
  bsDate: string;
  trackingId: string;

  // ROI Banner
  roiTitle: string;
  ordersBlocked: string;
  rtoRateLabel: string;
  netCashSaved: string;
  baselineRto: string;
  bhaarosaRto: string;

  // SaaS Plans
  starterPlan: string;
  growthPlan: string;
  enterprisePlan: string;
  perMonth: string;
  vatIncluded: string;
  smsCredits: string;
  topUpSms: string;
}

const EN: TranslationDict = {
  dashboard: "Dashboard",
  orders: "Orders",
  blacklist: "Fraud Shield",
  billing: "Billing",
  settings: "Settings",
  logout: "Log Out",
  language: "English",
  search: "Search",
  filter: "Filter",
  export: "Export",
  print: "Print",
  save: "Save",
  cancel: "Cancel",
  confirm: "Confirm",
  close: "Close",
  loading: "Loading…",
  success: "Success",
  error: "Error",
  warning: "Warning",

  pendingVerification: "Pending Verification",
  awaitingDeposit: "Awaiting NPR 100 Deposit",
  readyToDispatch: "Ready to Dispatch ✓",
  dispatched: "Dispatched",
  attempt1Failed: "Attempt 1 Exception",
  rescheduled: "Rescheduled",
  delivered: "Delivered ✓",
  rtoReturned: "RTO Returned",
  cancelledFake: "Cancelled — Fake Order",

  gate1Label: "Gate 1: Phone & Blacklist",
  gate2Label: "Gate 2: Address & Landmark",
  gate3Label: "Gate 3: NPR 100 Deposit",
  gate4Label: "Gate 4: Courier Routing",
  gatePassed: "Passed",
  gateFailed: "Failed",
  gatePending: "Pending",

  checkoutTitle: "Confirm Your Order",
  buyerName: "Your Full Name",
  buyerPhone: "Mobile Number (10 digits)",
  province: "Province",
  district: "District",
  municipality: "Municipality / Rural Municipality",
  wardNumber: "Ward Number (1–35)",
  toleChowk: "Tole / Chowk Name",
  nearestLandmark: "Nearest Landmark (school, hospital, bank…)",
  productName: "Product",
  quantity: "Qty",
  totalAmount: "Total Amount",
  depositAmount: "Pay Now (Token Deposit)",
  netCodAmount: "Pay at Door (COD Balance)",
  payNow: "Pay Token Deposit",
  payViaESewa: "Pay via eSewa",
  payViaKhalti: "Pay via Khalti",
  payViaFonepay: "Scan Fonepay QR",
  orderConfirmed: "Order Confirmed!",
  orderConfirmedMsg: "Your token deposit is confirmed. The remaining balance will be collected at your door.",

  invalidPhone: "Please enter a valid 10-digit Nepali mobile number (NTC, Ncell, or Smart).",
  blacklistedPhone: "This number has a history of refusing COD deliveries. Full prepayment is required.",
  watchlistPhone: "This number is on watchlist. A 15% advance deposit is required.",
  vagueLandmark: "Please add a specific landmark (nearby school, bank, mandir, or hospital) so your parcel is not delayed.",
  validWardRange: "Ward number must be between 1 and 35.",

  waybillTitle: "Courier Waybill",
  seller: "From (Seller)",
  buyer: "To (Buyer)",
  deliverTo: "Deliver To",
  codToCollect: "COD to Collect",
  lessDeposit: "Less: Token Deposit Paid",
  netCod: "NET COD AT DOOR",
  courierHub: "Courier Hub",
  bsDate: "Date (B.S.)",
  trackingId: "Tracking No.",

  roiTitle: "RTO Protection & Cash Saved",
  ordersBlocked: "Fake Orders Blocked",
  rtoRateLabel: "RTO Rate",
  netCashSaved: "Net Cash Saved",
  baselineRto: "Before BharosaCOD",
  bhaarosaRto: "With BharosaCOD",

  starterPlan: "Starter",
  growthPlan: "Growth",
  enterprisePlan: "Enterprise",
  perMonth: "/month",
  vatIncluded: "(incl. 13% VAT)",
  smsCredits: "SMS Credits",
  topUpSms: "Top Up SMS Credits",
};

const NP: TranslationDict = {
  dashboard: "ड्यासबोर्ड",
  orders: "अर्डरहरू",
  blacklist: "ठगी सुरक्षा",
  billing: "बिलिङ",
  settings: "सेटिङ",
  logout: "लग आउट",
  language: "नेपाली",
  search: "खोज्नुहोस्",
  filter: "फिल्टर",
  export: "निर्यात",
  print: "प्रिन्ट",
  save: "सुरक्षित गर्नुहोस्",
  cancel: "रद्द गर्नुहोस्",
  confirm: "पुष्टि गर्नुहोस्",
  close: "बन्द गर्नुहोस्",
  loading: "लोड हुँदैछ…",
  success: "सफल",
  error: "त्रुटि",
  warning: "चेतावनी",

  pendingVerification: "प्रमाणिकरण बाँकी",
  awaitingDeposit: "रू १०० धरौटी बाँकी",
  readyToDispatch: "पठाउन तयार ✓",
  dispatched: "पठाइसकिएको",
  attempt1Failed: "पहिलो प्रयास असफल",
  rescheduled: "पुनः समय तय",
  delivered: "डेलिभरी भयो ✓",
  rtoReturned: "फिर्ता आयो",
  cancelledFake: "रद्द — नक्कली अर्डर",

  gate1Label: "गेट १: फोन र ब्ल्याकलिस्ट",
  gate2Label: "गेट २: ठेगाना र लँडमार्क",
  gate3Label: "गेट ३: रू १०० धरौटी",
  gate4Label: "गेट ४: कुरियर राउटिङ",
  gatePassed: "पास भयो",
  gateFailed: "असफल",
  gatePending: "बाँकी",

  checkoutTitle: "आफ्नो अर्डर पुष्टि गर्नुहोस्",
  buyerName: "पूरा नाम",
  buyerPhone: "मोबाइल नम्बर (१० अंक)",
  province: "प्रदेश",
  district: "जिल्ला",
  municipality: "नगरपालिका / गाउँपालिका",
  wardNumber: "वडा नम्बर (१–३५)",
  toleChowk: "टोल / चोकको नाम",
  nearestLandmark: "नजिकको लँडमार्क (स्कुल, अस्पताल, बैंक…)",
  productName: "सामान",
  quantity: "मात्रा",
  totalAmount: "जम्मा रकम",
  depositAmount: "अहिले तिर्नुस् (टोकन धरौटी)",
  netCodAmount: "ढोकामा तिर्नुस् (COD ब्यालेन्स)",
  payNow: "टोकन धरौटी तिर्नुस्",
  payViaESewa: "eSewa मार्फत तिर्नुस्",
  payViaKhalti: "Khalti मार्फत तिर्नुस्",
  payViaFonepay: "Fonepay QR स्क्यान गर्नुस्",
  orderConfirmed: "अर्डर पुष्टि भयो!",
  orderConfirmedMsg: "तपाईंको टोकन धरौटी पुष्टि भयो। बाँकी रकम ढोकामा तिर्नुहोस्।",

  invalidPhone: "कृपया मान्य १०-अंकको नेपाली मोबाइल नम्बर दिनुहोस् (NTC, Ncell, वा Smart)।",
  blacklistedPhone: "यो नम्बरले पहिले COD डेलिभरी अस्वीकार गरेको छ। पूर्ण अग्रिम भुक्तानी आवश्यक छ।",
  watchlistPhone: "यो नम्बर निगरानी सूचीमा छ। १५% अग्रिम धरौटी आवश्यक छ।",
  vagueLandmark: "कुरियर दाइलाई सजिलो होस् भनेर नजिकको स्कुल, बैंक, मन्दिर वा अस्पतालको नाम लेख्नुहोस्।",
  validWardRange: "वडा नम्बर १ देखि ३५ सम्म हुनुपर्छ।",

  waybillTitle: "कुरियर वेबिल",
  seller: "पठाउने (विक्रेता)",
  buyer: "पाउने (ग्राहक)",
  deliverTo: "यहाँ पुर्याउनुस्",
  codToCollect: "COD संकलन गर्नुस्",
  lessDeposit: "घटाउनुस्: टोकन धरौटी",
  netCod: "ढोकामा COD लिने रकम",
  courierHub: "कुरियर हब",
  bsDate: "मिति (वि.सं.)",
  trackingId: "ट्र्याकिङ नं.",

  roiTitle: "RTO सुरक्षा र बचत भएको रकम",
  ordersBlocked: "नक्कली अर्डर रोकिए",
  rtoRateLabel: "RTO दर",
  netCashSaved: "कुल बचत (NPR)",
  baselineRto: "BharosaCOD अघि",
  bhaarosaRto: "BharosaCOD सँग",

  starterPlan: "स्टार्टर",
  growthPlan: "ग्रोथ",
  enterprisePlan: "एन्टरप्राइज",
  perMonth: "/महिना",
  vatIncluded: "(१३% VAT सहित)",
  smsCredits: "SMS क्रेडिट",
  topUpSms: "SMS क्रेडिट थप्नुस्",
};

export const TRANSLATIONS: Record<Locale, TranslationDict> = { en: EN, np: NP };

/**
 * Hook-like helper: get translation function for a given locale.
 */
export function getT(locale: Locale) {
  return (key: keyof TranslationDict): string => TRANSLATIONS[locale][key];
}

