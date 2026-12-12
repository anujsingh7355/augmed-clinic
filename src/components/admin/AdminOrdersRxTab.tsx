"use client";

import React, { useEffect, useState } from "react";
import { FileCheck2, ExternalLink } from "lucide-react";
import {
  ORDER_STATUSES,
  PAYMENT_STATUSES,
  formatINR,
} from "@/lib/clinic-utils";

interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  fulfillmentType: string;
  deliveryAddress?: string | null;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  totalAmount: number;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    quantity: number;
    lineTotal: number;
  }>;
}

interface AdminRx {
  id: string;
  referenceCode: string;
  patientName: string;
  patientPhone: string;
  fileUrl: string;
  requestedItems?: string | null;
  notes?: string | null;
  status: string;
  reviewerNotes?: string | null;
  reviewedBy?: string | null;
  createdAt: string;
}

export function AdminOrdersRxTab() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [prescriptions, setPrescriptions] = useState<AdminRx[]>([]);
  const [statusFilter, setStatusFilter] = useState("ALL");

  async function loadAll() {
    const [oRes, pRes] = await Promise.all([
      fetch(`/api/admin/orders?status=${statusFilter}`),
      fetch("/api/admin/prescriptions"),
    ]);
    if (oRes.ok) {
      const d = await oRes.json();
      setOrders(d.orders || []);
    }
    if (pRes.ok) {
      const d = await pRes.json();
      setPrescriptions(d.prescriptions || []);
    }
  }

  useEffect(() => {
    loadAll();
  }, [statusFilter]);

  async function updateOrder(
    id: string,
    payload: { orderStatus?: string; paymentStatus?: string }
  ) {
    await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    await loadAll();
  }

  async function reviewPrescription(id: string, status: string) {
    await fetch(`/api/admin/prescriptions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    await loadAll();
  }

  return (
    <div className="space-y-8">
      {/* Orders Section */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-extrabold text-brand-charcoal">
            Pharmacy Orders ({orders.length})
          </h2>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-brand-sand bg-white px-3 py-2 text-xs font-semibold"
          >
            <option value="ALL">All Order Statuses</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="card-surface overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-brand-sand bg-brand-beige/70 text-[11px] uppercase text-brand-slate">
              <tr>
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Items &amp; Total</th>
                <th className="px-4 py-3">Order Status</th>
                <th className="px-4 py-3">Payment Status (Separate)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-sand">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-brand-slate">
                    No pharmacy orders found.
                  </td>
                </tr>
              ) : (
                orders.map((ord) => (
                  <tr key={ord.id}>
                    <td className="px-4 py-3 font-bold text-orange-700">
                      {ord.orderNumber}
                      <p className="text-[11px] font-normal text-brand-slate">
                        {ord.fulfillmentType}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-brand-charcoal">
                        {ord.customerName}
                      </p>
                      <p className="text-brand-slate">{ord.customerPhone}</p>
                      {ord.deliveryAddress && (
                        <p className="mt-0.5 max-w-xs text-[11px] text-brand-slate">
                          {ord.deliveryAddress}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-extrabold text-brand-charcoal">
                        {formatINR(ord.totalAmount)} ({ord.paymentMethod})
                      </p>
                      <p className="text-[11px] text-brand-slate">
                        {ord.items
                          .map((i) => `${i.productName} × ${i.quantity}`)
                          .join(", ")}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={ord.orderStatus}
                        onChange={(e) =>
                          updateOrder(ord.id, { orderStatus: e.target.value })
                        }
                        className="rounded-lg border border-brand-sand bg-white px-2.5 py-1.5 text-[11px] font-semibold"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={ord.paymentStatus}
                        onChange={(e) =>
                          updateOrder(ord.id, { paymentStatus: e.target.value })
                        }
                        className="rounded-lg border border-brand-sand bg-white px-2.5 py-1.5 text-[11px] font-semibold"
                      >
                        {PAYMENT_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Prescriptions Review Queue */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <FileCheck2 className="h-5 w-5 text-orange-600" />
          <h2 className="text-base font-extrabold text-brand-charcoal">
            Pharmacist Prescription Review Queue ({prescriptions.length})
          </h2>
        </div>
        <p className="text-xs text-brand-slate">
          All uploaded prescriptions require manual review and approval by an
          authorized pharmacist.
        </p>

        <div className="grid gap-4 md:grid-cols-2">
          {prescriptions.length === 0 ? (
            <div className="card-surface p-6 text-xs text-brand-slate">
              No prescription submissions yet.
            </div>
          ) : (
            prescriptions.map((rx) => (
              <div key={rx.id} className="card-surface space-y-3 p-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-orange-700">
                    {rx.referenceCode}
                  </span>
                  <span className="rounded-full bg-brand-beige px-2.5 py-0.5 font-bold text-brand-charcoal">
                    {rx.status}
                  </span>
                </div>
                <div>
                  <p className="font-bold text-brand-charcoal">
                    {rx.patientName} ({rx.patientPhone})
                  </p>
                  {rx.requestedItems && (
                    <p className="text-brand-slate">
                      Requested: {rx.requestedItems}
                    </p>
                  )}
                  {rx.notes && (
                    <p className="text-brand-slate">Notes: {rx.notes}</p>
                  )}
                </div>
                <a
                  href={rx.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-orange-600 hover:underline"
                >
                  View Uploaded Prescription <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => reviewPrescription(rx.id, "APPROVED")}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 font-bold text-white hover:bg-emerald-700"
                  >
                    Approve Rx
                  </button>
                  <button
                    type="button"
                    onClick={() => reviewPrescription(rx.id, "REJECTED")}
                    className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 font-bold text-red-700 hover:bg-red-100"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => reviewPrescription(rx.id, "FULFILLED")}
                    className="rounded-lg border border-brand-sand px-3 py-1.5 font-bold hover:bg-brand-beige"
                  >
                    Mark Fulfilled
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
