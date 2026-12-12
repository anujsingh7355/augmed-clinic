import Link from "next/link";
import { CalendarCheck2, Clock, Stethoscope } from "lucide-react";

export interface DoctorCardData {
  id: string;
  slug: string;
  name: string;
  specialty: string;
  qualifications: string;
  bio: string;
  imageUrl?: string | null;
  availableDays: string[];
}

export function DoctorCard({
  doctor,
  morningHours,
  eveningHours,
}: {
  doctor: DoctorCardData;
  morningHours: string;
  eveningHours: string;
}) {
  return (
    <div className="card-surface flex flex-col overflow-hidden hover:shadow-soft">
      <div className="relative aspect-square w-full overflow-hidden bg-brand-beige">
        <img
          src={doctor.imageUrl || "/images/doctor-irfan.svg"}
          alt={doctor.name}
          className="h-full w-full object-cover"
        />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-orange-700 shadow-sm">
          <Stethoscope className="h-3.5 w-3.5" />
          {doctor.specialty}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-extrabold text-brand-charcoal">
          {doctor.name}
        </h3>
        <p className="mt-1 text-sm font-semibold text-orange-700">
          {doctor.qualifications}
        </p>
        {doctor.bio && (
          <p className="mt-2.5 text-sm leading-relaxed text-brand-slate">
            {doctor.bio}
          </p>
        )}

        <div className="mt-4 space-y-1.5 rounded-xl bg-brand-beige p-3 text-xs text-brand-charcoal">
          <div className="flex items-center gap-1.5 font-semibold">
            <Clock className="h-3.5 w-3.5 text-orange-600" />
            <span>Morning: {morningHours}</span>
          </div>
          <div className="flex items-center gap-1.5 font-semibold">
            <Clock className="h-3.5 w-3.5 text-orange-600" />
            <span>Evening: {eveningHours}</span>
          </div>
          <p className="text-[11px] text-brand-slate">
            Days: {doctor.availableDays.join(", ")}
          </p>
        </div>

        <div className="mt-4 pt-1">
          <Link
            href={`/book-appointment?doctor=${doctor.id}`}
            className="btn-primary w-full py-2.5 text-xs"
          >
            <CalendarCheck2 className="h-4 w-4" />
            Book Appointment
          </Link>
        </div>
      </div>
    </div>
  );
}
