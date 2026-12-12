import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  Clock,
  HeartPulse,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Pill,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { getClinicSettings } from "@/lib/settings";
import {
  buildDirectionsUrl,
  buildWhatsAppLink,
  safeJsonParse,
} from "@/lib/clinic-utils";
import { DoctorCard } from "@/components/DoctorCard";
import { ProductCard } from "@/components/ProductCard";
import { ContactFormClient } from "@/components/ContactFormClient";

export const dynamic = "force-dynamic";

const PHARMACY_CATEGORY_CARDS = [
  {
    name: "Healthcare & Wellness",
    desc: "Everyday diagnostics, home monitors, and wellness care.",
    img: "/images/cat-wellness.svg",
  },
  {
    name: "Baby Care",
    desc: "Gentle lotions, barrier creams, and infant daily essentials.",
    img: "/images/cat-baby.svg",
  },
  {
    name: "Personal Care",
    desc: "Oral hygiene, hand sanitizers, and daily personal protection.",
    img: "/images/cat-personal.svg",
  },
  {
    name: "Diabetic Care",
    desc: "Glucose test strips, monitoring supplies, and daily care.",
    img: "/images/cat-diabetic.svg",
  },
  {
    name: "Nutrition & Supplements",
    desc: "Daily multivitamins, minerals, and hydration sachets.",
    img: "/images/cat-nutrition.svg",
  },
  {
    name: "First Aid Essentials",
    desc: "First aid kits, dressings, bandages, and antiseptic care.",
    img: "/images/cat-firstaid.svg",
  },
];

