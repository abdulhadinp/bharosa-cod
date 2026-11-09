-- ============================================================================
-- BharosaCOD Nepal — Seed Data for Supabase
-- Run this in Supabase SQL Editor AFTER running 01_schema.sql
-- ============================================================================

-- 1. Insert Default Merchant
-- Login Email: owner@kathmanduurbangadgets.com.np
-- Password:    BharosaCOD@2083!
INSERT INTO "Merchant" (
    "id", "storeName", "storeSlug", "panNumber", "phone", "email",
    "passwordHash", "planTier", "smsCredits", "defaultTokenAmount",
    "highValueThreshold", "highValuePercent", "avgForwardFee", "avgReturnPenalty",
    "avgAdSpendPerOrder", "avgPackagingCost", "eSewaProductCode", "createdAt", "updatedAt"
) VALUES (
    'cmw7om3cy0000jr1zuay0ch7r',
    'Kathmandu Urban Wear & Gadgets',
    'ktm-urban-gadgets',
    '609845123',
    '9841500100',
    'owner@kathmanduurbangadgets.com.np',
    '$2b$10$HULcIRSZfL0NkT2RySH1Y.GggDV9f1WZJFen5vTG.KB4wkxWU0JgS',
    'GROWTH',
    850,
    100,
    5000,
    10,
    135,
    75,
    250,
    45,
    'EPAYTEST',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
) ON CONFLICT ("id") DO NOTHING;

-- 2. Insert Buyer Consortium Profiles (Fraud Shield Database)
INSERT INTO "BuyerConsortiumProfile" (
    "id", "phone", "telecomOperator", "totalOrders", "successfulOrders", "rtoRefusalCount", "isBlacklisted", "riskScore", "lastRtoReason"
) VALUES
    ('cons_01', '9841000001', 'NTC', 5, 1, 3, true, 95, 'Refused COD 3 times across 2 Kathmandu merchants'),
    ('cons_02', '9801000002', 'NCELL', 6, 0, 4, true, 98, 'Fake address in Pokhara, refused delivery'),
    ('cons_03', '9851000003', 'NTC', 4, 1, 2, true, 85, 'Ordered 5 items from 3 merchants, refused all'),
    ('cons_04', '9841000004', 'NTC', 3, 0, 3, true, 90, 'Serial refuser — Butwal area'),
    ('cons_05', '9811000005', 'NCELL', 3, 1, 2, true, 80, 'Vague address + refused on attempt 1'),
    ('cons_06', '9841100001', 'NTC', 4, 3, 1, false, 45, '1 RTO refusal — Biratnagar'),
    ('cons_07', '9801100002', 'NCELL', 5, 4, 1, false, 40, '1 RTO — Chitwan'),
    ('cons_08', '9851100003', 'NTC', 2, 1, 1, false, 35, 'Missed delivery, then refused reschedule'),
    ('cons_09', '9841200001', 'NTC', 6, 6, 0, false, 10, NULL),
    ('cons_10', '9801200002', 'NCELL', 4, 4, 0, false, 5, NULL),
    ('cons_11', '9851200003', 'NTC', 8, 8, 0, false, 0, NULL),
    ('cons_12', '9841200004', 'NTC', 5, 5, 0, false, 15, NULL),
    ('cons_13', '9611200005', 'SMART', 3, 3, 0, false, 0, NULL)
ON CONFLICT ("phone") DO NOTHING;

