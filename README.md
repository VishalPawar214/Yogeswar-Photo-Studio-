# YOGESWAR PHOTOGRAPHY STUDIO
> **"Capturing Moments, Creating Memories."**

A complete, production-ready full-stack photography studio booking, manual UPI payment verification, and private client photo/video gallery platform built with **React**, **Tailwind CSS**, **Supabase (Auth, PostgreSQL, Storage, RLS)**, and **Vercel**.

---

## Core Features

### 1. Public Website (Black, White & Gold Luxury Theme)
- Responsive across desktop, tablet, and mobile.
- Bilingual **English** and **Hindi (हिन्दी)** toggle across the entire platform.
- Homepage featuring Hero, 12 Photography Services, Curated Portfolio, Featured Packages, Client Testimonials, and Live Studio Contact & WhatsApp integration.
- **12 Photography Services** pre-seeded, each with **3 editable tiers (Silver, Gold, Royal)** = 36 configurable packages:
  1. Wedding Photography
  2. Pre-Wedding Photography
  3. Birthday Photography
  4. Engagement Photography
  5. Cinematic Wedding
  6. Maternity Photography
  7. Baby Photography
  8. Couple Photography
  9. Traditional Photography
  10. Videography
  11. Drone Photography
  12. Event Photography

### 2. Customer Portal (`/dashboard`)
- Email & password registration and login via Supabase Auth.
- Online booking flow with authoritative server-side pricing and automatic unique **Booking ID** (`YPS-YYYY-XXXXXX`).
- Live booking status tracking (`pending_payment` → `payment_submitted` → `confirmed` → `in_progress` → `completed`).
- UPI QR payment checkout with admin-configurable UPI ID, studio payee name, QR code image, and advance percentage.
- Submit UPI Transaction Reference Number (UTR) + upload payment screenshot.
- **Private Photo & Video Gallery** per booking powered by private Supabase Storage signed URLs with full-screen lightbox, video playback, and download.
- Strict Row Level Security (RLS): customers can **never** view another customer's bookings, payment proofs, or gallery files.

### 3. Secure Admin Panel (`/admin`)
- Separate `/admin/login` portal with **no public admin registration**.
- Role-based route guards (`profiles.role === 'admin'`) backed by PostgreSQL RLS and `SECURITY DEFINER` role checks.
- **Bookings Management:** Search, filter, approve, reject, update statuses, and leave admin notes.
- **Manual UPI Payment Verification:** Inspect customer UTR numbers and view uploaded payment screenshots via private signed URLs before clicking **Verify Payment** or **Reject Payment**. Payments are **never** auto-confirmed on upload.
- **Services & Packages Manager:** Edit service titles/descriptions (EN/HI), toggle active status, and edit all 3 package tiers (price, duration, deliverables, descriptions).
- **Private Gallery Uploader:** Upload multiple photos and videos directly to any customer's booking, add captions, preview, and delete media.
- **Customer Directory:** Search and view registered customers and their booking counts.
- **Studio Settings:** Live-edit studio name, tagline, phone, WhatsApp number, email, address, social links, UPI ID, advance payment %, and upload a custom UPI QR code image.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Frontend | React 18, Vite 5, React Router v6, Lucide React |
| Styling | Tailwind CSS v3 (Obsidian Black, White, & Gold Palette) |
| Backend & Auth | Supabase Auth + PostgreSQL Triggers & Functions |
| Database Security | PostgreSQL Row Level Security (RLS) + Role-Based Authorization |
| File Storage | Supabase Storage (`studio-assets`, `payment-proofs`, `customer-galleries`) |
| Hosting | Vercel (`vercel.json` included) |

---

## Project Structure

```text
Yogeswar-Photography-Studio/
├── .env.example                 # Environment variable template (NO secrets committed)
├── vercel.json                  # Vercel SPA routing & security headers
├── package.json                 # Dependencies & npm scripts
├── docs/
│   ├── WINDOWS_SETUP_GUIDE.md   # Exact step-by-step Windows commands
│   ├── SUPABASE_SETUP_GUIDE.md  # Database, Storage, RLS & Admin setup
│   ├── VERCEL_DEPLOYMENT_GUIDE.md # Production deployment guide
│   └── TESTING_GUIDE.md         # Complete QA & RLS security test checklist
├── supabase/
│   ├── migrations/
│   │   ├── 001_initial_schema.sql      # Tables, triggers, pricing & RLS
│   │   ├── 002_storage_and_policies.sql # Storage buckets & storage RLS
│   │   └── 003_seed_data.sql           # Default settings + 12 services x 3 packages
│   └── promote_admin.sql               # SQL snippet to promote your admin account
└── src/
    ├── lib/                     # Supabase client & formatting helpers
    ├── data/                    # Bilingual EN/HI translations & fallback data
    ├── context/                 # Auth, Language & Studio Settings providers
    ├── components/              # Navbar, Footer, Route Guards, Lightbox, Admin Tabs
    └── pages/                   # Public pages, Customer Dashboard, Admin Panel
```

---

## Quick Start

1. Read **[docs/SUPABASE_SETUP_GUIDE.md](docs/SUPABASE_SETUP_GUIDE.md)** to create your Supabase project, run the 3 SQL migration files, and create your Admin account.
2. Read **[docs/WINDOWS_SETUP_GUIDE.md](docs/WINDOWS_SETUP_GUIDE.md)** to install Node.js dependencies, configure `.env`, and run locally on Windows.
3. Read **[docs/TESTING_GUIDE.md](docs/TESTING_GUIDE.md)** to verify booking, manual UPI approval, RLS isolation, and private galleries.
4. Read **[docs/VERCEL_DEPLOYMENT_GUIDE.md](docs/VERCEL_DEPLOYMENT_GUIDE.md)** to deploy live to Vercel.

---

## Security Notice

- **Never** expose your Supabase `service_role` key in `.env` or frontend source code.
- Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are used in the client.
- All authorization rules (manual payment verification, private galleries, role escalation prevention, authoritative package pricing) are enforced directly in PostgreSQL RLS policies and triggers.
# Yogeswar-Photo-Studio-
