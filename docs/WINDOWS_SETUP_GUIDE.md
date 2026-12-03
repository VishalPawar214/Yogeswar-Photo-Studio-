# Windows Installation & Setup Guide

Follow these exact commands on **Windows 10 / Windows 11** using **PowerShell** or **Command Prompt (CMD)**.

---

## Step 1: Install Prerequisites

1. **Node.js (v18 LTS or v20 LTS recommended)**
   - Download from: https://nodejs.org/
   - Run the installer and keep default options checked (ensure "Add to PATH" is enabled).
2. **Verify installation** in PowerShell:
   ```powershell
   node -v
   npm -v
   ```
   You should see version numbers like `v20.x.x` and `10.x.x`.

---

## Step 2: Extract the ZIP Archive

1. Right-click `Yogeswar-Photography-Studio.zip` and choose **Extract All...**
2. Extract it to a clean path without spaces if possible, for example:
   ```text
   C:\Projects\Yogeswar-Photography-Studio
   ```
3. Open **PowerShell** and navigate into the extracted folder:
   ```powershell
   cd C:\Projects\Yogeswar-Photography-Studio
   ```
   *(Make sure `package.json` is visible when you run `dir`.)*

---

## Step 3: Install Project Dependencies

Run:
```powershell
npm install
```
Wait for all packages (`react`, `tailwindcss`, `@supabase/supabase-js`, `lucide-react`, `react-router-dom`, `vite`) to finish installing.

---

## Step 4: Configure Supabase Backend

Before starting the website, set up your free Supabase project using **[SUPABASE_SETUP_GUIDE.md](./SUPABASE_SETUP_GUIDE.md)**:
1. Create a Supabase project.
2. Run `001_initial_schema.sql`, `002_storage_and_policies.sql`, and `003_seed_data.sql` in Supabase SQL Editor.
3. Create your Admin user and promote it with `promote_admin.sql`.

---

## Step 5: Create Your `.env` File

1. Copy `.env.example` to `.env`:
   ```powershell
   Copy-Item .env.example .env
   ```
   *(In Command Prompt / CMD, use `copy .env.example .env`)*
2. Open `.env` in Notepad or VS Code:
   ```powershell
   notepad .env
   ```
3. Replace the placeholders with your actual values from **Supabase Dashboard → Project Settings → API**:
   ```env
   VITE_SUPABASE_URL=https://your-actual-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-actual-anon-public-key
   ```
4. Save and close `.env`.
   > **Important:** Never paste your `service_role` key here.

---

## Step 6: Run the Development Server

Start the local app:
```powershell
npm run dev
```

Your browser will open automatically (or visit `http://localhost:5173`).

- **Public Website:** `http://localhost:5173/`
- **Customer Login:** `http://localhost:5173/login`
- **Customer Dashboard:** `http://localhost:5173/dashboard`
- **Admin Login:** `http://localhost:5173/admin/login`
- **Admin Dashboard:** `http://localhost:5173/admin`

---

## Step 7: Create a Production Build Locally (Optional Verification)

To verify there are zero build errors before deploying to Vercel:
```powershell
npm run build
npm run preview
```

---

## Common Windows Troubleshooting

- **`npm` is not recognized:** Close and reopen PowerShell after installing Node.js so Windows reloads PATH.
- **PowerShell execution policy error (`running scripts is disabled`):** Run once in PowerShell as normal user:
  ```powershell
  Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
  ```
- **Port 5173 already in use:** Run `npm run dev -- --port 3000` to use port 3000 instead.
- **"Missing Supabase environment variables" banner:** Confirm `.env` is in the same folder as `package.json`, starts with `VITE_`, and restart `npm run dev` after editing `.env`.
