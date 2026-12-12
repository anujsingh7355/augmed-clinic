"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  MessageCircle,
  Phone,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { getTodayDateString } from "@/lib/clinic-utils";

interface DoctorOption {
  id: string;
  name: string;
  specialty: string;
  qualifications: string;
}

interface SlotItem {
  time: string;
  session: "Morning" | "Evening" | "Custom";
  available: boolean;
}

interface BookingResult {
  referenceCode: string;
  verificationCode: string;
  status: string;
  appointmentDate: string;
  timeSlot: string;
  patientName: string;
  doctor: {
    name: string;
    specialty: string;
    qualifications: string;
  };
  confirmationNotice: string;
  whatsappConfirmUrl?: string | null;
}

interface VerifiedAppointment {
  referenceCode: string;
  patientName: string;
  appointmentDate: string;
  timeSlot: string;
  status: string;
  reason?: string | null;
  doctor: {
    id: string;
    name: string;
    specialty: string;
    qualifications: string;
  };
}

export function BookAppointmentClient({
  doctors,
  initialDoctorId,
  clinicPhone,
  autoConfirmEnabled,
}: {
  doctors: DoctorOption[];
  initialDoctorId?: string;
  clinicPhone: string;
  autoConfirmEnabled: boolean;
}) {
  const [activeTab, setActiveTab] = useState<"book" | "manage">("book");
  const today = getTodayDateString();

  // Booking state
  const [doctorId, setDoctorId] = useState(
    initialDoctorId && doctors.some((d) => d.id === initialDoctorId)
      ? initialDoctorId
      : doctors[0]?.id || ""
  );
  const [appointmentDate, setAppointmentDate] = useState(today);
  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [slotsAvailable, setSlotsAvailable] = useState(true);
  const [slotsNote, setSlotsNote] = useState<string | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [timeSlot, setTimeSlot] = useState("");

  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [reason, setReason] = useState("");
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookingResult, setBookingResult] = useState<BookingResult | null>(null);

  // Manage state
  const [refInput, setRefInput] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [pinInput, setPinInput] = useState("");
  const [manageLoading, setManageLoading] = useState(false);
  const [manageError, setManageError] = useState<string | null>(null);
  const [verifiedAppt, setVerifiedAppt] = useState<VerifiedAppointment | null>(null);
  const [reschedDate, setReschedDate] = useState(today);
  const [reschedSlots, setReschedSlots] = useState<SlotItem[]>([]);
  const [reschedSlot, setReschedSlot] = useState("");
  const [manageSuccess, setManageSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!doctorId || !appointmentDate) return;
    let cancelled = false;
    setLoadingSlots(true);
    setTimeSlot("");
    fetch(`/api/doctors/${doctorId}/slots?date=${appointmentDate}`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        setSlots(Array.isArray(data.slots) ? data.slots : []);
        setSlotsAvailable(Boolean(data.isAvailable));
        setSlotsNote(data.note ?? null);
      })
      .catch(() => {
        if (!cancelled) {
          setSlots([]);
          setSlotsAvailable(false);
          setSlotsNote("Unable to load schedule.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });
    return () => {
      cancelled = true;
    };
  }, [doctorId, appointmentDate]);

  useEffect(() => {
    if (!verifiedAppt || !reschedDate) return;
    let cancelled = false;
    setReschedSlot("");
    fetch(`/api/doctors/${verifiedAppt.doctor.id}/slots?date=${reschedDate}`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        setReschedSlots(Array.isArray(data.slots) ? data.slots : []);
      })
      .catch(() => {
        if (!cancelled) setReschedSlots([]);
      });
    return () => {
      cancelled = true;
    };
  }, [verifiedAppt, reschedDate]);

  async function handleBookSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!timeSlot) {
      setError("Please select an available time slot.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientName,
          patientPhone,
          patientEmail,
          doctorId,
          appointmentDate,
          timeSlot,
          reason,
          privacyConsent,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to complete booking.");
        return;
      }
      setBookingResult(data.appointment);
      setPatientName("");
      setPatientPhone("");
      setPatientEmail("");
      setReason("");
      setTimeSlot("");
      setPrivacyConsent(false);
    } catch {
      setError("Network error while booking. Please call the clinic.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    setManageError(null);
    setManageSuccess(null);
    setManageLoading(true);
    try {
      const res = await fetch("/api/appointments/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "lookup",
          referenceCode: refInput,
          phone: phoneInput,
          verificationCode: pinInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setVerifiedAppt(null);
        setManageError(data.error || "Verification failed.");
        return;
      }
      setVerifiedAppt(data.appointment);
    } catch {
      setManageError("Unable to verify appointment.");
    } finally {
      setManageLoading(false);
    }
  }

  async function handleCancelVerified() {
    if (!verifiedAppt) return;
    setManageError(null);
    setManageSuccess(null);
    setManageLoading(true);
    try {
      const res = await fetch("/api/appointments/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "cancel",
          referenceCode: refInput,
          phone: phoneInput,
          verificationCode: pinInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setManageError(data.error || "Unable to cancel appointment.");
        return;
      }
      setVerifiedAppt(data.appointment);
      setManageSuccess("Appointment has been cancelled and the slot released.");
    } catch {
      setManageError("Unable to cancel appointment.");
    } finally {
      setManageLoading(false);
    }
  }

  async function handleRescheduleVerified() {
    if (!verifiedAppt || !reschedSlot) {
      setManageError("Select a new date and available slot.");
      return;
    }
    setManageError(null);
    setManageSuccess(null);
    setManageLoading(true);
    try {
      const res = await fetch("/api/appointments/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reschedule",
          referenceCode: refInput,
          phone: phoneInput,
          verificationCode: pinInput,
          newDate: reschedDate,
          newSlot: reschedSlot,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setManageError(data.error || "Unable to reschedule.");
        return;
      }
      setVerifiedAppt(data.appointment);
      setManageSuccess(
        `Appointment rescheduled to ${data.appointment.appointmentDate} at ${data.appointment.timeSlot} (Pending clinic confirmation).`
      );
    } catch {
      setManageError("Unable to reschedule appointment.");
    } finally {
      setManageLoading(false);
    }
  }

  const morningSlots = slots.filter((s) => s.session === "Morning");
  const eveningSlots = slots.filter((s) => s.session !== "Morning");

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="inline-flex rounded-2xl border border-brand-sand bg-white p-1.5 shadow-sm">
        <button
          type="button"
          onClick={() => setActiveTab("book")}
          className={`rounded-xl px-5 py-2.5 text-xs font-bold transition ${
            activeTab === "book"
              ? "bg-orange-600 text-white shadow-sm"
              : "text-brand-charcoal hover:bg-brand-beige"
          }`}
        >
          Book New Appointment
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("manage")}
          className={`rounded-xl px-5 py-2.5 text-xs font-bold transition ${
            activeTab === "manage"
              ? "bg-orange-600 text-white shadow-sm"
              : "text-brand-charcoal hover:bg-brand-beige"
          }`}
        >
          Manage / Cancel Appointment
        </button>
      </div>

      {activeTab === "book" ? (
        bookingResult ? (
          <div className="card-surface mx-auto max-w-2xl p-6 sm:p-8">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-8 w-8 shrink-0 text-emerald-600" />
              <div>
                <h2 className="text-xl font-extrabold text-brand-charcoal">
                  Appointment Request Submitted
                </h2>
                <p className="mt-1 text-sm text-brand-slate">
                  {bookingResult.confirmationNotice}
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-4 rounded-2xl border border-brand-sand bg-brand-beige p-5 sm:grid-cols-2">
              <div>
                <p className="text-[11px] font-bold uppercase text-brand-slate">
                  Reference Code
                </p>
                <p className="mt-0.5 text-lg font-extrabold text-orange-700">
                  {bookingResult.referenceCode}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase text-brand-slate">
                  Verification PIN (Save for changes/cancel)
                </p>
                <p className="mt-0.5 text-lg font-extrabold text-brand-charcoal">
                  {bookingResult.verificationCode}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase text-brand-slate">
                  Doctor
                </p>
                <p className="mt-0.5 text-sm font-bold text-brand-charcoal">
                  {bookingResult.doctor.name}
                </p>
                <p className="text-xs text-brand-slate">
                  {bookingResult.doctor.specialty}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase text-brand-slate">
                  Date, Time &amp; Status
                </p>
                <p className="mt-0.5 text-sm font-bold text-brand-charcoal">
                  {bookingResult.appointmentDate} • {bookingResult.timeSlot}
                </p>
                <span className="mt-1 inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                  Status: {bookingResult.status}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              {bookingResult.whatsappConfirmUrl && (
                <a
                  href={bookingResult.whatsappConfirmUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <MessageCircle className="h-4 w-4" />
                  Share on WhatsApp for Confirmation
                </a>
              )}
              <a href={`tel:${clinicPhone}`} className="btn-secondary text-xs">
                <Phone className="h-4 w-4 text-orange-600" />
                Call Clinic ({clinicPhone})
              </a>
              <button
                type="button"
                onClick={() => setBookingResult(null)}
                className="btn-primary text-xs"
              >
                Book Another Appointment
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleBookSubmit}
            className="grid gap-8 lg:grid-cols-12"
          >
            {/* Left: Doctor, Date & Live Slots */}
            <div className="card-surface space-y-5 p-6 lg:col-span-6">
              <h2 className="text-lg font-extrabold text-brand-charcoal">
                1. Choose Doctor, Date &amp; Time Slot
              </h2>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-brand-charcoal">
                  Select Doctor *
                </label>
                <select
                  value={doctorId}
                  onChange={(e) => setDoctorId(e.target.value)}
                  className="w-full rounded-xl border border-brand-sand bg-white px-3.5 py-2.5 text-sm font-medium outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
                >
                  {doctors.map((doc) => (
                    <option key={doc.id} value={doc.id}>
                      {doc.name} — {doc.specialty} ({doc.qualifications})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-brand-charcoal">
                  Appointment Date *
                </label>
                <div className="relative">
                  <Calendar className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-orange-600" />
                  <input
                    type="date"
                    min={today}
                    required
                    value={appointmentDate}
                    onChange={(e) => setAppointmentDate(e.target.value)}
                    className="w-full rounded-xl border border-brand-sand bg-white py-2.5 pl-10 pr-3.5 text-sm font-medium outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold text-brand-charcoal">
                    Available Time Slots *
                  </span>
                  {loadingSlots && (
                    <span className="text-[11px] font-semibold text-orange-600">
                      Checking live availability...
                    </span>
                  )}
                </div>

                {!slotsAvailable || slots.length === 0 ? (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                    {slotsNote || "No OPD slots available for this date."}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {morningSlots.length > 0 && (
                      <div>
                        <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-brand-slate">
                          <Clock className="h-3.5 w-3.5 text-orange-600" />
                          Morning OPD
                        </p>
                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                          {morningSlots.map((slot) => (
                            <button
                              key={slot.time}
                              type="button"
                              disabled={!slot.available}
                              onClick={() => setTimeSlot(slot.time)}
                              className={`rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
                                !slot.available
                                  ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 line-through"
                                  : timeSlot === slot.time
                                  ? "border-orange-600 bg-orange-600 text-white shadow-sm"
                                  : "border-brand-sand bg-white text-brand-charcoal hover:border-orange-400 hover:bg-orange-50"
                              }`}
                            >
                              {slot.time}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {eveningSlots.length > 0 && (
                      <div>
                        <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-brand-slate">
                          <Clock className="h-3.5 w-3.5 text-orange-600" />
                          Evening OPD
                        </p>
                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                          {eveningSlots.map((slot) => (
                            <button
                              key={slot.time}
                              type="button"
                              disabled={!slot.available}
                              onClick={() => setTimeSlot(slot.time)}
                              className={`rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
                                !slot.available
                                  ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 line-through"
                                  : timeSlot === slot.time
                                  ? "border-orange-600 bg-orange-600 text-white shadow-sm"
                                  : "border-brand-sand bg-white text-brand-charcoal hover:border-orange-400 hover:bg-orange-50"
                              }`}
                            >
                              {slot.time}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right: Patient Details */}
            <div className="card-surface space-y-4 p-6 lg:col-span-6">
              <h2 className="text-lg font-extrabold text-brand-charcoal">
                2. Patient Details &amp; Consent
              </h2>

              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-bold text-brand-charcoal">
                  Patient Name *
                </label>
                <input
                  type="text"
                  required
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="Full name of patient"
                  className="w-full rounded-xl border border-brand-sand px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-brand-charcoal">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full rounded-xl border border-brand-sand px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-brand-charcoal">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={patientEmail}
                    onChange={(e) => setPatientEmail(e.target.value)}
                    placeholder="Optional email"
                    className="w-full rounded-xl border border-brand-sand px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-brand-charcoal">
                  Reason for Visit (Optional)
                </label>
                <textarea
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Brief visit reason (e.g. Dental checkup, routine consultation)"
                  className="w-full rounded-xl border border-brand-sand px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
                />
              </div>

              <label className="flex items-start gap-2.5 rounded-xl bg-brand-beige p-3.5 text-xs text-brand-charcoal">
                <input
                  type="checkbox"
                  required
                  checked={privacyConsent}
                  onChange={(e) => setPrivacyConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-brand-sand text-orange-600 focus:ring-orange-500"
                />
                <span>
                  I consent to AUGMED Clinic &amp; Pharmacy using my contact
                  details to coordinate this appointment as described in the{" "}
                  <Link
                    href="/privacy-policy"
                    className="font-bold text-orange-700 underline"
                  >
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>

              {!autoConfirmEnabled && (
                <p className="rounded-xl border border-orange-200 bg-orange-50/70 px-3.5 py-2.5 text-xs text-orange-900">
                  Note: Bookings are saved as <strong>Pending</strong> and
                  confirmed by the clinic desk.
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || !timeSlot}
                className="btn-primary w-full py-3"
              >
                {submitting ? "Submitting Request..." : "Submit Appointment Request"}
              </button>
            </div>
          </form>
        )
      ) : (
        /* Manage / Verify Appointment */
        <div className="grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleLookup}
            className="card-surface space-y-4 p-6 lg:col-span-5"
          >
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-orange-600" />
              <h2 className="text-lg font-extrabold text-brand-charcoal">
                Verify Your Appointment
              </h2>
            </div>
            <p className="text-xs text-brand-slate">
              Appointment details are shown only after verifying your reference
              code, mobile number, and 6-digit verification PIN.
            </p>

            {manageError && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                {manageError}
              </div>
            )}
            {manageSuccess && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                {manageSuccess}
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-bold text-brand-charcoal">
                Appointment Reference Code *
              </label>
              <input
                type="text"
                required
                value={refInput}
                onChange={(e) => setRefInput(e.target.value)}
                placeholder="e.g. AUG-2026-A1B2C3"
                className="w-full rounded-xl border border-brand-sand px-3.5 py-2.5 text-sm uppercase outline-none focus:border-orange-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-brand-charcoal">
                Registered Mobile Number *
              </label>
              <input
                type="tel"
                required
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full rounded-xl border border-brand-sand px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-brand-charcoal">
                6-Digit Verification PIN *
              </label>
              <input
                type="text"
                required
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="6-digit PIN from confirmation"
                className="w-full rounded-xl border border-brand-sand px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"
              />
            </div>

            <button
              type="submit"
              disabled={manageLoading}
              className="btn-primary w-full"
            >
              {manageLoading ? "Verifying..." : "Find Appointment"}
            </button>
          </form>

          <div className="card-surface p-6 lg:col-span-7">
            {!verifiedAppt ? (
              <div className="flex h-full min-h-[240px] flex-col items-center justify-center text-center text-sm text-brand-slate">
                <ShieldCheck className="h-10 w-10 text-orange-300" />
                <p className="mt-3 font-medium">
                  Enter your appointment reference, phone, and verification PIN to
                  view, reschedule, or cancel.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-sand pb-4">
                  <div>
                    <p className="text-xs font-bold uppercase text-orange-600">
                      {verifiedAppt.referenceCode}
                    </p>
                    <h3 className="text-lg font-extrabold text-brand-charcoal">
                      {verifiedAppt.patientName}
                    </h3>
                  </div>
                  <span className="rounded-full bg-brand-beige px-3 py-1 text-xs font-bold text-brand-charcoal">
                    Status: {verifiedAppt.status}
                  </span>
                </div>

                <div className="grid gap-3 rounded-xl bg-brand-beige p-4 text-sm sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-brand-slate">Doctor</p>
                    <p className="font-bold text-brand-charcoal">
                      {verifiedAppt.doctor.name}
                    </p>
                    <p className="text-xs text-brand-slate">
                      {verifiedAppt.doctor.specialty}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-brand-slate">Scheduled Slot</p>
                    <p className="font-bold text-brand-charcoal">
                      {verifiedAppt.appointmentDate} at {verifiedAppt.timeSlot}
                    </p>
                  </div>
                </div>

                {verifiedAppt.status !== "CANCELLED" &&
                  verifiedAppt.status !== "COMPLETED" && (
                    <div className="space-y-4 border-t border-brand-sand pt-4">
                      <h4 className="text-sm font-bold text-brand-charcoal">
                        Reschedule to Another Slot
                      </h4>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <input
                          type="date"
                          min={today}
                          value={reschedDate}
                          onChange={(e) => setReschedDate(e.target.value)}
                          className="rounded-xl border border-brand-sand px-3 py-2 text-sm"
                        />
                        <select
                          value={reschedSlot}
                          onChange={(e) => setReschedSlot(e.target.value)}
                          className="rounded-xl border border-brand-sand px-3 py-2 text-sm"
                        >
                          <option value="">Select available slot</option>
                          {reschedSlots
                            .filter((s) => s.available)
                            .map((s) => (
                              <option key={s.time} value={s.time}>
                                {s.time} ({s.session})
                              </option>
                            ))}
                        </select>
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          disabled={manageLoading || !reschedSlot}
                          onClick={handleRescheduleVerified}
                          className="btn-secondary text-xs"
                        >
                          <RefreshCw className="h-3.5 w-3.5 text-orange-600" />
                          Confirm Reschedule
                        </button>
                        <button
                          type="button"
                          disabled={manageLoading}
                          onClick={handleCancelVerified}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700 hover:bg-red-100"
                        >
                          <XCircle className="h-4 w-4" />
                          Cancel Appointment
                        </button>
                      </div>
                    </div>
                  )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
