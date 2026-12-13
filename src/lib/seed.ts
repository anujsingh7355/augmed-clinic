import { prisma } from "./db";
import { hashPassword, verifyPassword } from "./auth";
import { CLINIC_SERVICES } from "./clinic-utils";

let seedPromise: Promise<void> | null = null;

export function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

async function runSeed(): Promise<void> {
  // 1. Clinic Settings singleton
  const existingSettings = await prisma.clinicSettings.findUnique({
    where: { id: 1 },
  });

  if (!existingSettings) {
    await prisma.clinicSettings.create({
      data: {
        id: 1,
        businessName: "AUGMED Clinic & Pharmacy",
        tagline: "Your Health, Our Priority",
        phone: "9555387695",
        whatsappNumber: "919555387695",
        email: "contact@augmed.health",
        website: "www.augmed.health",
        address:
          "J-684 Awas Vikas, Kalyanpur, Kanpur Nagar, Near Brahmadev Chauraha, Uttar Pradesh, India",
        announcementText:
          "24×7 Pharmacy Available • Dental & General Physician OPD: Morning 10:00 AM – 2:00 PM | Evening 4:00 PM – 8:00 PM",
        announcementEnabled: true,
        pharmacyLabel: "24×7 Pharmacy",
        pharmacyHours: "Open 24 Hours, 7 Days a Week",
        morningOpdHours: "10:00 AM – 2:00 PM",
        eveningOpdHours: "4:00 PM – 8:00 PM",
        servicesJson: JSON.stringify(CLINIC_SERVICES),
        onlineSalesEnabled: true,
        autoConfirmAppointments: false,
        deliveryFee: 40,
        freeDeliveryThreshold: 499,
        codEnabled: true,
        payAtStoreEnabled: true,
        razorpayEnabled: true,
        emailNotifyEnabled: false,
        whatsappNotifyEnabled: true,
      },
    });
  }

  // 2. Default Admin User (synced from env so admin credential updates apply cleanly)
  const adminEmail = (process.env.ADMIN_SEED_EMAIL || "admin@augmed.health")
    .trim()
    .toLowerCase();
  const adminPassword = process.env.ADMIN_SEED_PASSWORD || "AugmedAdmin#2026";
  const existingTargetAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (!existingTargetAdmin) {
    const legacyAdmin = await prisma.user.findFirst({
      where: { role: "ADMIN" },
    });
    if (legacyAdmin) {
      await prisma.user.update({
        where: { id: legacyAdmin.id },
        data: {
          email: adminEmail,
          passwordHash: hashPassword(adminPassword),
        },
      });
    } else {
      await prisma.user.create({
        data: {
          name: "AUGMED Clinic Admin",
          email: adminEmail,
          phone: "9555387695",
          passwordHash: hashPassword(adminPassword),
          role: "ADMIN",
        },
      });
    }
  } else if (
    existingTargetAdmin.role !== "ADMIN" ||
    !verifyPassword(adminPassword, existingTargetAdmin.passwordHash)
  ) {
    await prisma.user.update({
      where: { id: existingTargetAdmin.id },
      data: {
        role: "ADMIN",
        passwordHash: hashPassword(adminPassword),
      },
    });
  }

  // 3. Supplied Doctors (ONLY supplied credentials and factual info)
  const doctorCount = await prisma.doctor.count();
  if (doctorCount === 0) {
    const defaultDays = JSON.stringify(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);
    const defaultMorning = JSON.stringify([
      "10:00 AM",
      "10:30 AM",
      "11:00 AM",
      "11:30 AM",
      "12:00 PM",
      "12:30 PM",
      "01:00 PM",
      "01:30 PM",
    ]);
    const defaultEvening = JSON.stringify([
      "04:00 PM",
      "04:30 PM",
      "05:00 PM",
      "05:30 PM",
      "06:00 PM",
      "06:30 PM",
      "07:00 PM",
      "07:30 PM",
    ]);

    await prisma.doctor.createMany({
      data: [
        {
          slug: "dr-vidyotama-singh",
          name: "Dr. Vidyotama Singh",
          specialty: "Dental OPD",
          qualifications: "BDS, MIDS — Dental Surgeon",
          bio: "Dental Surgeon consulting in the Dental OPD at AUGMED Clinic & Pharmacy.",
          imageUrl: "/images/doctor-vidyotama.svg",
          availableDays: defaultDays,
          morningSlots: defaultMorning,
          eveningSlots: defaultEvening,
          isActive: true,
          sortOrder: 1,
        },
        {
          slug: "dr-shaifali-gupta",
          name: "Dr. Shaifali Gupta",
          specialty: "Dental OPD",
          qualifications: "BDS, MIDS — Dental Surgeon",
          bio: "Dental Surgeon consulting in the Dental OPD at AUGMED Clinic & Pharmacy.",
          imageUrl: "/images/doctor-shaifali.svg",
          availableDays: defaultDays,
          morningSlots: defaultMorning,
          eveningSlots: defaultEvening,
          isActive: true,
          sortOrder: 2,
        },
        {
          slug: "dr-irfan-hussain",
          name: "Dr. Irfan Hussain",
          specialty: "General Physician OPD",
          qualifications: "MBBS, MD (Anaesthesia & Critical Care)",
          bio: "Consulting doctor in the General Physician OPD at AUGMED Clinic & Pharmacy.",
          imageUrl: "/images/doctor-irfan.svg",
          availableDays: defaultDays,
          morningSlots: defaultMorning,
          eveningSlots: defaultEvening,
          isActive: true,
          sortOrder: 3,
        },
      ],
    });
  }

  // 4. Sample Demo Pharmacy Catalogue (clearly marked isDemo: true)
  const productCount = await prisma.product.count();
  if (productCount === 0) {
    await prisma.product.createMany({
      data: [
        {
          slug: "demo-digital-thermometer",
          name: "Digital Clinical Thermometer (Demo Item)",
          brand: "AUGMED Demo Care",
          category: "Healthcare & Wellness",
          description:
            "Sample catalogue item for demonstration. Fast-reading digital clinical thermometer with fever alert tone and protective storage sleeve.",
          packSize: "1 Unit",
          price: 249,
          stockQuantity: 25,
          reorderThreshold: 8,
          inStock: true,
          requiresPrescription: false,
          isFeatured: true,
          isDemo: true,
          isPublished: true,
          imageUrl: "/images/cat-wellness.svg",
        },
        {
          slug: "demo-bp-monitor-cuff",
          name: "Automatic Upper-Arm BP Monitor (Demo Item)",
          brand: "AUGMED Demo Care",
          category: "Healthcare & Wellness",
          description:
            "Sample catalogue item for demonstration. Automated digital blood pressure monitor for routine home monitoring.",
          packSize: "1 Monitor + Cuff",
          price: 1699,
          stockQuantity: 12,
          reorderThreshold: 5,
          inStock: true,
          requiresPrescription: false,
          isFeatured: true,
          isDemo: true,
          isPublished: true,
          imageUrl: "/images/cat-wellness.svg",
        },
        {
          slug: "demo-gentle-baby-lotion",
          name: "Mild Baby Moisturizing Lotion (Demo Item)",
          brand: "AUGMED Baby Demo",
          category: "Baby Care",
          description:
            "Sample catalogue item for demonstration. Gentle, pH-balanced daily moisturizing lotion suitable for delicate infant skin.",
          packSize: "200 ml Bottle",
          price: 295,
          stockQuantity: 18,
          reorderThreshold: 6,
          inStock: true,
          requiresPrescription: false,
          isFeatured: true,
          isDemo: true,
          isPublished: true,
          imageUrl: "/images/cat-baby.svg",
        },
        {
          slug: "demo-baby-rash-cream",
          name: "Soothing Diaper Care Cream (Demo Item)",
          brand: "AUGMED Baby Demo",
          category: "Baby Care",
          description:
            "Sample catalogue item for demonstration. Zinc oxide barrier cream formulated for everyday baby skin comfort.",
          packSize: "50 g Tube",
          price: 185,
          stockQuantity: 20,
          reorderThreshold: 8,
          inStock: true,
          requiresPrescription: false,
          isFeatured: false,
          isDemo: true,
          isPublished: true,
          imageUrl: "/images/cat-baby.svg",
        },
        {
          slug: "demo-antiseptic-hand-wash",
          name: "Gentle Hygiene Hand Wash & Sanitizer Pack (Demo Item)",
          brand: "AUGMED Hygiene Demo",
          category: "Personal Care",
          description:
            "Sample catalogue item for demonstration. Daily hand hygiene wash with moisturizing formula for clinic and household use.",
          packSize: "250 ml Pump",
          price: 145,
          stockQuantity: 35,
          reorderThreshold: 10,
          inStock: true,
          requiresPrescription: false,
          isFeatured: true,
          isDemo: true,
          isPublished: true,
          imageUrl: "/images/cat-personal.svg",
        },
        {
          slug: "demo-sensitive-oral-rinse",
          name: "Alcohol-Free Daily Oral Rinse (Demo Item)",
          brand: "AUGMED Dental Demo",
          category: "Personal Care",
          description:
            "Sample catalogue item for demonstration. Mild mint oral care rinse to complement daily brushing and dental hygiene.",
          packSize: "250 ml Bottle",
          price: 165,
          stockQuantity: 22,
          reorderThreshold: 8,
          inStock: true,
          requiresPrescription: false,
          isFeatured: false,
          isDemo: true,
          isPublished: true,
          imageUrl: "/images/cat-personal.svg",
        },
        {
          slug: "demo-glucometer-strips",
          name: "Blood Glucose Test Strips — 50 Count (Demo Item)",
          brand: "AUGMED Diabetic Demo",
          category: "Diabetic Care",
          description:
            "Sample catalogue item for demonstration. Capillary blood glucose test strips for routine sugar level self-monitoring.",
          packSize: "50 Strips Box",
          price: 790,
          stockQuantity: 15,
          reorderThreshold: 6,
          inStock: true,
          requiresPrescription: false,
          isFeatured: true,
          isDemo: true,
          isPublished: true,
          imageUrl: "/images/cat-diabetic.svg",
        },
        {
          slug: "demo-multivitamin-daily",
          name: "Daily Multivitamin & Mineral Tablets (Demo Item)",
          brand: "AUGMED Nutrition Demo",
          category: "Nutrition & Supplements",
          description:
            "Sample catalogue item for demonstration. Everyday nutritional supplement tablets with essential vitamins and trace minerals.",
          packSize: "30 Tablets",
          price: 340,
          stockQuantity: 30,
          reorderThreshold: 10,
          inStock: true,
          requiresPrescription: false,
          isFeatured: true,
          isDemo: true,
          isPublished: true,
          imageUrl: "/images/cat-nutrition.svg",
        },
        {
          slug: "demo-ors-electrolyte-pack",
          name: "Oral Rehydration Salts Sachet Pack (Demo Item)",
          brand: "AUGMED Nutrition Demo",
          category: "Nutrition & Supplements",
          description:
            "Sample catalogue item for demonstration. Ready-to-mix electrolyte sachets for routine hydration support.",
          packSize: "Pack of 5 × 21g",
          price: 110,
          stockQuantity: 40,
          reorderThreshold: 12,
          inStock: true,
          requiresPrescription: false,
          isFeatured: false,
          isDemo: true,
          isPublished: true,
          imageUrl: "/images/cat-nutrition.svg",
        },
        {
          slug: "demo-first-aid-kit",
          name: "Compact Home First Aid Kit (Demo Item)",
          brand: "AUGMED First Aid Demo",
          category: "First Aid Essentials",
          description:
            "Sample catalogue item for demonstration. Includes sterile gauze pads, adhesive bandages, antiseptic wipes, and medical tape.",
          packSize: "18-Piece Kit",
          price: 399,
          stockQuantity: 18,
          reorderThreshold: 6,
          inStock: true,
          requiresPrescription: false,
          isFeatured: true,
          isDemo: true,
          isPublished: true,
          imageUrl: "/images/cat-firstaid.svg",
        },
        {
          slug: "demo-schedule-h-antibiotic",
          name: "Prescription Medicine Example — Pharmacist Review Required (Demo Item)",
          brand: "AUGMED Rx Demo",
          category: "General Healthcare",
          description:
            "Sample prescription-only (Schedule H) catalogue entry for demonstration. Cannot be purchased directly online; requires a valid medical prescription and manual pharmacist verification.",
          packSize: "10 Tablets Strip",
          price: null,
          stockQuantity: 10,
          reorderThreshold: 5,
          inStock: true,
          requiresPrescription: true,
          isFeatured: false,
          isDemo: true,
          isPublished: true,
          imageUrl: "/images/cat-wellness.svg",
        },
      ],
    });
  }
}
