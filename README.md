# AUGMED Clinic & Pharmacy

Full-stack healthcare clinic website, appointment booking system, pharmacy storefront, and protected admin portal built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, **Prisma ORM**, and **PostgreSQL / SQLite**.

## Business Details
- **Name:** AUGMED Clinic & Pharmacy
- **Tagline:** Your Health, Our Priority
- **Phone:** `9555387695`
- **Email:** `contact@augmed.health`
- **Address:** J-684 Awas Vikas, Kalyanpur, Kanpur Nagar, Near Brahmadev Chauraha, Uttar Pradesh, India
- **OPD Timings:** Morning `10:00 AM – 2:00 PM` | Evening `4:00 PM – 8:00 PM`
- **Pharmacy:** 24×7 Pharmacy (configurable operating hours in Admin)

## Key Features
- **Public Clinic & Information Pages:** Home, About AUGMED, Our Doctors (with specialty filters), Dental OPD, General Physician OPD, Health & Wellness, Contact Us (with map & enquiry form), FAQ, Privacy Policy, Terms & Conditions, Pharmacy Delivery & Return Policy.
- **Appointment Booking & Verification:** Live doctor/date slot availability, atomic server-side double-booking prevention, default `PENDING` confirmation workflow, and PIN + mobile verification for patient rescheduling/cancellations.
- **Pharmacy Catalogue & Compliance:** Search, category filters, price sorting, product details, sample demo item labeling, manual pharmacist prescription submission & review workflow (`/api/prescriptions`), and configurable online checkout toggle.
- **Cart, Checkout & Order Tracking:** Persistent cart, server-side subtotal and delivery fee calculation, Cash on Delivery / Pay at Store / Razorpay test-mode verification, and order tracking.
- **Protected Admin Portal (`/admin`):** Server-side session & role authorization, live database metrics & charts, doctor & date-schedule management, appointment management & CSV export, pharmacy inventory & image uploads, order & prescription review, and clinic settings.

## Setup
1. Copy `.env.example` to `.env` and configure `DATABASE_URL`, `AUTH_SECRET`, `ADMIN_SEED_EMAIL`, and `ADMIN_SEED_PASSWORD`.
2. Install dependencies and push database schema:
   ```bash
   npm install
   npx prisma db push
   ```
3. Start development server:
   ```bash
   npm run dev
   ```
