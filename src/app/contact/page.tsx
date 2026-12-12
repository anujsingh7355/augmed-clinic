import { Mail, MapPin, MessageCircle, Navigation, Phone, Clock } from "lucide-react";
import { getClinicSettings } from "@/lib/settings";
import { buildDirectionsUrl, buildWhatsAppLink } from "@/lib/clinic-utils";
import { ContactFormClient } from "@/components/ContactFormClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contact Us",
  description:
    "Contact AUGMED Clinic & Pharmacy in Kalyanpur, Kanpur Nagar. Phone: 9555387695, Email: contact@augmed.health.",
};

export default async function ContactPage() {
  const settings = await getClinicSettings();
  const directionsUrl = buildDirectionsUrl(settings.address);
  const whatsappUrl = buildWhatsAppLink(
    settings.whatsappNumber,
    "Hello AUGMED Clinic & Pharmacy, I would like to get in touch."
  );

  return (
    <div className="bg-brand-beige/40 py-12 sm:py-16">
      <div className="container-page">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
            Get in Touch
          </span>
          <h1 className="mt-1.5 text-3xl font-extrabold text-brand-charcoal sm:text-4xl">
            Contact Us
          </h1>
          <p className="mt-2 text-sm text-brand-slate sm:text-base">
            Visit {settings.businessName} near Brahmadev Chauraha, Kalyanpur,
            Kanpur Nagar, or reach out using the contact options below.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <div className="card-surface space-y-5 p-6">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" />
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wide text-brand-slate">
                    Address
                  </h2>
                  <p className="mt-1 text-sm font-semibold text-brand-charcoal">
                    {settings.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" />
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wide text-brand-slate">
                    Phone
                  </h2>
                  <a
                    href={`tel:${settings.phone}`}
                    className="mt-1 block text-sm font-bold text-orange-700 hover:underline"
                  >
                    {settings.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" />
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wide text-brand-slate">
                    Email
                  </h2>
                  <a
                    href={`mailto:${settings.email}`}
                    className="mt-1 block text-sm font-semibold text-brand-charcoal hover:text-orange-600"
                  >
                    {settings.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" />
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wide text-brand-slate">
                    Clinic &amp; Pharmacy Hours
                  </h2>
                  <p className="mt-1 text-xs text-brand-charcoal">
                    <strong>OPD Morning:</strong> {settings.morningOpdHours}
                  </p>
                  <p className="mt-0.5 text-xs text-brand-charcoal">
                    <strong>OPD Evening:</strong> {settings.eveningOpdHours}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-emerald-700">
                    {settings.pharmacyLabel}: {settings.pharmacyHours}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <a href={`tel:${settings.phone}`} className="btn-primary py-2 text-xs">
                  <Phone className="h-3.5 w-3.5" />
                  Call Now
                </a>
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary py-2 text-xs"
                >
                  <Navigation className="h-3.5 w-3.5 text-orange-600" />
                  Directions
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp
                </a>
              </div>
            </div>

            {/* Map Embed / Directions Card */}
            <div className="card-surface overflow-hidden">
              <iframe
                title="AUGMED Clinic & Pharmacy Location Map"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(
                  settings.address
                )}&output=embed`}
                className="h-60 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          <div className="card-surface p-6 sm:p-8 lg:col-span-7">
            <h2 className="mb-2 text-xl font-extrabold text-brand-charcoal">
              Send an Enquiry
            </h2>
            <p className="mb-6 text-sm text-brand-slate">
              Submit your question and our clinic or pharmacy desk will respond
              promptly.
            </p>
            <ContactFormClient />
          </div>
        </div>
      </div>
    </div>
  );
}
