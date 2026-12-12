import { prisma } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { getClinicSettings } from "@/lib/settings";
import { BookAppointmentClient } from "@/components/BookAppointmentClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Book Appointment",
  description:
    "Book a Dental OPD or General Physician OPD appointment at AUGMED Clinic & Pharmacy in Kalyanpur, Kanpur.",
};

export default async function BookAppointmentPage({
  searchParams,
}: {
  searchParams: Promise<{ doctor?: string }>;
}) {
  await ensureSeeded();
  const params = await searchParams;
  const [settings, doctors] = await Promise.all([
    getClinicSettings(),
    prisma.doctor.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        name: true,
        specialty: true,
        qualifications: true,
      },
    }),
  ]);

  return (
    <div className="bg-brand-beige/40 py-12 sm:py-16">
      <div className="container-page">
        <div className="mb-8 max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
            OPD Scheduling
          </span>
          <h1 className="mt-1.5 text-3xl font-extrabold text-brand-charcoal sm:text-4xl">
            Book an Appointment
          </h1>
          <p className="mt-2 text-sm text-brand-slate sm:text-base">
            Select a doctor and available date to view real-time OPD slots
            (Morning {settings.morningOpdHours}, Evening {settings.eveningOpdHours}).
          </p>
        </div>

        <BookAppointmentClient
          doctors={doctors}
          initialDoctorId={params.doctor}
          clinicPhone={settings.phone}
          autoConfirmEnabled={settings.autoConfirmAppointments}
        />
      </div>
    </div>
  );
}
