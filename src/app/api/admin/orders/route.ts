import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { requireAdminSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await ensureSeeded();

  const status = req.nextUrl.searchParams.get("status")?.trim() || "";
  const q = req.nextUrl.searchParams.get("q")?.trim() || "";

  const orders = await prisma.order.findMany({
    where: {
      ...(status && status !== "ALL" ? { orderStatus: status } : {}),
      ...(q
        ? {
            OR: [
              { orderNumber: { contains: q } },
              { customerName: { contains: q } },
              { customerPhone: { contains: q } },
            ],
          }
        : {}),
    },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ orders });
}
