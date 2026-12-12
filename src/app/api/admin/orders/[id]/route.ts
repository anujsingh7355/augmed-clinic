import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminSession } from "@/lib/auth";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/lib/clinic-utils";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const body = await req.json();

  const existing = await prisma.order.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const nextOrderStatus = body.orderStatus
    ? String(body.orderStatus).toUpperCase()
    : existing.orderStatus;
  const nextPaymentStatus = body.paymentStatus
    ? String(body.paymentStatus).toUpperCase()
    : existing.paymentStatus;

  if (!(ORDER_STATUSES as readonly string[]).includes(nextOrderStatus)) {
    return NextResponse.json({ error: "Invalid order status." }, { status: 400 });
  }
  if (!(PAYMENT_STATUSES as readonly string[]).includes(nextPaymentStatus)) {
    return NextResponse.json({ error: "Invalid payment status." }, { status: 400 });
  }

  const updated = await prisma.$transaction(async (tx) => {
    const res = await tx.order.update({
      where: { id },
      data: {
        orderStatus: nextOrderStatus,
        paymentStatus: nextPaymentStatus,
        ...(body.notes !== undefined
          ? { notes: body.notes ? String(body.notes).trim() : null }
          : {}),
      },
      include: { items: true },
    });
    await tx.activityLog.create({
      data: {
        actor: admin.name,
        action: "ORDER_UPDATED",
        entityType: "Order",
        entityId: id,
        details: `${res.orderNumber}: Order ${res.orderStatus} | Payment ${res.paymentStatus}`,
      },
    });
    return res;
  });

  return NextResponse.json({ order: updated });
}
