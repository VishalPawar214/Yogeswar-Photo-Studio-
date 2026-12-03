-- ============================================================================
-- YOGESWAR PHOTOGRAPHY STUDIO — 001: INITIAL DATABASE SCHEMA & RLS POLICIES
-- Run this first in Supabase SQL Editor.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. PROFILES TABLE (extends auth.users)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL,
  phone TEXT DEFAULT '',
  city TEXT DEFAULT '',
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Helper function to check admin role without RLS recursion
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- Updated_at trigger helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Prevent non-admins from escalating their own role
CREATE OR REPLACE FUNCTION public.prevent_role_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    -- Allow SQL Editor / service_role (auth.uid() IS NULL) or existing admins
    IF auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
      RAISE EXCEPTION 'Unauthorized: role cannot be modified by non-admin users.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_profiles_prevent_role_escalation ON public.profiles;
CREATE TRIGGER trg_profiles_prevent_role_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_role_escalation();

-- Auto-create profile when a new user signs up (always as 'customer')
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, phone, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    'customer'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 2. STUDIO SETTINGS (SINGLETON ROW id = 1)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.studio_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  studio_name TEXT NOT NULL DEFAULT 'YOGESWAR PHOTOGRAPHY STUDIO',
  tagline TEXT NOT NULL DEFAULT 'Capturing Moments, Creating Memories.',
  tagline_hi TEXT NOT NULL DEFAULT 'पलों को संजोना, यादें बनाना।',
  phone TEXT NOT NULL DEFAULT '+91 98765 43210',
  whatsapp_number TEXT NOT NULL DEFAULT '919876543210',
  email TEXT NOT NULL DEFAULT 'contact@yogeswarphotography.com',
  address TEXT NOT NULL DEFAULT 'MG Road, Main Market, Pune, Maharashtra 411001',
  address_hi TEXT NOT NULL DEFAULT 'एमजी रोड, मेन मार्केट, पुणे, महाराष्ट्र 411001',
  instagram_url TEXT DEFAULT 'https://instagram.com',
  youtube_url TEXT DEFAULT 'https://youtube.com',
  facebook_url TEXT DEFAULT 'https://facebook.com',
  upi_id TEXT NOT NULL DEFAULT 'yogeswarstudio@upi',
  upi_payee_name TEXT NOT NULL DEFAULT 'Yogeswar Photography Studio',
  upi_qr_url TEXT DEFAULT '',
  advance_percentage INTEGER NOT NULL DEFAULT 30 CHECK (advance_percentage >= 1 AND advance_percentage <= 100),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_studio_settings_updated_at ON public.studio_settings;
CREATE TRIGGER trg_studio_settings_updated_at
  BEFORE UPDATE ON public.studio_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. PHOTOGRAPHY SERVICES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name_en TEXT NOT NULL,
  name_hi TEXT NOT NULL,
  description_en TEXT NOT NULL,
  description_hi TEXT NOT NULL,
  cover_image_url TEXT DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_services_updated_at ON public.services;
CREATE TRIGGER trg_services_updated_at
  BEFORE UPDATE ON public.services
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. SERVICE PACKAGES (3 EDITABLE TIERS PER SERVICE)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.packages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
  tier TEXT NOT NULL CHECK (tier IN ('Silver', 'Gold', 'Royal')),
  name_en TEXT NOT NULL,
  name_hi TEXT NOT NULL,
  price INTEGER NOT NULL CHECK (price >= 0),
  duration TEXT NOT NULL DEFAULT '1 Day',
  description_en TEXT DEFAULT '',
  description_hi TEXT DEFAULT '',
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_popular BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (service_id, tier)
);

CREATE INDEX IF NOT EXISTS idx_packages_service_id ON public.packages(service_id);

