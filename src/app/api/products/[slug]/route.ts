import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { getClinicSettings } from "@/lib/settings";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  await ensureSeeded();
  const { slug } = await context.params;
  const settings = await getClinicSettings();

  const product = await prisma.product.findFirst({
    where: {
      slug,
      isArchived: false,
      isPublished: true,
    },
  });

  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  return NextResponse.json({
    onlineSalesEnabled: settings.onlineSalesEnabled,
    product,
  });
}
