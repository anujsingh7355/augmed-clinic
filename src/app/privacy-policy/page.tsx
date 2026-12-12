import { getClinicSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Privacy Policy",
};

export default async function PrivacyPolicyPage() {
  const settings = await getClinicSettings();

  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="container-page max-w-3xl space-y-6">
        <h1 className="text-3xl font-extrabold text-brand-charcoal">
          Privacy Policy
        </h1>
        <p className="text-sm text-brand-slate">
          Applies to {settings.businessName} ({settings.website})
        </p>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-brand-charcoal">
            1. Information We Collect
          </h2>
          <p className="text-sm leading-relaxed text-brand-slate">
            When you book an appointment, submit an enquiry, or place a pharmacy
            order, we collect only the information necessary to provide clinic
            and pharmacy services: your name, mobile number, optional email
            address, delivery address (for home delivery orders), and optional
            appointment reason or prescription uploaded for pharmacist review.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-brand-charcoal">
            2. How Information Is Used
          </h2>
          <p className="text-sm leading-relaxed text-brand-slate">
            Your contact and booking details are used exclusively to schedule OPD
            consultations, verify appointment changes or cancellations, process
            pharmacy orders, and respond to enquiries. Appointment details are
            accessible only to authorized clinic staff and verified patients via
            reference code, phone number, and verification PIN.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-brand-charcoal">
            3. Payment Security
          </h2>
          <p className="text-sm leading-relaxed text-brand-slate">
            {settings.businessName} does not collect or store credit/debit card
            numbers or CVV codes. Online payments are processed via supported
            payment gateways and verified server-side.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-brand-charcoal">
            4. Contact for Privacy Requests
          </h2>
          <p className="text-sm leading-relaxed text-brand-slate">
            For data correction or deletion requests, contact us at{" "}
            <strong>{settings.email}</strong> or call{" "}
            <strong>{settings.phone}</strong>. Address: {settings.address}.
          </p>
        </section>
      </div>
    </div>
  );
}
