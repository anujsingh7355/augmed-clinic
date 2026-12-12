"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/components/CartProvider";
import { formatINR } from "@/lib/clinic-utils";

export default function CartPage() {
  const { items, subtotal, updateQuantity, removeItem, clearCart } = useCart();
  const [deliveryFee, setDeliveryFee] = useState(40);
  const [freeThreshold, setFreeThreshold] = useState(499);
  const [onlineSalesEnabled, setOnlineSalesEnabled] = useState(true);

  useEffect(() => {
    fetch("/api/public/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) {
          setDeliveryFee(Number(d.settings.deliveryFee ?? 40));
          setFreeThreshold(Number(d.settings.freeDeliveryThreshold ?? 499));
          setOnlineSalesEnabled(Boolean(d.settings.onlineSalesEnabled));
        }
      })
      .catch(() => {});
  }, []);

  const estDelivery =
    subtotal === 0 || subtotal >= freeThreshold ? 0 : deliveryFee;
  const estTotal = subtotal + estDelivery;

  return (
    <div className="bg-brand-beige/40 py-12 sm:py-16">
      <div className="container-page">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-brand-charcoal">
              Your Pharmacy Cart
            </h1>
            <p className="mt-1 text-sm text-brand-slate">
              Review quantities before proceeding to checkout.
            </p>
          </div>
          {items.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="text-xs font-semibold text-red-600 hover:underline"
            >
              Clear Cart
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="card-surface p-12 text-center">
            <ShoppingBag className="mx-auto h-12 w-12 text-orange-300" />
            <h2 className="mt-4 text-lg font-extrabold text-brand-charcoal">
              Your cart is empty
            </h2>
            <p className="mt-1 text-sm text-brand-slate">
              Explore healthcare products and wellness essentials in our
              pharmacy catalogue.
            </p>
            <Link href="/pharmacy" className="btn-primary mt-6 text-xs">
              Browse Pharmacy
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              {items.map((item) => (
                <div
                  key={item.productId}
                  className="card-surface flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={item.imageUrl || "/images/cat-wellness.svg"}
                      alt={item.name}
                      className="h-20 w-24 shrink-0 rounded-xl bg-brand-beige object-cover"
                    />
                    <div>
                      <p className="text-[11px] font-bold uppercase text-orange-600">
                        {item.brand} • {item.packSize}
                      </p>
                      <Link
                        href={`/products/${item.slug}`}
                        className="text-sm font-extrabold text-brand-charcoal hover:text-orange-600"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-1 text-xs font-bold text-brand-slate">
                        {formatINR(item.price)} each
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="inline-flex items-center rounded-xl border border-brand-sand bg-white">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity - 1)
                        }
                        className="p-2 text-brand-charcoal hover:bg-brand-beige"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-8 text-center text-xs font-bold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity + 1)
                        }
                        className="p-2 text-brand-charcoal hover:bg-brand-beige"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <p className="min-w-20 text-right text-sm font-extrabold text-brand-charcoal">
                      {formatINR(item.price * item.quantity)}
                    </p>

                    <button
                      type="button"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => removeItem(item.productId)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="card-surface h-fit space-y-4 p-6 lg:col-span-4">
              <h2 className="text-lg font-extrabold text-brand-charcoal">
                Order Summary
              </h2>
              <div className="space-y-2 border-b border-brand-sand pb-4 text-sm">
                <div className="flex justify-between text-brand-slate">
                  <span>Subtotal</span>
                  <span className="font-semibold text-brand-charcoal">
                    {formatINR(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-brand-slate">
                  <span>Est. Delivery Fee</span>
                  <span className="font-semibold text-brand-charcoal">
                    {estDelivery === 0 ? "FREE" : formatINR(estDelivery)}
                  </span>
                </div>
                <p className="text-[11px] text-brand-slate">
                  Free home delivery on orders of {formatINR(freeThreshold)} or
                  above, or ₹0 on store pickup. Final total is verified
                  server-side at checkout.
                </p>
              </div>
              <div className="flex justify-between text-base font-extrabold text-brand-charcoal">
                <span>Estimated Total</span>
                <span>{formatINR(estTotal)}</span>
              </div>

              {onlineSalesEnabled ? (
                <Link href="/checkout" className="btn-primary w-full">
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                  Online checkout is currently disabled by clinic admin. Please{" "}
                  <Link href="/contact" className="font-bold underline">
                    contact our pharmacist
                  </Link>
                  .
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
