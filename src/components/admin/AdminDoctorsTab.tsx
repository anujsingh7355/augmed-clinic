"use client";

import React, { useEffect, useState } from "react";
import { CalendarClock, Plus, Save, Upload } from "lucide-react";

interface DoctorAdmin {
  id: string;
  name: string;
  specialty: string;
  qualifications: string;
  bio: string;
  imageUrl?: string | null;
  availableDays: string[];
  morningSlots: string[];
  eveningSlots: string[];
  isActive: boolean;
  schedules?: Array<{
    id: string;
    date: string;
    isAvailable: boolean;
    note?: string | null;
  }>;
}

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function AdminDoctorsTab() {
  const [doctors, setDoctors] = useState<DoctorAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  // New / Edit doctor form
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [specialty, setSpecialty] = useState("Dental OPD");
  const [qualifications, setQualifications] = useState("");
  const [bio, setBio] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [availableDays, setAvailableDays] = useState<string[]>([
    "Mon",
    "Tue",
    "Wed",
    "Thu",
    "Fri",
    "Sat",
  ]);
  const [morningSlotsText, setMorningSlotsText] = useState(
    "10:00 AM, 10:30 AM, 11:00 AM, 11:30 AM, 12:00 PM, 12:30 PM, 01:00 PM, 01:30 PM"
  );
  const [eveningSlotsText, setEveningSlotsText] = useState(
    "04:00 PM, 04:30 PM, 05:00 PM, 05:30 PM, 06:00 PM, 06:30 PM, 07:00 PM, 07:30 PM"
  );
  const [isActive, setIsActive] = useState(true);

  // Date override
  const [overrideDocId, setOverrideDocId] = useState("");
  const [overrideDate, setOverrideDate] = useState("");
  const [overrideAvailable, setOverrideAvailable] = useState(false);
  const [overrideCustomSlots, setOverrideCustomSlots] = useState("");
  const [overrideNote, setOverrideNote] = useState("");

  async function loadDoctors() {
    setLoading(true);
    const res = await fetch("/api/admin/doctors");
    if (res.ok) {
      const data = await res.json();
      setDoctors(data.doctors || []);
      if (!overrideDocId && data.doctors?.[0]?.id) {
        setOverrideDocId(data.doctors[0].id);
      }
    }
    setLoading(false);
  }

  useEffect(() => {
    loadDoctors();
  }, []);

  function startEdit(doc: DoctorAdmin) {
    setEditingId(doc.id);
    setName(doc.name);
    setSpecialty(doc.specialty);
    setQualifications(doc.qualifications);
    setBio(doc.bio);
    setImageUrl(doc.imageUrl || "");
    setAvailableDays(doc.availableDays);
    setMorningSlotsText(doc.morningSlots.join(", "));
    setEveningSlotsText(doc.eveningSlots.join(", "));
    setIsActive(doc.isActive);
  }

  function resetForm() {
    setEditingId(null);
    setName("");
    setSpecialty("Dental OPD");
    setQualifications("");
    setBio("");
    setImageUrl("");
    setAvailableDays(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);
    setIsActive(true);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.url) {
      setImageUrl(data.url);
      setMessage("Profile photo uploaded.");
    }
  }

  async function handleSaveDoctor(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    const payload = {
      name,
      specialty,
      qualifications,
      bio,
      imageUrl: imageUrl || null,
      availableDays,
      morningSlots: morningSlotsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      eveningSlots: eveningSlotsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      isActive,
    };

    const res = await fetch(
      editingId ? `/api/admin/doctors/${editingId}` : "/api/admin/doctors",
      {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    if (res.ok) {
      setMessage(editingId ? "Doctor profile updated." : "Doctor added.");
      resetForm();
      await loadDoctors();
    }
  }

  async function toggleDoctorActive(doc: DoctorAdmin) {
    await fetch(`/api/admin/doctors/${doc.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !doc.isActive }),
    });
    await loadDoctors();
  }

  async function handleSaveScheduleOverride(e: React.FormEvent) {
    e.preventDefault();
    if (!overrideDocId || !overrideDate) return;
    const customSlots = overrideCustomSlots.trim()
      ? overrideCustomSlots
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : null;

    const res = await fetch(`/api/admin/doctors/${overrideDocId}/schedules`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: overrideDate,
        isAvailable: overrideAvailable,
        customSlots,
        note: overrideNote,
      }),
    });
    if (res.ok) {
      setMessage(`Saved date schedule override for ${overrideDate}.`);
      setOverrideNote("");
      setOverrideCustomSlots("");
      await loadDoctors();
    }
  }

  return (
    <div className="space-y-6">
      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          {message}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Doctor List */}
        <div className="space-y-4 lg:col-span-7">
          <h2 className="text-base font-extrabold text-brand-charcoal">
            Clinic Doctors ({doctors.length})
          </h2>
          {loading ? (
            <p className="text-xs text-brand-slate">Loading doctors...</p>
          ) : (
            doctors.map((doc) => (
              <div
                key={doc.id}
                className="card-surface flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3.5">
                  <img
                    src={doc.imageUrl || "/images/doctor-irfan.svg"}
                    alt={doc.name}
                    className="h-16 w-16 rounded-xl bg-brand-beige object-cover"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-extrabold text-brand-charcoal">
                        {doc.name}
                      </h3>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          doc.isActive
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {doc.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-orange-700">
                      {doc.specialty} • {doc.qualifications}
                    </p>
                    <p className="mt-0.5 text-[11px] text-brand-slate">
                      Days: {doc.availableDays.join(", ")}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(doc)}
                    className="btn-secondary py-1.5 px-3 text-xs"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleDoctorActive(doc)}
                    className="rounded-xl border border-brand-sand px-3 py-1.5 text-xs font-bold text-brand-charcoal hover:bg-brand-beige"
                  >
                    {doc.isActive ? "Deactivate" : "Activate"}
                  </button>
                </div>
              </div>
            ))
          )}

          {/* Date-Specific Schedule Override */}
          <form
            onSubmit={handleSaveScheduleOverride}
            className="card-surface space-y-3 p-5"
          >
            <div className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-orange-600" />
              <h3 className="text-sm font-extrabold text-brand-charcoal">
                Configure Schedule by Doctor &amp; Date
              </h3>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                value={overrideDocId}
                onChange={(e) => setOverrideDocId(e.target.value)}
                className="rounded-xl border border-brand-sand px-3 py-2 text-xs"
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              <input
                type="date"
                required
                value={overrideDate}
                onChange={(e) => setOverrideDate(e.target.value)}
                className="rounded-xl border border-brand-sand px-3 py-2 text-xs"
              />
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={overrideAvailable}
                onChange={(e) => setOverrideAvailable(e.target.checked)}
              />
              Available on this date (uncheck to mark Leave / Off-Day)
            </label>
            {overrideAvailable && (
              <input
                type="text"
                value={overrideCustomSlots}
                onChange={(e) => setOverrideCustomSlots(e.target.value)}
                placeholder="Optional custom slots comma-separated (e.g. 10:00 AM, 11:00 AM)"
                className="w-full rounded-xl border border-brand-sand px-3 py-2 text-xs"
              />
            )}
            <input
              type="text"
              value={overrideNote}
              onChange={(e) => setOverrideNote(e.target.value)}
              placeholder="Optional note (e.g. Morning session only)"
              className="w-full rounded-xl border border-brand-sand px-3 py-2 text-xs"
            />
            <button type="submit" className="btn-secondary py-2 text-xs">
              Save Date Schedule
            </button>
          </form>
        </div>

        {/* Add / Edit Doctor Form */}
        <form
          onSubmit={handleSaveDoctor}
          className="card-surface h-fit space-y-3.5 p-5 lg:col-span-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-brand-charcoal">
              {editingId ? "Edit Doctor Profile" : "Add New Doctor"}
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-semibold text-orange-600 hover:underline"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Doctor Name *"
            className="w-full rounded-xl border border-brand-sand px-3.5 py-2 text-sm"
          />
          <input
            type="text"
            required
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            placeholder="Specialty (e.g. Dental OPD) *"
            className="w-full rounded-xl border border-brand-sand px-3.5 py-2 text-sm"
          />
          <input
            type="text"
            required
            value={qualifications}
            onChange={(e) => setQualifications(e.target.value)}
            placeholder="Qualifications *"
            className="w-full rounded-xl border border-brand-sand px-3.5 py-2 text-sm"
          />
          <textarea
            rows={2}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Short biography"
            className="w-full rounded-xl border border-brand-sand px-3.5 py-2 text-sm"
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-brand-charcoal">
              Profile Photo URL or Upload
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="/images/doctor-..."
                className="flex-1 rounded-xl border border-brand-sand px-3 py-2 text-xs"
              />
              <label className="btn-secondary cursor-pointer py-2 px-3 text-xs">
                <Upload className="h-3.5 w-3.5" />
                Upload
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-xs font-bold text-brand-charcoal">
              Available Days
            </p>
            <div className="flex flex-wrap gap-1.5">
              {WEEK_DAYS.map((day) => {
                const checked = availableDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() =>
                      setAvailableDays((prev) =>
                        checked ? prev.filter((d) => d !== day) : [...prev, day]
                      )
                    }
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                      checked
                        ? "bg-orange-600 text-white"
                        : "border border-brand-sand bg-white text-brand-slate"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-brand-charcoal">
              Morning Slots (comma separated)
            </label>
            <textarea
              rows={2}
              value={morningSlotsText}
              onChange={(e) => setMorningSlotsText(e.target.value)}
              className="w-full rounded-xl border border-brand-sand px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-brand-charcoal">
              Evening Slots (comma separated)
            </label>
            <textarea
              rows={2}
              value={eveningSlotsText}
              onChange={(e) => setEveningSlotsText(e.target.value)}
              className="w-full rounded-xl border border-brand-sand px-3 py-2 text-xs"
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
            />
            Profile Active (Visible on website)
          </label>

          <button type="submit" className="btn-primary w-full text-xs">
            {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {editingId ? "Save Doctor Changes" : "Add Doctor"}
          </button>
        </form>
      </div>
    </div>
  );
}
