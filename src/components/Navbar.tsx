"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Menu,
  Phone,
  ShoppingCart,
  User,
  X,
} from "lucide-react";
import { useCart } from "./CartProvider";

interface NavbarProps {
  businessName: string;
  phone: string;
}

export function Navbar({ businessName, phone }: NavbarProps) {
  const pathname = usePathname();
  const { itemCount } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);

  if (pathname.startsWith("/admin")) {
    return null;
  }

  const navLinkClass = (href: string) =>
    `text-sm font-medium transition-colors ${
      pathname === href
        ? "text-orange-600 font-semibold"
        : "text-brand-charcoal hover:text-orange-600"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-brand-sand bg-white/95 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0" title={businessName}>
          <img
            src="/images/augmed-logo.svg"
            alt={`${businessName} Logo`}
            width={40}
            height={40}
            className="h-10 w-10 rounded-xl object-contain"
          />
          <div className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight text-brand-charcoal">
              {businessName.split(" ")[0] || "AUGMED"}
            </span>
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-orange-600">
              {businessName.split(" ").slice(1).join(" ") || "Clinic & Pharmacy"}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
          <Link href="/" className={navLinkClass("/")}>
            Home
          </Link>
          <Link href="/doctors" className={navLinkClass("/doctors")}>
            Doctors
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setServicesOpen(true)}
            onMouseLeave={() => setServicesOpen(false)}
          >
            <button
              type="button"
              onClick={() => setServicesOpen((v) => !v)}
              className="inline-flex items-center gap-1 text-sm font-medium text-brand-charcoal transition-colors hover:text-orange-600"
              aria-expanded={servicesOpen}
            >
              <span>Services</span>
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </button>
            {servicesOpen && (
              <div className="absolute left-0 top-full w-60 pt-2">
                <div className="rounded-2xl border border-brand-sand bg-white p-2 shadow-soft">
                  <Link
                    href="/dental-opd"
                    onClick={() => setServicesOpen(false)}
                    className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-brand-charcoal hover:bg-brand-beige hover:text-orange-600"
                  >
                    Dental OPD
                  </Link>
                  <Link
                    href="/general-physician-opd"
                    onClick={() => setServicesOpen(false)}
                    className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-brand-charcoal hover:bg-brand-beige hover:text-orange-600"
                  >
                    General Physician OPD
                  </Link>
                  <Link
                    href="/health-wellness"
                    onClick={() => setServicesOpen(false)}
                    className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-brand-charcoal hover:bg-brand-beige hover:text-orange-600"
                  >
                    Health &amp; Wellness
                  </Link>
                  <Link
                    href="/healthcare-products"
                    onClick={() => setServicesOpen(false)}
                    className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-brand-charcoal hover:bg-brand-beige hover:text-orange-600"
                  >
                    Healthcare Products
                  </Link>
                </div>
              </div>
            )}
          </div>

          <Link href="/pharmacy" className={navLinkClass("/pharmacy")}>
            Pharmacy
          </Link>
          <Link href="/about" className={navLinkClass("/about")}>
            About Us
          </Link>
          <Link href="/contact" className={navLinkClass("/contact")}>
            Contact
          </Link>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          <Link
            href="/orders"
            className="hidden items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-brand-slate transition hover:bg-brand-beige hover:text-brand-charcoal sm:inline-flex"
            title="Track Orders & Account"
          >
            <User className="h-4 w-4" aria-hidden="true" />
            <span className="hidden xl:inline">Orders</span>
          </Link>

          <Link
            href="/cart"
            aria-label="Shopping Cart"
            className="relative inline-flex items-center justify-center rounded-xl border border-brand-sand bg-brand-beige/60 p-2.5 text-brand-charcoal transition hover:border-orange-300 hover:bg-orange-50"
          >
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            {itemCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-600 px-1 text-[11px] font-bold text-white">
                {itemCount}
              </span>
            )}
          </Link>

          <a
            href={`tel:${phone}`}
            className="hidden items-center gap-1.5 rounded-xl border border-orange-200 bg-orange-50 px-3 py-2 text-xs font-bold text-orange-700 transition hover:bg-orange-100 md:inline-flex"
          >
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{phone}</span>
          </a>

          <Link
            href="/book-appointment"
            className="hidden rounded-xl bg-gradient-to-r from-orange-500 to-[#E86048] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:brightness-105 sm:inline-flex"
          >
            Book Appointment
          </Link>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex items-center justify-center rounded-xl border border-brand-sand p-2 text-brand-charcoal lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-brand-sand bg-white px-4 pb-5 pt-3 lg:hidden">
          <div className="flex flex-col space-y-1">
            {[
              { href: "/", label: "Home" },
              { href: "/doctors", label: "Our Doctors" },
              { href: "/dental-opd", label: "Dental OPD" },
              { href: "/general-physician-opd", label: "General Physician OPD" },
              { href: "/pharmacy", label: "24×7 Pharmacy" },
              { href: "/healthcare-products", label: "Healthcare Products" },
              { href: "/health-wellness", label: "Health & Wellness" },
              { href: "/about", label: "About Us" },
              { href: "/faq", label: "FAQ" },
              { href: "/orders", label: "Track Order / Account" },
              { href: "/contact", label: "Contact Us" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-xl px-3 py-2.5 text-sm font-medium ${
                  pathname === item.href
                    ? "bg-orange-50 font-semibold text-orange-700"
                    : "text-brand-charcoal hover:bg-brand-beige"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <a
              href={`tel:${phone}`}
              className="btn-secondary py-2.5 text-xs"
            >
              <Phone className="h-4 w-4 text-orange-600" />
              Call {phone}
            </a>
            <Link
              href="/book-appointment"
              onClick={() => setMobileOpen(false)}
              className="btn-primary py-2.5 text-xs"
            >
              Book Appointment
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
