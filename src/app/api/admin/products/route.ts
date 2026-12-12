import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { requireAdminSession } from "@/lib/auth";
import { slugify } from "@/lib/clinic-utils";

export async function GET(req: NextRequest) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await ensureSeeded();

  const includeArchived = req.nextUrl.searchParams.get("archived") === "true";
  const products = await prisma.product.findMany({
    where: includeArchived ? {} : { isArchived: false },
    orderBy: [{ createdAt: "desc" }],
  });

  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await ensureSeeded();

  try {
    const body = await req.json();
    const name = String(body?.name ?? "").trim();
    const brand = String(body?.brand ?? "").trim();
    const category = String(body?.category ?? "").trim();
    const description = String(body?.description ?? "").trim();
    const packSize = String(body?.packSize ?? "").trim();
    const price =
      body?.price === null || body?.price === "" || body?.price === undefined
        ? null
        : Number(body.price);
    const stockQuantity = Math.max(0, Math.floor(Number(body?.stockQuantity ?? 0)));
    const reorderThreshold = Math.max(0, Math.floor(Number(body?.reorderThreshold ?? 10)));
    const inStock = body?.inStock !== undefined ? Boolean(body.inStock) : stockQuantity > 0;
    const requiresPrescription = Boolean(body?.requiresPrescription);
    const isFeatured = Boolean(body?.isFeatured);
    const isDemo = body?.isDemo !== undefined ? Boolean(body.isDemo) : false;
    const isPublished = body?.isPublished !== undefined ? Boolean(body.isPublished) : true;
    const imageUrl = String(body?.imageUrl ?? "").trim() || "/images/cat-wellness.svg";

    if (!name || !brand || !category || !packSize) {
      return NextResponse.json(
        { error: "Product name, brand, category, and pack size are required." },
        { status: 400 }
      );
    }
    if (price !== null && (!Number.isFinite(price) || price < 0)) {
      return NextResponse.json({ error: "Invalid product price." }, { status: 400 });
    }

    const baseSlug = slugify(name) || `product-${Date.now()}`;
    const existing = await prisma.product.findUnique({ where: { slug: baseSlug } });
    const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const product = await prisma.$transaction(async (tx) => {
      const created = await tx.product.create({
        data: {
          slug,
          name,
          brand,
          category,
          description,
          packSize,
          price,
          stockQuantity,
          reorderThreshold,
          inStock,
          requiresPrescription,
          isFeatured,
          isDemo,
          isPublished,
          imageUrl,
        },
      });
      await tx.activityLog.create({
        data: {
          actor: admin.name,
          action: "PRODUCT_CREATED",
          entityType: "Product",
          entityId: created.id,
          details: `Added product ${name} (${category})`,
        },
      });
      return created;
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to create product." }, { status: 500 });
  }
}
