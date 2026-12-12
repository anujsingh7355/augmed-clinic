import { getClinicSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Pharmacy Delivery and Return Policy",
};

export default async function PharmacyPolicyPage() {
  const settings = await getClinicSettings();

  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="container-page max-w-3xl space-y-6">
        <h1 className="text-3xl font-extrabold text-brand-charcoal">
          Pharmacy Delivery &amp; Return Policy
        </h1>
        <p className="text-sm text-brand-slate">
          {settings.businessName} • {settings.pharmacyLabel}
        </p>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-brand-charcoal">
            1. Pickup &amp; Local Delivery
          </h2>
          <p className="text-sm leading-relaxed text-brand-slate">
            Customers may choose Store Pickup at {settings.address} (with Pay at
            Store when enabled) or Home Delivery within our local service area.
            Standard delivery fee is ₹{settings.deliveryFee} and orders of ₹
            {settings.freeDeliveryThreshold} or above qualify for free delivery
            (subject to admin configuration).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-brand-charcoal">
            2. Prescription Verification
          </h2>
          <p className="text-sm leading-relaxed text-brand-slate">
            Orders containing prescription-only items require a valid uploaded
            prescription that has been manually verified and approved by our
            pharmacist prior to dispatch or pickup.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-brand-charcoal">
            3. Returns &amp; Damaged Items
          </h2>
          <p className="text-sm leading-relaxed text-brand-slate">
            For hygiene and patient safety, opened, temperature-sensitive, or
            partially used healthcare and pharmacy items cannot be returned
            unless delivered damaged, expired, or incorrect. Please inspect your
            order at pickup or delivery and contact us within 24 hours at{" "}
            <strong>{settings.phone}</strong> or <strong>{settings.email}</strong>.
          </p>
        </section>
      </div>
    </div>
  );
}
