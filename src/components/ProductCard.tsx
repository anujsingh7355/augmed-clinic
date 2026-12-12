"use client";

import Link from "next/link";
import { FileCheck2, MessageSquare, ShoppingCart } from "lucide-react";
import { useCart } from "./CartProvider";
import { formatINR } from "@/lib/clinic-utils";

export interface ProductCardData {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: string;
  description: string;
  packSize: string;
  price: number | null;
  stockQuantity: number;
  inStock: boolean;
  requiresPrescription: boolean;
  isDemo: boolean;
  imageUrl?: string | null;
}

export function ProductCard({
  product,
  onlineSalesEnabled,
}: {
  product: ProductCardData;
  onlineSalesEnabled: boolean;
}) {
  const { addItem } = useCart();
  const canDirectAdd =
    onlineSalesEnabled &&
    product.inStock &&
    product.stockQuantity > 0 &&
    product.price !== null &&
    product.price > 0 &&
    !product.requiresPrescription;

  return (
    <div className="card-surface group flex flex-col overflow-hidden hover:shadow-soft">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-brand-beige">
        <img
          src={product.imageUrl || "/images/cat-wellness.svg"}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-brand-charcoal shadow-sm">
            {product.category}
          </span>
          {product.isDemo && (
            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-900 shadow-sm">
              Demo Item
            </span>
          )}
        </div>
        {product.requiresPrescription && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-brand-charcoal/90 px-2.5 py-1 text-[11px] font-semibold text-orange-200">
            <FileCheck2 className="h-3 w-3" />
            Rx Required
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-orange-600">
          {product.brand} • {product.packSize}
        </p>
        <h3 className="mt-1 line-clamp-2 text-base font-bold text-brand-charcoal">
          {product.name}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-brand-slate">
          {product.description}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-brand-sand/70 pt-3">
          <div>
            <p className="text-base font-extrabold text-brand-charcoal">
              {formatINR(product.price)}
            </p>
            <p
              className={`text-[11px] font-semibold ${
                product.inStock && product.stockQuantity > 0
                  ? "text-emerald-700"
                  : "text-red-600"
              }`}
            >
              {product.inStock && product.stockQuantity > 0
                ? "In Stock"
                : "Out of Stock"}
            </p>
          </div>
          <Link
            href={`/products/${product.slug}`}
            className="rounded-xl border border-brand-sand px-3 py-1.5 text-xs font-semibold text-brand-charcoal transition hover:border-orange-300 hover:bg-brand-beige"
          >
            Details
          </Link>
        </div>

        <div className="mt-3">
          {canDirectAdd ? (
            <button
              type="button"
              onClick={() =>
                addItem({
                  productId: product.id,
                  slug: product.slug,
                  name: product.name,
                  brand: product.brand,
                  packSize: product.packSize,
                  price: product.price as number,
                  imageUrl: product.imageUrl,
                  requiresPrescription: product.requiresPrescription,
                })
              }
              className="btn-primary w-full py-2.5 text-xs"
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              Add to Cart
            </button>
          ) : product.requiresPrescription ? (
            <Link
              href={`/products/${product.slug}#prescription`}
              className="btn-secondary w-full py-2.5 text-xs"
            >
              <FileCheck2 className="h-3.5 w-3.5 text-orange-600" />
              Pharmacist Review / Submit Rx
            </Link>
          ) : (
            <Link
              href={`/products/${product.slug}`}
              className="btn-secondary w-full py-2.5 text-xs"
            >
              <MessageSquare className="h-3.5 w-3.5 text-orange-600" />
              {onlineSalesEnabled ? "View / Enquire" : "Enquire with Pharmacist"}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
