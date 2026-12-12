"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarCheck2,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  ShoppingBag,
  Stethoscope,
  ExternalLink,
} from "lucide-react";
import { AdminOverviewTab } from "./AdminOverviewTab";
import { AdminDoctorsTab } from "./AdminDoctorsTab";
import { AdminAppointmentsTab } from "./AdminAppointmentsTab";
import { AdminProductsTab } from "./AdminProductsTab";
import { AdminOrdersRxTab } from "./AdminOrdersRxTab";
import { AdminSettingsTab } from "./AdminSettingsTab";

type TabId =
  | "overview"
  | "appointments"
  | "doctors"
  | "products"
  | "orders"
  | "settings";

export function AdminDashboardClient({
  adminName,
  adminEmail,
}: {
  adminName: string;
  adminEmail: string;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const tabs: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "overview", label: "Dashboard", icon: LayoutDashboard },
    { id: "appointments", label: "Appointments", icon: CalendarCheck2 },
    { id: "doctors", label: "Doctors & OPD", icon: Stethoscope },
    { id: "products", label: "Pharmacy Products", icon: Package },
    { id: "orders", label: "Orders & Rx", icon: ShoppingBag },
    { id: "settings", label: "Settings & Enquiries", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-brand-beige/60">
      {/* Top Admin Header */}
      <header className="border-b border-brand-sand bg-white">
        <div className="container-page flex flex-wrap items-center justify-between gap-4 py-4">
          <div className="flex items-center gap-3">
            <img
              src="/images/augmed-logo.svg"
              alt="AUGMED"
              className="h-9 w-9 rounded-xl"
            />
            <div>
              <h1 className="text-base font-extrabold text-brand-charcoal">
                AUGMED Admin Panel
              </h1>
              <p className="text-xs text-brand-slate">
                Signed in as {adminName} ({adminEmail})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              target="_blank"
              className="btn-secondary py-2 px-3 text-xs"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              View Website
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="container-page flex gap-1 overflow-x-auto pb-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                activeTab === tab.id
                  ? "bg-orange-600 text-white shadow-sm"
                  : "text-brand-charcoal hover:bg-brand-beige"
              }`}
            >
              <tab.icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <div className="container-page py-8">
        {activeTab === "overview" && <AdminOverviewTab />}
        {activeTab === "appointments" && <AdminAppointmentsTab />}
        {activeTab === "doctors" && <AdminDoctorsTab />}
        {activeTab === "products" && <AdminProductsTab />}
        {activeTab === "orders" && <AdminOrdersRxTab />}
        {activeTab === "settings" && <AdminSettingsTab />}
      </div>
    </div>
  );
}
