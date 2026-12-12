"use client";

import React, { useState } from "react";
import { CheckCircle2, FileUp, ShieldAlert } from "lucide-react";

export function PrescriptionUploadForm({
  defaultProductName,
}: {
  defaultProductName?: string;
}) {
  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [requestedItems, setRequestedItems] = useState(defaultProductName || "");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    referenceCode: string;
    status: string;
    message: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!file) {
      setError("Please attach a clear image or PDF of your valid prescription.");
      return;
    }
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("patientName", patientName);
      formData.append("patientPhone", patientPhone);
      formData.append("patientEmail", patientEmail);
      formData.append("requestedItems", requestedItems);
      formData.append("notes", notes);
      formData.append("prescriptionFile", file);

      const res = await fetch("/api/prescriptions", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit prescription.");
        return;
      }
      setResult(data.submission);
      setPatientName("");
      setPatientPhone("");
      setPatientEmail("");
      setNotes("");
      setFile(null);
    } catch {
      setError("Network error while uploading prescription.");
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
          <div>
            <h4 className="text-sm font-extrabold text-emerald-950">
              Prescription Submitted ({result.referenceCode})
            </h4>
            <p className="mt-1 text-xs text-emerald-800">{result.message}</p>
            <p className="mt-2 text-xs font-bold text-emerald-900">
              Status: {result.status}
            </p>
            <button
              type="button"
              onClick={() => setResult(null)}
              className="mt-3 text-xs font-semibold text-emerald-700 underline"
            >
              Submit another prescription
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <span>
          Prescription-only medicines require a valid doctor&apos;s prescription
          and <strong>manual pharmacist verification</strong> in compliance with
          applicable Indian pharmacy laws. Prescriptions are never auto-approved.
        </span>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <input
          type="text"
          required
          value={patientName}
          onChange={(e) => setPatientName(e.target.value)}
          placeholder="Patient full name *"
          className="rounded-xl border border-brand-sand bg-white px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"
        />
        <input
          type="tel"
          required
          value={patientPhone}
          onChange={(e) => setPatientPhone(e.target.value)}
          placeholder="10-digit mobile number *"
          className="rounded-xl border border-brand-sand bg-white px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <input
          type="email"
          value={patientEmail}
          onChange={(e) => setPatientEmail(e.target.value)}
          placeholder="Email (optional)"
          className="rounded-xl border border-brand-sand bg-white px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"
        />
        <input
          type="text"
          value={requestedItems}
          onChange={(e) => setRequestedItems(e.target.value)}
          placeholder="Medicine name(s) requested"
          className="rounded-xl border border-brand-sand bg-white px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-bold text-brand-charcoal">
          Upload Prescription (JPG, PNG, WEBP, or PDF — max 5 MB) *
        </label>
        <input
          type="file"
          required
          accept=".jpg,.jpeg,.png,.webp,.pdf"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="w-full rounded-xl border border-brand-sand bg-white px-3 py-2 text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-orange-50 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-orange-700"
        />
      </div>

      <textarea
        rows={2}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Notes for our pharmacist (optional)"
        className="w-full rounded-xl border border-brand-sand bg-white px-3.5 py-2 text-sm outline-none focus:border-orange-500"
      />

      <button type="submit" disabled={submitting} className="btn-primary text-xs">
        <FileUp className="h-4 w-4" />
        {submitting ? "Uploading..." : "Submit Prescription for Pharmacist Review"}
      </button>
    </form>
  );
}
