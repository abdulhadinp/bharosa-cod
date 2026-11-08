import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentBsDate } from "@/lib/nepal-localization";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const merchantId = searchParams.get("merchantId");
  const status = searchParams.get("status");

  const where: Record<string, unknown> = {};
  if (merchantId) where.merchantId = merchantId;
  if (status) where.deliveryStatus = status;

  try {
    const orders = await prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 200,
    });

    return NextResponse.json({
      orders: orders.map((o) => ({
        ...o,
        createdAt: o.createdAt.toISOString(),
        updatedAt: o.updatedAt.toISOString(),
        depositVerifiedAt: o.depositVerifiedAt?.toISOString() ?? null,
        depositExpiresAt: o.depositExpiresAt?.toISOString() ?? null,
      })),
    });
  } catch (err) {
    console.error("[orders GET]", err);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const bs = getCurrentBsDate();

    // Fix 5: Automatic fallback to first Merchant if merchantId is missing or invalid
    let merchantId = body.merchantId;
    if (!merchantId) {
      const firstMerchant = await prisma.merchant.findFirst();
      merchantId = firstMerchant?.id;
    } else {
      const existing = await prisma.merchant.findUnique({ where: { id: merchantId } });
      if (!existing) {
        const firstMerchant = await prisma.merchant.findFirst();
        merchantId = firstMerchant?.id;
      }
    }

    if (!merchantId) {
      // Ensure at least one default merchant exists in DB
      const defaultMerchant = await prisma.merchant.create({
        data: {
          email: "owner@kathmanduurbangadgets.com.np",
          storeSlug: "kathmandu-urban-wear",
          passwordHash: "$2b$10$demoHashedPassword2083",
          storeName: "Kathmandu Urban Wear & Gadgets",
          phone: "9841500100",
          panNumber: "609823412",
          planTier: "GROWTH",
        },
      });
      merchantId = defaultMerchant.id;
    }

    // Count existing orders for sequential numbering
    const count = await prisma.order.count({ where: { merchantId } });
    const orderNumber = `ORD-${bs.year}-${String(count + 1).padStart(4, "0")}`;

    const order = await prisma.order.create({
      data: {
        ...body,
        merchantId,
        orderNumber,
        bsDate: bs.iso,
        bsDateFormatted: bs.formatted,
        depositExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });

    return NextResponse.json({
      order: {
        ...order,
        createdAt: order.createdAt.toISOString(),
        updatedAt: order.updatedAt.toISOString(),
        depositVerifiedAt: order.depositVerifiedAt?.toISOString() ?? null,
        depositExpiresAt: order.depositExpiresAt?.toISOString() ?? null,
      },
    });
  } catch (err) {
    console.error("[orders POST]", err);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}

