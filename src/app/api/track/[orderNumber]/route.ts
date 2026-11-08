import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const { orderNumber } = await params;

    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: {
        merchant: {
          select: {
            storeName: true,
            phone: true,
            email: true,
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Mask buyer phone for public privacy: 9841234567 -> 9841***567
    const maskedPhone = order.buyerPhone.length === 10
      ? `${order.buyerPhone.slice(0, 4)}***${order.buyerPhone.slice(7)}`
      : order.buyerPhone;

    return NextResponse.json({
      id: order.id,
      merchantId: order.merchantId,
      orderNumber: order.orderNumber,
      bsDate: order.bsDate,
      bsDateFormatted: order.bsDateFormatted,
      storeName: order.merchant.storeName,
      storePhone: order.merchant.phone,
      storeEmail: order.merchant.email,
      buyerName: order.buyerName,
      buyerPhone: order.buyerPhone,
      maskedPhone,
      telecomOperator: order.telecomOperator,
      buyerRiskFlag: order.buyerRiskFlag,
      gate1Passed: order.gate1Passed,
      province: order.province,
      district: order.district,
      municipality: order.municipality,
      wardNumber: order.wardNumber,
      toleChowk: order.toleChowk,
      nearestLandmark: order.nearestLandmark,
      landmarkConfidence: order.landmarkConfidence,
      gate2Passed: order.gate2Passed,
      productTitle: order.productTitle,
      productSku: order.productSku,
      quantity: order.quantity,
      totalAmountNpr: order.totalAmountNpr,
      requiredDepositNpr: order.requiredDepositNpr,
      depositPaidNpr: order.depositPaidNpr,
      netCodCollectibleNpr: order.netCodCollectibleNpr,
      paymentGateway: order.paymentGateway,
      gate3Passed: order.gate3Passed,
      gatewayTransactionId: order.gatewayTransactionId,
      deliveryStatus: order.deliveryStatus,
      destination: `${order.municipality}, Ward ${order.wardNumber}, ${order.district}`,
      assignedCourier: order.assignedCourier,
      courierTrackingId: order.courierTrackingId,
      courierHubDestination: order.courierHubDestination,
      attemptCount: order.attemptCount,
      rescheduleNote: order.rescheduleNote,
      createdAt: order.createdAt.toISOString(),
      updatedAt: order.updatedAt.toISOString(),
    });
  } catch (err) {
    console.error("[track/GET]", err);
    return NextResponse.json({ error: "Failed to fetch tracking data" }, { status: 500 });
  }
}

