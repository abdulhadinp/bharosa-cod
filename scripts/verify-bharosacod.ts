import { formatNpr, formatNprCompact, adToBs } from "../src/lib/nepal-localization";
import {
  detectOperator,
  normalizePhone,
  scoreLandmarkQuality,
  runGate1,
  runGate2,
  assignOptimalCourier,
  calculateRequiredDeposit,
} from "../src/lib/four-gate-engine";
import { generateESewaSignature } from "../src/lib/payment-signatures";
import { exportToPathaoCsv, exportToNcmCsv } from "../src/lib/courier-apis";
import { PrismaClient } from "@prisma/client";

async function runTestSuite() {
  console.log("================================================================");
  console.log("   BHAROSA COD NEPAL — AUTOMATED LAUNCH VERIFICATION SUITE      ");
  console.log("================================================================\n");

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string) {
    if (condition) {
      console.log(`  [PASS] ${testName}`);
      passed++;
    } else {
      console.error(`  [FAIL] ${testName}`);
      failed++;
    }
  }

  // 1. NEPAL CURRENCY LOCALIZATION
  console.log("1. Testing Nepal Lakh/Crore Currency Formatting:");
  assert(formatNpr(40560) === "रू 40,560", "formatNpr(40560) == 'रू 40,560'");
  assert(formatNpr(150000) === "रू 1,50,000", "formatNpr(150000) == 'रू 1,50,000'");
  assert(formatNpr(10000000) === "रू 1,00,00,000", "formatNpr(10000000) == 'रू 1,00,00,000' (1 Crore)");
  assert(formatNprCompact(150000) === "रू 1.50L", "formatNprCompact(150000) == 'रू 1.50L'");

  // 2. BIKRAM SAMBAT CALENDAR
  console.log("\n2. Testing Bikram Sambat (B.S.) Calendar Converter:");
  const testDate = new Date("2026-11-08T00:00:00Z");
  const bs = adToBs(testDate);
  assert(bs.year === 2083, `Year 2026 converts to B.S. 2083 (got: ${bs.year})`);
  assert(bs.monthNameEn === "Kartik", `Month converts to Kartik (got: ${bs.monthNameEn})`);
  assert(bs.formatted.includes("2083"), "Formatted string includes 2083");

  // 3. TELECOM VALIDATION & REGEX
  console.log("\n3. Testing 10-Digit Telecom Regexes:");
  assert(detectOperator(normalizePhone("+977-9841234567")) === "NTC", "NTC prefix (984) detected");
  assert(detectOperator(normalizePhone("9851000000")) === "NTC", "NTC postpaid (985) detected");
  assert(detectOperator(normalizePhone("9801234567")) === "NCELL", "Ncell prefix (980) detected");
  assert(detectOperator(normalizePhone("9611234567")) === "SMART", "Smart Telecom (961) detected");
  assert(detectOperator("9991234567") === "UNKNOWN", "Invalid prefix rejected");

  // 4. GATE 1 CONSORTIUM LOGIC
  console.log("\n4. Testing Gate 1 Risk Tier Rules:");
  assert(calculateRequiredDeposit("BLACKLISTED", 5000) === 5000, "Blacklisted buyer requires 100% advance deposit");
  assert(calculateRequiredDeposit("WATCHLIST", 4000) === 600, "Watchlist buyer requires 15% deposit (रू 600 on रू 4,000)");
  assert(calculateRequiredDeposit("CLEAN", 3000) === 100, "Clean buyer under threshold requires standard रू 100 token");
  assert(calculateRequiredDeposit("CLEAN", 8000) === 800, "Clean buyer high-value requires 10% (रू 800 on रू 8,000)");

  // 5. GATE 2 LANDMARK QUALITY SCORER
  console.log("\n5. Testing Gate 2 NLP Landmark Scorer:");
  assert(scoreLandmarkQuality("Newroad", "Home") < 70, "Vague landmark 'Home' scored < 70");
  assert(scoreLandmarkQuality("Pokhara", "Newroad") < 70, "Vague single-word city scored < 70");
  assert(
    scoreLandmarkQuality("Baneshwor, Thapa Gaun", "Opposite Civil Hospital back gate, near Everest Bank ATM") >= 70,
    "Detailed landmark with spatial anchors scored >= 70"
  );

  // 6. GATE 3 PAYMENT SIGNATURES
  console.log("\n6. Testing eSewa EPAY V2 HMAC-SHA256 Signatures:");
  const testSig = generateESewaSignature(100, "TXN-TEST-1", "EPAYTEST", "8gBm/:&EnhH.1/q");
  assert(typeof testSig === "string" && testSig.length > 20, "eSewa V2 Base64 signature computed");

  // 7. GATE 4 MULTI-COURIER AUTO-ROUTING
  console.log("\n7. Testing Multi-Courier Auto-Routing Engine:");
  const ktmRouting = assignOptimalCourier({
    province: "Bagmati",
    district: "Kathmandu",
    municipality: "Kathmandu Metropolitan City",
    totalAmountNpr: 4500,
    depositPaidNpr: 100,
  });
  assert(ktmRouting.assignedCourier === "PATHAO", "Kathmandu order routed to Pathao Courier");

  const outValleyRouting = assignOptimalCourier({
    province: "Gandaki",
    district: "Kaski",
    municipality: "Pokhara Metropolitan City",
    totalAmountNpr: 3200,
    depositPaidNpr: 100,
  });
  assert(outValleyRouting.assignedCourier === "NCM", "Pokhara order routed to Nepal Can Move (NCM)");

  const teraiRouting = assignOptimalCourier({
    province: "Madhesh",
    district: "Parsa",
    municipality: "Birgunj Metropolitan City",
    totalAmountNpr: 5000,
    depositPaidNpr: 500,
  });
  assert(teraiRouting.assignedCourier === "DASH", "Birgunj order routed to Dash Logistics");

  const ruralRouting = assignOptimalCourier({
    province: "Karnali",
    district: "Jumla",
    municipality: "Chandannath Municipality",
    totalAmountNpr: 2400,
    depositPaidNpr: 100,
  });
  assert(ruralRouting.assignedCourier === "GAUBESI", "Jumla order routed to Gaubesi Logistics");

  // 8. COURIER MANIFEST EXPORTS
  console.log("\n8. Testing Pathao & NCM Manifest CSV Generators:");
  const sampleOrder: any = {
    orderNumber: "ORD-2083-0001",
    bsDateFormatted: "2083 Kartik 22",
    buyerName: "Sujan Shrestha",
    buyerPhone: "9841234567",
    province: "Bagmati",
    district: "Kathmandu",
    municipality: "Kathmandu Metropolitan City",
    wardNumber: 10,
    toleChowk: "Baneshwor",
    nearestLandmark: "Near Civil Hospital",
    totalAmountNpr: 4500,
    netCodCollectibleNpr: 4400,
    productTitle: "Jacket",
    quantity: 1,
    assignedCourier: "PATHAO",
    courierHubDestination: "KTM Hub",
  };
  const pathaoCsv = exportToPathaoCsv([sampleOrder]);
  assert(pathaoCsv.includes("Recipient Name") && pathaoCsv.includes("Sujan Shrestha"), "Pathao CSV manifest validated");
  const ncmCsv = exportToNcmCsv([sampleOrder]);
  assert(ncmCsv.includes("Destination Branch") && ncmCsv.includes("ORD-2083-0001"), "NCM CSV manifest validated");

  // 9. DOCKER POSTGRESQL CONNECTIVITY
  console.log("\n9. Testing Docker PostgreSQL Connection:");
  const prisma = new PrismaClient();
  try {
    const merchantCount = await prisma.merchant.count();
    const orderCount = await prisma.order.count();
    const consortiumCount = await prisma.buyerConsortiumProfile.count();
    assert(merchantCount >= 1, `PostgreSQL has active merchants (${merchantCount})`);
    assert(orderCount >= 8, `PostgreSQL has seeded orders (${orderCount})`);
    assert(consortiumCount >= 13, `PostgreSQL has active fraud consortium profiles (${consortiumCount})`);
  } catch (e: any) {
    console.error("  [FAIL] Database check failed:", e?.message);
    failed++;
  } finally {
    await prisma.$disconnect();
  }

  console.log("\n================================================================");
  console.log(`   VERIFICATION RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log("================================================================\n");

  if (failed > 0) {
    process.exit(1);
  }
}

runTestSuite();

