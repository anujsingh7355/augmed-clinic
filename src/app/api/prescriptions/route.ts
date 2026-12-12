import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import { put } from "@vercel/blob";
import { prisma } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { generateReferenceCode, isValidIndianPhone } from "@/lib/clinic-utils";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "application/pdf": ".pdf",
};
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export async function POST(req: NextRequest) {
  try {
    await ensureSeeded();
    const formData = await req.formData();
    const patientName = String(formData.get("patientName") ?? "").trim();
    const patientPhone = String(formData.get("patientPhone") ?? "").trim();
    const patientEmail = String(formData.get("patientEmail") ?? "").trim() || null;
    const notes = String(formData.get("notes") ?? "").trim() || null;
    const requestedItems = String(formData.get("requestedItems") ?? "").trim() || null;
    const file = formData.get("prescriptionFile");

    if (!patientName || !isValidIndianPhone(patientPhone)) {
      return NextResponse.json(
        { error: "Patient name and valid 10-digit mobile number are required." },
        { status: 400 }
      );
    }

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { error: "Please attach a valid prescription file (JPG, PNG, WEBP, or PDF)." },
        { status: 400 }
      );
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Only JPG, PNG, WEBP, or PDF prescriptions are accepted." },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: "File size must be under 5 MB." },
        { status: 400 }
      );
    }

    const referenceCode = generateReferenceCode("RX");
    const filename = `${referenceCode}-${Date.now()}${ext}`;

    let fileUrl: string;
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(`prescriptions/${filename}`, file, {
        access: "public",
      });
      fileUrl = blob.url;
    } else {
      const uploadDir = path.join(process.cwd(), "public", "uploads", "prescriptions");
      await fs.mkdir(uploadDir, { recursive: true });
      const buffer = Buffer.from(await file.arrayBuffer());
      await fs.writeFile(path.join(uploadDir, filename), buffer);
      fileUrl = `/uploads/prescriptions/${filename}`;
    }

    const record = await prisma.$transaction(async (tx) => {
      const created = await tx.prescriptionSubmission.create({
        data: {
          referenceCode,
          patientName,
          patientPhone,
          patientEmail,
          fileUrl,
          notes,
          requestedItems,
          status: "PENDING_PHARMACIST_REVIEW",
        },
      });
      await tx.activityLog.create({
        data: {
          actor: patientName,
          action: "PRESCRIPTION_SUBMITTED",
          entityType: "PrescriptionSubmission",
          entityId: created.id,
          details: `${referenceCode} submitted for manual pharmacist review`,
        },
      });
      return created;
    });

    return NextResponse.json(
      {
        submission: {
          referenceCode: record.referenceCode,
          status: record.status,
          message:
            "Prescription submitted for manual review by our licensed pharmacist. It will not be auto-approved.",
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to upload prescription." },
      { status: 500 }
    );
  }
}
