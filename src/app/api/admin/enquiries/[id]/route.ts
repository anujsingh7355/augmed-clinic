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
  const body = await req.json();
  const status = String(body?.status ?? "").toUpperCase();
  if (!["NEW", "IN_PROGRESS", "RESOLVED"].includes(status)) {
    return NextResponse.json({ error: "Invalid enquiry status." }, { status: 400 });
  }
  const enquiry = await prisma.contactEnquiry.update({
    where: { id },
    data: { status },
  });
  return NextResponse.json({ enquiry });
}
