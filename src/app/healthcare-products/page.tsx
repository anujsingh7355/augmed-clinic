import { prisma } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { getClinicSettings } from "@/lib/settings";
import { PharmacyCatalogClient } from "@/components/PharmacyCatalogClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Healthcare Products",
  description:
    "Browse healthcare products, wellness devices, diabetic supplies, nutrition, and first aid essentials at AUGMED Clinic & Pharmacy.",
};

export default async function HealthcareProductsPage() {
  await ensureSeeded();
  const [settings, products] = await Promise.all([
    getClinicSettings(),
    prisma.product.findMany({
      where: { isArchived: false, isPublished: true },
      orderBy: [{ isFeatured: "desc" }, { name: "asc" }],
    }),
  ]);

  return (
    <div className="bg-brand-beige/40 py-12 sm:py-16">
      <div className="container-page">
        <div className="mb-8 max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
            AUGMED Catalogue
          </span>
          <h1 className="mt-1.5 text-3xl font-extrabold text-brand-charcoal sm:text-4xl">
            Healthcare Products
          </h1>
          <p className="mt-2 text-sm text-brand-slate">
            Search, filter by category, or sort by price. Sample items marked
            &ldquo;Demo Item&rdquo; are shown for catalogue preview until clinic
            inventory is updated by admin.
          </p>
        </div>

        <PharmacyCatalogClient
          products={products}
          onlineSalesEnabled={settings.onlineSalesEnabled}
          clinicPhone={settings.phone}
        />
      </div>
    </div>
  );
}
