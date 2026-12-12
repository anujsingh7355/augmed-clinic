import { prisma } from "./db";
import { ensureSeeded } from "./seed";
import { CLINIC_SERVICES, safeJsonParse } from "./clinic-utils";

export interface ClinicSettingsDTO {
  id: number;
  businessName: string;
  tagline: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  website: string;
  address: string;
  announcementText: string;
  announcementEnabled: boolean;
  pharmacyLabel: string;
  pharmacyHours: string;
  morningOpdHours: string;
  eveningOpdHours: string;
  services: string[];
  onlineSalesEnabled: boolean;
  autoConfirmAppointments: boolean;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  codEnabled: boolean;
  payAtStoreEnabled: boolean;
  razorpayEnabled: boolean;
  emailNotifyEnabled: boolean;
  whatsappNotifyEnabled: boolean;
}

export async function getClinicSettings(): Promise<ClinicSettingsDTO> {
  await ensureSeeded();
  const row = await prisma.clinicSettings.findUnique({ where: { id: 1 } });
  if (!row) {
    throw new Error("ClinicSettings missing after seed");
  }
  return {
    id: row.id,
    businessName: row.businessName,
    tagline: row.tagline,
    phone: row.phone,
    whatsappNumber: row.whatsappNumber,
    email: row.email,
    website: row.website,
    address: row.address,
    announcementText: row.announcementText,
    announcementEnabled: row.announcementEnabled,
    pharmacyLabel: row.pharmacyLabel,
    pharmacyHours: row.pharmacyHours,
    morningOpdHours: row.morningOpdHours,
    eveningOpdHours: row.eveningOpdHours,
    services: safeJsonParse<string[]>(row.servicesJson, [...CLINIC_SERVICES]),
    onlineSalesEnabled: row.onlineSalesEnabled,
    autoConfirmAppointments: row.autoConfirmAppointments,
    deliveryFee: row.deliveryFee,
    freeDeliveryThreshold: row.freeDeliveryThreshold,
    codEnabled: row.codEnabled,
    payAtStoreEnabled: row.payAtStoreEnabled,
    razorpayEnabled: row.razorpayEnabled,
    emailNotifyEnabled: row.emailNotifyEnabled,
    whatsappNotifyEnabled: row.whatsappNotifyEnabled,
  };
}
