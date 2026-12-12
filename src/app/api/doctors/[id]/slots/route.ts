import { NextRequest, NextResponse } from "next/server";
import { getDoctorAvailableSlots } from "@/lib/slots";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const date = req.nextUrl.searchParams.get("date") ?? "";
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json(
      { error: "Valid YYYY-MM-DD date query parameter is required." },
      { status: 400 }
    );
  }

  const availability = await getDoctorAvailableSlots(id, date);
  if (!availability) {
    return NextResponse.json({ error: "Doctor not found." }, { status: 404 });
  }

  return NextResponse.json(availability);
}
