"use client";

import React, { useEffect, useState } from "react";
import { Download, RefreshCw, Search } from "lucide-react";
import { APPOINTMENT_STATUSES } from "@/lib/clinic-utils";

interface AppointmentRow {
  id: string;
  referenceCode: string;
  patientName: string;
  patientPhone: string;
  patientEmail?: string | null;
  appointmentDate: string;
  timeSlot: string;
  reason?: string | null;
  status: string;
  notes?: string | null;
  doctor: {
    id: string;
    name: string;
    specialty: string;
  };
}

interface DoctorOption {
  id: string;
  name: string;
}

export function AdminAppointmentsTab() {
  const [appointments, setAppointments] = useState<AppointmentRow[]>([]);
  const [doctors, setDoctors] = useState<DoctorOption[]>([]);
  const [q, setQ] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [status, setStatus] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Slot reassignment inline state
  const [editingSlotId, setEditingSlotId] = useState<string | null>(null);
  const [newDate, setNewDate] = useState("");
  const [newSlot, setNewSlot] = useState("");
  const [availableSlots, setAvailableSlots] = useState<
    Array<{ time: string; available: boolean }>
  >([]);

  async function loadAppointments() {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (doctorId) params.set("doctorId", doctorId);
    if (date) params.set("date", date);
    if (status) params.set("status", status);

    const res = await fetch(`/api/admin/appointments?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setAppointments(data.appointments || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    fetch("/api/admin/doctors")
      .then((r) => r.json())
      .then((d) => setDoctors(d.doctors || []));
    loadAppointments();
  }, []);

  async function updateStatus(id: string, nextStatus: string) {
    setError(null);
    const res = await fetch(`/api/admin/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Unable to update appointment.");
      return;
    }
    await loadAppointments();
  }

  async function loadSlotsForReassign(docId: string, d: string) {
    setNewDate(d);
    setNewSlot("");
    const res = await fetch(`/api/doctors/${docId}/slots?date=${d}`);
    const data = await res.json();
    setAvailableSlots(Array.isArray(data.slots) ? data.slots : []);
  }

  async function saveReassignedSlot(id: string) {
    setError(null);
    const res = await fetch(`/api/admin/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ appointmentDate: newDate, timeSlot: newSlot }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Unable to change slot.");
      return;
    }
    setEditingSlotId(null);
    await loadAppointments();
  }

  const exportUrl = `/api/admin/appointments/export?doctorId=${encodeURIComponent(
    doctorId
  )}&date=${encodeURIComponent(date)}&status=${encodeURIComponent(status)}`;

  return (
    <div className="space-y-5">
      <div className="card-surface flex flex-wrap items-end justify-between gap-3 p-4">
        <div className="grid flex-1 gap-3 sm:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-brand-slate" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Ref ID, patient, mobile..."
              className="w-full rounded-xl border border-brand-sand py-2 pl-9 pr-3 text-xs"
            />
          </div>
          <select
            value={doctorId}
            onChange={(e) => setDoctorId(e.target.value)}
            className="rounded-xl border border-brand-sand px-3 py-2 text-xs"
          >
            <option value="">All Doctors</option>
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-xl border border-brand-sand px-3 py-2 text-xs"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl border border-brand-sand px-3 py-2 text-xs"
          >
            <option value="ALL">All Statuses</option>
            {APPOINTMENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={loadAppointments}
            className="btn-primary py-2 px-4 text-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Filter
          </button>
          <a href={exportUrl} className="btn-secondary py-2 px-3 text-xs">
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </a>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          {error}
        </div>
      )}

      <div className="card-surface overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-brand-sand bg-brand-beige/70 text-[11px] uppercase text-brand-slate">
            <tr>
              <th className="px-4 py-3">Reference</th>
              <th className="px-4 py-3">Patient</th>
              <th className="px-4 py-3">Doctor</th>
              <th className="px-4 py-3">Date &amp; Slot</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-sand">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-brand-slate">
                  Loading appointments...
                </td>
              </tr>
            ) : appointments.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-brand-slate">
                  No appointments match the current filter.
                </td>
              </tr>
            ) : (
              appointments.map((appt) => (
                <tr key={appt.id} className="hover:bg-brand-beige/20">
                  <td className="px-4 py-3 font-bold text-orange-700">
                    {appt.referenceCode}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-bold text-brand-charcoal">
                      {appt.patientName}
                    </p>
                    <p className="text-brand-slate">{appt.patientPhone}</p>
                    {appt.reason && (
                      <p className="mt-0.5 text-[11px] text-brand-slate">
                        Reason: {appt.reason}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-brand-charcoal">
                      {appt.doctor.name}
                    </p>
                    <p className="text-[11px] text-brand-slate">
                      {appt.doctor.specialty}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-brand-charcoal">
                      {appt.appointmentDate}
                    </p>
                    <p className="text-brand-slate">{appt.timeSlot}</p>
                    {editingSlotId === appt.id && (
                      <div className="mt-2 space-y-1.5 rounded-xl border border-brand-sand bg-white p-2">
                        <input
                          type="date"
                          value={newDate}
                          onChange={(e) =>
                            loadSlotsForReassign(appt.doctor.id, e.target.value)
                          }
                          className="w-full rounded border px-2 py-1 text-[11px]"
                        />
                        <select
                          value={newSlot}
                          onChange={(e) => setNewSlot(e.target.value)}
                          className="w-full rounded border px-2 py-1 text-[11px]"
                        >
                          <option value="">Pick slot</option>
                          {availableSlots
                            .filter((s) => s.available)
                            .map((s) => (
                              <option key={s.time} value={s.time}>
                                {s.time}
                              </option>
                            ))}
                        </select>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            disabled={!newSlot}
                            onClick={() => saveReassignedSlot(appt.id)}
                            className="rounded bg-orange-600 px-2 py-1 text-[10px] font-bold text-white"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingSlotId(null)}
                            className="rounded border px-2 py-1 text-[10px]"
                          >
                            Close
                          </button>
                        </div>
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-brand-beige px-2.5 py-1 text-[11px] font-bold text-brand-charcoal">
                      {appt.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      <select
                        aria-label={`Change status for ${appt.referenceCode}`}
                        value={appt.status}
                        onChange={(e) => updateStatus(appt.id, e.target.value)}
                        className="rounded-lg border border-brand-sand bg-white px-2 py-1 text-[11px] font-semibold"
                      >
                        {APPOINTMENT_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSlotId(appt.id);
                          loadSlotsForReassign(
                            appt.doctor.id,
                            appt.appointmentDate
                          );
                        }}
                        className="rounded-lg border border-brand-sand px-2 py-1 text-[11px] font-semibold hover:bg-brand-beige"
                      >
                        Change Slot
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