DROP TRIGGER IF EXISTS trg_packages_updated_at ON public.packages;
CREATE TRIGGER trg_packages_updated_at
  BEFORE UPDATE ON public.packages
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. BOOKINGS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_code TEXT UNIQUE NOT NULL DEFAULT '',
  customer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE RESTRICT,
  package_id UUID NOT NULL REFERENCES public.packages(id) ON DELETE RESTRICT,
  event_date DATE NOT NULL,
  event_time TEXT DEFAULT '10:00 AM',
  event_location TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  notes TEXT DEFAULT '',
  total_amount INTEGER NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
  advance_percentage INTEGER NOT NULL DEFAULT 30,
  advance_amount INTEGER NOT NULL DEFAULT 0 CHECK (advance_amount >= 0),
  status TEXT NOT NULL DEFAULT 'pending_payment' CHECK (
    status IN (
      'pending_payment',
      'payment_submitted',
      'confirmed',
      'in_progress',
      'completed',
      'cancelled',
      'rejected'
    )
  ),
  admin_notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bookings_customer_id ON public.bookings(customer_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_event_date ON public.bookings(event_date);

-- Generate unique booking code & enforce server-side package pricing on INSERT
CREATE OR REPLACE FUNCTION public.prepare_new_booking()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pkg_price INTEGER;
  v_pkg_service UUID;
  v_adv_pct INTEGER;
  v_code TEXT;
  v_exists BOOLEAN;
BEGIN
  -- Validate package belongs to service and pull authoritative price
  SELECT price, service_id INTO v_pkg_price, v_pkg_service
  FROM public.packages
  WHERE id = NEW.package_id AND is_active = TRUE;

  IF v_pkg_price IS NULL THEN
    RAISE EXCEPTION 'Selected package does not exist or is inactive.';
  END IF;

  IF v_pkg_service <> NEW.service_id THEN
    RAISE EXCEPTION 'Selected package does not belong to the chosen service.';
  END IF;

  SELECT advance_percentage INTO v_adv_pct
  FROM public.studio_settings
  WHERE id = 1;

  v_adv_pct := COALESCE(v_adv_pct, 30);

  -- Generate unique YPS-YYYY-XXXXXX booking ID
  LOOP
    v_code := 'YPS-' || TO_CHAR(NOW(), 'YYYY') || '-' || UPPER(SUBSTRING(MD5(gen_random_uuid()::TEXT) FROM 1 FOR 6));
    SELECT EXISTS(SELECT 1 FROM public.bookings WHERE booking_code = v_code) INTO v_exists;
    EXIT WHEN NOT v_exists;
  END LOOP;

  NEW.booking_code := v_code;
  NEW.total_amount := v_pkg_price;
  NEW.advance_percentage := v_adv_pct;
  NEW.advance_amount := CEIL((v_pkg_price * v_adv_pct)::NUMERIC / 100.0);

  -- Enforce initial status for non-admin inserts
  IF NOT public.is_admin() THEN
    NEW.status := 'pending_payment';
    NEW.admin_notes := '';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_bookings_prepare ON public.bookings;
CREATE TRIGGER trg_bookings_prepare
  BEFORE INSERT ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.prepare_new_booking();

DROP TRIGGER IF EXISTS trg_bookings_updated_at ON public.bookings;
CREATE TRIGGER trg_bookings_updated_at
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 6. UPI PAYMENTS (MANUAL ADMIN VERIFICATION REQUIRED)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL CHECK (amount > 0),
  upi_reference TEXT NOT NULL,
  screenshot_path TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending_verification' CHECK (
    status IN ('pending_verification', 'verified', 'rejected')
  ),
  admin_remarks TEXT DEFAULT '',
  verified_by UUID REFERENCES public.profiles(id),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payments_booking_id ON public.payments(booking_id);
