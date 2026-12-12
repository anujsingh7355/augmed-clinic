import { getClinicSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Terms and Conditions",
};

export default async function TermsPage() {
  const settings = await getClinicSettings();

  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="container-page max-w-3xl space-y-6">
        <h1 className="text-3xl font-extrabold text-brand-charcoal">
          Terms and Conditions
        </h1>
        <p className="text-sm text-brand-slate">
          {settings.businessName} • {settings.address}
        </p>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-brand-charcoal">
            1. Appointments &amp; OPD Consultations
          </h2>
          <p className="text-sm leading-relaxed text-brand-slate">
            Online appointment requests are subject to doctor availability and
            clinic confirmation unless automatic confirmation is enabled by the
            clinic. Please arrive 10 minutes prior to your scheduled slot. In
            emergencies, please contact the clinic directly by phone at{" "}
            {settings.phone}.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-brand-charcoal">
            2. Medical Disclaimer
          </h2>
          <p className="text-sm leading-relaxed text-brand-slate">
            Website content and product catalogue descriptions are provided for
            general informational purposes only and do not substitute an
            in-person consultation with a qualified doctor or pharmacist.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-brand-charcoal">
            3. Pharmacy &amp; Prescription Medicines
          </h2>
          <p className="text-sm leading-relaxed text-brand-slate">
            Prescription-required medicines are dispensed strictly against a
            valid medical prescription reviewed and approved by a licensed
            pharmacist in accordance with applicable Indian laws.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-brand-charcoal">
            4. Pricing &amp; Availability
          </h2>
          <p className="text-sm leading-relaxed text-brand-slate">
            Product prices, stock status, and delivery charges are maintained by
            clinic administrators and calculated authoritatively on the server at
            checkout. Items marked as Demo Item are sample placeholders pending
            clinic inventory confirmation.
          </p>
        </section>
      </div>
    </div>
  );
}
