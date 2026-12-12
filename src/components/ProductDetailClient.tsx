"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingCart, ShieldAlert } from "lucide-react";
import { useCart } from "./CartProvider";
import type { ProductCardData } from "./ProductCard";
import { ContactFormClient } from "./ContactFormClient";
import { PrescriptionUploadForm } from "./PrescriptionUploadForm";

export function ProductDetailClient({
  product,
  onlineSalesEnabled,
}: {
  product: ProductCardData;
  onlineSalesEnabled: boolean;
}) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);

  const canBuyDirectly =
    onlineSalesEnabled &&
    product.inStock &&
    product.stockQuantity > 0 &&
    product.price !== null &&
    product.price > 0 &&
    !product.requiresPrescription;

  return (
    <div className="space-y-8">
      {canBuyDirectly ? (
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <span className="text-xs font-bold text-brand-charcoal">Quantity:</span>
            <div className="inline-flex items-center rounded-xl border border-brand-sand bg-white">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-2.5 text-brand-charcoal hover:bg-brand-beige"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-10 text-center text-sm font-bold">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() =>
                  setQuantity((q) => Math.min(product.stockQuantity, q + 1))
                }
                className="p-2.5 text-brand-charcoal hover:bg-brand-beige"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <span className="text-xs text-brand-slate">
              Available: {product.stockQuantity}
            </span>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() =>
                addItem(
                  {
                    productId: product.id,
                    slug: product.slug,
                    name: product.name,
                    brand: product.brand,
                    packSize: product.packSize,
                    price: product.price as number,
                    imageUrl: product.imageUrl,
                    requiresPrescription: product.requiresPrescription,
                  },
                  quantity
                )
              }
              className="btn-primary px-6 py-3"
            >
              <ShoppingCart className="h-4 w-4" />
              Add to Cart
            </button>
            <Link href="/cart" className="btn-secondary px-6 py-3">
              Go to Cart
            </Link>
          </div>
        </div>
      ) : product.requiresPrescription ? (
        <div
          id="prescription"
          className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 space-y-4"
        >
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div>
              <h3 className="text-sm font-extrabold text-amber-950">
                Prescription Required — Direct Online Purchase Disabled
              </h3>
              <p className="mt-1 text-xs text-amber-900">
                Submit your valid prescription below. Once manually approved by
                our pharmacist, you will receive an approved Rx Reference Code
                to complete your order.
              </p>
            </div>
          </div>
          <PrescriptionUploadForm defaultProductName={product.name} />
        </div>
      ) : (
        <div className="rounded-2xl border border-brand-sand bg-brand-beige p-5 space-y-4">
          <h3 className="text-sm font-extrabold text-brand-charcoal">
            Enquire with AUGMED Pharmacist
          </h3>
          <p className="text-xs text-brand-slate">
            {!onlineSalesEnabled
              ? "Online sales are currently disabled. Send an enquiry to check availability and pricing."
              : "This item is currently out of stock or requires pharmacist pricing confirmation."}
          </p>
          <ContactFormClient
            defaultSubject={`Product Enquiry: ${product.name}`}
            enquiryType="PHARMACY_ENQUIRY"
            productId={product.id}
            compact
          />
        </div>
      )}
    </div>
  );
}
