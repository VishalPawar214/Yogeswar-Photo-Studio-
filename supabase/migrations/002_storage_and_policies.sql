-- ============================================================================
-- YOGESWAR PHOTOGRAPHY STUDIO — 002: SUPABASE STORAGE BUCKETS & RLS POLICIES
-- Run this second in Supabase SQL Editor.
-- ============================================================================

-- 1. Create Buckets
-- studio-assets: Public read (UPI QR code, service cover images)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'studio-assets',
  'studio-assets',
  TRUE,
  10485760, -- 10 MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- payment-proofs: Private (Customer UPI screenshots; viewable only by owner & admin)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'payment-proofs',
  'payment-proofs',
  FALSE,
  10485760, -- 10 MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
ON CONFLICT (id) DO NOTHING;

-- customer-galleries: Private (Photos & Videos per booking; viewable only by owner & admin)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'customer-galleries',
  'customer-galleries',
  FALSE,
  209715200, -- 200 MB per file (adjust according to your Supabase plan limits)
  ARRAY[
    'image/jpeg',
    'image/png',
    'image/webp',
    'video/mp4',
    'video/quicktime',
    'video/webm'
  ]
)
ON CONFLICT (id) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 2. STORAGE POLICIES: studio-assets
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "studio_assets_public_read" ON storage.objects;
CREATE POLICY "studio_assets_public_read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'studio-assets');

DROP POLICY IF EXISTS "studio_assets_admin_insert" ON storage.objects;
CREATE POLICY "studio_assets_admin_insert"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'studio-assets' AND public.is_admin());

DROP POLICY IF EXISTS "studio_assets_admin_update" ON storage.objects;
CREATE POLICY "studio_assets_admin_update"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'studio-assets' AND public.is_admin());

DROP POLICY IF EXISTS "studio_assets_admin_delete" ON storage.objects;
CREATE POLICY "studio_assets_admin_delete"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'studio-assets' AND public.is_admin());

-- ----------------------------------------------------------------------------
-- 3. STORAGE POLICIES: payment-proofs
-- Folder structure enforced: {customer_uuid}/{booking_uuid}/{filename}
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "payment_proofs_customer_upload" ON storage.objects;
CREATE POLICY "payment_proofs_customer_upload"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'payment-proofs'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

DROP POLICY IF EXISTS "payment_proofs_read_own_or_admin" ON storage.objects;
CREATE POLICY "payment_proofs_read_own_or_admin"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'payment-proofs'
    AND (
      (storage.foldername(name))[1] = auth.uid()::TEXT
      OR public.is_admin()
    )
  );

DROP POLICY IF EXISTS "payment_proofs_admin_delete" ON storage.objects;
CREATE POLICY "payment_proofs_admin_delete"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'payment-proofs' AND public.is_admin());

-- ----------------------------------------------------------------------------
-- 4. STORAGE POLICIES: customer-galleries
-- Folder structure enforced: {customer_uuid}/{booking_uuid}/{filename}
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "customer_galleries_read_own_or_admin" ON storage.objects;
CREATE POLICY "customer_galleries_read_own_or_admin"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'customer-galleries'
    AND (
      (storage.foldername(name))[1] = auth.uid()::TEXT
      OR public.is_admin()
    )
  );

DROP POLICY IF EXISTS "customer_galleries_admin_insert" ON storage.objects;
CREATE POLICY "customer_galleries_admin_insert"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'customer-galleries' AND public.is_admin());

DROP POLICY IF EXISTS "customer_galleries_admin_update" ON storage.objects;
CREATE POLICY "customer_galleries_admin_update"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'customer-galleries' AND public.is_admin());

DROP POLICY IF EXISTS "customer_galleries_admin_delete" ON storage.objects;
CREATE POLICY "customer_galleries_admin_delete"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'customer-galleries' AND public.is_admin());
