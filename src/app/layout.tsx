import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getClinicSettings } from "@/lib/settings";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "AUGMED Clinic & Pharmacy — Your Health, Our Priority",
    template: "%s | AUGMED Clinic & Pharmacy",
  },
  description:
    "AUGMED Clinic & Pharmacy in Kalyanpur, Kanpur Nagar. Dental OPD, General Physician OPD, and 24×7 Pharmacy with online appointment booking and healthcare products.",
  keywords: [
    "AUGMED Clinic",
    "AUGMED Pharmacy",
    "Kanpur Clinic",
    "Dental OPD Kalyanpur",
    "General Physician Kanpur",
    "24x7 Pharmacy Kanpur",
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getClinicSettings();

  return (
    <html lang="en" className={jakarta.variable}>
      <body className="min-h-screen flex flex-col bg-white text-brand-charcoal antialiased">
        <CartProvider>
          <AnnouncementBar
            enabled={settings.announcementEnabled}
            text={settings.announcementText}
            phone={settings.phone}
          />
          <Navbar businessName={settings.businessName} phone={settings.phone} />
          <main className="flex-1">{children}</main>
          <Footer settings={settings} />
        </CartProvider>
      </body>
    </html>
  );
}
