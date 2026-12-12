import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { getDoctorAvailableSlots } from "@/lib/slots";
import { normalizePhone } from "@/lib/clinic-utils";

export async function POST(req: NextRequest) {
  try {
    await ensureSeeded();
    const body = await req.json();
    const action = String(body?.action ?? "lookup").toLowerCase();
    const referenceCode = String(body?.referenceCode ?? "").trim().toUpperCase();
    const phone = normalizePhone(String(body?.phone ?? ""));
    const verificationCode = String(body?.verificationCode ?? "").trim();

    if (!referenceCode || !phone || !verificationCode) {
      return NextResponse.json(
        {
          error:
            "Reference code, registered mobile number, and 6-digit verification PIN are required.",
        },
        { status: 400 }
      );
    }

    const appointment = await prisma.appointment.findUnique({
      where: { referenceCode },
      include: {
        doctor: {
          select: {
            id: true,
            name: true,
            specialty: true,
            qualifications: true,
          },
        },
      },
    });

    if (
      !appointment ||
      normalizePhone(appointment.patientPhone) !== phone ||
      appointment.verificationCode !== verificationCode
    ) {
      return NextResponse.json(
        { error: "Verification failed. Check your reference code, mobile number, and PIN." },
        { status: 403 }
      );
    }

    if (action === "lookup") {
      return NextResponse.json({
        appointment: {
          referenceCode: appointment.referenceCode,
          patientName: appointment.patientName,
          appointmentDate: appointment.appointmentDate,
          timeSlot: appointment.timeSlot,
          status: appointment.status,
          reason: appointment.reason,
          doctor: appointment.doctor,
        },
      });
    }

    if (action === "cancel") {
      if (appointment.status === "COMPLETED" || appointment.status === "CANCELLED") {
        return NextResponse.json(
          { error: `Appointment is already ${appointment.status.toLowerCase()}.` },
          { status: 400 }
        );
      }

      const updated = await prisma.$transaction(async (tx) => {
        const res = await tx.appointment.update({
          where: { id: appointment.id },
          data: {
            status: "CANCELLED",
            activeSlotKey: null,
          },
          include: {
            doctor: {
              select: { id: true, name: true, specialty: true, qualifications: true },
            },
          },
        });
        await tx.activityLog.create({
          data: {
            actor: appointment.patientName,
            action: "APPOINTMENT_CANCELLED_BY_PATIENT",
            entityType: "Appointment",
            entityId: appointment.id,
            details: `${appointment.referenceCode} cancelled by verified patient`,
          },
        });
        return res;
      });

      return NextResponse.json({
        appointment: {
          referenceCode: updated.referenceCode,
          patientName: updated.patientName,
          appointmentDate: updated.appointmentDate,
          timeSlot: updated.timeSlot,
          status: updated.status,
          doctor: updated.doctor,
        },
      });
    }

    if (action === "reschedule") {
      const newDate = String(body?.newDate ?? "").trim();
      const newSlot = String(body?.newSlot ?? "").trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(newDate) || !newSlot) {
        return NextResponse.json(
          { error: "New date and time slot are required to reschedule." },
          { status: 400 }
        );
      }
      if (appointment.status === "COMPLETED" || appointment.status === "CANCELLED") {
        return NextResponse.json(
          { error: "Completed or cancelled appointments cannot be rescheduled." },
          { status: 400 }
        );
      }

      const availability = await getDoctorAvailableSlots(appointment.doctorId, newDate);
      if (!availability || !availability.isAvailable) {
        return NextResponse.json(
          { error: availability?.note || "Doctor is not available on the requested date." },
          { status: 400 }
        );
      }

      const slotObj = availability.slots.find((s) => s.time === newSlot);
      if (!slotObj || !slotObj.available) {
        return NextResponse.json(
          { error: "Requested time slot is not available." },
          { status: 409 }
        );
      }

      const newActiveSlotKey = `${appointment.doctorId}|${newDate}|${newSlot}`;
      const updated = await prisma.$transaction(async (tx) => {
        const collision = await tx.appointment.findUnique({
          where: { activeSlotKey: newActiveSlotKey },
        });
        if (collision && collision.id !== appointment.id) {
          throw new Error("SLOT_TAKEN");
        }
        const res = await tx.appointment.update({
          where: { id: appointment.id },
          data: {
            appointmentDate: newDate,
            timeSlot: newSlot,
            activeSlotKey: newActiveSlotKey,
            status: "PENDING",
          },
          include: {
            doctor: {
              select: { id: true, name: true, specialty: true, qualifications: true },
            },
          },
        });
        await tx.activityLog.create({
          data: {
            actor: appointment.patientName,
            action: "APPOINTMENT_RESCHEDULED_BY_PATIENT",
            entityType: "Appointment",
            entityId: appointment.id,
            details: `${appointment.referenceCode} rescheduled to ${newDate} at ${newSlot}`,
          },
        });
        return res;
      });

      return NextResponse.json({
        appointment: {
          referenceCode: updated.referenceCode,
          patientName: updated.patientName,
          appointmentDate: updated.appointmentDate,
          timeSlot: updated.timeSlot,
          status: updated.status,
          doctor: updated.doctor,
        },
      });
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch (err) {
    if (err instanceof Error && err.message === "SLOT_TAKEN") {
      return NextResponse.json(
        { error: "Selected slot was just taken. Please choose another." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Unable to process appointment request." },
      { status: 500 }
    );
  }
}
