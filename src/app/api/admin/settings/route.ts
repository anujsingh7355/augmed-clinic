import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminSession } from "@/lib/auth";
import { getClinicSettings } from "@/lib/settings";

export async function GET() {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const settings = await getClinicSettings();
  return NextResponse.json({ settings });
}

export async function PUT(req: NextRequest) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const updated = await prisma.$transaction(async (tx) => {
      const row = await tx.clinicSettings.update({
        where: { id: 1 },
        data: {
          ...(body.businessName !== undefined
            ? { businessName: String(body.businessName).trim() }
            : {}),
          ...(body.tagline !== undefined ? { tagline: String(body.tagline).trim() } : {}),
          ...(body.phone !== undefined ? { phone: String(body.phone).trim() } : {}),
          ...(body.whatsappNumber !== undefined
            ? { whatsappNumber: String(body.whatsappNumber).trim() }
            : {}),
          ...(body.email !== undefined ? { email: String(body.email).trim() } : {}),
          ...(body.website !== undefined ? { website: String(body.website).trim() } : {}),
          ...(body.address !== undefined ? { address: String(body.address).trim() } : {}),
          ...(body.announcementText !== undefined
            ? { announcementText: String(body.announcementText).trim() }
            : {}),
          ...(body.announcementEnabled !== undefined
            ? { announcementEnabled: Boolean(body.announcementEnabled) }
            : {}),
          ...(body.pharmacyLabel !== undefined
            ? { pharmacyLabel: String(body.pharmacyLabel).trim() }
            : {}),
          ...(body.pharmacyHours !== undefined
            ? { pharmacyHours: String(body.pharmacyHours).trim() }
            : {}),
          ...(body.morningOpdHours !== undefined
            ? { morningOpdHours: String(body.morningOpdHours).trim() }
            : {}),
          ...(body.eveningOpdHours !== undefined
            ? { eveningOpdHours: String(body.eveningOpdHours).trim() }
            : {}),
          ...(Array.isArray(body.services)
            ? { servicesJson: JSON.stringify(body.services) }
            : {}),
          ...(body.onlineSalesEnabled !== undefined
            ? { onlineSalesEnabled: Boolean(body.onlineSalesEnabled) }
            : {}),
          ...(body.autoConfirmAppointments !== undefined
            ? { autoConfirmAppointments: Boolean(body.autoConfirmAppointments) }
            : {}),
          ...(body.deliveryFee !== undefined
            ? { deliveryFee: Math.max(0, Number(body.deliveryFee)) }
            : {}),
          ...(body.freeDeliveryThreshold !== undefined
            ? { freeDeliveryThreshold: Math.max(0, Number(body.freeDeliveryThreshold)) }
            : {}),
          ...(body.codEnabled !== undefined ? { codEnabled: Boolean(body.codEnabled) } : {}),
          ...(body.payAtStoreEnabled !== undefined
            ? { payAtStoreEnabled: Boolean(body.payAtStoreEnabled) }
            : {}),
          ...(body.razorpayEnabled !== undefined
            ? { razorpayEnabled: Boolean(body.razorpayEnabled) }
            : {}),
          ...(body.emailNotifyEnabled !== undefined
            ? { emailNotifyEnabled: Boolean(body.emailNotifyEnabled) }
            : {}),
          ...(body.whatsappNotifyEnabled !== undefined
            ? { whatsappNotifyEnabled: Boolean(body.whatsappNotifyEnabled) }
            : {}),
        },
      });
      await tx.activityLog.create({
        data: {
          actor: admin.name,
          action: "SETTINGS_UPDATED",
          entityType: "ClinicSettings",
          entityId: "1",
          details: "Updated clinic, OPD, announcement, or pharmacy configuration",
        },
      });
      return row;
    });

    return NextResponse.json({ settings: updated });
  } catch {
    return NextResponse.json({ error: "Unable to save clinic settings." }, { status: 500 });
  }
}
