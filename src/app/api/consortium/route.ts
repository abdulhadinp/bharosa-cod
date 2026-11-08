import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const phone = searchParams.get("phone");

  if (!phone) return NextResponse.json({ error: "Phone required" }, { status: 400 });

  try {
    const profile = await prisma.buyerConsortiumProfile.findUnique({
      where: { phone },
      include: { rtoReports: { orderBy: { createdAt: "desc" }, take: 5 } },
    });

    return NextResponse.json({ profile: profile ?? null });
  } catch (err) {
    console.error("[consortium GET]", err);
    return NextResponse.json({ error: "Lookup failed" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { buyerPhone, reportedByMerchantId, orderNumber, rtoReason, photoProofUrl, telecomOperator } = body;

    // Upsert consortium profile
    const profile = await prisma.buyerConsortiumProfile.upsert({
      where: { phone: buyerPhone },
      update: {
        rtoRefusalCount: { increment: 1 },
        totalOrders: { increment: 1 },
        lastRtoReason: rtoReason,
        isBlacklisted: undefined, // Will be set by the update below
        riskScore: { increment: 25 },
      },
      create: {
        phone: buyerPhone,
        telecomOperator: telecomOperator ?? "NTC",
        totalOrders: 1,
        successfulOrders: 0,
        rtoRefusalCount: 1,
        isBlacklisted: false,
        riskScore: 40,
        lastRtoReason: rtoReason,
      },
    });

    // Auto-blacklist if >= 2 refusals
    if (profile.rtoRefusalCount >= 2) {
      await prisma.buyerConsortiumProfile.update({
        where: { phone: buyerPhone },
        data: { isBlacklisted: true, riskScore: Math.min(100, profile.riskScore + 25) },
      });
    }

    // Create RTO report
    await prisma.rtoReport.create({
      data: { buyerPhone, reportedByMerchantId, orderNumber, rtoReason, photoProofUrl },
    });

    // Mark order as reported
    await prisma.order.updateMany({
      where: { orderNumber },
      data: { reportedToConsortium: true },
    });

    return NextResponse.json({ success: true, profile });
  } catch (err) {
    console.error("[consortium POST]", err);
    return NextResponse.json({ error: "Report failed" }, { status: 500 });
  }
}

// List all consortium profiles for the blacklist explorer
export async function PUT(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const riskFlag = searchParams.get("risk"); // BLACKLISTED | WATCHLIST | CLEAN | ALL

    const where: Record<string, unknown> = {};
    if (riskFlag === "BLACKLISTED") where.isBlacklisted = true;
    if (riskFlag === "WATCHLIST") { where.isBlacklisted = false; where.rtoRefusalCount = { gte: 1 }; }
    if (riskFlag === "CLEAN") { where.rtoRefusalCount = 0; }

    const profiles = await prisma.buyerConsortiumProfile.findMany({
      where,
      orderBy: { riskScore: "desc" },
      take: 100,
    });

    return NextResponse.json({ profiles });
  } catch (err) {
    console.error("[consortium PUT]", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

// Remove a mistakenly added phone from the fraud consortium
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    let phone = searchParams.get("phone");

    if (!phone) {
      try {
        const body = await req.json();
        phone = body.phone;
      } catch {
        // empty body
      }
    }

    if (!phone) {
      return NextResponse.json(
        { error: "10-digit Nepali phone number is required" },
        { status: 400 }
      );
    }

    const cleanPhone = phone.trim().replace(/\D/g, "");

    // 1. Delete all RTO reports associated with this phone
    await prisma.rtoReport.deleteMany({
      where: { buyerPhone: cleanPhone },
    });

    // 2. Remove profile from the shared consortium blacklist
    await prisma.buyerConsortiumProfile.deleteMany({
      where: { phone: cleanPhone },
    });

    // 3. Reset any orders placed by this buyer back to CLEAN status
    await prisma.order.updateMany({
      where: { buyerPhone: cleanPhone },
      data: {
        buyerRiskFlag: "CLEAN",
        reportedToConsortium: false,
        requiredDepositNpr: 100,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Phone ${cleanPhone} has been completely removed from the Fraud Consortium and restored to Clean status.`,
      phone: cleanPhone,
    });
  } catch (err) {
    console.error("[consortium DELETE]", err);
    return NextResponse.json(
      { error: "Failed to remove phone from fraud consortium" },
      { status: 500 }
    );
  }
}


