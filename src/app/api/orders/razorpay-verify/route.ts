import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";

export async function POST(req: NextRequest) {
  try {
    await ensureSeeded();
    const body = await req.json();
    const orderNumber = String(body?.orderNumber ?? "").trim();
    const razorpayOrderId = String(body?.razorpayOrderId ?? "").trim();
    const razorpayPaymentId = String(body?.razorpayPaymentId ?? "").trim();
    const razorpaySignature = String(body?.razorpaySignature ?? "").trim();
    const simulateOutcome = String(body?.simulateOutcome ?? "").trim();

    if (!orderNumber || !razorpayOrderId) {
      return NextResponse.json(
        { error: "Order number and Razorpay order ID are required." },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({ where: { orderNumber } });
    if (!order || order.razorpayOrderId !== razorpayOrderId) {
      return NextResponse.json(
        { error: "Matching Razorpay order not found." },
        { status: 404 }
      );
    }

    if (order.paymentStatus === "PAID") {
      return NextResponse.json({ order });
    }

    // Explicit failure path: NEVER mark failed payments as paid!
    if (simulateOutcome === "failed") {
      const failedOrder = await prisma.$transaction(async (tx) => {
        const updated = await tx.order.update({
          where: { id: order.id },
          data: {
            paymentStatus: "FAILED",
            razorpayPaymentId: razorpayPaymentId || null,
          },
          include: { items: true },
        });
        await tx.activityLog.create({
          data: {
            actor: order.customerName,
            action: "PAYMENT_FAILED",
            entityType: "Order",
            entityId: order.id,
            details: `Payment failed for ${order.orderNumber}`,
          },
        });
        return updated;
      });
      return NextResponse.json(
        {
          error: "Payment failed. Your order has not been marked as paid.",
          order: failedOrder,
        },
        { status: 402 }
      );
    }

    const rzpSecret = process.env.RAZORPAY_KEY_SECRET || "";
    if (rzpSecret && !razorpayOrderId.startsWith("order_test_")) {
      const expected = crypto
        .createHmac("sha256", rzpSecret)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest("hex");

      const sigBuf = Buffer.from(razorpaySignature);
      const expBuf = Buffer.from(expected);
      if (
        !razorpayPaymentId ||
        !razorpaySignature ||
        sigBuf.length !== expBuf.length ||
        !crypto.timingSafeEqual(sigBuf, expBuf)
      ) {
        await prisma.order.update({
          where: { id: order.id },
          data: { paymentStatus: "FAILED" },
        });
        return NextResponse.json(
          { error: "Payment signature verification failed." },
          { status: 400 }
        );
      }
    } else if (!razorpayOrderId.startsWith("order_test_") || simulateOutcome !== "success") {
      await prisma.order.update({
        where: { id: order.id },
        data: { paymentStatus: "FAILED" },
      });
      return NextResponse.json(
        { error: "Unable to verify payment." },
        { status: 400 }
      );
    }

    const paidPaymentId =
      razorpayPaymentId || `pay_test_${crypto.randomBytes(6).toString("hex")}`;

    const paidOrder = await prisma.$transaction(async (tx) => {
      const updated = await tx.order.update({
        where: { id: order.id },
        data: {
          paymentStatus: "PAID",
          razorpayPaymentId: paidPaymentId,
        },
        include: { items: true },
      });
      await tx.activityLog.create({
        data: {
          actor: order.customerName,
          action: "PAYMENT_VERIFIED",
          entityType: "Order",
          entityId: order.id,
          details: `Verified online payment ${paidPaymentId} for ${order.orderNumber}`,
        },
      });
      return updated;
    });

    return NextResponse.json({ order: paidOrder });
  } catch {
    return NextResponse.json(
      { error: "Unable to verify payment." },
      { status: 500 }
    );
  }
}
