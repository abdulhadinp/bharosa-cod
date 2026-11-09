-- ============================================================================
-- BharosaCOD Nepal — Supabase PostgreSQL Schema
-- Run this in the Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)
-- ============================================================================

-- Clean up existing tables if re-running (safe order of dropping)
DROP TABLE IF EXISTS "SmsTopUp" CASCADE;
DROP TABLE IF EXISTS "SubscriptionInvoice" CASCADE;
DROP TABLE IF EXISTS "Order" CASCADE;
DROP TABLE IF EXISTS "RtoReport" CASCADE;
DROP TABLE IF EXISTS "BuyerConsortiumProfile" CASCADE;
DROP TABLE IF EXISTS "Merchant" CASCADE;

-- 1. Merchant Table (Store profiles, credentials, RTO risk settings)
CREATE TABLE "Merchant" (
    "id" TEXT NOT NULL,
    "storeName" TEXT NOT NULL,
    "storeSlug" TEXT NOT NULL,
    "panNumber" TEXT,
    "phone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "planTier" TEXT NOT NULL DEFAULT 'GROWTH',
    "smsCredits" INTEGER NOT NULL DEFAULT 250,
    "defaultTokenAmount" INTEGER NOT NULL DEFAULT 100,
    "highValueThreshold" INTEGER NOT NULL DEFAULT 5000,
    "highValuePercent" INTEGER NOT NULL DEFAULT 10,
    "avgForwardFee" INTEGER NOT NULL DEFAULT 135,
    "avgReturnPenalty" INTEGER NOT NULL DEFAULT 75,
    "avgAdSpendPerOrder" INTEGER NOT NULL DEFAULT 250,
    "avgPackagingCost" INTEGER NOT NULL DEFAULT 45,
    "eSewaProductCode" TEXT,
    "khaltiSecretKey" TEXT,
    "fonePayMerchantPan" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Merchant_pkey" PRIMARY KEY ("id")
);

-- 2. Buyer Consortium Profile (National Nepal COD Risk Database)
CREATE TABLE "BuyerConsortiumProfile" (
    "id" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "telecomOperator" TEXT NOT NULL,
    "totalOrders" INTEGER NOT NULL DEFAULT 0,
    "successfulOrders" INTEGER NOT NULL DEFAULT 0,
    "rtoRefusalCount" INTEGER NOT NULL DEFAULT 0,
    "isBlacklisted" BOOLEAN NOT NULL DEFAULT false,
    "riskScore" INTEGER NOT NULL DEFAULT 0,
    "lastRtoReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BuyerConsortiumProfile_pkey" PRIMARY KEY ("id")
);

-- 3. RTO Reports Table (Proof of refusal submitted by merchants)
CREATE TABLE "RtoReport" (
    "id" TEXT NOT NULL,
    "buyerPhone" TEXT NOT NULL,
    "reportedByMerchantId" TEXT NOT NULL,
    "orderNumber" TEXT NOT NULL,
    "rtoReason" TEXT NOT NULL,
    "photoProofUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RtoReport_pkey" PRIMARY KEY ("id")
);

