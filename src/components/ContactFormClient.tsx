"use client";

import React, { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

interface ContactFormProps {
  defaultSubject?: string;
  enquiryType?: "GENERAL" | "PHARMACY_ENQUIRY" | "APPOINTMENT_HELP";
  productId?: string;
  compact?: boolean;
}

export function ContactFormClient({
  defaultSubject = "",
  enquiryType = "GENERAL",
  productId,
  compact = false,
}: ContactFormProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState(defaultSubject);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          subject: subject || "Clinic Enquiry",
          message,
          enquiryType,
          productId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send message.");
        return;
      }
      setSubmitted(true);
      setName("");
      setPhone("");
      setEmail("");
      setSubject(defaultSubject);
      setMessage("");
    } catch {
      setError("Network error. Please call the clinic directly.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
        <h4 className="mt-3 text-base font-bold text-emerald-950">
          Enquiry Received
        </h4>
        <p className="mt-1 text-sm text-emerald-800">
          Thank you for contacting AUGMED Clinic &amp; Pharmacy. Our team will get back to you shortly.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-4 text-xs font-semibold text-emerald-700 underline"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      <div className={compact ? "grid gap-3 sm:grid-cols-2" : "grid gap-4 sm:grid-cols-2"}>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-brand-charcoal">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="w-full rounded-xl border border-brand-sand bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-brand-charcoal">
            Mobile Number *
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="10-digit mobile number"
            className="w-full rounded-xl border border-brand-sand bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-brand-charcoal">
            Email (Optional)
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-brand-sand bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-brand-charcoal">
            Subject
          </label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="OPD timing, Pharmacy enquiry..."
            className="w-full rounded-xl border border-brand-sand bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold text-brand-charcoal">
          Message *
        </label>
        <textarea
          required
          rows={compact ? 3 : 4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="How can AUGMED Clinic & Pharmacy help you?"
          className="w-full rounded-xl border border-brand-sand bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
        />
      </div>

      <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto">
        <Send className="h-4 w-4" />
        {submitting ? "Sending..." : "Send Enquiry"}
      </button>
    </form>
  );
}
