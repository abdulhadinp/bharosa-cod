import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { bookWithCourierApi } from "@/lib/courier-apis";
import { assignOptimalCourier } from "@/lib/four-gate-engine";

export async function POST(req: NextRequest) {
  try {
    const { orderId } = await req.json();

    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (!order.gate1Passed || !order.gate2Passed || !order.gate3Passed) {
      return NextResponse.json(
        { error: "Cannot book courier until Gates 1, 2, and 3 are 100% verified." },
        { status: 400 }
      );
    }

    // Auto-determine optimal courier
    const gate4 = assignOptimalCourier({
      province: order.province,
      district: order.district,
      municipality: order.municipality,
      totalAmountNpr: order.totalAmountNpr,
      depositPaidNpr: order.depositPaidNpr,
    });

    // Book via courier API
    const booking = await bookWithCourierApi({
      ...order,
      createdAt: order.createdAt.toISOString(),
    } as any);

    // Update order with courier tracking and mark DISPATCHED
    const updated = await prisma.order.update({
      where: { id: orderId },
      data: {
        assignedCourier: gate4.assignedCourier,
        courierHubDestination: gate4.courierHub,
        courierTrackingId: booking.trackingId,
        deliveryStatus: "DISPATCHED",
      },
    });

    return NextResponse.json({
      success: true,
      courier: gate4.courierLabel,
      trackingId: booking.trackingId,
      estimatedPickup: booking.estimatedPickup,
      order: {
        ...updated,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
        depositVerifiedAt: updated.depositVerifiedAt?.toISOString(),
      },
    });
  } catch (err) {
    console.error("[couriers/book]", err);
    return NextResponse.json({ error: "Failed to book courier" }, { status: 500 });
  }
}

