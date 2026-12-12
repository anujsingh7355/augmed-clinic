import { prisma } from "./db";
import { ensureSeeded } from "./seed";
import { getDayShortName, getTodayDateString, safeJsonParse } from "./clinic-utils";

export interface DoctorSlotAvailability {
  date: string;
  isAvailable: boolean;
  note?: string | null;
  slots: Array<{
    time: string;
    session: "Morning" | "Evening" | "Custom";
    available: boolean;
  }>;
}

export async function getDoctorAvailableSlots(
  doctorId: string,
  date: string
): Promise<DoctorSlotAvailability | null> {
  await ensureSeeded();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return null;
  }

  const doctor = await prisma.doctor.findUnique({
    where: { id: doctorId },
    include: {
      schedules: { where: { date } },
      appointments: {
        where: {
          appointmentDate: date,
          status: { in: ["PENDING", "CONFIRMED", "COMPLETED"] },
        },
        select: { timeSlot: true },
      },
    },
  });

  if (!doctor || !doctor.isActive) {
    return null;
  }

  const today = getTodayDateString();
  if (date < today) {
    return {
      date,
      isAvailable: false,
      note: "Past dates cannot be booked.",
      slots: [],
    };
  }

  const override = doctor.schedules[0];
  const bookedSet = new Set(doctor.appointments.map((a) => a.timeSlot));

  if (override && !override.isAvailable) {
    return {
      date,
      isAvailable: false,
      note: override.note || "Doctor is unavailable on this date.",
      slots: [],
    };
  }

  if (override && override.customSlots) {
    const custom = safeJsonParse<string[]>(override.customSlots, []);
    return {
      date,
      isAvailable: custom.length > 0,
      note: override.note,
      slots: custom.map((time) => ({
        time,
        session: time.includes("AM") ? "Morning" : time.includes("PM") ? "Evening" : "Custom",
        available: !bookedSet.has(time),
      })),
    };
  }

  const availableDays = safeJsonParse<string[]>(doctor.availableDays, []);
  const dayName = getDayShortName(date);
  if (!availableDays.includes(dayName)) {
    return {
      date,
      isAvailable: false,
      note: `OPD is not scheduled on ${dayName}.`,
      slots: [],
    };
  }

  const morning = safeJsonParse<string[]>(doctor.morningSlots, []);
  const evening = safeJsonParse<string[]>(doctor.eveningSlots, []);

  const slots = [
    ...morning.map((time) => ({
      time,
      session: "Morning" as const,
      available: !bookedSet.has(time),
    })),
    ...evening.map((time) => ({
      time,
      session: "Evening" as const,
      available: !bookedSet.has(time),
    })),
  ];

  return {
    date,
    isAvailable: slots.length > 0,
    note: override?.note ?? null,
    slots,
  };
}
