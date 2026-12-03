# Supabase Setup Guide

This project uses Supabase for Authentication, PostgreSQL Database, Row Level Security (RLS), and Private File Storage.

---

## Step 1: Create a Supabase Project

1. Go to https://supabase.com and sign in.
2. Click **New Project**.
3. Choose an Organization, enter Name (`yogeswar-photography-studio`), set a strong Database Password, select Region (e.g., **Mumbai - ap-south-1** for India), and click **Create new project**.
4. Wait ~2 minutes for provisioning to finish.

---

## Step 2: Run Database & Storage SQL Migrations (In Exact Order)

Open **SQL Editor** in the left sidebar of your Supabase Dashboard and execute each file from `supabase/migrations/` **one by one**:

1. **First:** Open `supabase/migrations/001_initial_schema.sql`, paste its full contents into SQL Editor, and click **Run**.
   - Creates `profiles`, `studio_settings`, `services`, `packages`, `bookings`, `payments`, `gallery_items`.
   - Creates security triggers (`handle_new_user`, `prevent_role_escalation`, `prepare_new_booking`, `enforce_payment_submission`, manual payment sync triggers).
   - Enables Row Level Security (RLS) on all tables.
2. **Second:** Open `supabase/migrations/002_storage_and_policies.sql`, paste into SQL Editor, and click **Run**.
   - Creates 3 Storage buckets:
     - `studio-assets` (Public read, Admin write — UPI QR code & studio media)
     - `payment-proofs` (Private — Customer UPI screenshots)
     - `customer-galleries` (Private — Booking photos & videos)
   - Applies strict Storage RLS so customers can only access paths inside their own `{auth.uid()}/` folder.
3. **Third:** Open `supabase/migrations/003_seed_data.sql`, paste into SQL Editor, and click **Run**.
   - Inserts default `studio_settings` and seeds all **12 photography services × 3 editable packages (Silver, Gold, Royal) = 36 packages**.

---

## Step 3: Create Your Admin Account (No Public Admin Registration)

Admin accounts cannot be created from the public website. Create your studio admin safely from the Supabase Dashboard:

1. Go to **Authentication → Users**.
2. Click **Add user → Create new user**.
3. Enter your Admin Email (e.g., `admin@yogeswarphotography.com`) and a strong password.
4. Check **Auto Confirm User** and click **Create user**.
5. Open **SQL Editor**, paste the contents of `supabase/promote_admin.sql`, replace the email with your admin email, and click **Run**:
   ```sql
   UPDATE public.profiles
   SET role = 'admin'
   WHERE email = 'admin@yogeswarphotography.com';
   ```
6. Confirm the query output shows `role = 'admin'`.

---

## Step 4: Configure Authentication Settings

1. Go to **Authentication → Providers → Email**.
2. Keep **Enable Email provider** ON.
3. For quick local testing without waiting for email confirmations, you may temporarily toggle **Confirm email** OFF (recommended to turn ON in production with a custom SMTP provider).
4. Go to **Authentication → URL Configuration**:
   - **Site URL:** `http://localhost:5173` (update to your Vercel URL after deploying).
   - **Redirect URLs:** Add both:
     - `http://localhost:5173/**`
     - `https://your-project.vercel.app/**`

---

## Step 5: Copy Your API Credentials

1. Go to **Project Settings → API**.
2. Copy **Project URL** → paste into `.env` as `VITE_SUPABASE_URL`.
3. Copy **anon public** key → paste into `.env` as `VITE_SUPABASE_ANON_KEY`.
4. **Never copy `service_role` into `.env` or frontend code.**
