import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { getClinicSettings } from "@/lib/settings";
import { getDoctorAvailableSlots } from "@/lib/slots";
import {
  buildWhatsAppLink,
  generateReferenceCode,
  generateVerificationCode,
  isValidIndianPhone,
} from "@/lib/clinic-utils";

export async function POST(req: NextRequest) {
  try {
    await ensureSeeded();
    const body = await req.json();

    const patientName = String(body?.patientName ?? "").trim();
    const patientPhone = String(body?.patientPhone ?? "").trim();
    const patientEmail = String(body?.patientEmail ?? "").trim() || null;
    const doctorId = String(body?.doctorId ?? "").trim();
    const appointmentDate = String(body?.appointmentDate ?? "").trim();
    const timeSlot = String(body?.timeSlot ?? "").trim();
    const reason = String(body?.reason ?? "").trim() || null;
    const privacyConsent = Boolean(body?.privacyConsent);

    if (!patientName || patientName.length < 2) {
      return NextResponse.json(
        { error: "Patient name is required." },
        { status: 400 }
      );
    }
    if (!isValidIndianPhone(patientPhone)) {
      return NextResponse.json(
        { error: "Valid 10-digit mobile number is required." },
        { status: 400 }
      );
    }
    if (!doctorId || !/^\d{4}-\d{2}-\d{2}$/.test(appointmentDate) || !timeSlot) {
      return NextResponse.json(
        { error: "Doctor, appointment date, and time slot are required." },
        { status: 400 }
      );
    }
    if (!privacyConsent) {
      return NextResponse.json(
        { error: "Please accept the privacy notice to submit your appointment request." },
        { status: 400 }
      );
    }

    const settings = await getClinicSettings();
    const availability = await getDoctorAvailableSlots(doctorId, appointmentDate);
    if (!availability || !availability.isAvailable) {
      return NextResponse.json(
        { error: availability?.note || "Selected doctor is not available on this date." },
        { status: 400 }
      );
    }

    const slotObj = availability.slots.find((s) => s.time === timeSlot);
    if (!slotObj) {
      return NextResponse.json(
        { error: "Selected time slot is invalid for this doctor schedule." },
        { status: 400 }
      );
    }
    if (!slotObj.available) {
      return NextResponse.json(
        { error: "This time slot has already been booked. Please select another slot." },
        { status: 409 }
      );
    }

    const activeSlotKey = `${doctorId}|${appointmentDate}|${timeSlot}`;
    const referenceCode = generateReferenceCode("AUG");
    const verificationCode = generateVerificationCode();
    const initialStatus = settings.autoConfirmAppointments ? "CONFIRMED" : "PENDING";

    const appointment = await prisma.$transaction(async (tx) => {
      const existing = await tx.appointment.findUnique({
        where: { activeSlotKey },
      });
      if (existing) {
        throw new Error("SLOT_TAKEN");
      }

      const doctor = await tx.doctor.findUnique({
        where: { id: doctorId },
        select: { name: true, specialty: true },
      });
      if (!doctor) {
        throw new Error("DOCTOR_NOT_FOUND");
      }

      const created = await tx.appointment.create({
        data: {
          referenceCode,
          verificationCode,
          doctorId,
          patientName,
          patientPhone,
          patientEmail,
          appointmentDate,
          timeSlot,
          reason,
          privacyConsent: true,
          status: initialStatus,
          activeSlotKey,
        },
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

      await tx.activityLog.create({
        data: {
          actor: patientName,
          action: "APPOINTMENT_CREATED",
          entityType: "Appointment",
          entityId: created.id,
          details: `${referenceCode} booked with ${doctor.name} on ${appointmentDate} at ${timeSlot} (${initialStatus})`,
        },
      });

      return created;
    });

    const whatsappMsg = `Hello AUGMED Clinic, I have submitted an appointment request.\nRef: ${appointment.referenceCode}\nDoctor: ${appointment.doctor.name}\nDate: ${appointment.appointmentDate}\nSlot: ${appointment.timeSlot}\nPatient: ${appointment.patientName}`;

    return NextResponse.json(
      {
        appointment: {
          referenceCode: appointment.referenceCode,
          verificationCode: appointment.verificationCode,
          status: appointment.status,
          appointmentDate: appointment.appointmentDate,
          timeSlot: appointment.timeSlot,
          patientName: appointment.patientName,
          doctor: appointment.doctor,
          confirmationNotice:
            appointment.status === "CONFIRMED"
              ? "Your appointment has been automatically confirmed."
              : "Your appointment request is Pending clinic confirmation. Our desk will confirm shortly.",
          whatsappConfirmUrl: settings.whatsappNotifyEnabled
            ? buildWhatsAppLink(settings.whatsappNumber, whatsappMsg)
            : null,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof Error && err.message === "SLOT_TAKEN") {
      return NextResponse.json(
        { error: "This time slot was just booked. Please pick another slot." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Unable to create appointment. Please try again." },
      { status: 500 }
    );
  }
}
