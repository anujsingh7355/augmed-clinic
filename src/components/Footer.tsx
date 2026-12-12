"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import type { ClinicSettingsDTO } from "@/lib/settings";
import { buildDirectionsUrl } from "@/lib/clinic-utils";

export function Footer({ settings }: { settings: ClinicSettingsDTO }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="border-t border-brand-sand bg-brand-charcoal text-slate-200">
      <div className="container-page py-12 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand & Address */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/images/augmed-logo.svg"
                alt="AUGMED Logo"
                width={42}
                height={42}
                className="h-10 w-10 rounded-xl"
              />
              <div>
                <h3 className="text-lg font-extrabold text-white">
                  {settings.businessName}
                </h3>
                <p className="text-xs font-medium text-orange-300">
                  {settings.tagline}
                </p>
              </div>
            </div>
            <p className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-300">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
              <span>{settings.address}</span>
            </p>
            <div className="space-y-1.5 text-sm">
              <a
                href={`tel:${settings.phone}`}
                className="flex items-center gap-2 text-slate-200 transition hover:text-orange-300"
              >
                <Phone className="h-4 w-4 text-orange-400" />
                <span>{settings.phone}</span>
              </a>
              <a
                href={`mailto:${settings.email}`}
                className="flex items-center gap-2 text-slate-200 transition hover:text-orange-300"
              >
                <Mail className="h-4 w-4 text-orange-400" />
                <span>{settings.email}</span>
              </a>
            </div>
            <a
              href={buildDirectionsUrl(settings.address)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-300 hover:text-orange-200"
            >
              Get Clinic Directions →
            </a>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <Link href="/" className="hover:text-orange-300">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-orange-300">
                  About AUGMED
                </Link>
              </li>
              <li>
                <Link href="/doctors" className="hover:text-orange-300">
                  Our Doctors
                </Link>
              </li>
              <li>
                <Link href="/dental-opd" className="hover:text-orange-300">
                  Dental OPD
                </Link>
              </li>
              <li>
                <Link href="/general-physician-opd" className="hover:text-orange-300">
                  General Physician OPD
                </Link>
              </li>
              <li>
                <Link href="/book-appointment" className="hover:text-orange-300">
                  Book Appointment
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-orange-300">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* OPD & Pharmacy Schedule */}
          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
              OPD &amp; Pharmacy Timings
            </h4>
            <div className="space-y-3 text-sm text-slate-300">
              <div className="rounded-xl bg-white/5 p-3">
                <p className="font-semibold text-white">Dental &amp; Physician OPD</p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-300">
                  <Clock className="h-3.5 w-3.5 text-orange-400" />
                  Morning: {settings.morningOpdHours}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-300">
                  <Clock className="h-3.5 w-3.5 text-orange-400" />
                  Evening: {settings.eveningOpdHours}
                </p>
              </div>
              <div className="rounded-xl bg-white/5 p-3">
                <p className="font-semibold text-orange-300">
                  {settings.pharmacyLabel}
                </p>
                <p className="mt-1 text-xs text-slate-300">{settings.pharmacyHours}</p>
                <Link
                  href="/pharmacy"
                  className="mt-2 inline-block text-xs font-semibold text-orange-300 hover:underline"
                >
                  Browse Pharmacy Catalogue →
                </Link>
              </div>
            </div>
          </div>

          {/* Policies & Support */}
          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
              Policies &amp; Support
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <Link href="/faq" className="hover:text-orange-300">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-orange-300">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-and-conditions" className="hover:text-orange-300">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link
                  href="/pharmacy-delivery-return-policy"
                  className="hover:text-orange-300"
                >
                  Pharmacy Delivery &amp; Return Policy
                </Link>
              </li>
              <li>
                <Link href="/orders" className="hover:text-orange-300">
                  Track Pharmacy Order
                </Link>
              </li>
              <li className="pt-2">
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-orange-300"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Staff / Admin Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.businessName}. All rights reserved.
          </p>
          <p>
            Domain: {settings.website} • Kalyanpur, Kanpur Nagar, Uttar Pradesh
          </p>
        </div>
      </div>
    </footer>
  );
}
