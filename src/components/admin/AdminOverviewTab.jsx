import React from 'react';
import { Users, CalendarCheck, CreditCard, IndianRupee, Clock, Images } from 'lucide-react';
import { formatINR, formatDate } from '../../lib/utils';
import StatusBadge from '../StatusBadge';

export default function AdminOverviewTab({
  bookings = [],
  payments = [],
  customers = [],
  galleryCount = 0,
  onNavigateTab,
}) {
  const pendingPayments = payments.filter((p) => p.status === 'pending_verification');
  const verifiedRevenue = payments
    .filter((p) => p.status === 'verified')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const confirmedBookings = bookings.filter((b) =>
    ['confirmed', 'in_progress', 'completed'].includes(b.status)
  ).length;

  const cards = [
    {
      label: 'Total Bookings',
      value: bookings.length,
      icon: CalendarCheck,
      accent: 'text-gold-400',
      tab: 'bookings',
    },
    {
      label: 'Pending UPI Verifications',
      value: pendingPayments.length,
      icon: Clock,
      accent: 'text-amber-400',
      tab: 'payments',
    },
    {
      label: 'Verified Advance Revenue',
      value: formatINR(verifiedRevenue),
      icon: IndianRupee,
      accent: 'text-emerald-400',
      tab: 'payments',
    },
    {
      label: 'Registered Customers',
      value: customers.length,
      icon: Users,
      accent: 'text-sky-400',
      tab: 'customers',
    },
    {
      label: 'Confirmed / Active Shoots',
      value: confirmedBookings,
      icon: CreditCard,
      accent: 'text-purple-400',
      tab: 'bookings',
    },
    {
      label: 'Uploaded Gallery Files',
      value: galleryCount,
      icon: Images,
      accent: 'text-gold-300',
      tab: 'galleries',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.label}
              type="button"
              onClick={() => onNavigateTab(c.tab)}
              className="card-luxury p-5 text-left transition hover:border-gold-500/50"
            >
              <div className="flex items-center justify-between text-neutral-400">
                <span className="text-xs uppercase tracking-wider">{c.label}</span>
                <Icon className={`h-5 w-5 ${c.accent}`} />
              </div>
              <p className={`mt-3 font-serif text-3xl font-bold ${c.accent}`}>{c.value}</p>
            </button>
          );
        })}
      </div>

      {/* Recent Bookings */}
      <div className="card-luxury p-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <h3 className="font-serif text-lg font-bold text-white">Recent Bookings</h3>
          <button
            type="button"
            onClick={() => onNavigateTab('bookings')}
            className="text-xs font-semibold text-gold-400 hover:underline"
          >
            Manage All →
          </button>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-neutral-400">
                <th className="pb-3 pr-4">Booking ID</th>
                <th className="pb-3 pr-4">Customer</th>
                <th className="pb-3 pr-4">Service & Package</th>
                <th className="pb-3 pr-4">Event Date</th>
                <th className="pb-3 pr-4">Advance</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {bookings.slice(0, 6).map((b) => (
                <tr key={b.id} className="text-neutral-200">
                  <td className="py-3 pr-4 font-mono font-semibold text-gold-300">
                    {b.booking_code}
                  </td>
                  <td className="py-3 pr-4">{b.customer?.full_name || b.customer?.email}</td>
                  <td className="py-3 pr-4">
                    {b.service?.name_en} ({b.package?.tier})
                  </td>
                  <td className="py-3 pr-4">{formatDate(b.event_date)}</td>
                  <td className="py-3 pr-4 font-semibold text-gold-400">
                    {formatINR(b.advance_amount)}
                  </td>
                  <td className="py-3">
                    <StatusBadge status={b.status} />
                  </td>
                </tr>
              ))}
              {bookings.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-neutral-500">
                    No bookings received yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