export default async function HomePage() {
  await ensureSeeded();
  const [settings, doctors, featuredProducts] = await Promise.all([
    getClinicSettings(),
    prisma.doctor.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
    prisma.product.findMany({
      where: { isArchived: false, isPublished: true, isFeatured: true },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
  ]);

  const whatsappUrl = buildWhatsAppLink(
    settings.whatsappNumber,
    "Hello AUGMED Clinic & Pharmacy, I would like to enquire about an appointment or pharmacy service."
  );
  const directionsUrl = buildDirectionsUrl(settings.address);

  return (
    <div>
      {/* B. Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-white via-brand-blush to-brand-beige py-12 sm:py-16 lg:py-20">
        <div className="container-page grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-3.5 py-1.5 text-xs font-bold text-orange-700 shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-orange-500" />
              <span>{settings.tagline} • {settings.pharmacyLabel}</span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-brand-charcoal sm:text-5xl sm:leading-[1.12]">
              Complete Healthcare,{" "}
              <span className="bg-gradient-to-r from-orange-600 to-[#E86048] bg-clip-text text-transparent">
                All in One Place
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-brand-slate sm:text-lg">
              AUGMED Clinic &amp; Pharmacy — Caring for Your Health. Consult our
              Dental and General Physician OPD doctors in Kalyanpur, Kanpur Nagar,
              and access our attached {settings.pharmacyLabel.toLowerCase()}.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link href="/book-appointment" className="btn-primary px-6 py-3.5 text-sm">
                <CalendarCheck2 className="h-4 w-4" />
                Book an Appointment
              </Link>
              <Link href="/pharmacy" className="btn-secondary px-6 py-3.5 text-sm">
                <Pill className="h-4 w-4 text-orange-600" />
                Explore Pharmacy
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-3">
              <div className="rounded-xl border border-brand-sand bg-white/90 p-3">
                <p className="text-[11px] font-bold uppercase tracking-wide text-orange-600">
                  Morning OPD
                </p>
                <p className="mt-0.5 text-xs font-bold text-brand-charcoal">
                  {settings.morningOpdHours}
                </p>
              </div>
              <div className="rounded-xl border border-brand-sand bg-white/90 p-3">
                <p className="text-[11px] font-bold uppercase tracking-wide text-orange-600">
                  Evening OPD
                </p>
                <p className="mt-0.5 text-xs font-bold text-brand-charcoal">
                  {settings.eveningOpdHours}
                </p>
              </div>
              <div className="col-span-2 rounded-xl border border-brand-sand bg-white/90 p-3 sm:col-span-1">
                <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-700">
                  Pharmacy
                </p>
                <p className="mt-0.5 text-xs font-bold text-brand-charcoal">
                  {settings.pharmacyLabel}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-brand-sand bg-white p-2 shadow-soft">
              <img
                src="/images/hero-clinic.svg"
                alt="AUGMED Clinic and 24x7 Pharmacy Reception"
                className="aspect-[16/11] w-full rounded-2xl object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* C. Quick Contact */}
      <section className="border-y border-brand-sand bg-white py-5">
        <div className="container-page grid grid-cols-2 gap-3 lg:grid-cols-4">
          <a
            href={`tel:${settings.phone}`}
            className="flex items-center gap-3 rounded-2xl border border-brand-sand bg-brand-beige/60 p-3.5 transition hover:border-orange-300 hover:bg-orange-50"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-600 text-white">
              <Phone className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-brand-charcoal">Call Now</p>
              <p className="text-xs font-semibold text-orange-700">{settings.phone}</p>
            </div>
          </a>

          <a
            href={`mailto:${settings.email}`}
            className="flex items-center gap-3 rounded-2xl border border-brand-sand bg-brand-beige/60 p-3.5 transition hover:border-orange-300 hover:bg-orange-50"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E86048] text-white">
              <Mail className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold text-brand-charcoal">Email Us</p>
              <p className="truncate text-xs font-semibold text-brand-slate">
                {settings.email}
              </p>
            </div>
          </a>

          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-2xl border border-brand-sand bg-brand-beige/60 p-3.5 transition hover:border-orange-300 hover:bg-orange-50"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-charcoal text-white">
              <Navigation className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-brand-charcoal">Get Directions</p>
              <p className="text-xs text-brand-slate">Kalyanpur, Kanpur</p>
            </div>
          </a>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-3.5 transition hover:border-emerald-300 hover:bg-emerald-100/70"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <MessageCircle className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-emerald-950">WhatsApp Clinic</p>
              <p className="text-xs font-semibold text-emerald-700">
                Message {settings.phone}
              </p>
            </div>
          </a>
        </div>
      </section>

      {/* D. Doctor Section */}
      <section className="bg-white py-14 sm:py-18">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
                Medical Team
              </span>
              <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-brand-charcoal sm:text-3xl">
                Our Doctors
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-brand-slate">
                Dedicated Dental OPD and General Physician OPD consultations at
                AUGMED Clinic &amp; Pharmacy.
              </p>
            </div>
            <Link
              href="/doctors"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-orange-600 hover:text-orange-700"
            >
              View All Doctors <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doc) => (
              <DoctorCard
                key={doc.id}
                doctor={{
                  ...doc,
                  availableDays: safeJsonParse<string[]>(doc.availableDays, []),
                }}
                morningHours={settings.morningOpdHours}
                eveningHours={settings.eveningOpdHours}
              />
            ))}
          </div>
        </div>
      </section>

      {/* E. OPD Schedule */}
      <section className="bg-brand-beige py-14 sm:py-16">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
              Clinic Hours
            </span>
            <h2 className="mt-1.5 text-2xl font-extrabold text-brand-charcoal sm:text-3xl">
              OPD Consultation Schedule
            </h2>
            <p className="mt-2 text-sm text-brand-slate">
              Morning and evening OPD sessions across Dental and General Physician
              departments. Date-specific slots are shown live during booking.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="card-surface overflow-hidden p-6 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-700">
                    <Stethoscope className="h-3.5 w-3.5" />
                    Dental OPD
                  </span>
                  <h3 className="mt-3 text-xl font-extrabold text-brand-charcoal">
                    Dental Consultation &amp; Care
                  </h3>
                  <p className="mt-1 text-sm text-brand-slate">
                    Dr. Vidyotama Singh (BDS, MIDS) &amp; Dr. Shaifali Gupta (BDS, MIDS)
                  </p>
                </div>
                <img
                  src="/images/dental-opd.svg"
                  alt="Dental OPD"
                  className="hidden h-20 w-28 rounded-xl object-cover sm:block"
                />
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-brand-beige p-3.5">
                  <p className="text-xs font-bold text-orange-700">Morning Session</p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-extrabold text-brand-charcoal">
                    <Clock className="h-4 w-4 text-orange-600" />
                    {settings.morningOpdHours}
                  </p>
                </div>
                <div className="rounded-xl bg-brand-beige p-3.5">
                  <p className="text-xs font-bold text-orange-700">Evening Session</p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-extrabold text-brand-charcoal">
                    <Clock className="h-4 w-4 text-orange-600" />
                    {settings.eveningOpdHours}
                  </p>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/dental-opd" className="btn-secondary text-xs">
                  Explore Dental OPD
                </Link>
                <Link href="/book-appointment" className="btn-primary text-xs">
                  Book Dental Slot
                </Link>
              </div>
            </div>

            <div className="card-surface overflow-hidden p-6 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-700">
                    <HeartPulse className="h-3.5 w-3.5" />
                    General Physician OPD
                  </span>
                  <h3 className="mt-3 text-xl font-extrabold text-brand-charcoal">
                    General Physician Consultation
                  </h3>
                  <p className="mt-1 text-sm text-brand-slate">
                    Dr. Irfan Hussain — MBBS, MD (Anaesthesia &amp; Critical Care)
                  </p>
                </div>
                <img
                  src="/images/physician-opd.svg"
                  alt="General Physician OPD"
                  className="hidden h-20 w-28 rounded-xl object-cover sm:block"
                />
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-brand-beige p-3.5">
                  <p className="text-xs font-bold text-orange-700">Morning Session</p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-extrabold text-brand-charcoal">
                    <Clock className="h-4 w-4 text-orange-600" />
                    {settings.morningOpdHours}
                  </p>
                </div>
                <div className="rounded-xl bg-brand-beige p-3.5">
                  <p className="text-xs font-bold text-orange-700">Evening Session</p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-extrabold text-brand-charcoal">
                    <Clock className="h-4 w-4 text-orange-600" />
                    {settings.eveningOpdHours}
                  </p>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/general-physician-opd" className="btn-secondary text-xs">
                  Explore Physician OPD
                </Link>
                <Link href="/book-appointment" className="btn-primary text-xs">
                  Book Physician Slot
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* F. Pharmacy Categories */}
      <section className="bg-white py-14 sm:py-16">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
                {settings.pharmacyLabel}
              </span>
              <h2 className="mt-1.5 text-2xl font-extrabold text-brand-charcoal sm:text-3xl">
                Pharmacy &amp; Healthcare Categories
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-brand-slate">
                Browse daily healthcare, baby care, personal care, diabetic
                care, nutrition supplements, and first aid essentials.
              </p>
            </div>
            <Link
              href="/pharmacy"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-orange-600 hover:text-orange-700"
            >
              Open Pharmacy Storefront <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PHARMACY_CATEGORY_CARDS.map((cat) => (
              <Link
                key={cat.name}
                href={`/pharmacy?category=${encodeURIComponent(cat.name)}`}
                className="card-surface group flex items-center gap-4 p-4 hover:border-orange-300 hover:shadow-soft"
              >
                <img
                  src={cat.img}
                  alt={cat.name}
                  className="h-20 w-24 shrink-0 rounded-xl object-cover"
                />
                <div>
                  <h3 className="text-base font-bold text-brand-charcoal group-hover:text-orange-600">
                    {cat.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-brand-slate">
                    {cat.desc}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* G. Featured Products */}
      <section className="bg-brand-beige py-14 sm:py-16">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
                Healthcare Catalogue
              </span>
              <h2 className="mt-1.5 text-2xl font-extrabold text-brand-charcoal sm:text-3xl">
                Featured Pharmacy Products
              </h2>
              <p className="mt-2 text-xs text-brand-slate">
                Sample catalogue items marked as &ldquo;Demo Item&rdquo; are provided
                for demonstration until clinic inventory is finalized in admin.
              </p>
            </div>
            <Link
              href="/healthcare-products"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-orange-600 hover:text-orange-700"
            >
              View All Products <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onlineSalesEnabled={settings.onlineSalesEnabled}
              />
            ))}
          </div>
        </div>
      </section>

      {/* H. Why Choose AUGMED (Strict factual claims only) */}
      <section className="bg-white py-14 sm:py-16">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
              Care Designed Around Convenience
            </span>
            <h2 className="mt-1.5 text-2xl font-extrabold text-brand-charcoal sm:text-3xl">
              Why Choose AUGMED
            </h2>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ShieldCheck,
                title: "Clinic & Pharmacy in One Location",
                desc: "Access Dental OPD, General Physician OPD, and pharmacy services together at Kalyanpur, Kanpur Nagar.",
              },
              {
                icon: CalendarCheck2,
                title: "Convenient Appointment Booking",
                desc: "Choose your doctor, pick an available date and session slot, and receive a unique booking reference.",
              },
              {
                icon: Pill,
                title: "Healthcare Product Catalogue",
                desc: "Browse healthcare essentials, wellness products, diabetic care, baby care, and first aid supplies.",
              },
              {
                icon: MapPin,
                title: "Easy Contact & Directions",
                desc: "Direct phone helpline, email support, WhatsApp messaging, and clear directions near Brahmadev Chauraha.",
              },
            ].map((item) => (
              <div key={item.title} className="card-surface p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-brand-charcoal">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-slate">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* I. Contact Section */}
      <section className="bg-brand-beige py-14 sm:py-16" id="contact">
        <div className="container-page grid gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
              Visit or Reach Out
            </span>
            <h2 className="text-2xl font-extrabold text-brand-charcoal sm:text-3xl">
              Contact AUGMED Clinic &amp; Pharmacy
            </h2>
            <p className="text-sm leading-relaxed text-brand-slate">
              Have a question about OPD consultations, pharmacy availability, or
              healthcare products? Reach us by phone, WhatsApp, or send a message.
            </p>

            <div className="card-surface space-y-4 p-5">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" />
                <div>
                  <p className="text-xs font-bold uppercase text-brand-slate">
                    Clinic Address
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-brand-charcoal">
                    {settings.address}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" />
                <div>
                  <p className="text-xs font-bold uppercase text-brand-slate">
                    Phone / WhatsApp
                  </p>
                  <a
                    href={`tel:${settings.phone}`}
                    className="mt-0.5 block text-sm font-bold text-orange-700 hover:underline"
                  >
                    {settings.phone}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" />
                <div>
                  <p className="text-xs font-bold uppercase text-brand-slate">
                    Email
                  </p>
                  <a
                    href={`mailto:${settings.email}`}
                    className="mt-0.5 block text-sm font-semibold text-brand-charcoal hover:text-orange-600"
                  >
                    {settings.email}
                  </a>
                </div>
              </div>
              <div className="pt-1 flex flex-wrap gap-2.5">
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary py-2 text-xs"
                >
                  <Navigation className="h-3.5 w-3.5 text-orange-600" />
                  Open in Google Maps
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Chat on WhatsApp
                </a>
              </div>
            </div>
          </div>

          <div className="card-surface p-6 sm:p-8 lg:col-span-7">
            <h3 className="mb-4 text-lg font-extrabold text-brand-charcoal">
              Send Us a Message
            </h3>
            <ContactFormClient />
          </div>
        </div>
      </section>
    </div>
  );
}