-- 3. Insert Demo Orders
INSERT INTO "Order" (
    "id", "orderNumber", "bsDate", "bsDateFormatted", "merchantId", "channel",
    "buyerName", "buyerPhone", "telecomOperator", "gate1Passed", "buyerRiskFlag",
    "province", "district", "municipality", "wardNumber", "toleChowk", "nearestLandmark",
    "landmarkConfidence", "gate2Passed", "productTitle", "productSku", "quantity",
    "totalAmountNpr", "requiredDepositNpr", "depositPaidNpr", "netCodCollectibleNpr",
    "paymentGateway", "gatewayTransactionId", "gate3Passed", "depositVerifiedAt",
    "assignedCourier", "courierTrackingId", "courierHubDestination", "deliveryStatus",
    "attemptCount", "rescheduleNote", "reportedToConsortium"
) VALUES
(
    'ord_001', 'ORD-2083-0001', '2083-07-22', '2083 Kartik 22', 'cmw7om3cy0000jr1zuay0ch7r', 'FACEBOOK',
    'Bikash Sharma', '9841234568', 'NTC', false, 'CLEAN',
    'Bagmati', 'Kathmandu', 'Kathmandu Metropolitan City', 10, 'Baneshwor', '',
    25, false, 'Nike Air Max Sneakers (Blue, Size 42)', 'NK-AM42-BLU', 1,
    4500, 100, 0, 4500,
    NULL, NULL, false, NULL,
    NULL, NULL, NULL, 'PENDING_VERIFICATION',
    0, NULL, false
),
(
    'ord_002', 'ORD-2083-0002', '2083-07-22', '2083 Kartik 22', 'cmw7om3cy0000jr1zuay0ch7r', 'INSTAGRAM',
    'Sunita Tamang', '9801200002', 'NCELL', true, 'CLEAN',
    'Bagmati', 'Lalitpur', 'Lalitpur Metropolitan City', 7, 'Kumaripati, Jawalakhel', 'Opposite Jawalakhel Zoo gate, near Standard Chartered Bank',
    90, true, 'Handloom Dhaka Kurta Set (Maroon)', 'DHK-KRT-MRN', 2,
    2800, 100, 0, 2800,
    NULL, NULL, false, NULL,
    NULL, NULL, NULL, 'AWAITING_DEPOSIT',
    0, NULL, false
),
(
    'ord_003', 'ORD-2083-0003', '2083-07-22', '2083 Kartik 22', 'cmw7om3cy0000jr1zuay0ch7r', 'WHATSAPP',
    'Ramesh Paudel', '9851200003', 'NTC', true, 'CLEAN',
    'Bagmati', 'Kathmandu', 'Kathmandu Metropolitan City', 29, 'Bouddha, Jorpati Road', 'Near Boudhanath Stupa east gate, behind Himalayan Java Coffee',
    95, true, 'JBL Flip 6 Bluetooth Speaker', 'JBL-FLP6-BLK', 1,
    7200, 720, 720, 6480,
    'KHALTI', 'KHALTI-TXN-2083-003', true, CURRENT_TIMESTAMP,
    'PATHAO', 'PATHAO-KTM-003', 'Kathmandu Valley Dispatch', 'READY_TO_DISPATCH',
    0, NULL, false
),
(
    'ord_004', 'ORD-2083-0004', '2083-07-20', '2083 Kartik 20', 'cmw7om3cy0000jr1zuay0ch7r', 'TIKTOK',
    'Priya Shrestha', '9841200001', 'NTC', true, 'CLEAN',
    'Gandaki', 'Kaski', 'Pokhara Metropolitan City', 6, 'Lakeside, Baidam', 'Opposite Fewa Lake Boat Station, near Yak & Yeti Hotel',
    92, true, 'Levi''s 511 Slim Fit Jeans (Black, W32L30)', 'LEV-511-BLK', 1,
    3200, 100, 100, 3100,
    'ESEWA', 'ESEWA-TXN-2083-004', true, CURRENT_TIMESTAMP,
    'NCM', 'NCM-2083-KSK-004', 'Pokhara Hub', 'DISPATCHED',
    0, NULL, false
),
(
    'ord_005', 'ORD-2083-0005', '2083-07-19', '2083 Kartik 19', 'cmw7om3cy0000jr1zuay0ch7r', 'FACEBOOK',
    'Aarav Thapa', '9841200004', 'NTC', true, 'CLEAN',
    'Lumbini', 'Rupandehi', 'Butwal Sub-Metropolitan City', 11, 'Traffic Chowk, Butwal', 'Opposite Butwal Hospital, near NIC Asia Bank ATM',
    88, true, 'OnePlus Nord CE 4 Lite Phone Case (Pack of 2)', 'OP-CE4-CS2', 1,
    850, 100, 100, 750,
    'FONEPAY_QR', 'FONEPAY-TXN-2083-005', true, CURRENT_TIMESTAMP,
    'NCM', 'NCM-2083-RPD-005', 'Butwal Hub', 'ATTEMPT_1_FAILED',
    1, 'Buyer requested reschedule: Available 4 PM – 7 PM', false
),
(
    'ord_006', 'ORD-2083-0006', '2083-07-18', '2083 Kartik 18', 'cmw7om3cy0000jr1zuay0ch7r', 'WEBSITE',
    'Manisha Gurung', '9611200005', 'SMART', true, 'CLEAN',
    'Bagmati', 'Bhaktapur', 'Bhaktapur Municipality', 3, 'Suryamadhi, Bhaktapur Durbar Square Area', 'Behind Bhaktapur Durbar Square east entrance, near Peacock Restaurant',
    93, true, 'Himalayan Pashmina Shawl (Cream White)', 'PAS-CRM-01', 3,
    5400, 540, 540, 4860,
    'KHALTI', 'KHALTI-TXN-2083-006', true, CURRENT_TIMESTAMP,
    'PATHAO', 'PATHAO-BKT-006', 'Kathmandu Valley Dispatch', 'DELIVERED',
    1, NULL, false
),
(
    'ord_007', 'ORD-2083-0007', '2083-07-15', '2083 Kartik 15', 'cmw7om3cy0000jr1zuay0ch7r', 'FACEBOOK',
    'Ram Bahadur Thapa', '9841000001', 'NTC', false, 'BLACKLISTED',
    'Bagmati', 'Kathmandu', 'Kathmandu Metropolitan City', 16, 'Naxal, Bhagwati Bahal', 'Opposite Rastriya Banijya Bank, near Naxal Bhagwati Mandir',
    85, true, 'Samsung Galaxy Buds2 Pro', 'SAM-BUDS2-PRO', 1,
    12500, 12500, 0, 12500,
    NULL, NULL, false, NULL,
    NULL, NULL, NULL, 'CANCELLED_FAKE',
    0, NULL, true
),
(
    'ord_008', 'ORD-2083-0008', '2083-07-22', '2083 Kartik 22', 'cmw7om3cy0000jr1zuay0ch7r', 'INSTAGRAM',
    'Dipesh Karki', '9841100001', 'NTC', true, 'WATCHLIST',
    'Province No. 1', 'Sunsari', 'Itahari Sub-Metropolitan City', 8, 'Itahari Chowk, Main Road', 'Near Itahari Hospital, opposite NIC Asia Bank',
    82, true, 'Redmi Note 13 Pro 5G Tempered Glass (3 Pack)', 'RDM-TG-3PK', 2,
    1800, 270, 270, 1530,
    'ESEWA', 'ESEWA-TXN-2083-008', true, CURRENT_TIMESTAMP,
    'NCM', 'NCM-2083-ITH-008', 'Itahari Hub', 'READY_TO_DISPATCH',
    0, NULL, false
)
ON CONFLICT ("orderNumber") DO NOTHING;

-- 4. Insert Subscription Invoice
INSERT INTO "SubscriptionInvoice" (
    "id", "merchantId", "planTier", "amountNpr", "vatNpr", "totalNpr",
    "bsDate", "bsDateFormatted", "dueDate", "status"
) VALUES (
    'inv_001',
    'cmw7om3cy0000jr1zuay0ch7r',
    'GROWTH',
    5650,
    735,
    6385,
    '2083-07-01',
    '2083 Kartik 01',
    CURRENT_TIMESTAMP + INTERVAL '14 days',
    'PENDING'
) ON CONFLICT ("id") DO NOTHING;

