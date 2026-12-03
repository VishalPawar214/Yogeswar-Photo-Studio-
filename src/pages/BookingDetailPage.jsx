import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Copy,
  Check,
  Upload,
  ShieldAlert,
  Images,
  Play,
  Download,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Clock,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useStudioSettings } from '../context/StudioSettingsContext';
import {
  formatINR,
  formatDate,
  formatDateTime,
  buildUpiUri,
  getQrFallbackUrl,
  sanitizeFileName,
} from '../lib/utils';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import MediaLightbox from '../components/MediaLightbox';

export default function BookingDetailPage() {
  const { bookingId } = useParams();
  const { user } = useAuth();
  const { lang, t } = useLanguage();
  const { settings } = useStudioSettings();

  const [booking, setBooking] = useState(null);
  const [payments, setPayments] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // UPI submission state
  const [upiRef, setUpiRef] = useState('');
  const [paidAmount, setPaidAmount] = useState('');
  const [screenshotFile, setScreenshotFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState('');
  const [submitErr, setSubmitErr] = useState('');
  const [copied, setCopied] = useState(false);

  const [lightboxItem, setLightboxItem] = useState(null);

  const loadData = useCallback(async () => {
    if (!user || !bookingId) return;
    setLoading(true);
    setError('');
    try {
      const { data: bData, error: bErr } = await supabase
        .from('bookings')
        .select('*, service:services(*), package:packages(*)')
        .eq('id', bookingId)
        .maybeSingle();

      if (bErr) throw bErr;
      if (!bData) {
        setError('Booking not found or you do not have permission to view this booking.');
        setLoading(false);
        return;
      }

      setBooking(bData);
      setPaidAmount(String(bData.advance_amount));

      const [{ data: payRows }, { data: galRows }] = await Promise.all([
        supabase
          .from('payments')
          .select('*')
          .eq('booking_id', bookingId)
          .order('created_at', { ascending: false }),
        supabase
          .from('gallery_items')
          .select('*')
          .eq('booking_id', bookingId)
          .order('created_at', { ascending: false }),
      ]);

      setPayments(payRows || []);

      // Generate signed URLs (1 hour expiry) for private gallery files
      const signedGallery = await Promise.all(
        (galRows || []).map(async (item) => {
          const { data: signed } = await supabase.storage
            .from('customer-galleries')
            .createSignedUrl(item.file_path, 3600);
          return { ...item, signedUrl: signed?.signedUrl || '' };
        })
      );
      setGallery(signedGallery);
    } catch (err) {
      setError(err.message || 'Failed to load booking details.');
    } finally {
      setLoading(false);
    }
  }, [user, bookingId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCopyUpi = async () => {
    await navigator.clipboard.writeText(settings.upi_id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmitPayment = async (e) => {
    e.preventDefault();
    setSubmitErr('');
    setSubmitMsg('');

    if (!upiRef.trim() || upiRef.trim().length < 6) {
      setSubmitErr('Please enter a valid UPI Transaction Reference / UTR Number.');
      return;
    }
    if (!screenshotFile) {
      setSubmitErr('Please attach your UPI payment screenshot.');
      return;
    }

    setSubmitting(true);
    try {
      // Path MUST start with {user.id}/ to satisfy Storage RLS
      const filePath = `${user.id}/${booking.id}/${Date.now()}-${sanitizeFileName(
        screenshotFile.name
      )}`;

      const { error: uploadErr } = await supabase.storage
        .from('payment-proofs')
        .upload(filePath, screenshotFile, { upsert: false });

      if (uploadErr) throw uploadErr;

      // Insert payment row — DB trigger guarantees status='pending_verification'
      // and sets booking.status='payment_submitted' (NEVER 'confirmed')
      const { error: insertErr } = await supabase.from('payments').insert({
        booking_id: booking.id,
        customer_id: user.id,
        amount: Number(paidAmount) || booking.advance_amount,
        upi_reference: upiRef.trim(),
        screenshot_path: filePath,
      });

      if (insertErr) throw insertErr;

      setUpiRef('');
      setScreenshotFile(null);
      setSubmitMsg(
        'Payment proof submitted! Status is now "Payment Submitted" awaiting manual admin verification.'
      );
      await loadData();
    } catch (err) {
      setSubmitErr(err.message || 'Could not submit payment proof.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-obsidian-950 pt-20">
        <LoadingSpinner label="Loading booking & private gallery..." />
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-8 text-rose-200">
          <p className="text-sm">{error || 'Booking not found.'}</p>
          <Link to="/dashboard" className="btn-outline-gold mt-5">
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const upiUri = buildUpiUri({
    upiId: settings.upi_id,
    payeeName: settings.upi_payee_name || settings.studio_name,
    amount: booking.advance_amount,
    note: `Booking ${booking.booking_code}`,
  });

  const qrImageSrc = settings.upi_qr_url || getQrFallbackUrl(upiUri);
  const hasVerifiedPayment = payments.some((p) => p.status === 'verified');
  const hasPendingPayment = payments.some((p) => p.status === 'pending_verification');

  return (
    <div className="min-h-screen bg-obsidian-950 py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-400 hover:text-gold-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to My Dashboard
        </Link>

        {/* Booking Header Card */}
        <div className="mt-4 rounded-2xl border border-gold-500/30 bg-obsidian-900 p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-md bg-gold-500/15 px-3 py-1 font-mono text-sm font-bold text-gold-300">
                  {booking.booking_code}
                </span>
                <StatusBadge status={booking.status} />
              </div>
              <h1 className="mt-3 font-serif text-2xl font-bold text-white sm:text-3xl">
                {lang === 'hi' ? booking.service?.name_hi : booking.service?.name_en}
              </h1>
              <p className="mt-1 text-sm text-gold-400">
                {booking.package?.tier} Tier —{' '}
                {lang === 'hi' ? booking.package?.name_hi : booking.package?.name_en} (
                {booking.package?.duration})
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-obsidian-950 p-4 text-left sm:text-right">
              <p className="text-xs text-neutral-400">Total Package Price</p>
              <p className="font-serif text-2xl font-bold text-white">
                {formatINR(booking.total_amount)}
              </p>
              <p className="mt-1 text-xs font-semibold text-gold-400">
                Advance ({booking.advance_percentage}%): {formatINR(booking.advance_amount)}
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 border-t border-white/10 pt-5 text-xs text-neutral-300 sm:grid-cols-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gold-400" />
              <span>
                {formatDate(booking.event_date)} • {booking.event_time}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-gold-400" />
              <span>{booking.event_location}</span>
            </div>
            <div>
              <span className="text-neutral-500">Contact:</span> {booking.customer_phone}
            </div>
          </div>

          {booking.admin_notes && (
            <div className="mt-4 rounded-xl border border-gold-500/20 bg-gold-500/5 p-3 text-xs text-gold-200">
              <strong className="text-gold-400">Studio Note:</strong> {booking.admin_notes}
            </div>
          )}
        </div>

        {/* UPI PAYMENT SECTION */}
        <section className="mt-8 rounded-2xl border border-white/10 bg-obsidian-900 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
            <h2 className="font-serif text-xl font-bold text-white">{t.booking.payTitle}</h2>
            {hasVerifiedPayment ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                Advance Verified by Studio Admin
              </span>
            ) : hasPendingPayment ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300">
                <Clock className="h-4 w-4" />
                Proof Submitted — Awaiting Admin Verification
              </span>
            ) : null}
          </div>

          <div className="mt-6 grid gap-8 lg:grid-cols-12">
            {/* Left: UPI QR & Payee Info */}
            <div className="flex flex-col items-center rounded-2xl border border-gold-500/25 bg-obsidian-950 p-6 text-center lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-gold-400">
                Scan & Pay via Any UPI App
              </p>
              <div className="mt-4 overflow-hidden rounded-2xl border-4 border-white bg-white p-2 shadow-lg">
                <img
                  src={qrImageSrc}
                  alt="Studio UPI QR Code"
                  className="h-52 w-52 object-contain"
                />
              </div>

              <p className="mt-4 font-serif text-base font-semibold text-white">
                {settings.upi_payee_name || settings.studio_name}
              </p>

              <div className="mt-2 flex items-center gap-2 rounded-lg border border-white/15 bg-obsidian-900 px-3 py-1.5">
                <code className="text-xs font-semibold text-gold-300">{settings.upi_id}</code>
                <button
                  type="button"
                  onClick={handleCopyUpi}
                  className="text-neutral-400 hover:text-white"
                  title="Copy UPI ID"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>

              <p className="mt-3 text-sm font-bold text-gold-400">
                Advance Amount: {formatINR(booking.advance_amount)}
              </p>

              <a
                href={upiUri}
                className="btn-outline-gold mt-4 w-full !py-2 !text-xs sm:hidden"
              >
                Open UPI App Directly
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            {/* Right: Upload Proof Form + Payment History */}
            <div className="space-y-6 lg:col-span-7">
              <p className="text-xs leading-relaxed text-neutral-300">{t.booking.payNote}</p>

              <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>{t.booking.manualWarning}</span>
              </div>

              {!hasVerifiedPayment && (
                <form onSubmit={handleSubmitPayment} className="space-y-4">
                  {submitErr && (
                    <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
                      {submitErr}
                    </div>
                  )}
                  {submitMsg && (
                    <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-300">
                      {submitMsg}
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="label-luxury">{t.booking.utrLabel}</label>
                      <input
                        type="text"
                        value={upiRef}
                        onChange={(e) => setUpiRef(e.target.value)}
                        placeholder="e.g., 432198765432"
                        className="input-luxury font-mono"
                        required
                      />
                    </div>
                    <div>
                      <label className="label-luxury">Amount Paid (INR)</label>
                      <input
                        type="number"
                        min={1}
                        value={paidAmount}
                        onChange={(e) => setPaidAmount(e.target.value)}
                        className="input-luxury"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="label-luxury">{t.booking.screenshotLabel}</label>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      onChange={(e) => setScreenshotFile(e.target.files?.[0] || null)}
                      className="block w-full cursor-pointer rounded-lg border border-white/15 bg-obsidian-950 text-xs text-neutral-300 file:mr-4 file:border-0 file:bg-gold-500 file:px-4 file:py-2.5 file:text-xs file:font-semibold file:text-black hover:file:brightness-110"
                      required
                    />
                  </div>

                  <button type="submit" disabled={submitting} className="btn-gold w-full">
                    <Upload className="h-4 w-4" />
                    {submitting ? 'Uploading Proof...' : t.booking.submitProof}
                  </button>
                </form>
              )}

              {/* Payment Submissions Log */}
              {payments.length > 0 && (
                <div className="border-t border-white/10 pt-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                    Payment Submissions History
                  </h3>
                  <div className="mt-3 space-y-2.5">
                    {payments.map((p) => (
                      <div
                        key={p.id}
                        className="flex flex-col justify-between gap-2 rounded-xl border border-white/10 bg-obsidian-950 p-3.5 text-xs sm:flex-row sm:items-center"
                      >
                        <div>
                          <p className="font-mono font-semibold text-white">
                            UTR: {p.upi_reference} • {formatINR(p.amount)}
                          </p>
                          <p className="text-[11px] text-neutral-500">
                            Submitted: {formatDateTime(p.created_at)}
                          </p>
                          {p.admin_remarks && (
                            <p className="mt-1 text-[11px] text-amber-300">
                              Admin Remark: {p.admin_remarks}
                            </p>
                          )}
                        </div>
                        <StatusBadge status={p.status} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* PRIVATE PHOTO & VIDEO GALLERY */}
        <section className="mt-8 rounded-2xl border border-white/10 bg-obsidian-900 p-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2">
              <Images className="h-5 w-5 text-gold-400" />
              <h2 className="font-serif text-xl font-bold text-white">
                {t.booking.privateGallery}
              </h2>
            </div>
            <span className="text-xs text-neutral-400">{gallery.length} Files</span>
          </div>

          {gallery.length === 0 ? (
            <div className="py-12 text-center">
              <Images className="mx-auto h-10 w-10 text-neutral-600" />
              <p className="mx-auto mt-3 max-w-md text-sm text-neutral-400">
                {t.booking.galleryEmpty}
              </p>
            </div>
          ) : (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {gallery.map((item) => (
                <div
                  key={item.id}
                  className="group overflow-hidden rounded-xl border border-white/10 bg-obsidian-950"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxItem(item)}
                    className="relative block aspect-square w-full overflow-hidden bg-black text-left"
                  >
                    {item.media_type === 'video' ? (
                      <div className="relative flex h-full w-full items-center justify-center bg-obsidian-900">
                        <video
                          src={item.signedUrl}
                          className="h-full w-full object-cover opacity-80"
                          muted
                        />
                        <div className="absolute flex h-12 w-12 items-center justify-center rounded-full bg-gold-500/90 text-black shadow-lg">
                          <Play className="ml-0.5 h-5 w-5 fill-black" />
                        </div>
                      </div>
                    ) : (
                      <img
                        src={item.signedUrl}
                        alt={item.caption || item.file_name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                    )}
                  </button>
                  <div className="flex items-center justify-between gap-2 p-3">
                    <p className="truncate text-xs text-neutral-300">
                      {item.caption || item.file_name}
                    </p>
                    {item.signedUrl && (
                      <a
                        href={item.signedUrl}
                        download={item.file_name}
                        target="_blank"
                        rel="noreferrer"
                        className="shrink-0 rounded-md p-1.5 text-gold-400 hover:bg-gold-500/10"
                        title="Download"
                      >
                        <Download className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <MediaLightbox item={lightboxItem} onClose={() => setLightboxItem(null)} />
    </div>
  );
}
