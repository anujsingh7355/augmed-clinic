import Link from "next/link";
import { HelpCircle } from "lucide-react";
import { getClinicSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Frequently Asked Questions",
  description:
    "Common questions about AUGMED Clinic & Pharmacy OPD timings, appointment booking, cancellations, and pharmacy orders.",
};

export default async function FaqPage() {
  const settings = await getClinicSettings();

  const faqs = [
    {
      q: "What are the OPD timings at AUGMED Clinic?",
      a: `Morning OPD operates from ${settings.morningOpdHours} and Evening OPD operates from ${settings.eveningOpdHours}. Exact slot availability by doctor and date can be viewed on the Book Appointment page.`,
    },
    {
      q: "Is my appointment immediately confirmed when I submit the booking form?",
      a: "Unless automatic confirmation is enabled by the clinic administration, new appointment requests start in Pending status and are confirmed by the clinic desk. You will receive a unique booking reference code and verification PIN.",
    },
    {
      q: "How can I cancel or reschedule my appointment?",
      a: "Visit the Book Appointment page and use the 'Manage Existing Appointment' section with your Reference Code, registered mobile number, and 6-digit verification PIN, or call us directly at " +
        settings.phone +
        ".",
    },
    {
      q: "What are the pharmacy operating hours?",
      a: `AUGMED advertises ${settings.pharmacyLabel} (${settings.pharmacyHours}). Actual operating hours and online ordering availability can be adjusted by the clinic administrator.`,
    },
    {
      q: "Can I buy prescription-only medicines directly online?",
      a: "No. In compliance with Indian pharmacy regulations, prescription-only medicines cannot be purchased without submitting a valid medical prescription and receiving manual verification and approval from our pharmacist.",
    },
    {
      q: "Where is AUGMED Clinic & Pharmacy located?",
      a: settings.address,
    },
  ];

  return (
    <div className="bg-brand-beige/40 py-12 sm:py-16">
      <div className="container-page max-w-4xl">
        <div className="mb-8">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-orange-600">
            <HelpCircle className="h-4 w-4" />
            Help Center
          </span>
          <h1 className="mt-1.5 text-3xl font-extrabold text-brand-charcoal sm:text-4xl">
            Frequently Asked Questions
          </h1>
        </div>

        <div className="space-y-4">
          {faqs.map((item) => (
            <div key={item.q} className="card-surface p-6">
              <h2 className="text-base font-bold text-brand-charcoal">
                {item.q}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-brand-slate">
                {item.a}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-brand-sand bg-white p-6 text-center">
          <p className="text-sm text-brand-slate">
            Still have questions? Reach out to our clinic desk directly.
          </p>
          <div className="mt-4 flex justify-center gap-3">
            <Link href="/contact" className="btn-primary text-xs">
              Contact Us
            </Link>
            <Link href="/book-appointment" className="btn-secondary text-xs">
              Book Appointment
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
