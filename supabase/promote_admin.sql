-- ============================================================================
-- PROMOTE AN EXISTING USER TO ADMIN
-- ============================================================================
-- Security Policy: There is NO public admin registration in the app.
-- Step 1: Create your admin user in Supabase Dashboard -> Authentication -> Users -> Add user
--         (check "Auto Confirm User"), OR register once as a regular user.
-- Step 2: Replace the email address below and run this query in Supabase SQL Editor.
-- ============================================================================

UPDATE public.profiles
SET role = 'admin'
WHERE email = 'admin@yogeswarphotography.com';

-- Verify the update:
SELECT id, full_name, email, role, created_at
FROM public.profiles
WHERE role = 'admin';
