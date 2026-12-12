import { getClinicSettings } from "@/lib/settings";
import { CheckoutClient } from "@/components/CheckoutClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Checkout",
};

export default async function CheckoutPage() {
  const settings = await getClinicSettings();

  return (
    <div className="bg-brand-beige/40 py-12 sm:py-16">
      <div className="container-page">
        <h1 className="mb-8 text-3xl font-extrabold text-brand-charcoal">
          Pharmacy Checkout
        </h1>
        <CheckoutClient settings={settings} />
      </div>
    </div>
  );
}
