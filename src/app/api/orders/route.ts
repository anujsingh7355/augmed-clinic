import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { getSession } from "@/lib/auth";
import { getClinicSettings } from "@/lib/settings";
import {
  generateReferenceCode,
  isValidIndianPhone,
  normalizePhone,
} from "@/lib/clinic-utils";

export async function GET(req: NextRequest) {
  await ensureSeeded();
  const session = await getSession();
  const orderNumber = req.nextUrl.searchParams.get("orderNumber")?.trim().toUpperCase();
  const phone = normalizePhone(req.nextUrl.searchParams.get("phone") ?? "");

  if (orderNumber && phone) {
    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: { items: true },
    });
    if (!order || normalizePhone(order.customerPhone) !== phone) {
      return NextResponse.json(
        { error: "No matching order found for that order number and phone." },
        { status: 404 }
      );
    }
    return NextResponse.json({ order });
  }

  if (session) {
    const orders = await prisma.order.findMany({
      where: { userId: session.userId },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ orders });
  }

  return NextResponse.json(
    { error: "Sign in or provide an Order Number and Phone to track an order." },
    { status: 401 }
  );
}

export async function POST(req: NextRequest) {
  try {
    await ensureSeeded();
    const session = await getSession();
    const settings = await getClinicSettings();

    if (!settings.onlineSalesEnabled) {
      return NextResponse.json(
        {
          error:
            "Online pharmacy orders are currently disabled by the clinic administrator. Please contact our pharmacist directly.",
        },
        { status: 403 }
      );
    }

    const body = await req.json();
    const customerName = String(body?.customerName ?? "").trim();
    const customerPhone = String(body?.customerPhone ?? "").trim();
    const customerEmail = String(body?.customerEmail ?? "").trim() || null;
    const fulfillmentType =
      body?.fulfillmentType === "PICKUP" ? "PICKUP" : "DELIVERY";
    const deliveryAddress = String(body?.deliveryAddress ?? "").trim() || null;
    const paymentMethod = String(body?.paymentMethod ?? "").toUpperCase();
    const prescriptionRef = String(body?.prescriptionRef ?? "").trim().toUpperCase() || null;
    const notes = String(body?.notes ?? "").trim() || null;
    const rawItems = Array.isArray(body?.items) ? body.items : [];

    if (!customerName || !isValidIndianPhone(customerPhone)) {
      return NextResponse.json(
        { error: "Customer name and valid 10-digit mobile number are required." },
        { status: 400 }
      );
    }
    if (fulfillmentType === "DELIVERY" && (!deliveryAddress || deliveryAddress.length < 8)) {
      return NextResponse.json(
        { error: "Complete delivery address is required for home delivery." },
        { status: 400 }
      );
    }
    if (!["COD", "PAY_AT_STORE", "RAZORPAY"].includes(paymentMethod)) {
      return NextResponse.json(
        { error: "Invalid payment method selected." },
        { status: 400 }
      );
    }
    if (
      (paymentMethod === "COD" && !settings.codEnabled) ||
      (paymentMethod === "PAY_AT_STORE" && !settings.payAtStoreEnabled) ||
      (paymentMethod === "RAZORPAY" && !settings.razorpayEnabled)
    ) {
      return NextResponse.json(
        { error: "Selected payment method is currently disabled." },
        { status: 400 }
      );
    }
    if (paymentMethod === "PAY_AT_STORE" && fulfillmentType !== "PICKUP") {
      return NextResponse.json(
        { error: "Pay at Store is available only for pharmacy pickup orders." },
        { status: 400 }
      );
    }
    if (rawItems.length === 0) {
      return NextResponse.json(
        { error: "Your cart is empty." },
        { status: 400 }
      );
    }

    // Aggregate quantities per productId — never trust browser prices or totals!
    const qtyMap = new Map<string, number>();
    for (const entry of rawItems) {
      const productId = String(entry?.productId ?? "").trim();
      const quantity = Math.floor(Number(entry?.quantity ?? 0));
      if (!productId || !Number.isFinite(quantity) || quantity <= 0 || quantity > 50) {
        return NextResponse.json(
          { error: "Invalid cart item or quantity." },
          { status: 400 }
        );
      }
      qtyMap.set(productId, (qtyMap.get(productId) ?? 0) + quantity);
    }

    const productIds = Array.from(qtyMap.keys());
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds }, isArchived: false, isPublished: true },
    });

    if (dbProducts.length !== productIds.length) {
      return NextResponse.json(
        { error: "One or more products are no longer available." },
        { status: 400 }
      );
    }

    let needsPrescription = false;
    let subtotal = 0;
    const verifiedItems: Array<{
      productId: string;
      productName: string;
      packSize: string;
      unitPrice: number;
      quantity: number;
      lineTotal: number;
    }> = [];

    for (const product of dbProducts) {
      const qty = qtyMap.get(product.id) ?? 0;
      if (!product.inStock || product.stockQuantity < qty) {
        return NextResponse.json(
          {
            error: `${product.name} does not have enough stock available (available: ${product.stockQuantity}).`,
          },
          { status: 400 }
        );
      }
      if (product.price === null || product.price <= 0) {
        return NextResponse.json(
          {
            error: `${product.name} requires pharmacist pricing confirmation. Please submit an enquiry instead.`,
          },
          { status: 400 }
        );
      }
      if (product.requiresPrescription) {
        needsPrescription = true;
      }
      const lineTotal = Math.round(product.price * qty * 100) / 100;
      subtotal += lineTotal;
      verifiedItems.push({
        productId: product.id,
        productName: product.name,
        packSize: product.packSize,
        unitPrice: product.price,
        quantity: qty,
        lineTotal,
      });
    }

    if (needsPrescription) {
      if (!prescriptionRef) {
        return NextResponse.json(
          {
            error:
              "Prescription-only items require a pharmacist-approved prescription reference code.",
          },
          { status: 400 }
        );
      }
      const rx = await prisma.prescriptionSubmission.findUnique({
        where: { referenceCode: prescriptionRef },
      });
      if (
        !rx ||
        normalizePhone(rx.patientPhone) !== normalizePhone(customerPhone) ||
        rx.status !== "APPROVED"
      ) {
        return NextResponse.json(
          {
            error:
              "Prescription reference must belong to this mobile number and be manually approved by our pharmacist before purchase.",
          },
          { status: 403 }
        );
      }
    }

    subtotal = Math.round(subtotal * 100) / 100;
    const deliveryFee =
      fulfillmentType === "PICKUP" || subtotal >= settings.freeDeliveryThreshold
        ? 0
        : settings.deliveryFee;
    const totalAmount = Math.round((subtotal + deliveryFee) * 100) / 100;

    const orderNumber = generateReferenceCode("ORD");

    // Initialize Razorpay order in test mode if selected
    let razorpayOrderId: string | null = null;
    let razorpayTestMode = false;
    let razorpayKeyId: string | null = null;

    if (paymentMethod === "RAZORPAY") {
      const rzpKey = process.env.RAZORPAY_KEY_ID || "";
      const rzpSecret = process.env.RAZORPAY_KEY_SECRET || "";
      if (rzpKey && rzpSecret) {
        const auth = Buffer.from(`${rzpKey}:${rzpSecret}`).toString("base64");
        const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
          method: "POST",
          headers: {
            Authorization: `Basic ${auth}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            amount: Math.round(totalAmount * 100),
            currency: "INR",
            receipt: orderNumber,
          }),
        });
        if (!rzpRes.ok) {
          return NextResponse.json(
            { error: "Unable to initialize Razorpay payment order." },
            { status: 502 }
          );
        }
        const rzpData = (await rzpRes.json()) as { id: string };
        razorpayOrderId = rzpData.id;
        razorpayKeyId = rzpKey;
      } else {
        // Built-in Razorpay Test Mode simulator when merchant keys are not configured
        razorpayOrderId = `order_test_${crypto.randomBytes(6).toString("hex")}`;
        razorpayTestMode = true;
      }
    }

    const order = await prisma.$transaction(async (tx) => {
      for (const item of verifiedItems) {
        const updatedProduct = await tx.product.updateMany({
          where: {
            id: item.productId,
            stockQuantity: { gte: item.quantity },
            inStock: true,
          },
          data: {
            stockQuantity: { decrement: item.quantity },
          },
        });
        if (updatedProduct.count === 0) {
          throw new Error(`INSUFFICIENT_STOCK:${item.productName}`);
        }
        const refreshed = await tx.product.findUnique({
          where: { id: item.productId },
          select: { stockQuantity: true },
        });
        if (refreshed && refreshed.stockQuantity <= 0) {
          await tx.product.update({
            where: { id: item.productId },
            data: { inStock: false },
          });
        }
      }

      const created = await tx.order.create({
        data: {
          orderNumber,
          userId: session?.userId ?? null,
          customerName,
          customerPhone,
          customerEmail,
          fulfillmentType,
          deliveryAddress: fulfillmentType === "DELIVERY" ? deliveryAddress : null,
          paymentMethod,
          paymentStatus: paymentMethod === "RAZORPAY" ? "PENDING" : "UNPAID",
          orderStatus: needsPrescription ? "PHARMACIST_REVIEW" : "PENDING",
          subtotal,
          deliveryFee,
          totalAmount,
          razorpayOrderId,
          prescriptionRef,
          notes,
          items: {
            create: verifiedItems,
          },
        },
        include: { items: true },
      });

      await tx.activityLog.create({
        data: {
          actor: customerName,
          action: "ORDER_CREATED",
          entityType: "Order",
          entityId: created.id,
          details: `${orderNumber} (${paymentMethod}, ${fulfillmentType}) — INR ${totalAmount}`,
        },
      });

      return created;
    });

    return NextResponse.json(
      {
        order,
        razorpay:
          paymentMethod === "RAZORPAY"
            ? {
                orderId: razorpayOrderId,
                amountPaise: Math.round(totalAmount * 100),
                currency: "INR",
                keyId: razorpayKeyId,
                testModeSimulator: razorpayTestMode,
              }
            : null,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("INSUFFICIENT_STOCK:")) {
      return NextResponse.json(
        { error: `Insufficient stock for ${err.message.split(":")[1]}.` },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Unable to place order. Please try again." },
      { status: 500 }
    );
  }
}
