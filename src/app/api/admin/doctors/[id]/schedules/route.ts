import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminSession } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const schedules = await prisma.doctorDateSchedule.findMany({
    where: { doctorId: id },
    orderBy: { date: "asc" },
  });
  return NextResponse.json({ schedules });
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const body = await req.json();
  const date = String(body?.date ?? "").trim();
  const isAvailable = Boolean(body?.isAvailable);
  const customSlots = Array.isArray(body?.customSlots)
    ? JSON.stringify(body.customSlots)
    : null;
  const note = String(body?.note ?? "").trim() || null;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "Valid YYYY-MM-DD date required." }, { status: 400 });
  }

  const schedule = await prisma.doctorDateSchedule.upsert({
    where: { doctorId_date: { doctorId: id, date } },
    update: { isAvailable, customSlots, note },
    create: { doctorId: id, date, isAvailable, customSlots, note },
  });

  await prisma.activityLog.create({
    data: {
      actor: admin.name,
      action: "SCHEDULE_OVERRIDE",
      entityType: "DoctorDateSchedule",
      entityId: schedule.id,
      details: `Updated ${date} schedule override (available: ${isAvailable})`,
    },
  });

  return NextResponse.json({ schedule });
}
