import Link from "next/link";
import { CalendarCheck2, Clock } from "lucide-react";
import { prisma } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { getClinicSettings } from "@/lib/settings";
import { safeJsonParse } from "@/lib/clinic-utils";
import { DoctorCard } from "@/components/DoctorCard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "General Physician OPD",
  description:
    "General Physician OPD consultations with Dr. Irfan Hussain (MBBS, MD) at AUGMED Clinic & Pharmacy, Kalyanpur, Kanpur.",
};

export default async function GeneralPhysicianOpdPage() {
  await ensureSeeded();
  const [settings, doctors] = await Promise.all([
    getClinicSettings(),
    prisma.doctor.findMany({
      where: { isActive: true, specialty: "General Physician OPD" },
      orderBy: [{ sortOrder: "asc" }],
    }),
  ]);

  return (
    <div>
      <section className="bg-brand-beige py-12 sm:py-16">
        <div className="container-page grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
              AUGMED Clinic Department
            </span>
            <h1 className="text-3xl font-extrabold text-brand-charcoal sm:text-4xl">
              General Physician OPD
            </h1>
            <p className="text-sm leading-relaxed text-brand-slate sm:text-base">
              Outpatient medical consultations at AUGMED Clinic &amp; Pharmacy
              during Morning ({settings.morningOpdHours}) and Evening (
              {settings.eveningOpdHours}) OPD sessions.
            </p>
            <div className="flex items-center gap-4 text-xs font-semibold text-brand-charcoal">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 shadow-sm">
                <Clock className="h-4 w-4 text-orange-600" />
                Morning: {settings.morningOpdHours}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 shadow-sm">
                <Clock className="h-4 w-4 text-orange-600" />
                Evening: {settings.eveningOpdHours}
              </span>
            </div>
            <div className="pt-2">
              <Link href="/book-appointment" className="btn-primary text-xs">
                <CalendarCheck2 className="h-4 w-4" />
                Book Physician Appointment
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6">
            <img
              src="/images/physician-opd.svg"
              alt="AUGMED General Physician OPD"
              className="aspect-[16/10] w-full rounded-3xl border border-brand-sand bg-white object-cover shadow-soft"
            />
          </div>
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="container-page">
          <h2 className="text-2xl font-extrabold text-brand-charcoal">
            General Physician OPD Doctor
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doc) => (
              <DoctorCard
                key={doc.id}
                doctor={{
                  ...doc,
                  availableDays: safeJsonParse<string[]>(doc.availableDays, []),
                }}
                morningHours={settings.morningOpdHours}
                eveningHours={settings.eveningOpdHours}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
