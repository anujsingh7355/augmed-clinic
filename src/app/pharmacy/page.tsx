import Link from "next/link";
import { Clock, FileCheck2, Phone, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { getClinicSettings } from "@/lib/settings";
import { PharmacyCatalogClient } from "@/components/PharmacyCatalogClient";
import { PrescriptionUploadForm } from "@/components/PrescriptionUploadForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Pharmacy",
  description:
    "AUGMED 24×7 Pharmacy in Kalyanpur, Kanpur. Browse healthcare & wellness, baby care, diabetic care, nutrition, and first aid essentials.",
};

export default async function PharmacyPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  await ensureSeeded();
  const params = await searchParams;
  const [settings, products] = await Promise.all([
    getClinicSettings(),
    prisma.product.findMany({
      where: { isArchived: false, isPublished: true },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    }),
  ]);

  return (
    <div>
      {/* Pharmacy Banner */}
      <section className="bg-brand-beige py-12">
        <div className="container-page grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-orange-700 shadow-sm">
              <Clock className="h-3.5 w-3.5" />
              {settings.pharmacyLabel} • {settings.pharmacyHours}
            </span>
            <h1 className="text-3xl font-extrabold text-brand-charcoal sm:text-4xl">
              AUGMED Pharmacy Storefront
            </h1>
            <p className="text-sm leading-relaxed text-brand-slate sm:text-base">
              Browse healthcare products, diabetic care, baby care, personal
              care, supplements, and first aid essentials. Items labeled{" "}
              <strong>Demo Item</strong> are sample placeholders until clinic
              inventory is published by admin.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#prescription-upload" className="btn-primary text-xs">
                <FileCheck2 className="h-4 w-4" />
                Submit Prescription for Review
              </a>
              <a href={`tel:${settings.phone}`} className="btn-secondary text-xs">
                <Phone className="h-4 w-4 text-orange-600" />
                Pharmacist Desk: {settings.phone}
              </a>
              <Link href="/pharmacy-delivery-return-policy" className="btn-secondary text-xs">
                Delivery &amp; Return Policy
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5">
            <img
              src="/images/pharmacy-store.svg"
              alt="AUGMED 24x7 Pharmacy"
              className="aspect-[16/10] w-full rounded-3xl border border-brand-sand bg-white object-cover shadow-soft"
            />
          </div>
        </div>
      </section>

      {/* Catalog */}
      <section className="bg-white py-12">
        <div className="container-page">
          <PharmacyCatalogClient
            products={products}
            initialCategory={params.category || "All"}
            onlineSalesEnabled={settings.onlineSalesEnabled}
            clinicPhone={settings.phone}
          />
        </div>
      </section>

      {/* Prescription Submission Section */}
      <section id="prescription-upload" className="bg-brand-beige py-12">
        <div className="container-page grid gap-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-orange-600">
              <ShieldCheck className="h-4 w-4" />
              Regulated Medicine Compliance
            </span>
            <h2 className="text-2xl font-extrabold text-brand-charcoal">
              Prescription Submission &amp; Pharmacist Review
            </h2>
            <p className="text-sm leading-relaxed text-brand-slate">
              Under applicable Indian pharmacy regulations, prescription-only
              medicines cannot be dispensed without a valid medical prescription
              and manual pharmacist approval. Upload your prescription here and
              our pharmacist will review it before confirming availability.
            </p>
          </div>
          <div className="card-surface p-6 lg:col-span-7">
            <PrescriptionUploadForm />
          </div>
        </div>
      </section>
    </div>
  );
}
