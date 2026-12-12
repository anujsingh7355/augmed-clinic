import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { requireAdminSession } from "@/lib/auth";
import { safeJsonParse, slugify } from "@/lib/clinic-utils";

export async function GET() {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await ensureSeeded();

  const doctors = await prisma.doctor.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    include: { schedules: { orderBy: { date: "asc" } } },
  });

  return NextResponse.json({
    doctors: doctors.map((d) => ({
      ...d,
      availableDays: safeJsonParse<string[]>(d.availableDays, []),
      morningSlots: safeJsonParse<string[]>(d.morningSlots, []),
      eveningSlots: safeJsonParse<string[]>(d.eveningSlots, []),
    })),
  });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await ensureSeeded();

  try {
    const body = await req.json();
    const name = String(body?.name ?? "").trim();
    const specialty = String(body?.specialty ?? "").trim();
    const qualifications = String(body?.qualifications ?? "").trim();
    const bio = String(body?.bio ?? "").trim();
    const imageUrl = String(body?.imageUrl ?? "").trim() || null;
    const availableDays = Array.isArray(body?.availableDays)
      ? body.availableDays
      : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const morningSlots = Array.isArray(body?.morningSlots)
      ? body.morningSlots
      : ["10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "12:00 PM", "12:30 PM", "01:00 PM", "01:30 PM"];
    const eveningSlots = Array.isArray(body?.eveningSlots)
      ? body.eveningSlots
      : ["04:00 PM", "04:30 PM", "05:00 PM", "05:30 PM", "06:00 PM", "06:30 PM", "07:00 PM", "07:30 PM"];
    const isActive = body?.isActive !== undefined ? Boolean(body.isActive) : true;

    if (!name || !specialty || !qualifications) {
      return NextResponse.json(
        { error: "Doctor name, specialty, and qualifications are required." },
        { status: 400 }
      );
    }

    const baseSlug = slugify(name) || `doctor-${Date.now()}`;
    const existingSlug = await prisma.doctor.findUnique({ where: { slug: baseSlug } });
    const slug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const doctor = await prisma.$transaction(async (tx) => {
      const created = await tx.doctor.create({
        data: {
          slug,
          name,
          specialty,
          qualifications,
          bio,
          imageUrl,
          availableDays: JSON.stringify(availableDays),
          morningSlots: JSON.stringify(morningSlots),
          eveningSlots: JSON.stringify(eveningSlots),
          isActive,
        },
      });
      await tx.activityLog.create({
        data: {
          actor: admin.name,
          action: "DOCTOR_CREATED",
          entityType: "Doctor",
          entityId: created.id,
          details: `Added ${name} (${specialty})`,
        },
      });
      return created;
    });

    return NextResponse.json({ doctor }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to create doctor." }, { status: 500 });
  }
}
