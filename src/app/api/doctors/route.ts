import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { safeJsonParse } from "@/lib/clinic-utils";

export async function GET(req: NextRequest) {
  await ensureSeeded();
  const specialty = req.nextUrl.searchParams.get("specialty")?.trim();

  const doctors = await prisma.doctor.findMany({
    where: {
      isActive: true,
      ...(specialty && specialty !== "All" ? { specialty } : {}),
    },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  return NextResponse.json({
    doctors: doctors.map((d) => ({
      id: d.id,
      slug: d.slug,
      name: d.name,
      specialty: d.specialty,
      qualifications: d.qualifications,
      bio: d.bio,
      imageUrl: d.imageUrl,
      availableDays: safeJsonParse<string[]>(d.availableDays, []),
      morningSlots: safeJsonParse<string[]>(d.morningSlots, []),
      eveningSlots: safeJsonParse<string[]>(d.eveningSlots, []),
    })),
  });
}
