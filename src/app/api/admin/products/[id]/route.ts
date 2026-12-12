import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminSession } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  try {
    const body = await req.json();
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const price =
      body.price === undefined
        ? undefined
        : body.price === null || body.price === ""
        ? null
        : Number(body.price);
    if (price !== undefined && price !== null && (!Number.isFinite(price) || price < 0)) {
      return NextResponse.json({ error: "Invalid price." }, { status: 400 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const prod = await tx.product.update({
        where: { id },
        data: {
          ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
          ...(body.brand !== undefined ? { brand: String(body.brand).trim() } : {}),
          ...(body.category !== undefined ? { category: String(body.category).trim() } : {}),
          ...(body.description !== undefined
            ? { description: String(body.description).trim() }
            : {}),
          ...(body.packSize !== undefined ? { packSize: String(body.packSize).trim() } : {}),
          ...(price !== undefined ? { price } : {}),
          ...(body.stockQuantity !== undefined
            ? { stockQuantity: Math.max(0, Math.floor(Number(body.stockQuantity))) }
            : {}),
          ...(body.reorderThreshold !== undefined
            ? { reorderThreshold: Math.max(0, Math.floor(Number(body.reorderThreshold))) }
            : {}),
          ...(body.inStock !== undefined ? { inStock: Boolean(body.inStock) } : {}),
          ...(body.requiresPrescription !== undefined
            ? { requiresPrescription: Boolean(body.requiresPrescription) }
            : {}),
          ...(body.isFeatured !== undefined ? { isFeatured: Boolean(body.isFeatured) } : {}),
          ...(body.isDemo !== undefined ? { isDemo: Boolean(body.isDemo) } : {}),
          ...(body.isPublished !== undefined ? { isPublished: Boolean(body.isPublished) } : {}),
          ...(body.isArchived !== undefined ? { isArchived: Boolean(body.isArchived) } : {}),
          ...(body.imageUrl !== undefined
            ? { imageUrl: body.imageUrl ? String(body.imageUrl).trim() : null }
            : {}),
        },
      });
      await tx.activityLog.create({
        data: {
          actor: admin.name,
          action: "PRODUCT_UPDATED",
          entityType: "Product",
          entityId: id,
          details: `Updated ${prod.name} (stock: ${prod.stockQuantity}, archived: ${prod.isArchived})`,
        },
      });
      return prod;
    });

    return NextResponse.json({ product: updated });
  } catch {
    return NextResponse.json({ error: "Unable to update product." }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const archived = await prisma.product.update({
    where: { id },
    data: { isArchived: true, isPublished: false },
  });
  return NextResponse.json({ product: archived, archived: true });
}
