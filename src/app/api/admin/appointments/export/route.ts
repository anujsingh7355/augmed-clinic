import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminSession } from "@/lib/auth";
import { escapeCsvCell } from "@/lib/clinic-utils";

export async function GET(req: NextRequest) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const doctorId = req.nextUrl.searchParams.get("doctorId")?.trim() || "";
  const date = req.nextUrl.searchParams.get("date")?.trim() || "";
  const status = req.nextUrl.searchParams.get("status")?.trim() || "";

  const rows = await prisma.appointment.findMany({
    where: {
      ...(doctorId ? { doctorId } : {}),
      ...(date ? { appointmentDate: date } : {}),
      ...(status && status !== "ALL" ? { status } : {}),
    },
    include: {
      doctor: { select: { name: true, specialty: true } },
    },
    orderBy: [{ appointmentDate: "desc" }, { timeSlot: "asc" }],
  });

  const headers = [
    "Reference",
    "Date",
    "Time Slot",
    "Status",
    "Doctor",
    "Specialty",
    "Patient Name",
    "Mobile",
    "Email",
    "Reason",
  ];

  const lines = [
    headers.join(","),
    ...rows.map((r) =>
      [
        escapeCsvCell(r.referenceCode),
        escapeCsvCell(r.appointmentDate),
        escapeCsvCell(r.timeSlot),
        escapeCsvCell(r.status),
        escapeCsvCell(r.doctor.name),
        escapeCsvCell(r.doctor.specialty),
        escapeCsvCell(r.patientName),
        escapeCsvCell(r.patientPhone),
        escapeCsvCell(r.patientEmail),
        escapeCsvCell(r.reason),
      ].join(",")
    ),
  ];

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="augmed-appointments-${new Date()
        .toISOString()
        .slice(0, 10)}.csv"`,
    },
  });
}
