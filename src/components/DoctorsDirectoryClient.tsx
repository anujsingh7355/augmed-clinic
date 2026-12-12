"use client";

import React, { useMemo, useState } from "react";
import { DoctorCard, type DoctorCardData } from "./DoctorCard";

export function DoctorsDirectoryClient({
  doctors,
  morningHours,
  eveningHours,
}: {
  doctors: DoctorCardData[];
  morningHours: string;
  eveningHours: string;
}) {
  const specialties = useMemo(() => {
    const set = new Set<string>(["All"]);
    doctors.forEach((d) => set.add(d.specialty));
    return Array.from(set);
  }, [doctors]);

  const [selected, setSelected] = useState("All");

  const filtered = useMemo(() => {
    if (selected === "All") return doctors;
    return doctors.filter((d) => d.specialty === selected);
  }, [doctors, selected]);

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {specialties.map((spec) => (
          <button
            key={spec}
            type="button"
            onClick={() => setSelected(spec)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              selected === spec
                ? "bg-orange-600 text-white shadow-sm"
                : "border border-brand-sand bg-white text-brand-charcoal hover:bg-brand-beige"
            }`}
          >
            {spec}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-brand-sand bg-brand-beige p-8 text-center text-sm text-brand-slate">
          No active doctors found for this specialty.
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((doc) => (
            <DoctorCard
              key={doc.id}
              doctor={doc}
              morningHours={morningHours}
              eveningHours={eveningHours}
            />
          ))}
        </div>
      )}
    </div>
  );
}
