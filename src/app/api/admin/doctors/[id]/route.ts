import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminSession } from "@/lib/auth";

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
    const existing = await prisma.doctor.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Doctor not found." }, { status: 404 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const doc = await tx.doctor.update({
        where: { id },
        data: {
          ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
          ...(body.specialty !== undefined ? { specialty: String(body.specialty).trim() } : {}),
          ...(body.qualifications !== undefined
            ? { qualifications: String(body.qualifications).trim() }
            : {}),
          ...(body.bio !== undefined ? { bio: String(body.bio).trim() } : {}),
          ...(body.imageUrl !== undefined
            ? { imageUrl: body.imageUrl ? String(body.imageUrl).trim() : null }
            : {}),
          ...(Array.isArray(body.availableDays)
            ? { availableDays: JSON.stringify(body.availableDays) }
            : {}),
          ...(Array.isArray(body.morningSlots)
            ? { morningSlots: JSON.stringify(body.morningSlots) }
            : {}),
          ...(Array.isArray(body.eveningSlots)
            ? { eveningSlots: JSON.stringify(body.eveningSlots) }
            : {}),
          ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
          ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) } : {}),
        },
      });
      await tx.activityLog.create({
        data: {
          actor: admin.name,
          action: "DOCTOR_UPDATED",
          entityType: "Doctor",
          entityId: id,
          details: `Updated profile for ${doc.name} (active: ${doc.isActive})`,
        },
      });
      return doc;
    });

    return NextResponse.json({ doctor: updated });
  } catch {
    return NextResponse.json({ error: "Unable to update doctor." }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const appointmentCount = await prisma.appointment.count({ where: { doctorId: id } });
  if (appointmentCount > 0) {
    // Soft deactivate to preserve clinic appointment records
    const doc = await prisma.doctor.update({
      where: { id },
      data: { isActive: false },
    });
    return NextResponse.json({ doctor: doc, deactivated: true });
  }

  await prisma.doctor.delete({ where: { id } });
  return NextResponse.json({ deleted: true });
}
