import React, { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard,
  CalendarCheck,
  CreditCard,
  Briefcase,
  Images,
  Users,
  Settings,
  RefreshCw,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useLanguage } from '../context/LanguageContext';
import { useServices } from '../hooks/useServices';
import LoadingSpinner from '../components/LoadingSpinner';
import AdminOverviewTab from '../components/admin/AdminOverviewTab';
import AdminBookingsTab from '../components/admin/AdminBookingsTab';
import AdminPaymentsTab from '../components/admin/AdminPaymentsTab';
import AdminServicesTab from '../components/admin/AdminServicesTab';
import AdminGalleryTab from '../components/admin/AdminGalleryTab';
import AdminCustomersTab from '../components/admin/AdminCustomersTab';
import AdminSettingsTab from '../components/admin/AdminSettingsTab';

export default function AdminDashboardPage() {
  const { t } = useLanguage();
  const { services, refreshServices } = useServices({ includeInactive: true });

  const [activeTab, setActiveTab] = useState('overview');
  const [galleryBookingId, setGalleryBookingId] = useState('');
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [galleryCount, setGalleryCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [
        { data: bRows },
        { data: pRows },
        { data: cRows },
        { count: gCount },
      ] = await Promise.all([
        supabase
          .from('bookings')
          .select(
            '*, customer:profiles!bookings_customer_id_fkey(id, full_name, email, phone), service:services(name_en, name_hi), package:packages(tier, name_en, name_hi)'
          )
          .order('created_at', { ascending: false }),
        supabase
          .from('payments')
          .select(
            '*, booking:bookings(booking_code), customer:profiles!payments_customer_id_fkey(full_name, email, phone)'
          )
          .order('created_at', { ascending: false }),
        supabase
          .from('profiles')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase.from('gallery_items').select('id', { count: 'exact', head: true }),
      ]);

      setBookings(bRows || []);
      setPayments(pRows || []);
      setCustomers(cRows || []);
      setGalleryCount(gCount || 0);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleOpenGalleryForBooking = (bookingId) => {
    setGalleryBookingId(bookingId);
    setActiveTab('galleries');
  };

  const pendingPaymentsCount = payments.filter((p) => p.status === 'pending_verification').length;

  const tabs = [
    { id: 'overview', label: t.admin.tabs.overview, icon: LayoutDashboard },
    { id: 'bookings', label: t.admin.tabs.bookings, icon: CalendarCheck, badge: bookings.length },
    {
      id: 'payments',
      label: t.admin.tabs.payments,
      icon: CreditCard,
      badge: pendingPaymentsCount || null,
      alert: pendingPaymentsCount > 0,
    },
    { id: 'services', label: t.admin.tabs.services, icon: Briefcase },
    { id: 'galleries', label: t.admin.tabs.galleries, icon: Images },
    { id: 'customers', label: t.admin.tabs.customers, icon: Users },
    { id: 'settings', label: t.admin.tabs.settings, icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-obsidian-950 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">
              Yogeswar Photography Studio
            </p>
            <h1 className="mt-1 font-serif text-3xl font-bold text-white">{t.admin.title}</h1>
          </div>
          <button
            type="button"
            onClick={() => {
              loadAdminData();
              refreshServices();
            }}
            className="btn-outline-gold !py-2 !px-4 !text-xs self-start sm:self-auto"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh Data
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
                  active
                    ? 'border-gold-500 bg-gold-500 text-black'
                    : 'border-white/10 bg-obsidian-900 text-neutral-300 hover:border-gold-500/40 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
                {tab.badge ? (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      active
                        ? 'bg-black/20 text-black'
                        : tab.alert
                          ? 'bg-amber-500 text-black'
                          : 'bg-white/10 text-neutral-200'
                    }`}
                  >
                    {tab.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="mt-6">
          {loading ? (
            <LoadingSpinner label="Loading admin command center..." />
          ) : (
            <>
              {activeTab === 'overview' && (
                <AdminOverviewTab
                  bookings={bookings}
                  payments={payments}
                  customers={customers}
                  galleryCount={galleryCount}
                  onNavigateTab={setActiveTab}
                />
              )}
              {activeTab === 'bookings' && (
                <AdminBookingsTab
                  bookings={bookings}
                  onRefresh={loadAdminData}
                  onOpenGalleryForBooking={handleOpenGalleryForBooking}
                />
              )}
              {activeTab === 'payments' && (
                <AdminPaymentsTab payments={payments} onRefresh={loadAdminData} />
              )}
              {activeTab === 'services' && (
                <AdminServicesTab services={services} onRefresh={refreshServices} />
              )}
              {activeTab === 'galleries' && (
                <AdminGalleryTab
                  bookings={bookings}
                  preselectedBookingId={galleryBookingId}
                  onRefreshParent={loadAdminData}
                />
              )}
              {activeTab === 'customers' && (
                <AdminCustomersTab customers={customers} bookings={bookings} />
              )}
              {activeTab === 'settings' && <AdminSettingsTab />}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
