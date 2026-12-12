import Link from "next/link";
import { ArrowRight, HeartPulse, Pill } from "lucide-react";
import { prisma } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { getClinicSettings } from "@/lib/settings";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Health and Wellness",
  description:
    "Explore Healthcare & Wellness, Nutrition & Supplements, Diabetic Care, Baby Care, Personal Care, and First Aid at AUGMED.",
};

export default async function HealthWellnessPage() {
  await ensureSeeded();
  const [settings, products] = await Promise.all([
    getClinicSettings(),
    prisma.product.findMany({
      where: {
        isArchived: false,
        isPublished: true,
        category: {
          in: [
            "Healthcare & Wellness",
            "Nutrition & Supplements",
            "Diabetic Care",
            "Personal Care",
          ],
        },
      },
      take: 8,
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="py-12 sm:py-16">
      <div className="container-page">
        <div className="rounded-3xl bg-brand-beige p-8 sm:p-12">
          <div className="max-w-2xl space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-orange-700">
              <HeartPulse className="h-3.5 w-3.5" />
              AUGMED Wellness Care
            </span>
            <h1 className="text-3xl font-extrabold text-brand-charcoal sm:text-4xl">
              Health &amp; Wellness
            </h1>
            <p className="text-sm leading-relaxed text-brand-slate sm:text-base">
              Everyday home monitoring devices, diabetic care supplies, daily
              nutrition supplements, and personal hygiene essentials available at
              AUGMED Clinic &amp; Pharmacy.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/pharmacy" className="btn-primary text-xs">
                <Pill className="h-4 w-4" />
                Browse Full Pharmacy
              </Link>
              <Link href="/book-appointment" className="btn-secondary text-xs">
                Consult a Doctor
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-brand-charcoal">
              Wellness &amp; Daily Care Products
            </h2>
            <p className="mt-1 text-xs text-brand-slate">
              Demo items are clearly labeled until clinic inventory is approved in admin.
            </p>
          </div>
          <Link
            href="/healthcare-products"
            className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 hover:underline"
          >
            View All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onlineSalesEnabled={settings.onlineSalesEnabled}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
