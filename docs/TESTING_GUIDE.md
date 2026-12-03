# Testing & Verification Guide

Use this checklist to verify every functional and security requirement before going live.

---

## 1. Public Website & Bilingual Toggle
- [ ] Open `/` and verify the Black, White & Gold layout on desktop and mobile widths.
- [ ] Click the **EN / हिंदी** toggle in the navbar and verify headings, navigation, services, packages, and buttons switch languages cleanly.
- [ ] Navigate to `/services` and verify all **12 photography services** load with **3 packages each** (Silver, Gold, Royal).
- [ ] Verify WhatsApp floating/contact button opens with the studio number from `studio_settings`.

---

## 2. Customer Registration, Booking & Unique Booking ID
- [ ] Register Customer A at `/register` (e.g., `customerA@test.com`).
- [ ] Confirm redirect to `/dashboard`.
- [ ] Click **Book Now** on any service/package, fill in event date, time, location, and phone, and submit.
- [ ] Verify a unique Booking ID (`YPS-YYYY-XXXXXX`) is generated automatically.
- [ ] Verify booking status starts as **`Pending Payment`** and advance amount equals `ceil(package_price * advance_percentage / 100)`.

---

## 3. UPI Payment & Manual Admin Verification (Critical Security Check)
- [ ] Open the booking in `/dashboard`, scan/view the UPI QR & UPI ID.
- [ ] Enter a test UTR reference (e.g., `432198765432`) and upload an image screenshot.
- [ ] Click **Submit Payment Proof**.
- [ ] **Verify:** Payment status is **`Pending Verification`** and Booking status changes to **`Payment Submitted`** — it must **NOT** automatically become `Confirmed`.
- [ ] Open an incognito window, go to `/admin/login`, and sign in with your Admin credentials.
- [ ] Go to **Payments** tab → click **View Proof** to inspect the uploaded screenshot via signed URL.
- [ ] Test **Reject** first with a remark → confirm Customer A sees rejection reason and booking returns to `Pending Payment`.
- [ ] Submit a second proof as Customer A → click **Verify Payment** in Admin → confirm payment becomes **`Verified`** and booking automatically updates to **`Confirmed`**.

---

## 4. Private Customer Gallery & Photo/Video Upload
- [ ] In Admin Panel → **Galleries** tab (or via Bookings tab), select Customer A's booking.
- [ ] Upload at least 1 photo (`.jpg`/`.png`) and 1 short video (`.mp4`), with captions.
- [ ] Log in as Customer A → open the booking detail page → confirm photos and videos render cleanly, open in Lightbox, play video, and download.

---

## 5. Row Level Security (RLS) Isolation Test
- [ ] Register a second account: Customer B (`customerB@test.com`).
- [ ] Log in as Customer B → visit `/dashboard`.
- [ ] Confirm Customer B sees **zero** bookings from Customer A.
- [ ] Try visiting Customer A's booking URL (`/dashboard/bookings/<customer-A-booking-id>`) while logged in as Customer B → confirm access is denied / booking not found.
- [ ] Try visiting `/admin` while logged in as Customer B → confirm automatic redirect away from Admin Panel.
- [ ] Confirm `/admin/login` has **no** sign-up or registration button.

---

## 6. Admin Services, Packages & Studio Settings
- [ ] In Admin → **Services & Packages**, edit the price of any package (e.g., Wedding Gold) and save.
- [ ] Refresh `/services` and verify the updated price is reflected immediately.
- [ ] In Admin → **Studio Settings**, upload a UPI QR image, update UPI ID and Advance %, and save.
- [ ] Verify the updated QR image and Advance % appear in Customer booking checkout.
