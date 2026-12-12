import Link from "next/link";
import { CalendarCheck2, Clock, MapPin, Pill, ShieldCheck, Stethoscope } from "lucide-react";
import { getClinicSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "About AUGMED",
  description:
    "Learn about AUGMED Clinic & Pharmacy in Kalyanpur, Kanpur Nagar — offering Dental OPD, General Physician OPD, and 24×7 Pharmacy.",
};

export default async function AboutPage() {
  const settings = await getClinicSettings();

  return (
    <div>
      <section className="bg-brand-beige py-14 sm:py-18">
        <div className="container-page grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
              About Us
            </span>
            <h1 className="text-3xl font-extrabold text-brand-charcoal sm:text-4xl">
              {settings.businessName}
            </h1>
            <p className="text-base font-semibold text-orange-700">
              {settings.tagline}
            </p>
            <p className="text-sm leading-relaxed text-brand-slate sm:text-base">
              Located at {settings.address}, AUGMED Clinic &amp; Pharmacy brings
              together outpatient medical consultations and everyday pharmacy
              access under one roof.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/book-appointment" className="btn-primary text-xs">
                <CalendarCheck2 className="h-4 w-4" />
                Book an Appointment
              </Link>
              <Link href="/doctors" className="btn-secondary text-xs">
                Meet Our Doctors
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-brand-sand bg-white p-2 shadow-soft">
              <img
                src="/images/hero-clinic.svg"
                alt="AUGMED Clinic & Pharmacy"
                className="aspect-[16/10] w-full rounded-2xl object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="container-page grid gap-6 md:grid-cols-3">
          <div className="card-surface p-6">
            <Stethoscope className="h-8 w-8 text-orange-600" />
            <h2 className="mt-4 text-lg font-extrabold text-brand-charcoal">
              Outpatient Departments
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-brand-slate">
              Structured Morning ({settings.morningOpdHours}) and Evening (
              {settings.eveningOpdHours}) OPD sessions for Dental OPD and General
              Physician OPD.
            </p>
          </div>
          <div className="card-surface p-6">
            <Pill className="h-8 w-8 text-orange-600" />
            <h2 className="mt-4 text-lg font-extrabold text-brand-charcoal">
              {settings.pharmacyLabel}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-brand-slate">
              {settings.pharmacyHours}. Stocking healthcare &amp; wellness items,
              baby care, personal care, diabetic care, nutrition supplements,
              and first aid essentials.
            </p>
          </div>
          <div className="card-surface p-6">
            <ShieldCheck className="h-8 w-8 text-orange-600" />
            <h2 className="mt-4 text-lg font-extrabold text-brand-charcoal">
              Responsible Pharmacy Care
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-brand-slate">
              Prescription-required medicines are never dispensed online without
              manual pharmacist review and valid prescription verification.
            </p>
          </div>
        </div>

        <div className="container-page mt-10">
          <div className="card-surface flex flex-col justify-between gap-4 bg-brand-beige p-6 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <p className="flex items-center gap-2 text-sm font-bold text-brand-charcoal">
                <MapPin className="h-4 w-4 text-orange-600" />
                {settings.address}
              </p>
              <p className="flex items-center gap-2 text-xs text-brand-slate">
                <Clock className="h-4 w-4 text-orange-600" />
                OPD: {settings.morningOpdHours} &amp; {settings.eveningOpdHours} • Phone:{" "}
                {settings.phone}
              </p>
            </div>
            <Link href="/contact" className="btn-primary text-xs shrink-0">
              Contact Clinic
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
