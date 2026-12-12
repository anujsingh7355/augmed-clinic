"use client";

import React, { useEffect, useState } from "react";
import { Mail, Save } from "lucide-react";
import type { ClinicSettingsDTO } from "@/lib/settings";

interface EnquiryRow {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  subject: string;
  message: string;
  enquiryType: string;
  status: string;
  createdAt: string;
}

export function AdminSettingsTab() {
  const [settings, setSettings] = useState<ClinicSettingsDTO | null>(null);
  const [servicesText, setServicesText] = useState("");
  const [enquiries, setEnquiries] = useState<EnquiryRow[]>([]);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  async function loadAll() {
    const [sRes, eRes] = await Promise.all([
      fetch("/api/admin/settings"),
      fetch("/api/admin/enquiries"),
    ]);
    if (sRes.ok) {
      const d = await sRes.json();
      setSettings(d.settings);
      setServicesText((d.settings.services || []).join("\n"));
    }
    if (eRes.ok) {
      const d = await eRes.json();
      setEnquiries(d.enquiries || []);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSavedMsg(null);
    const services = servicesText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...settings, services }),
    });
    if (res.ok) {
      setSavedMsg("Clinic & Pharmacy settings saved.");
      await loadAll();
    }
  }

  async function updateEnquiryStatus(id: string, status: string) {
    await fetch(`/api/admin/enquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    await loadAll();
  }

  if (!settings) {
    return (
      <div className="card-surface p-6 text-xs text-brand-slate">
        Loading clinic configuration...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {savedMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          {savedMsg}
        </div>
      )}

      <form onSubmit={handleSaveSettings} className="card-surface space-y-5 p-6">
        <h2 className="text-base font-extrabold text-brand-charcoal">
          Clinic, OPD, Announcement &amp; Pharmacy Settings
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold">Business Name</label>
            <input
              type="text"
              value={settings.businessName}
              onChange={(e) =>
                setSettings({ ...settings, businessName: e.target.value })
              }
              className="w-full rounded-xl border border-brand-sand px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">Tagline</label>
            <input
              type="text"
              value={settings.tagline}
              onChange={(e) =>
                setSettings({ ...settings, tagline: e.target.value })
              }
              className="w-full rounded-xl border border-brand-sand px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">Phone</label>
            <input
              type="text"
              value={settings.phone}
              onChange={(e) =>
                setSettings({ ...settings, phone: e.target.value })
              }
              className="w-full rounded-xl border border-brand-sand px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">
              WhatsApp Number (with country code)
            </label>
            <input
              type="text"
              value={settings.whatsappNumber}
              onChange={(e) =>
                setSettings({ ...settings, whatsappNumber: e.target.value })
              }
              className="w-full rounded-xl border border-brand-sand px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">Email</label>
            <input
              type="email"
              value={settings.email}
              onChange={(e) =>
                setSettings({ ...settings, email: e.target.value })
              }
              className="w-full rounded-xl border border-brand-sand px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">Website</label>
            <input
              type="text"
              value={settings.website}
              onChange={(e) =>
                setSettings({ ...settings, website: e.target.value })
              }
              className="w-full rounded-xl border border-brand-sand px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold">Clinic Address</label>
          <input
            type="text"
            value={settings.address}
            onChange={(e) =>
              setSettings({ ...settings, address: e.target.value })
            }
            className="w-full rounded-xl border border-brand-sand px-3 py-2 text-sm"
          />
        </div>

        <div className="space-y-2 rounded-xl bg-brand-beige p-4">
          <label className="flex items-center gap-2 text-xs font-bold">
            <input
              type="checkbox"
              checked={settings.announcementEnabled}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  announcementEnabled: e.target.checked,
                })
              }
            />
            Show Top Announcement Bar
          </label>
          <input
            type="text"
            value={settings.announcementText}
            onChange={(e) =>
              setSettings({ ...settings, announcementText: e.target.value })
            }
            className="w-full rounded-xl border border-brand-sand bg-white px-3 py-2 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-bold">Morning OPD</label>
            <input
              type="text"
              value={settings.morningOpdHours}
              onChange={(e) =>
                setSettings({ ...settings, morningOpdHours: e.target.value })
              }
              className="w-full rounded-xl border border-brand-sand px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">Evening OPD</label>
            <input
              type="text"
              value={settings.eveningOpdHours}
              onChange={(e) =>
                setSettings({ ...settings, eveningOpdHours: e.target.value })
              }
              className="w-full rounded-xl border border-brand-sand px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">
              Pharmacy Label
            </label>
            <input
              type="text"
              value={settings.pharmacyLabel}
              onChange={(e) =>
                setSettings({ ...settings, pharmacyLabel: e.target.value })
              }
              className="w-full rounded-xl border border-brand-sand px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">
              Pharmacy Operating Hours
            </label>
            <input
              type="text"
              value={settings.pharmacyHours}
              onChange={(e) =>
                setSettings({ ...settings, pharmacyHours: e.target.value })
              }
              className="w-full rounded-xl border border-brand-sand px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold">
              Delivery Fee (INR)
            </label>
            <input
              type="number"
              value={settings.deliveryFee}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  deliveryFee: Number(e.target.value),
                })
              }
              className="w-full rounded-xl border border-brand-sand px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">
              Free Delivery Threshold (INR)
            </label>
            <input
              type="number"
              value={settings.freeDeliveryThreshold}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  freeDeliveryThreshold: Number(e.target.value),
                })
              }
              className="w-full rounded-xl border border-brand-sand px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold">
            Clinic Services (one per line)
          </label>
          <textarea
            rows={4}
            value={servicesText}
            onChange={(e) => setServicesText(e.target.value)}
            className="w-full rounded-xl border border-brand-sand px-3 py-2 text-xs"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs font-semibold">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={settings.onlineSalesEnabled}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  onlineSalesEnabled: e.target.checked,
                })
              }
            />
            Enable Online Pharmacy Checkout
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={settings.autoConfirmAppointments}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  autoConfirmAppointments: e.target.checked,
                })
              }
            />
            Auto-Confirm Appointments
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={settings.codEnabled}
              onChange={(e) =>
                setSettings({ ...settings, codEnabled: e.target.checked })
              }
            />
            Cash on Delivery (COD)
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={settings.payAtStoreEnabled}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  payAtStoreEnabled: e.target.checked,
                })
              }
            />
            Pay at Store (Pickup)
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={settings.razorpayEnabled}
              onChange={(e) =>
                setSettings({ ...settings, razorpayEnabled: e.target.checked })
              }
            />
            Online Payment (Razorpay Test Mode)
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={settings.whatsappNotifyEnabled}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  whatsappNotifyEnabled: e.target.checked,
                })
              }
            />
            WhatsApp Notification Link
          </label>
        </div>

        <button type="submit" className="btn-primary text-xs">
          <Save className="h-4 w-4" />
          Save Settings
        </button>
      </form>

      {/* Contact & Pharmacy Enquiries */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Mail className="h-5 w-5 text-orange-600" />
          <h2 className="text-base font-extrabold text-brand-charcoal">
            Customer &amp; Pharmacy Enquiries ({enquiries.length})
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {enquiries.length === 0 ? (
            <div className="card-surface p-6 text-xs text-brand-slate">
              No enquiries submitted yet.
            </div>
          ) : (
            enquiries.map((enq) => (
              <div key={enq.id} className="card-surface space-y-2 p-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-brand-charcoal">
                    {enq.subject}
                  </span>
                  <select
                    value={enq.status}
                    onChange={(e) => updateEnquiryStatus(enq.id, e.target.value)}
                    className="rounded-lg border border-brand-sand px-2 py-1 text-[11px] font-bold"
                  >
                    <option value="NEW">NEW</option>
                    <option value="IN_PROGRESS">IN_PROGRESS</option>
                    <option value="RESOLVED">RESOLVED</option>
                  </select>
                </div>
                <p className="font-semibold text-orange-700">
                  {enq.name} • {enq.phone} {enq.email ? `• ${enq.email}` : ""}
                </p>
                <p className="text-brand-slate">{enq.message}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
