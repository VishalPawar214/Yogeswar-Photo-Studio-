# Vercel Deployment Guide

This project includes `vercel.json` pre-configured for React Router SPA rewrites and security headers.

---

## Step 1: Push Your Code to GitHub

From inside `Yogeswar-Photography-Studio` in PowerShell:
```powershell
git init
git add .
git commit -m "Initial commit: Yogeswar Photography Studio"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/yogeswar-photography-studio.git
git push -u origin main
```
> Verify that `.env` is **NOT** pushed (`.gitignore` already excludes `.env`).

---

## Step 2: Import Project into Vercel

1. Go to https://vercel.com and sign in with GitHub.
2. Click **Add New... → Project**.
3. Select your `yogeswar-photography-studio` repository and click **Import**.
4. Verify Build Settings (Vercel auto-detects Vite):
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`

---

## Step 3: Add Environment Variables in Vercel

Expand the **Environment Variables** section and add:

| Name | Value |
| :--- | :--- |
| `VITE_SUPABASE_URL` | `https://YOUR_PROJECT_ID.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | `YOUR_SUPABASE_ANON_PUBLIC_KEY` |

Click **Deploy**.

---

## Step 4: Update Supabase Auth Redirect URLs

Once Vercel gives you your live URL (e.g., `https://yogeswar-studio.vercel.app`):
1. Open **Supabase Dashboard → Authentication → URL Configuration**.
2. Update **Site URL** to `https://yogeswar-studio.vercel.app`.
3. Add `https://yogeswar-studio.vercel.app/**` under **Redirect URLs**.
4. Save changes.

---

## Step 5: First-Time Live Studio Setup

1. Visit `https://your-live-domain.vercel.app/admin/login`.
2. Sign in with your Admin email & password.
3. Open **Studio Settings** tab:
   - Enter your real studio phone, WhatsApp number, email, address, and social links.
   - Enter your real UPI ID (e.g., `yourstudio@okhdfcbank`) and upload your UPI QR Code image.
   - Set your preferred Advance Payment Percentage (default `30%`).
   - Click **Save Settings**.
4. Open **Services & Packages** tab to fine-tune prices and deliverables for all 12 services.
