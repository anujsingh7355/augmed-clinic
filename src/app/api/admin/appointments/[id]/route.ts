import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminSession } from "@/lib/auth";
import { APPOINTMENT_STATUSES } from "@/lib/clinic-utils";
import { getDoctorAvailableSlots } from "@/lib/slots";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const body = await req.json();
    const existing = await prisma.appointment.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Appointment not found." }, { status: 404 });
    }

    const nextStatus = body.status ? String(body.status).toUpperCase() : existing.status;
    if (!(APPOINTMENT_STATUSES as readonly string[]).includes(nextStatus)) {
      return NextResponse.json({ error: "Invalid appointment status." }, { status: 400 });
    }

    const nextDate = body.appointmentDate
      ? String(body.appointmentDate).trim()
      : existing.appointmentDate;
    const nextSlot = body.timeSlot ? String(body.timeSlot).trim() : existing.timeSlot;
    const slotChanged =
      nextDate !== existing.appointmentDate || nextSlot !== existing.timeSlot;

    if (slotChanged) {
      const availability = await getDoctorAvailableSlots(existing.doctorId, nextDate);
      if (!availability || !availability.isAvailable) {
        return NextResponse.json(
          { error: availability?.note || "Doctor is not available on selected date." },
          { status: 400 }
        );
      }
      const foundSlot = availability.slots.find((s) => s.time === nextSlot);
      if (!foundSlot || !foundSlot.available) {
        return NextResponse.json(
          { error: "Selected slot is not available for reassignment." },
          { status: 409 }
        );
      }
    }

    const activeStatuses = new Set(["PENDING", "CONFIRMED", "COMPLETED"]);
    const nextActiveKey = activeStatuses.has(nextStatus)
      ? `${existing.doctorId}|${nextDate}|${nextSlot}`
      : null;

    const updated = await prisma.$transaction(async (tx) => {
      if (nextActiveKey) {
        const collision = await tx.appointment.findUnique({
          where: { activeSlotKey: nextActiveKey },
        });
        if (collision && collision.id !== existing.id) {
          throw new Error("SLOT_TAKEN");
        }
      }

      const res = await tx.appointment.update({
        where: { id },
        data: {
          status: nextStatus,
          appointmentDate: nextDate,
          timeSlot: nextSlot,
          activeSlotKey: nextActiveKey,
          ...(body.notes !== undefined
            ? { notes: body.notes ? String(body.notes).trim() : null }
            : {}),
        },
        include: {
          doctor: { select: { id: true, name: true, specialty: true } },
        },
      });

      await tx.activityLog.create({
        data: {
          actor: admin.name,
          action: "APPOINTMENT_UPDATED",
          entityType: "Appointment",
          entityId: id,
          details: `${res.referenceCode} -> ${res.status} (${res.appointmentDate} ${res.timeSlot})`,
        },
      });

      return res;
    });

    return NextResponse.json({ appointment: updated });
  } catch (err) {
    if (err instanceof Error && err.message === "SLOT_TAKEN") {
      return NextResponse.json(
        { error: "Target slot is already occupied by another active appointment." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Unable to update appointment." },
      { status: 500 }
    );
  }
}
