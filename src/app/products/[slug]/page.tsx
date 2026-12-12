import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, XCircle } from "lucide-react";
import { prisma } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { getClinicSettings } from "@/lib/settings";
import { formatINR } from "@/lib/clinic-utils";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await ensureSeeded();
  const { slug } = await params;
  const [settings, product] = await Promise.all([
    getClinicSettings(),
    prisma.product.findFirst({
      where: { slug, isArchived: false, isPublished: true },
    }),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <div className="bg-white py-10 sm:py-14">
      <div className="container-page">
        <Link
          href="/pharmacy"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Pharmacy Catalogue
        </Link>

        <div className="mt-6 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-brand-sand bg-brand-beige p-4">
              <img
                src={product.imageUrl || "/images/cat-wellness.svg"}
                alt={product.name}
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
            </div>
          </div>

          <div className="space-y-5 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-brand-beige px-3 py-1 text-xs font-bold text-brand-charcoal">
                {product.category}
              </span>
              {product.isDemo && (
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                  Demo Sample Item
                </span>
              )}
              {product.requiresPrescription && (
                <span className="rounded-full bg-brand-charcoal px-3 py-1 text-xs font-bold text-orange-200">
                  Prescription Required
                </span>
              )}
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-orange-600">
                {product.brand} • Pack Size: {product.packSize}
              </p>
              <h1 className="mt-1 text-2xl font-extrabold text-brand-charcoal sm:text-3xl">
                {product.name}
              </h1>
            </div>

            <div className="flex items-center gap-4 border-y border-brand-sand py-4">
              <p className="text-2xl font-extrabold text-brand-charcoal">
                {formatINR(product.price)}
              </p>
              {product.inStock && product.stockQuantity > 0 ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  In Stock
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-700">
                  <XCircle className="h-3.5 w-3.5" />
                  Out of Stock
                </span>
              )}
            </div>

            <p className="text-sm leading-relaxed text-brand-slate">
              {product.description}
            </p>

            <ProductDetailClient
              product={product}
              onlineSalesEnabled={settings.onlineSalesEnabled}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
