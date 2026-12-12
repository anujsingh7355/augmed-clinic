import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { getClinicSettings } from "@/lib/settings";

export async function GET(req: NextRequest) {
  await ensureSeeded();
  const settings = await getClinicSettings();
  const search = req.nextUrl.searchParams.get("q")?.trim() || "";
  const category = req.nextUrl.searchParams.get("category")?.trim() || "";
  const sort = req.nextUrl.searchParams.get("sort")?.trim() || "featured";
  const featured = req.nextUrl.searchParams.get("featured") === "true";

  const orderBy =
    sort === "price_asc"
      ? [{ price: "asc" as const }, { name: "asc" as const }]
      : sort === "price_desc"
      ? [{ price: "desc" as const }, { name: "asc" as const }]
      : sort === "name"
      ? [{ name: "asc" as const }]
      : [{ isFeatured: "desc" as const }, { createdAt: "desc" as const }];

  const products = await prisma.product.findMany({
    where: {
      isArchived: false,
      isPublished: true,
      ...(category && category !== "All" ? { category } : {}),
      ...(featured ? { isFeatured: true } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search } },
              { brand: { contains: search } },
              { category: { contains: search } },
              { description: { contains: search } },
            ],
          }
        : {}),
    },
    orderBy,
  });

  return NextResponse.json({
    onlineSalesEnabled: settings.onlineSalesEnabled,
    products,
  });
}
