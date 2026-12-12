import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { isValidIndianPhone } from "@/lib/clinic-utils";

export async function POST(req: NextRequest) {
  try {
    await ensureSeeded();
    const body = await req.json();
    const name = String(body?.name ?? "").trim();
    const phone = String(body?.phone ?? "").trim();
    const email = String(body?.email ?? "").trim() || null;
    const subject = String(body?.subject ?? "General Clinic Enquiry").trim();
    const message = String(body?.message ?? "").trim();
    const enquiryType = String(body?.enquiryType ?? "GENERAL").trim();
    const productId = String(body?.productId ?? "").trim() || null;

    if (!name || !isValidIndianPhone(phone) || !message) {
      return NextResponse.json(
        { error: "Name, valid 10-digit mobile number, and message are required." },
        { status: 400 }
      );
    }

    const enquiry = await prisma.$transaction(async (tx) => {
      const created = await tx.contactEnquiry.create({
        data: {
          name,
          phone,
          email,
          subject,
          message,
          enquiryType,
          productId,
          status: "NEW",
        },
      });
      await tx.activityLog.create({
        data: {
          actor: name,
          action: "CONTACT_ENQUIRY",
          entityType: "ContactEnquiry",
          entityId: created.id,
          details: `${enquiryType}: ${subject}`,
        },
      });
      return created;
    });

    return NextResponse.json(
      {
        enquiry: {
          id: enquiry.id,
          status: enquiry.status,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to submit enquiry." },
      { status: 500 }
    );
  }
}
