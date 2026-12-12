"use client";

import React, { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Calendar,
  IndianRupee,
  Package,
  ShoppingBag,
} from "lucide-react";
import { formatINR } from "@/lib/clinic-utils";

interface DashboardPayload {
  stats: {
    totalAppointments: number;
    pendingAppointments: number;
    todayAppointments: number;
    totalOrders: number;
    pendingOrders: number;
    completedOrders: number;
    totalProducts: number;
    lowStockCount: number;
    verifiedRevenue: number;
  };
  lowStockProducts: Array<{
    id: string;
    name: string;
    stockQuantity: number;
    reorderThreshold: number;
    inStock: boolean;
  }>;
  charts: {
    appointmentsByDate: Array<{
      date: string;
      total: number;
      pending: number;
      confirmed: number;
    }>;
    ordersByDate: Array<{
      date: string;
      orders: number;
      revenue: number;
    }>;
  };
  recentActivity: Array<{
    id: string;
    actor: string;
    action: string;
    details: string;
    createdAt: string;
  }>;
}

export function AdminOverviewTab() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadStats(f = from, t = to) {
    setLoading(true);
    const params = new URLSearchParams();
    if (f) params.set("from", f);
    if (t) params.set("to", t);
    const res = await fetch(`/api/admin/dashboard?${params.toString()}`);
    if (res.ok) {
      setData(await res.json());
    }
    setLoading(false);
  }

  useEffect(() => {
    loadStats();
  }, []);

  if (loading && !data) {
    return (
      <div className="rounded-2xl border border-brand-sand bg-white p-8 text-sm text-brand-slate">
        Loading live database analytics...
      </div>
    );
  }

  if (!data) return null;

  const { stats, lowStockProducts, charts, recentActivity } = data;
  const maxAppt = Math.max(1, ...charts.appointmentsByDate.map((c) => c.total));
  const maxOrd = Math.max(1, ...charts.ordersByDate.map((c) => c.orders));

  const cards = [
    {
      label: "Total Appointments",
      value: stats.totalAppointments,
      sub: `Pending: ${stats.pendingAppointments} • Today: ${stats.todayAppointments}`,
      icon: Calendar,
      accent: "text-orange-600 bg-orange-50",
    },
    {
      label: "Pharmacy Orders",
      value: stats.totalOrders,
      sub: `Pending: ${stats.pendingOrders} • Completed: ${stats.completedOrders}`,
      icon: ShoppingBag,
      accent: "text-[#E86048] bg-rose-50",
    },
    {
      label: "Active Products",
      value: stats.totalProducts,
      sub: `Low-stock / Out: ${stats.lowStockCount}`,
      icon: Package,
      accent: "text-amber-700 bg-amber-50",
    },
    {
      label: "Verified Paid Revenue",
      value: formatINR(stats.verifiedRevenue),
      sub: "Strictly from paymentStatus = PAID orders",
      icon: IndianRupee,
      accent: "text-emerald-700 bg-emerald-50",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Date Range Filter */}
      <div className="card-surface flex flex-wrap items-end justify-between gap-4 p-4">
        <div>
          <h2 className="text-base font-extrabold text-brand-charcoal">
            Live Clinic &amp; Pharmacy Overview
          </h2>
          <p className="text-xs text-brand-slate">
            All metrics reflect live SQLite database records (no synthetic analytics).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            aria-label="Filter from date"
            className="rounded-xl border border-brand-sand px-3 py-1.5 text-xs"
          />
          <span className="text-xs text-brand-slate">to</span>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            aria-label="Filter to date"
            className="rounded-xl border border-brand-sand px-3 py-1.5 text-xs"
          />
          <button
            type="button"
            onClick={() => loadStats(from, to)}
            className="btn-primary py-1.5 px-3 text-xs"
          >
            Apply Filter
          </button>
          {(from || to) && (
            <button
              type="button"
              onClick={() => {
                setFrom("");
                setTo("");
                loadStats("", "");
              }}
              className="btn-secondary py-1.5 px-3 text-xs"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="card-surface p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-brand-slate">{c.label}</span>
              <span className={`rounded-xl p-2 ${c.accent}`}>
                <c.icon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 text-2xl font-extrabold text-brand-charcoal">
              {c.value}
            </p>
            <p className="mt-1 text-[11px] text-brand-slate">{c.sub}</p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-surface p-5">
          <h3 className="text-sm font-extrabold text-brand-charcoal">
            Appointments by Date
          </h3>
          {charts.appointmentsByDate.length === 0 ? (
            <p className="mt-6 text-xs text-brand-slate">
              No appointments recorded in the selected range yet.
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {charts.appointmentsByDate.map((row) => (
                <div key={row.date} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-brand-charcoal">
                      {row.date}
                    </span>
                    <span className="text-brand-slate">
                      {row.total} total ({row.pending} pending)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-brand-beige">
                    <div
                      className="h-full rounded-full bg-orange-500"
                      style={{ width: `${(row.total / maxAppt) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card-surface p-5">
          <h3 className="text-sm font-extrabold text-brand-charcoal">
            Pharmacy Orders by Date
          </h3>
          {charts.ordersByDate.length === 0 ? (
            <p className="mt-6 text-xs text-brand-slate">
              No pharmacy orders recorded in the selected range yet.
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {charts.ordersByDate.map((row) => (
                <div key={row.date} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-brand-charcoal">
                      {row.date}
                    </span>
                    <span className="text-brand-slate">
                      {row.orders} orders • Paid: {formatINR(row.revenue)}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-brand-beige">
                    <div
                      className="h-full rounded-full bg-[#E86048]"
                      style={{ width: `${(row.orders / maxOrd) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Low Stock & Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-surface p-5">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <h3 className="text-sm font-extrabold text-brand-charcoal">
              Low-Stock &amp; Out-of-Stock Products
            </h3>
          </div>
          {lowStockProducts.length === 0 ? (
            <p className="mt-4 text-xs text-emerald-700">
              All active products are above their reorder thresholds.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-brand-sand text-xs">
              {lowStockProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between py-2.5"
                >
                  <span className="font-semibold text-brand-charcoal">
                    {p.name}
                  </span>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-bold text-amber-900">
                    Stock: {p.stockQuantity} (Min: {p.reorderThreshold})
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-orange-600" />
            <h3 className="text-sm font-extrabold text-brand-charcoal">
              Recent Activity
            </h3>
          </div>
          {recentActivity.length === 0 ? (
            <p className="mt-4 text-xs text-brand-slate">No recent events yet.</p>
          ) : (
            <div className="mt-3 max-h-72 space-y-2.5 overflow-y-auto pr-1 text-xs">
              {recentActivity.map((act) => (
                <div
                  key={act.id}
                  className="rounded-xl border border-brand-sand bg-brand-beige/40 p-3"
                >
                  <div className="flex justify-between font-bold text-brand-charcoal">
                    <span>{act.action}</span>
                    <span className="text-[11px] font-normal text-brand-slate">
                      {new Date(act.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-0.5 text-brand-slate">{act.details}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
