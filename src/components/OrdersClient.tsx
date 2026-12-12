"use client";

import React, { useEffect, useState } from "react";
import { LogOut, Package, Search, UserCheck } from "lucide-react";
import { formatINR } from "@/lib/clinic-utils";

interface OrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  fulfillmentType: string;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  totalAmount: number;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    packSize: string;
    quantity: number;
    lineTotal: number;
  }>;
}

export function OrdersClient() {
  const [user, setUser] = useState<{
    id: string;
    name: string;
    email: string;
    role: string;
  } | null>(null);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);

  // Guest tracker
  const [trackNum, setTrackNum] = useState("");
  const [trackPhone, setTrackPhone] = useState("");
  const [trackedOrder, setTrackedOrder] = useState<OrderRecord | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);

  async function loadUserAndOrders() {
    const meRes = await fetch("/api/auth/me");
    const meData = await meRes.json();
    if (meData.user) {
      setUser(meData.user);
      const ordRes = await fetch("/api/orders");
      if (ordRes.ok) {
        const ordData = await ordRes.json();
        setOrders(ordData.orders || []);
      }
    } else {
      setUser(null);
      setOrders([]);
    }
  }

  useEffect(() => {
    loadUserAndOrders().catch(() => {});
  }, []);

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    const endpoint =
      authMode === "login" ? "/api/auth/login" : "/api/auth/register";
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        authMode === "login"
          ? { email, password }
          : { name, phone, email, password }
      ),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || "Authentication failed.");
      return;
    }
    await loadUserAndOrders();
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setOrders([]);
  }

  async function handleTrackOrder(e: React.FormEvent) {
    e.preventDefault();
    setTrackError(null);
    setTrackedOrder(null);
    const res = await fetch(
      `/api/orders?orderNumber=${encodeURIComponent(
        trackNum.trim()
      )}&phone=${encodeURIComponent(trackPhone.trim())}`
    );
    const data = await res.json();
    if (!res.ok) {
      setTrackError(data.error || "Order not found.");
      return;
    }
    setTrackedOrder(data.order);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Guest Order Status Tracking */}
      <div className="card-surface space-y-4 p-6 lg:col-span-5">
        <div className="flex items-center gap-2">
          <Search className="h-5 w-5 text-orange-600" />
          <h2 className="text-lg font-extrabold text-brand-charcoal">
            Track Any Order
          </h2>
        </div>
        <p className="text-xs text-brand-slate">
          Enter your Order Number and mobile number used at checkout.
        </p>

        <form onSubmit={handleTrackOrder} className="space-y-3">
          <input
            type="text"
            required
            value={trackNum}
            onChange={(e) => setTrackNum(e.target.value)}
            placeholder="Order Number (e.g. ORD-2026-A1B2C3)"
            className="w-full rounded-xl border border-brand-sand px-3.5 py-2.5 text-sm uppercase outline-none focus:border-orange-500"
          />
          <input
            type="tel"
            required
            value={trackPhone}
            onChange={(e) => setTrackPhone(e.target.value)}
            placeholder="Registered mobile number"
            className="w-full rounded-xl border border-brand-sand px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"
          />
          <button type="submit" className="btn-primary w-full text-xs">
            Check Order Status
          </button>
        </form>

        {trackError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {trackError}
          </div>
        )}

        {trackedOrder && (
          <div className="rounded-2xl border border-brand-sand bg-brand-beige p-4 space-y-2 text-xs">
            <div className="flex justify-between font-bold text-brand-charcoal">
              <span>{trackedOrder.orderNumber}</span>
              <span>{formatINR(trackedOrder.totalAmount)}</span>
            </div>
            <p>
              <strong>Order Status:</strong> {trackedOrder.orderStatus}
            </p>
            <p>
              <strong>Payment Status:</strong> {trackedOrder.paymentStatus} (
              {trackedOrder.paymentMethod})
            </p>
            <p>
              <strong>Fulfillment:</strong> {trackedOrder.fulfillmentType}
            </p>
            <div className="border-t border-brand-sand pt-2">
              {trackedOrder.items.map((it) => (
                <p key={it.id}>
                  {it.productName} × {it.quantity}
                </p>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Customer Account & Order History */}
      <div className="card-surface p-6 lg:col-span-7">
        {!user ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserCheck className="h-5 w-5 text-orange-600" />
                <h2 className="text-lg font-extrabold text-brand-charcoal">
                  {authMode === "login"
                    ? "Sign In for Order History"
                    : "Create Patient Account"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() =>
                  setAuthMode((m) => (m === "login" ? "register" : "login"))
                }
                className="text-xs font-bold text-orange-600 hover:underline"
              >
                {authMode === "login"
                  ? "Need an account? Register"
                  : "Already registered? Sign In"}
              </button>
            </div>

            {authError && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuth} className="space-y-3">
              {authMode === "register" && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name *"
                    className="rounded-xl border border-brand-sand px-3.5 py-2.5 text-sm"
                  />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="rounded-xl border border-brand-sand px-3.5 py-2.5 text-sm"
                  />
                </div>
              )}
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address *"
                className="w-full rounded-xl border border-brand-sand px-3.5 py-2.5 text-sm"
              />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password *"
                className="w-full rounded-xl border border-brand-sand px-3.5 py-2.5 text-sm"
              />
              <button type="submit" className="btn-primary text-xs">
                {authMode === "login" ? "Sign In" : "Register Account"}
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-sand pb-4">
              <div>
                <p className="text-xs font-bold uppercase text-orange-600">
                  Signed In
                </p>
                <h2 className="text-lg font-extrabold text-brand-charcoal">
                  {user.name} ({user.email})
                </h2>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="btn-secondary py-2 text-xs"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>

            {orders.length === 0 ? (
              <div className="py-8 text-center text-sm text-brand-slate">
                <Package className="mx-auto h-10 w-10 text-orange-200" />
                <p className="mt-2">No orders placed under this account yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="rounded-xl border border-brand-sand bg-brand-beige/40 p-4 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-extrabold text-brand-charcoal">
                        {ord.orderNumber}
                      </span>
                      <span className="font-bold text-orange-700">
                        {formatINR(ord.totalAmount)}
                      </span>
                    </div>
                    <p className="mt-1 text-brand-slate">
                      Order: <strong>{ord.orderStatus}</strong> • Payment:{" "}
                      <strong>{ord.paymentStatus}</strong> ({ord.paymentMethod})
                    </p>
                    <div className="mt-2 text-brand-slate">
                      {ord.items
                        .map((i) => `${i.productName} × ${i.quantity}`)
                        .join(", ")}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
