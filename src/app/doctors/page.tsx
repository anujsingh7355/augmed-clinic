import { prisma } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { getClinicSettings } from "@/lib/settings";
import { safeJsonParse } from "@/lib/clinic-utils";
import { DoctorsDirectoryClient } from "@/components/DoctorsDirectoryClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Our Doctors",
  description:
    "Meet our Dental OPD and General Physician OPD doctors at AUGMED Clinic & Pharmacy in Kalyanpur, Kanpur.",
};

export default async function DoctorsPage() {
  await ensureSeeded();
  const [settings, doctors] = await Promise.all([
    getClinicSettings(),
    prisma.doctor.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
  ]);

  const formatted = doctors.map((d) => ({
    id: d.id,
    slug: d.slug,
    name: d.name,
    specialty: d.specialty,
    qualifications: d.qualifications,
    bio: d.bio,
    imageUrl: d.imageUrl,
    availableDays: safeJsonParse<string[]>(d.availableDays, []),
  }));

  return (
    <div className="bg-brand-beige/40 py-12 sm:py-16">
      <div className="container-page">
        <div className="mb-8 max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
            Doctor Directory
          </span>
          <h1 className="mt-1.5 text-3xl font-extrabold text-brand-charcoal sm:text-4xl">
            Our Doctors
          </h1>
          <p className="mt-2 text-sm text-brand-slate sm:text-base">
            Filter by specialty to view doctor qualifications, OPD session
            timings, and book an appointment online.
          </p>
        </div>

        <DoctorsDirectoryClient
          doctors={formatted}
          morningHours={settings.morningOpdHours}
          eveningHours={settings.eveningOpdHours}
        />
      </div>
    </div>
  );
}
