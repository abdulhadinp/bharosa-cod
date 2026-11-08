import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { runGate1, runGate2, assignOptimalCourier } from "@/lib/four-gate-engine";
import type { ConsortiumProfile } from "@/lib/four-gate-engine";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { gate, orderId, phone, totalAmountNpr, address, district, municipality, province, weightKg, depositPaidNpr } = body;

    // ── GATE 1 ──────────────────────────────────────────────────────────────
    if (gate === 1) {
      const consortiumLookup = async (p: string): Promise<ConsortiumProfile | null> => {
        const profile = await prisma.buyerConsortiumProfile.findUnique({ where: { phone: p } });
        if (!profile) return null;
        return {
          phone: profile.phone,
          rtoRefusalCount: profile.rtoRefusalCount,
          isBlacklisted: profile.isBlacklisted,
          riskScore: profile.riskScore,
          totalOrders: profile.totalOrders,
          successfulOrders: profile.successfulOrders,
          lastRtoReason: profile.lastRtoReason ?? undefined,
        };
      };

      const result = await runGate1(phone, totalAmountNpr, consortiumLookup);

      // Update order if orderId provided
      if (orderId) {
        await prisma.order.update({
          where: { id: orderId },
          data: {
            buyerPhone: result.normalizedPhone,
            telecomOperator: result.operator,
            gate1Passed: result.passed,
            buyerRiskFlag: result.riskFlag,
            requiredDepositNpr: result.requiredDepositNpr,
            deliveryStatus: result.passed ? undefined : "CANCELLED_FAKE",
          },
        });
      }

      return NextResponse.json({ gate: 1, ...result });
    }

    // ── GATE 2 ──────────────────────────────────────────────────────────────
    if (gate === 2) {
      const result = runGate2(address);

      if (orderId) {
        await prisma.order.update({
          where: { id: orderId },
          data: {
            province: address.province,
            district: address.district,
            municipality: address.municipality,
            wardNumber: Number(address.wardNumber),
            toleChowk: address.toleChowk,
            nearestLandmark: address.nearestLandmark,
            landmarkConfidence: result.landmarkConfidence,
            gate2Passed: result.passed,
            deliveryStatus: result.passed ? "AWAITING_DEPOSIT" : undefined,
          },
        });
      }

      return NextResponse.json({ gate: 2, ...result });
    }

    // ── GATE 4 (auto-routing) ────────────────────────────────────────────────
    if (gate === 4) {
      const result = assignOptimalCourier({
        province,
        district,
        municipality,
        totalAmountNpr,
        depositPaidNpr: depositPaidNpr ?? 0,
        weightKg,
      });

      if (orderId) {
        await prisma.order.update({
          where: { id: orderId },
          data: {
            assignedCourier: result.assignedCourier,
            courierHubDestination: result.courierHub,
            deliveryStatus: "READY_TO_DISPATCH",
          },
        });
      }

      return NextResponse.json({ gate: 4, ...result });
    }

    return NextResponse.json({ error: "Unknown gate number" }, { status: 400 });
  } catch (err) {
    console.error("[gate]", err);
    return NextResponse.json({ error: "Gate check failed" }, { status: 500 });
  }
}