-- 4. Order Table (Omnichannel 4-Gate lifecycle orders)
CREATE TABLE "Order" (
    "id" TEXT NOT NULL,
    "orderNumber" TEXT NOT NULL,
    "bsDate" TEXT NOT NULL,
    "bsDateFormatted" TEXT NOT NULL,
    "merchantId" TEXT NOT NULL,
    "channel" TEXT NOT NULL DEFAULT 'FACEBOOK',
    "buyerName" TEXT NOT NULL,
    "buyerPhone" TEXT NOT NULL,
    "telecomOperator" TEXT NOT NULL,
    "gate1Passed" BOOLEAN NOT NULL DEFAULT false,
    "buyerRiskFlag" TEXT NOT NULL DEFAULT 'CLEAN',
    "province" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "municipality" TEXT NOT NULL,
    "wardNumber" INTEGER NOT NULL,
    "toleChowk" TEXT NOT NULL,
    "nearestLandmark" TEXT NOT NULL,
    "landmarkConfidence" INTEGER NOT NULL DEFAULT 0,
    "gate2Passed" BOOLEAN NOT NULL DEFAULT false,
    "productTitle" TEXT NOT NULL,
    "productSku" TEXT,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "totalAmountNpr" INTEGER NOT NULL,
    "requiredDepositNpr" INTEGER NOT NULL DEFAULT 100,
    "depositPaidNpr" INTEGER NOT NULL DEFAULT 0,
    "netCodCollectibleNpr" INTEGER NOT NULL DEFAULT 0,
    "paymentGateway" TEXT,
    "gatewayTransactionId" TEXT,
    "gate3Passed" BOOLEAN NOT NULL DEFAULT false,
    "depositVerifiedAt" TIMESTAMP(3),
    "depositExpiresAt" TIMESTAMP(3),
    "assignedCourier" TEXT,
    "courierTrackingId" TEXT,
    "courierHubDestination" TEXT,
    "deliveryStatus" TEXT NOT NULL DEFAULT 'PENDING_VERIFICATION',
    "attemptCount" INTEGER NOT NULL DEFAULT 0,
    "rescheduleNote" TEXT,
    "rescheduleWindowStart" TEXT,
    "rtoPhotoProofUrl" TEXT,
    "reportedToConsortium" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
);

-- 5. Subscription Invoice (IRD 13% VAT SaaS billing)
CREATE TABLE "SubscriptionInvoice" (
    "id" TEXT NOT NULL,
    "merchantId" TEXT NOT NULL,
    "planTier" TEXT NOT NULL,
    "amountNpr" INTEGER NOT NULL,
    "vatNpr" INTEGER NOT NULL,
    "totalNpr" INTEGER NOT NULL,
    "bsDate" TEXT NOT NULL,
    "bsDateFormatted" TEXT NOT NULL,
    "dueDate" TIMESTAMP(3) NOT NULL,
    "paidAt" TIMESTAMP(3),
    "paymentGateway" TEXT,
    "gatewayTransactionId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SubscriptionInvoice_pkey" PRIMARY KEY ("id")
);

-- 6. SMS Top-Up Table (Sparrow SMS credits for merchant alerts)
CREATE TABLE "SmsTopUp" (
    "id" TEXT NOT NULL,
    "merchantId" TEXT NOT NULL,
    "creditsAdded" INTEGER NOT NULL,
    "amountNpr" INTEGER NOT NULL,
    "paymentGateway" TEXT NOT NULL,
    "gatewayTransactionId" TEXT,
    "bsDate" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SmsTopUp_pkey" PRIMARY KEY ("id")
);

-- Indexes for lightning fast lookups
CREATE UNIQUE INDEX "Merchant_storeSlug_key" ON "Merchant"("storeSlug");
CREATE UNIQUE INDEX "Merchant_email_key" ON "Merchant"("email");
CREATE UNIQUE INDEX "BuyerConsortiumProfile_phone_key" ON "BuyerConsortiumProfile"("phone");
CREATE UNIQUE INDEX "Order_orderNumber_key" ON "Order"("orderNumber");
CREATE UNIQUE INDEX "Order_gatewayTransactionId_key" ON "Order"("gatewayTransactionId");

-- Foreign key constraints
ALTER TABLE "RtoReport" ADD CONSTRAINT "RtoReport_buyerPhone_fkey" FOREIGN KEY ("buyerPhone") REFERENCES "BuyerConsortiumProfile"("phone") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Order" ADD CONSTRAINT "Order_merchantId_fkey" FOREIGN KEY ("merchantId") REFERENCES "Merchant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "SubscriptionInvoice" ADD CONSTRAINT "SubscriptionInvoice_merchantId_fkey" FOREIGN KEY ("merchantId") REFERENCES "Merchant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "SmsTopUp" ADD CONSTRAINT "SmsTopUp_merchantId_fkey" FOREIGN KEY ("merchantId") REFERENCES "Merchant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