CREATE INDEX IF NOT EXISTS idx_payments_customer_id ON public.payments(customer_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON public.payments(status);

-- Enforce manual verification: customers can NEVER submit an already-verified payment
CREATE OR REPLACE FUNCTION public.enforce_payment_submission()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_booking_owner UUID;
BEGIN
  SELECT customer_id INTO v_booking_owner
  FROM public.bookings
  WHERE id = NEW.booking_id;

  IF v_booking_owner IS NULL THEN
    RAISE EXCEPTION 'Booking not found.';
  END IF;

  IF NOT public.is_admin() AND v_booking_owner <> auth.uid() THEN
    RAISE EXCEPTION 'You can only submit payment for your own booking.';
  END IF;

  IF NOT public.is_admin() THEN
    NEW.customer_id := auth.uid();
    NEW.status := 'pending_verification';
    NEW.verified_by := NULL;
    NEW.verified_at := NULL;
    NEW.admin_remarks := '';
  END IF;

  RETURN NEW;
END;
$$;

-- Move booking to 'payment_submitted' (NEVER 'confirmed') when proof is uploaded
CREATE OR REPLACE FUNCTION public.after_payment_submitted()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.bookings
  SET status = 'payment_submitted'
  WHERE id = NEW.booking_id
    AND status IN ('pending_payment', 'payment_submitted');
  RETURN NEW;
END;
$$;

-- Sync booking status ONLY when admin verifies or rejects payment
CREATE OR REPLACE FUNCTION public.after_payment_verified()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    IF NEW.status = 'verified' THEN
      UPDATE public.bookings
      SET status = 'confirmed'
      WHERE id = NEW.booking_id AND status IN ('pending_payment', 'payment_submitted');
    ELSIF NEW.status = 'rejected' THEN
      UPDATE public.bookings
      SET status = 'pending_payment'
      WHERE id = NEW.booking_id AND status = 'payment_submitted';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_payments_enforce ON public.payments;
CREATE TRIGGER trg_payments_enforce
  BEFORE INSERT ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.enforce_payment_submission();

DROP TRIGGER IF EXISTS trg_payments_after_insert ON public.payments;
CREATE TRIGGER trg_payments_after_insert
  AFTER INSERT ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.after_payment_submitted();

DROP TRIGGER IF EXISTS trg_payments_after_update ON public.payments;
CREATE TRIGGER trg_payments_after_update
  AFTER UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.after_payment_verified();

DROP TRIGGER IF EXISTS trg_payments_updated_at ON public.payments;
CREATE TRIGGER trg_payments_updated_at
  BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 7. PRIVATE CUSTOMER GALLERY ITEMS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.gallery_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  file_path TEXT NOT NULL,
  file_name TEXT NOT NULL,
  media_type TEXT NOT NULL CHECK (media_type IN ('photo', 'video')),
  mime_type TEXT DEFAULT '',
  file_size BIGINT DEFAULT 0,
  caption TEXT DEFAULT '',
  uploaded_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gallery_booking_id ON public.gallery_items(booking_id);
CREATE INDEX IF NOT EXISTS idx_gallery_customer_id ON public.gallery_items(customer_id);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.studio_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;

-- PROFILES
DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin"
  ON public.profiles FOR SELECT
  USING (id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "profiles_update_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_update_own_or_admin"
  ON public.profiles FOR UPDATE
  USING (id = auth.uid() OR public.is_admin())
  WITH CHECK (id = auth.uid() OR public.is_admin());

-- STUDIO SETTINGS (public read, admin update)
DROP POLICY IF EXISTS "studio_settings_public_read" ON public.studio_settings;
CREATE POLICY "studio_settings_public_read"
  ON public.studio_settings FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "studio_settings_admin_write" ON public.studio_settings;
CREATE POLICY "studio_settings_admin_write"
  ON public.studio_settings FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- SERVICES (public read active, admin full access)
DROP POLICY IF EXISTS "services_public_read" ON public.services;
CREATE POLICY "services_public_read"
  ON public.services FOR SELECT
  USING (is_active = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "services_admin_write" ON public.services;
CREATE POLICY "services_admin_write"
  ON public.services FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- PACKAGES (public read active, admin full access)
DROP POLICY IF EXISTS "packages_public_read" ON public.packages;
CREATE POLICY "packages_public_read"
  ON public.packages FOR SELECT
  USING (is_active = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "packages_admin_write" ON public.packages;
CREATE POLICY "packages_admin_write"
  ON public.packages FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- BOOKINGS (customers strictly see/create own; admin sees/manages all)
DROP POLICY IF EXISTS "bookings_select_own_or_admin" ON public.bookings;
CREATE POLICY "bookings_select_own_or_admin"
  ON public.bookings FOR SELECT
  USING (customer_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "bookings_insert_own" ON public.bookings;
CREATE POLICY "bookings_insert_own"
  ON public.bookings FOR INSERT
  WITH CHECK (customer_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "bookings_admin_update" ON public.bookings;
CREATE POLICY "bookings_admin_update"
  ON public.bookings FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "bookings_admin_delete" ON public.bookings;
CREATE POLICY "bookings_admin_delete"
  ON public.bookings FOR DELETE
  USING (public.is_admin());

-- PAYMENTS (customers see/insert own pending; ONLY admin can update/verify)
DROP POLICY IF EXISTS "payments_select_own_or_admin" ON public.payments;
CREATE POLICY "payments_select_own_or_admin"
  ON public.payments FOR SELECT
  USING (customer_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "payments_insert_own" ON public.payments;
CREATE POLICY "payments_insert_own"
  ON public.payments FOR INSERT
  WITH CHECK (customer_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "payments_admin_update" ON public.payments;
CREATE POLICY "payments_admin_update"
  ON public.payments FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "payments_admin_delete" ON public.payments;
CREATE POLICY "payments_admin_delete"
  ON public.payments FOR DELETE
  USING (public.is_admin());

-- GALLERY ITEMS (customers strictly view own; ONLY admin uploads/modifies/deletes)
DROP POLICY IF EXISTS "gallery_select_own_or_admin" ON public.gallery_items;
CREATE POLICY "gallery_select_own_or_admin"
  ON public.gallery_items FOR SELECT
  USING (customer_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "gallery_admin_insert" ON public.gallery_items;
CREATE POLICY "gallery_admin_insert"
  ON public.gallery_items FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "gallery_admin_update" ON public.gallery_items;
CREATE POLICY "gallery_admin_update"
  ON public.gallery_items FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "gallery_admin_delete" ON public.gallery_items;
CREATE POLICY "gallery_admin_delete"
  ON public.gallery_items FOR DELETE
  USING (public.is_admin());
