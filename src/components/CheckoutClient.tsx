"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  Store,
  Truck,
  XCircle,
} from "lucide-react";
import { useCart } from "./CartProvider";
import type { ClinicSettingsDTO } from "@/lib/settings";
import { formatINR } from "@/lib/clinic-utils";

interface CreatedOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  fulfillmentType: string;
  deliveryAddress?: string | null;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  items: Array<{
    id: string;
    productName: string;
    packSize: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }>;
}

export function CheckoutClient({ settings }: { settings: ClinicSettingsDTO }) {
  const { items, subtotal, clearCart } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [fulfillmentType, setFulfillmentType] = useState<"DELIVERY" | "PICKUP">(
    "DELIVERY"
  );
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<
    "COD" | "PAY_AT_STORE" | "RAZORPAY"
  >(
    settings.codEnabled
      ? "COD"
      : settings.razorpayEnabled
      ? "RAZORPAY"
      : "PAY_AT_STORE"
  );
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [orderResult, setOrderResult] = useState<CreatedOrder | null>(null);
  const [pendingRazorpay, setPendingRazorpay] = useState<{
    orderId: string;
    amountPaise: number;
    testModeSimulator: boolean;
  } | null>(null);
  const [verifyingPayment, setVerifyingPayment] = useState(false);

  const calculatedDeliveryFee =
    fulfillmentType === "PICKUP" || subtotal >= settings.freeDeliveryThreshold
      ? 0
      : settings.deliveryFee;
  const calculatedTotal = subtotal + calculatedDeliveryFee;

  async function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail,
          fulfillmentType,
          deliveryAddress: fulfillmentType === "DELIVERY" ? deliveryAddress : null,
          paymentMethod,
          notes,
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to place order.");
        return;
      }

      setOrderResult(data.order);
      clearCart();
      if (data.razorpay) {
        setPendingRazorpay(data.razorpay);
      }
    } catch {
      setError("Network error while placing order.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSimulateRazorpay(outcome: "success" | "failed") {
    if (!orderResult || !pendingRazorpay) return;
    setVerifyingPayment(true);
    setError(null);
    try {
      const res = await fetch("/api/orders/razorpay-verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber: orderResult.orderNumber,
          razorpayOrderId: pendingRazorpay.orderId,
          simulateOutcome: outcome,
        }),
      });
      const data = await res.json();
      if (data.order) {
        setOrderResult(data.order);
      }
      if (!res.ok) {
        setError(data.error || "Payment failed.");
      } else {
        setPendingRazorpay(null);
      }
    } catch {
      setError("Network error verifying payment.");
    } finally {
      setVerifyingPayment(false);
    }
  }

  if (!settings.onlineSalesEnabled) {
    return (
      <div className="card-surface mx-auto max-w-xl p-8 text-center">
        <AlertCircle className="mx-auto h-10 w-10 text-amber-600" />
        <h2 className="mt-3 text-xl font-extrabold text-brand-charcoal">
          Online Pharmacy Sales Disabled
        </h2>
        <p className="mt-2 text-sm text-brand-slate">
          Please contact AUGMED Pharmacy at <strong>{settings.phone}</strong> or
          submit an enquiry to arrange your items.
        </p>
        <Link href="/contact" className="btn-primary mt-5 text-xs">
          Contact Pharmacist
        </Link>
      </div>
    );
  }

  if (orderResult) {
    return (
      <div className="card-surface mx-auto max-w-2xl space-y-6 p-6 sm:p-8">
        <div className="flex items-start gap-3">
          {orderResult.paymentStatus === "FAILED" ? (
            <XCircle className="h-8 w-8 shrink-0 text-red-600" />
          ) : (
            <CheckCircle2 className="h-8 w-8 shrink-0 text-emerald-600" />
          )}
          <div>
            <h2 className="text-xl font-extrabold text-brand-charcoal">
              Order Created: {orderResult.orderNumber}
            </h2>
            <p className="mt-1 text-sm text-brand-slate">
              Thank you, {orderResult.customerName}. Keep your Order Number and
              mobile number to track your order status anytime.
            </p>
          </div>
        </div>

        <div className="grid gap-4 rounded-2xl border border-brand-sand bg-brand-beige p-5 sm:grid-cols-3">
          <div>
            <p className="text-[11px] font-bold uppercase text-brand-slate">
              Order Status
            </p>
            <p className="mt-1 text-sm font-extrabold text-brand-charcoal">
              {orderResult.orderStatus}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase text-brand-slate">
              Payment Status
            </p>
            <p
              className={`mt-1 text-sm font-extrabold ${
                orderResult.paymentStatus === "PAID"
                  ? "text-emerald-700"
                  : orderResult.paymentStatus === "FAILED"
                  ? "text-red-700"
                  : "text-amber-800"
              }`}
            >
              {orderResult.paymentStatus}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase text-brand-slate">
              Server-Verified Total
            </p>
            <p className="mt-1 text-sm font-extrabold text-orange-700">
              {formatINR(orderResult.totalAmount)} ({orderResult.paymentMethod})
            </p>
          </div>
        </div>

        {pendingRazorpay && orderResult.paymentStatus !== "PAID" && (
          <div className="rounded-2xl border border-orange-200 bg-orange-50 p-5 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-orange-600" />
              <h3 className="text-sm font-extrabold text-brand-charcoal">
                Razorpay Test Mode Verification ({pendingRazorpay.orderId})
              </h3>
            </div>
            <p className="text-xs text-brand-slate">
              Complete test-mode payment verification below. No card numbers or
              CVVs are collected or stored by AUGMED.
            </p>
            {error && (
              <p className="rounded-lg bg-red-50 p-2 text-xs text-red-700">
                {error}
              </p>
            )}
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={verifyingPayment}
                onClick={() => handleSimulateRazorpay("success")}
                className="btn-primary text-xs"
              >
                {verifyingPayment
                  ? "Verifying..."
                  : `Verify Test Payment (${formatINR(orderResult.totalAmount)})`}
              </button>
              <button
                type="button"
                disabled={verifyingPayment}
                onClick={() => handleSimulateRazorpay("failed")}
                className="rounded-xl border border-red-200 bg-white px-4 py-2 text-xs font-bold text-red-700 hover:bg-red-50"
              >
                Simulate Failed Payment
              </button>
            </div>
          </div>
        )}

        <div className="space-y-2 border-t border-brand-sand pt-4">
          <h3 className="text-sm font-bold text-brand-charcoal">Items</h3>
          {orderResult.items.map((item) => (
            <div
              key={item.id}
              className="flex justify-between text-xs text-brand-slate"
            >
              <span>
                {item.productName} ({item.packSize}) × {item.quantity}
              </span>
              <span className="font-bold text-brand-charcoal">
                {formatINR(item.lineTotal)}
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <Link href="/orders" className="btn-primary text-xs">
            Track Order Status
          </Link>
          <Link href="/pharmacy" className="btn-secondary text-xs">
            Continue Browsing
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="card-surface mx-auto max-w-xl p-10 text-center">
        <h2 className="text-lg font-extrabold text-brand-charcoal">
          Your cart is empty
        </h2>
        <Link href="/pharmacy" className="btn-primary mt-4 text-xs">
          Explore Pharmacy
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handlePlaceOrder} className="grid gap-8 lg:grid-cols-12">
      <div className="card-surface space-y-5 p-6 lg:col-span-7">
        <h2 className="text-lg font-extrabold text-brand-charcoal">
          Customer &amp; Delivery Details
        </h2>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {error}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-brand-charcoal">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Customer full name"
              className="w-full rounded-xl border border-brand-sand px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-brand-charcoal">
              Mobile Number *
            </label>
            <input
              type="tel"
              required
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="10-digit mobile number"
              className="w-full rounded-xl border border-brand-sand px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-brand-charcoal">
            Email (Optional)
          </label>
          <input
            type="email"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            placeholder="Optional email for order confirmation"
            className="w-full rounded-xl border border-brand-sand px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-xs font-bold text-brand-charcoal">
            Fulfillment Method *
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setFulfillmentType("DELIVERY");
                if (paymentMethod === "PAY_AT_STORE") {
                  setPaymentMethod(settings.codEnabled ? "COD" : "RAZORPAY");
                }
              }}
              className={`flex items-center gap-2.5 rounded-xl border p-3.5 text-left text-xs font-bold transition ${
                fulfillmentType === "DELIVERY"
                  ? "border-orange-600 bg-orange-50 text-orange-800"
                  : "border-brand-sand bg-white text-brand-charcoal"
              }`}
            >
              <Truck className="h-4 w-4 text-orange-600" />
              <span>Home Delivery</span>
            </button>

            <button
              type="button"
              onClick={() => setFulfillmentType("PICKUP")}
              className={`flex items-center gap-2.5 rounded-xl border p-3.5 text-left text-xs font-bold transition ${
                fulfillmentType === "PICKUP"
                  ? "border-orange-600 bg-orange-50 text-orange-800"
                  : "border-brand-sand bg-white text-brand-charcoal"
              }`}
            >
              <Store className="h-4 w-4 text-orange-600" />
              <span>Pickup at Clinic Pharmacy</span>
            </button>
          </div>
        </div>

        {fulfillmentType === "DELIVERY" ? (
          <div>
            <label className="mb-1 block text-xs font-bold text-brand-charcoal">
              Delivery Address *
            </label>
            <textarea
              required
              rows={3}
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="House/Flat No., Street, Landmark, Kanpur Nagar"
              className="w-full rounded-xl border border-brand-sand px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"
            />
          </div>
        ) : (
          <div className="rounded-xl bg-brand-beige p-3.5 text-xs text-brand-charcoal">
            <strong>Pickup Address:</strong> {settings.address}
          </div>
        )}

        <div>
          <label className="mb-2 block text-xs font-bold text-brand-charcoal">
            Payment Method *
          </label>
          <div className="space-y-2">
            {settings.codEnabled && (
              <label className="flex items-center gap-3 rounded-xl border border-brand-sand p-3 text-sm cursor-pointer hover:bg-brand-beige/40">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === "COD"}
                  onChange={() => setPaymentMethod("COD")}
                  className="text-orange-600"
                />
                <span className="font-semibold">Cash on Delivery (COD)</span>
              </label>
            )}
            {settings.payAtStoreEnabled && fulfillmentType === "PICKUP" && (
              <label className="flex items-center gap-3 rounded-xl border border-brand-sand p-3 text-sm cursor-pointer hover:bg-brand-beige/40">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === "PAY_AT_STORE"}
                  onChange={() => setPaymentMethod("PAY_AT_STORE")}
                  className="text-orange-600"
                />
                <span className="font-semibold">Pay at Store Counter</span>
              </label>
            )}
            {settings.razorpayEnabled && (
              <label className="flex items-center gap-3 rounded-xl border border-brand-sand p-3 text-sm cursor-pointer hover:bg-brand-beige/40">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === "RAZORPAY"}
                  onChange={() => setPaymentMethod("RAZORPAY")}
                  className="text-orange-600"
                />
                <CreditCard className="h-4 w-4 text-orange-600" />
                <span className="font-semibold">
                  Online Payment (Razorpay Test Mode)
                </span>
              </label>
            )}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-brand-charcoal">
            Order Notes (Optional)
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Delivery timing preference or instructions"
            className="w-full rounded-xl border border-brand-sand px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"
          />
        </div>
      </div>

      {/* Right Summary */}
      <div className="card-surface h-fit space-y-4 p-6 lg:col-span-5">
        <h2 className="text-lg font-extrabold text-brand-charcoal">
          Order Summary
        </h2>
        <div className="space-y-2.5 border-b border-brand-sand pb-4">
          {items.map((item) => (
            <div
              key={item.productId}
              className="flex justify-between gap-2 text-xs"
            >
              <span className="text-brand-slate">
                {item.name} × {item.quantity}
              </span>
              <span className="font-bold text-brand-charcoal">
                {formatINR(item.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-brand-slate">
            <span>Subtotal</span>
            <span className="font-semibold text-brand-charcoal">
              {formatINR(subtotal)}
            </span>
          </div>
          <div className="flex justify-between text-brand-slate">
            <span>Delivery Fee</span>
            <span className="font-semibold text-brand-charcoal">
              {calculatedDeliveryFee === 0
                ? "FREE"
                : formatINR(calculatedDeliveryFee)}
            </span>
          </div>
          <div className="flex justify-between border-t border-brand-sand pt-3 text-base font-extrabold text-brand-charcoal">
            <span>Total</span>
            <span className="text-orange-700">{formatINR(calculatedTotal)}</span>
          </div>
        </div>

        <p className="text-[11px] text-brand-slate">
          Prices and totals are verified independently on our server when you
          submit your order.
        </p>

        <button
          type="submit"
          disabled={submitting}
          className="btn-primary w-full py-3"
        >
          {submitting ? "Placing Order..." : "Confirm & Place Order"}
        </button>
      </div>
    </form>
  );
}
