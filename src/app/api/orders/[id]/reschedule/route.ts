import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateAttempt1RecoveryPayload } from "@/lib/four-gate-engine";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const { rescheduleTimeSlot, alternatePhone, alternateLandmark } = body;

    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

    // If buyer submitted reschedule details
    if (rescheduleTimeSlot || alternatePhone || alternateLandmark) {
      const updated = await prisma.order.update({
        where: { id },
        data: {
          deliveryStatus: "RESCHEDULED",
          rescheduleNote: `Slot: ${rescheduleTimeSlot || "Flexible"}${
            alternatePhone ? `, Alt Phone: ${alternatePhone}` : ""
          }${alternateLandmark ? `, Landmark: ${alternateLandmark}` : ""}`,
          rescheduleWindowStart: rescheduleTimeSlot,
          ...(alternateLandmark && { nearestLandmark: alternateLandmark }),
        },
      });

      return NextResponse.json({
        success: true,
        message: "Delivery rescheduled successfully for Attempt 2.",
        order: updated,
      });
    }

    // Merchant triggered Attempt 1 Exception dispatch (generates SMS/WhatsApp payload)
    const payload = generateAttempt1RecoveryPayload(
      order.id,
      order.buyerName,
      order.buyerPhone,
      baseUrl,
      order.municipality,
      order.wardNumber
    );

    const updated = await prisma.order.update({
      where: { id },
      data: {
        deliveryStatus: "ATTEMPT_1_FAILED",
        attemptCount: { increment: 1 },
        rescheduleNote: "Attempt 1 Unreachable. Recovery SMS/WhatsApp dispatched.",
      },
    });

    return NextResponse.json({
      success: true,
      payload,
      order: updated,
    });
  } catch (err) {
    console.error("[reschedule]", err);
    return NextResponse.json({ error: "Failed to process reschedule" }, { status: 500 });
  }
}

