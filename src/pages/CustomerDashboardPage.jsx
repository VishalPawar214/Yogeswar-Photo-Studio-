import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Calendar,
  Images,
  CheckCircle2,
  Clock,
  ArrowRight,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useServices } from '../hooks/useServices';
import { formatINR, formatDate } from '../lib/utils';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import BookingModal from '../components/BookingModal';

export default function CustomerDashboardPage() {
  const { user, profile } = useAuth();
  const { lang, t } = useLanguage();
  const { services } = useServices();

  const [bookings, setBookings] = useState([]);
  const [galleryCount, setGalleryCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const loadDashboard = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [{ data: bookingRows }, { count: mediaCount }] = await Promise.all([
        supabase
          .from('bookings')
          .select(
            '*, service:services(name_en, name_hi), package:packages(tier, name_en, name_hi), gallery_items(id)'
          )
          .eq('customer_id', user.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('gallery_items')
          .select('id', { count: 'exact', head: true })
          .eq('customer_id', user.id),
      ]);

      setBookings(bookingRows || []);
      setGalleryCount(mediaCount || 0);
    } catch (err) {
      console.error('Error fetching dashboard:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const confirmedCount = bookings.filter((b) =>
    ['confirmed', 'in_progress', 'completed'].includes(b.status)
  ).length;
  const pendingCount = bookings.filter((b) => b.status === 'pending_payment').length;

  return (
    <div className="min-h-screen bg-obsidian-950 py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Greeting */}
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-400">
              {t.dashboard.welcome}
            </p>
            <h1 className="mt-1 font-serif text-3xl font-bold text-white">
              {profile?.full_name || user?.email}
            </h1>
            <p className="mt-1 text-xs text-neutral-400">
              Your bookings and private photo/video galleries are protected by Row Level Security.
            </p>
          </div>
          <button type="button" onClick={() => setModalOpen(true)} className="btn-gold shrink-0">
            <Plus className="h-4 w-4" />
            {t.dashboard.newBooking}
          </button>
        </div>

        {/* Stat Cards */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="card-luxury p-5">
            <div className="flex items-center justify-between text-neutral-400">
              <span className="text-xs uppercase tracking-wider">{t.dashboard.totalBookings}</span>
              <Calendar className="h-4 w-4 text-gold-400" />
            </div>
            <p className="mt-3 font-serif text-3xl font-bold text-white">{bookings.length}</p>
          </div>
          <div className="card-luxury p-5">
            <div className="flex items-center justify-between text-neutral-400">
              <span className="text-xs uppercase tracking-wider">{t.dashboard.confirmedBookings}</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-3 font-serif text-3xl font-bold text-emerald-400">{confirmedCount}</p>
          </div>
          <div className="card-luxury p-5">
            <div className="flex items-center justify-between text-neutral-400">
              <span className="text-xs uppercase tracking-wider">{t.dashboard.pendingPayments}</span>
              <Clock className="h-4 w-4 text-amber-400" />
            </div>
            <p className="mt-3 font-serif text-3xl font-bold text-amber-400">{pendingCount}</p>
          </div>
          <div className="card-luxury p-5">
            <div className="flex items-center justify-between text-neutral-400">
              <span className="text-xs uppercase tracking-wider">{t.dashboard.galleryFiles}</span>
              <Images className="h-4 w-4 text-gold-400" />
            </div>
            <p className="mt-3 font-serif text-3xl font-bold text-gold-400">{galleryCount}</p>
          </div>
        </div>

        {/* Bookings Table / Cards */}
        <div className="mt-10">
          <h2 className="font-serif text-2xl font-bold text-white">{t.dashboard.myBookings}</h2>

          {loading ? (
            <LoadingSpinner label="Loading your bookings..." />
          ) : bookings.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-white/10 bg-obsidian-900 p-12 text-center">
              <Sparkles className="mx-auto h-10 w-10 text-gold-400/70" />
              <h3 className="mt-4 font-serif text-xl font-semibold text-white">
                {t.dashboard.noBookings}
              </h3>
              <p className="mt-2 text-sm text-neutral-400">{t.dashboard.noBookingsSub}</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button type="button" onClick={() => setModalOpen(true)} className="btn-gold">
                  <Plus className="h-4 w-4" />
                  {t.dashboard.newBooking}
                </button>
                <Link to="/services" className="btn-outline-gold">
                  {t.dashboard.exploreServices}
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="card-luxury flex flex-col justify-between gap-4 p-5 transition hover:border-gold-500/40 md:flex-row md:items-center"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="rounded-md bg-gold-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-gold-300">
                        {b.booking_code}
                      </span>
                      <StatusBadge status={b.status} />
                      {(b.gallery_items?.length || 0) > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-gold-500/30 bg-gold-500/10 px-2.5 py-0.5 text-xs text-gold-300">
                          <Images className="h-3 w-3" />
                          {b.gallery_items.length} Media Files
                        </span>
                      )}
                    </div>

                    <h3 className="font-serif text-lg font-semibold text-white">
                      {lang === 'hi' ? b.service?.name_hi : b.service?.name_en}{' '}
                      <span className="text-gold-400">
                        — {b.package?.tier} ({lang === 'hi' ? b.package?.name_hi : b.package?.name_en})
                      </span>
                    </h3>

                    <div className="flex flex-wrap gap-4 text-xs text-neutral-400">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-gold-400" />
                        {formatDate(b.event_date)} • {b.event_time}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-gold-400" />
                        {b.event_location}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-3 md:border-t-0 md:pt-0">
                    <div className="text-left md:text-right">
                      <p className="text-xs text-neutral-400">Total: {formatINR(b.total_amount)}</p>
                      <p className="text-sm font-semibold text-gold-400">
                        Advance ({b.advance_percentage}%): {formatINR(b.advance_amount)}
                      </p>
                    </div>
                    <Link
                      to={`/dashboard/bookings/${b.id}`}
                      className="btn-outline-gold !py-2 !px-4 !text-xs"
                    >
                      {t.dashboard.viewManage}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <BookingModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        services={services}
        onSuccess={loadDashboard}
      />
    </div>
  );
}
