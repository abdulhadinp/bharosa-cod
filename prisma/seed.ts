/**
 * BharosaCOD Nepal — Seed Data
 * Pre-populates realistic Nepali social commerce data for immediate testing.
 * Store: Kathmandu Urban Wear & Gadgets (PAN: 609845123, B.S. FY 2083/84)
 */

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding BharosaCOD Nepal database…");

  // ─── 1. MERCHANT ──────────────────────────────────────────────────────────
  const merchant = await prisma.merchant.upsert({
    where: { email: "owner@kathmanduurbangadgets.com.np" },
    update: {},
    create: {
      storeName: "Kathmandu Urban Wear & Gadgets",
      storeSlug: "ktm-urban-gadgets",
      panNumber: "609845123",
      phone: "9841500100",
      email: "owner@kathmanduurbangadgets.com.np",
      passwordHash: await bcrypt.hash("BharosaCOD@2083!", 10),
      planTier: "GROWTH",
      smsCredits: 850,
      defaultTokenAmount: 100,
      highValueThreshold: 5000,
      highValuePercent: 10,
      avgForwardFee: 135,
      avgReturnPenalty: 75,
      avgAdSpendPerOrder: 250,
      avgPackagingCost: 45,
      eSewaProductCode: "EPAYTEST",
    },
  });
  console.log(`✅ Merchant: ${merchant.storeName} (${merchant.id})`);

  // ─── 2. CONSORTIUM BLACKLIST DATABASE ─────────────────────────────────────
  const consortiumData = [
    // Blacklisted — repeat COD refusers
    { phone: "9841000001", operator: "NTC", rto: 3, blacklisted: true, score: 95, reason: "Refused COD 3 times across 2 Kathmandu merchants" },
    { phone: "9801000002", operator: "NCELL", rto: 4, blacklisted: true, score: 98, reason: "Fake address in Pokhara, refused delivery" },
    { phone: "9851000003", operator: "NTC", rto: 2, blacklisted: true, score: 85, reason: "Ordered 5 items from 3 merchants, refused all" },
    { phone: "9841000004", operator: "NTC", rto: 3, blacklisted: true, score: 90, reason: "Serial refuser — Butwal area" },
    { phone: "9811000005", operator: "NCELL", rto: 2, blacklisted: true, score: 80, reason: "Vague address + refused on attempt 1" },

    // Watchlist — 1 RTO refusal
    { phone: "9841100001", operator: "NTC", rto: 1, blacklisted: false, score: 45, reason: "1 RTO refusal — Biratnagar" },
    { phone: "9801100002", operator: "NCELL", rto: 1, blacklisted: false, score: 40, reason: "1 RTO — Chitwan" },
    { phone: "9851100003", operator: "NTC", rto: 1, blacklisted: false, score: 35, reason: "Missed delivery, then refused reschedule" },

    // Clean buyers — trusted repeat customers
    { phone: "9841200001", operator: "NTC", rto: 0, blacklisted: false, score: 10, reason: null },
    { phone: "9801200002", operator: "NCELL", rto: 0, blacklisted: false, score: 5, reason: null },
    { phone: "9851200003", operator: "NTC", rto: 0, blacklisted: false, score: 0, reason: null },
    { phone: "9841200004", operator: "NTC", rto: 0, blacklisted: false, score: 15, reason: null },
    { phone: "9611200005", operator: "SMART", rto: 0, blacklisted: false, score: 0, reason: null },
  ];

  for (const c of consortiumData) {
    await prisma.buyerConsortiumProfile.upsert({
      where: { phone: c.phone },
      update: {},
      create: {
        phone: c.phone,
        telecomOperator: c.operator,
        totalOrders: c.rto + Math.floor(Math.random() * 5) + 1,
        successfulOrders: Math.max(0, Math.floor(Math.random() * 3)),
        rtoRefusalCount: c.rto,
        isBlacklisted: c.blacklisted,
        riskScore: c.score,
        lastRtoReason: c.reason,
      },
    });
  }
  console.log(`✅ Consortium database: ${consortiumData.length} profiles seeded`);

  // ─── 3. PRE-SEEDED ORDERS ACROSS ALL STAGES ───────────────────────────────
  const bsDate = "2083-07-22";
  const bsDateFormatted = "2083 Kartik 22";

  const orders = [
    // ── Awaiting Gate 1-2 (Phone & Address pending)
    {
      orderNumber: "ORD-2083-0001",
      bsDate, bsDateFormatted,
      merchantId: merchant.id,
      channel: "FACEBOOK",
      buyerName: "Bikash Sharma",
      buyerPhone: "9841234568",
      telecomOperator: "NTC",
      gate1Passed: false,
      buyerRiskFlag: "CLEAN",
      province: "Bagmati", district: "Kathmandu", municipality: "Kathmandu Metropolitan City",
      wardNumber: 10, toleChowk: "Baneshwor", nearestLandmark: "",
      landmarkConfidence: 25,
      gate2Passed: false,
      productTitle: "Nike Air Max Sneakers (Blue, Size 42)",
      quantity: 1,
      totalAmountNpr: 4500,
      requiredDepositNpr: 100,
      depositPaidNpr: 0,
      netCodCollectibleNpr: 4500,
      deliveryStatus: "PENDING_VERIFICATION",
    },
    // ── Awaiting Gate 3 (NPR 100 Deposit pending)
    {
      orderNumber: "ORD-2083-0002",
      bsDate, bsDateFormatted,
      merchantId: merchant.id,
      channel: "INSTAGRAM",
      buyerName: "Sunita Tamang",
      buyerPhone: "9801200002",
      telecomOperator: "NCELL",
      gate1Passed: true,
      buyerRiskFlag: "CLEAN",
      province: "Bagmati", district: "Lalitpur", municipality: "Lalitpur Metropolitan City",
      wardNumber: 7, toleChowk: "Kumaripati, Jawalakhel",
      nearestLandmark: "Opposite Jawalakhel Zoo gate, near Standard Chartered Bank",
      landmarkConfidence: 90,
      gate2Passed: true,
      productTitle: "Handloom Dhaka Kurta Set (Maroon)",
      quantity: 2,
      totalAmountNpr: 2800,
      requiredDepositNpr: 100,
      depositPaidNpr: 0,
      netCodCollectibleNpr: 2800,
      deliveryStatus: "AWAITING_DEPOSIT",
    },
    // ── 100% Verified — Ready to Dispatch (All 3 gates passed)
    {
      orderNumber: "ORD-2083-0003",
      bsDate, bsDateFormatted,
      merchantId: merchant.id,
      channel: "WHATSAPP",
      buyerName: "Ramesh Paudel",
      buyerPhone: "9851200003",
      telecomOperator: "NTC",
      gate1Passed: true,
      buyerRiskFlag: "CLEAN",
      province: "Bagmati", district: "Kathmandu", municipality: "Kathmandu Metropolitan City",
      wardNumber: 29, toleChowk: "Bouddha, Jorpati Road",
      nearestLandmark: "Near Boudhanath Stupa east gate, behind Himalayan Java Coffee",
      landmarkConfidence: 95,
      gate2Passed: true,
      productTitle: "JBL Flip 6 Bluetooth Speaker",
      quantity: 1,
      totalAmountNpr: 7200,
      requiredDepositNpr: 720, // 10% of 7200 (high-value > 5000)
      depositPaidNpr: 720,
      netCodCollectibleNpr: 6480,
      paymentGateway: "KHALTI",
      gatewayTransactionId: "KHALTI-TXN-2083-003",
      gate3Passed: true,
      depositVerifiedAt: new Date("2026-11-07T14:30:00+05:45"),
      assignedCourier: "PATHAO",
      courierHubDestination: "Kathmandu Valley Dispatch",
      deliveryStatus: "READY_TO_DISPATCH",
    },
    // ── Dispatched — In Transit
    {
      orderNumber: "ORD-2083-0004",
      bsDate: "2083-07-20", bsDateFormatted: "2083 Kartik 20",
      merchantId: merchant.id,
      channel: "TIKTOK",
      buyerName: "Priya Shrestha",
      buyerPhone: "9841200001",
      telecomOperator: "NTC",
      gate1Passed: true,
      buyerRiskFlag: "CLEAN",
      province: "Gandaki", district: "Kaski", municipality: "Pokhara Metropolitan City",
      wardNumber: 6, toleChowk: "Lakeside, Baidam",
      nearestLandmark: "Opposite Fewa Lake Boat Station, near Yak & Yeti Hotel",
      landmarkConfidence: 92,
      gate2Passed: true,
      productTitle: "Levi's 511 Slim Fit Jeans (Black, W32L30)",
      quantity: 1,
      totalAmountNpr: 3200,
      requiredDepositNpr: 100,
      depositPaidNpr: 100,
      netCodCollectibleNpr: 3100,
      paymentGateway: "ESEWA",
      gatewayTransactionId: "ESEWA-TXN-2083-004",
      gate3Passed: true,
      depositVerifiedAt: new Date("2026-11-05T10:00:00+05:45"),
      assignedCourier: "NCM",
      courierTrackingId: "NCM-2083-KSK-004",
      courierHubDestination: "Pokhara Hub",
      deliveryStatus: "DISPATCHED",
      attemptCount: 0,
    },
    // ── Attempt 1 Exception — Buyer missed courier call
    {
      orderNumber: "ORD-2083-0005",
      bsDate: "2083-07-19", bsDateFormatted: "2083 Kartik 19",
      merchantId: merchant.id,
      channel: "FACEBOOK",
      buyerName: "Aarav Thapa",
      buyerPhone: "9841200004",
      telecomOperator: "NTC",
      gate1Passed: true,
      buyerRiskFlag: "CLEAN",
      province: "Lumbini", district: "Rupandehi", municipality: "Butwal Sub-Metropolitan City",
      wardNumber: 11, toleChowk: "Traffic Chowk, Butwal",
      nearestLandmark: "Opposite Butwal Hospital, near NIC Asia Bank ATM",
      landmarkConfidence: 88,
      gate2Passed: true,
      productTitle: "OnePlus Nord CE 4 Lite Phone Case (Pack of 2)",
      quantity: 1,
      totalAmountNpr: 850,
      requiredDepositNpr: 100,
      depositPaidNpr: 100,
      netCodCollectibleNpr: 750,
      paymentGateway: "FONEPAY_QR",
      gatewayTransactionId: "FONEPAY-TXN-2083-005",
      gate3Passed: true,
      depositVerifiedAt: new Date("2026-11-04T16:00:00+05:45"),
      assignedCourier: "NCM",
      courierTrackingId: "NCM-2083-RPD-005",
      courierHubDestination: "Butwal Hub",
      deliveryStatus: "ATTEMPT_1_FAILED",
      attemptCount: 1,
      rescheduleNote: "Buyer sent reschedule: Available 4 PM – 7 PM",
    },
    // ── Delivered — COD Settled
    {
      orderNumber: "ORD-2083-0006",
      bsDate: "2083-07-18", bsDateFormatted: "2083 Kartik 18",
      merchantId: merchant.id,
      channel: "WEBSITE",
      buyerName: "Manisha Gurung",
      buyerPhone: "9611200005",
      telecomOperator: "SMART",
      gate1Passed: true,
      buyerRiskFlag: "CLEAN",
      province: "Bagmati", district: "Bhaktapur", municipality: "Bhaktapur Municipality",
      wardNumber: 3, toleChowk: "Suryamadhi, Bhaktapur Durbar Square Area",
      nearestLandmark: "Behind Bhaktapur Durbar Square east entrance, near Peacock Restaurant",
      landmarkConfidence: 93,
      gate2Passed: true,
      productTitle: "Himalayan Pashmina Shawl (Cream White)",
      quantity: 3,
      totalAmountNpr: 5400,
      requiredDepositNpr: 540, // 10% high-value
      depositPaidNpr: 540,
      netCodCollectibleNpr: 4860,
      paymentGateway: "KHALTI",
      gatewayTransactionId: "KHALTI-TXN-2083-006",
      gate3Passed: true,
      depositVerifiedAt: new Date("2026-11-03T11:00:00+05:45"),
      assignedCourier: "PATHAO",
      courierTrackingId: "PATHAO-BKT-006",
      courierHubDestination: "Kathmandu Valley Dispatch",
      deliveryStatus: "DELIVERED",
      attemptCount: 1,
    },
    // ── RTO Returned — Blacklisted buyer
    {
      orderNumber: "ORD-2083-0007",
      bsDate: "2083-07-15", bsDateFormatted: "2083 Kartik 15",
      merchantId: merchant.id,
      channel: "FACEBOOK",
      buyerName: "Ram Bahadur Thapa",
      buyerPhone: "9841000001", // Known blacklisted
      telecomOperator: "NTC",
      gate1Passed: false, // BLOCKED at Gate 1 by consortium
      buyerRiskFlag: "BLACKLISTED",
      province: "Bagmati", district: "Kathmandu", municipality: "Kathmandu Metropolitan City",
      wardNumber: 16, toleChowk: "Naxal, Bhagwati Bahal",
      nearestLandmark: "Opposite Rastriya Banijya Bank, near Naxal Bhagwati Mandir",
      landmarkConfidence: 85,
      gate2Passed: true,
      productTitle: "Samsung Galaxy Buds2 Pro",
      quantity: 1,
      totalAmountNpr: 12500,
      requiredDepositNpr: 12500, // 100% required — BLACKLISTED
      depositPaidNpr: 0,
      netCodCollectibleNpr: 12500,
      deliveryStatus: "CANCELLED_FAKE",
      reportedToConsortium: true,
    },
    // ── Watchlist buyer — partial deposit required
    {
      orderNumber: "ORD-2083-0008",
      bsDate, bsDateFormatted,
      merchantId: merchant.id,
      channel: "INSTAGRAM",
      buyerName: "Dipesh Karki",
      buyerPhone: "9841100001", // Watchlist — 1 RTO
      telecomOperator: "NTC",
      gate1Passed: true,
      buyerRiskFlag: "WATCHLIST",
      province: "Province No. 1", district: "Sunsari", municipality: "Itahari Sub-Metropolitan City",
      wardNumber: 8, toleChowk: "Itahari Chowk, Main Road",
      nearestLandmark: "Near Itahari Hospital, opposite NIC Asia Bank",
      landmarkConfidence: 82,
      gate2Passed: true,
      productTitle: "Redmi Note 13 Pro 5G Tempered Glass (3 Pack)",
      quantity: 2,
      totalAmountNpr: 1800,
      requiredDepositNpr: 270, // 15% of 1800 = 270
      depositPaidNpr: 270,
      netCodCollectibleNpr: 1530,
      paymentGateway: "ESEWA",
      gatewayTransactionId: "ESEWA-TXN-2083-008",
      gate3Passed: true,
      depositVerifiedAt: new Date("2026-11-08T09:00:00+05:45"),
      assignedCourier: "NCM",
      courierHubDestination: "Itahari Hub",
      deliveryStatus: "READY_TO_DISPATCH",
    },
  ];

  for (const order of orders) {
    await prisma.order.upsert({
      where: { orderNumber: order.orderNumber },
      update: {},
      create: order as any,
    });
  }
  console.log(`✅ Orders: ${orders.length} sample orders seeded across all pipeline stages`);

  // ─── 4. SUBSCRIPTION INVOICE ──────────────────────────────────────────────
  await prisma.subscriptionInvoice.create({
    data: {
      merchantId: merchant.id,
      planTier: "GROWTH",
      amountNpr: 5650,
      vatNpr: 735, // 13% of 5650
      totalNpr: 6385,
      bsDate: "2083-07-01",
      bsDateFormatted: "2083 Kartik 01",
      dueDate: new Date("2026-11-16T23:59:59+05:45"),
      status: "PENDING",
    },
  });
  console.log("✅ Subscription invoice seeded");

  console.log("\n🎉 BharosaCOD seed data complete!");
  console.log(`\nTest credentials:\n  Email: owner@kathmanduurbangadgets.com.np\n  Password: BharosaCOD@2083!\n`);
  console.log("Test phones:");
  console.log("  Blacklisted: 9841000001, 9801000002, 9851000003");
  console.log("  Watchlist:   9841100001, 9801100002");
  console.log("  Clean:       9841200001, 9801200002, 9851200003");
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => { console.error(e); prisma.$disconnect(); process.exit(1); });

