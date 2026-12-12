import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminSession } from "@/lib/auth";

const RX_STATUSES = [
  "PENDING_PHARMACIST_REVIEW",
  "APPROVED",
  "REJECTED",
  "FULFILLED",
] as const;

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
  const reviewerNotes = String(body?.reviewerNotes ?? "").trim() || null;

  if (!(RX_STATUSES as readonly string[]).includes(status)) {
    return NextResponse.json({ error: "Invalid prescription status." }, { status: 400 });
  }

  const updated = await prisma.$transaction(async (tx) => {
    const res = await tx.prescriptionSubmission.update({
      where: { id },
      data: {
        status,
        reviewerNotes,
        reviewedBy: admin.name,
        reviewedAt: new Date(),
      },
    });
    await tx.activityLog.create({
      data: {
        actor: admin.name,
        action: "PRESCRIPTION_REVIEWED",
        entityType: "PrescriptionSubmission",
        entityId: id,
        details: `${res.referenceCode} manually marked ${status}`,
      },
    });
    return res;
  });

  return NextResponse.json({ prescription: updated });
}
