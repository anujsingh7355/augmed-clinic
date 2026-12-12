import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { requireAdminSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await ensureSeeded();

  const q = req.nextUrl.searchParams.get("q")?.trim() || "";
  const doctorId = req.nextUrl.searchParams.get("doctorId")?.trim() || "";
  const date = req.nextUrl.searchParams.get("date")?.trim() || "";
  const status = req.nextUrl.searchParams.get("status")?.trim() || "";

  const appointments = await prisma.appointment.findMany({
    where: {
      ...(doctorId ? { doctorId } : {}),
      ...(date ? { appointmentDate: date } : {}),
      ...(status && status !== "ALL" ? { status } : {}),
      ...(q
        ? {
            OR: [
              { referenceCode: { contains: q } },
              { patientName: { contains: q } },
              { patientPhone: { contains: q } },
            ],
          }
        : {}),
    },
    include: {
      doctor: {
        select: { id: true, name: true, specialty: true },
      },
    },
    orderBy: [{ appointmentDate: "desc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ appointments });
}
