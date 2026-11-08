import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    }

    const merchant = await prisma.merchant.findUnique({ where: { email: email.toLowerCase().trim() } });
    if (!merchant) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const valid = await bcrypt.compare(password, merchant.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    // Fetch recent orders for initial dashboard load
    const orders = await prisma.order.findMany({
      where: { merchantId: merchant.id },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    return NextResponse.json({
      merchant: {
        id: merchant.id,
        storeName: merchant.storeName,
        storeSlug: merchant.storeSlug,
        panNumber: merchant.panNumber,
        phone: merchant.phone,
        email: merchant.email,
        planTier: merchant.planTier,
        smsCredits: merchant.smsCredits,
        avgForwardFee: merchant.avgForwardFee,
        avgReturnPenalty: merchant.avgReturnPenalty,
        avgAdSpendPerOrder: merchant.avgAdSpendPerOrder,
        avgPackagingCost: merchant.avgPackagingCost,
      },
      orders: orders.map((o) => ({
        ...o,
        createdAt: o.createdAt.toISOString(),
        updatedAt: o.updatedAt.toISOString(),
        depositVerifiedAt: o.depositVerifiedAt?.toISOString() ?? null,
        depositExpiresAt: o.depositExpiresAt?.toISOString() ?? null,
        gate3Passed: o.gate3Passed,
      })),
    });
  } catch (err) {
    console.error("[login]", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}

