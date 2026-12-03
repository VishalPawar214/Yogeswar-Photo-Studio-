import React, { useState } from 'react';
import { Search, CheckCircle2, XCircle, Upload, Save } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatINR, formatDate } from '../../lib/utils';
import StatusBadge from '../StatusBadge';

const STATUS_OPTIONS = [
  'pending_payment',
  'payment_submitted',
  'confirmed',
  'in_progress',
  'completed',
  'cancelled',
  'rejected',
];

export default function AdminBookingsTab({ bookings = [], onRefresh, onOpenGalleryForBooking }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [savingId, setSavingId] = useState('');
  const [drafts, setDrafts] = useState({});
  const [feedback, setFeedback] = useState('');

  const getDraft = (b) => ({
    status: drafts[b.id]?.status ?? b.status,
    admin_notes: drafts[b.id]?.admin_notes ?? (b.admin_notes || ''),
  });

  const updateDraft = (id, patch) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: { ...(prev[id] || {}), ...patch },
    }));
  };

  const handleSaveBooking = async (b, forcedStatus = null) => {
    const draft = getDraft(b);
    const nextStatus = forcedStatus || draft.status;
    setSavingId(b.id);
    setFeedback('');
    try {
      const { error } = await supabase
        .from('bookings')
        .update({
          status: nextStatus,
          admin_notes: draft.admin_notes,
        })
        .eq('id', b.id);

      if (error) throw error;
      setFeedback(`Updated booking ${b.booking_code} to "${nextStatus}".`);
      await onRefresh();
    } catch (err) {
      alert(err.message || 'Failed to update booking.');
    } finally {
      setSavingId('');
    }
  };

  const filtered = bookings.filter((b) => {
    if (statusFilter !== 'all' && b.status !== statusFilter) return false;
    const q = search.toLowerCase().trim();
    if (!q) return true;
    return (
      b.booking_code?.toLowerCase().includes(q) ||
      b.customer?.full_name?.toLowerCase().includes(q) ||
      b.customer?.email?.toLowerCase().includes(q) ||
      b.service?.name_en?.toLowerCase().includes(q) ||
      b.event_location?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-neutral-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Booking ID, customer, service, venue..."
            className="input-luxury pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-luxury sm:w-56"
        >
          <option value="all">All Statuses ({bookings.length})</option>
          {STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>
              {st.replace('_', ' ')}
            </option>
          ))}
        </select>
      </div>

      {feedback && (
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-300">
          {feedback}
        </div>
      )}

      <div className="space-y-4">
        {filtered.map((b) => {
          const draft = getDraft(b);
          return (
            <div key={b.id} className="card-luxury p-5">
              <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-4 lg:flex-row lg:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded-md bg-gold-500/15 px-2.5 py-0.5 font-mono text-xs font-bold text-gold-300">
                      {b.booking_code}
                    </span>
                    <StatusBadge status={b.status} />
                    <span className="text-xs text-neutral-400">
                      Event: <strong className="text-white">{formatDate(b.event_date)}</strong> ({b.event_time})
                    </span>
                  </div>
                  <h3 className="mt-2 font-serif text-lg font-semibold text-white">
                    {b.service?.name_en} — <span className="text-gold-400">{b.package?.tier}</span>
                  </h3>
                  <p className="mt-1 text-xs text-neutral-400">
                    Customer: <strong className="text-neutral-200">{b.customer?.full_name || 'N/A'}</strong> ({b.customer?.email}) • Phone: {b.customer_phone}
                  </p>
                  <p className="mt-0.5 text-xs text-neutral-400">
                    Venue: {b.event_location} {b.notes ? `• Notes: ${b.notes}` : ''}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="mr-2 text-left lg:text-right">
                    <p className="text-xs text-neutral-400">Total: {formatINR(b.total_amount)}</p>
                    <p className="text-sm font-bold text-gold-400">
                      Advance: {formatINR(b.advance_amount)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenGalleryForBooking(b.id)}
                    className="btn-outline-gold !py-2 !px-3 !text-xs"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Upload Media
                  </button>
                </div>
              </div>

              {/* Admin Update Controls */}
              <div className="mt-4 grid gap-3 lg:grid-cols-12 lg:items-end">
                <div className="lg:col-span-3">
                  <label className="label-luxury">Booking Status</label>
                  <select
                    value={draft.status}
                    onChange={(e) => updateDraft(b.id, { status: e.target.value })}
                    className="input-luxury !py-2 !text-xs"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="lg:col-span-5">
                  <label className="label-luxury">Studio Admin Notes (visible to customer)</label>
                  <input
                    type="text"
                    value={draft.admin_notes}
                    onChange={(e) => updateDraft(b.id, { admin_notes: e.target.value })}
                    placeholder="e.g., Crew assigned, editing ETA..."
                    className="input-luxury !py-2 !text-xs"
                  />
                </div>

                <div className="flex flex-wrap gap-2 lg:col-span-4 lg:justify-end">
                  <button
                    type="button"
                    disabled={savingId === b.id}
                    onClick={() => handleSaveBooking(b)}
                    className="btn-gold !py-2 !px-3 !text-xs"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Save
                  </button>
                  <button
                    type="button"
                    disabled={savingId === b.id}
                    onClick={() => handleSaveBooking(b, 'confirmed')}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Approve
                  </button>
                  <button
                    type="button"
                    disabled={savingId === b.id}
                    onClick={() => handleSaveBooking(b, 'rejected')}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Reject
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="card-luxury p-10 text-center text-sm text-neutral-400">
            No bookings match your current filter.
          </div>
        )}
      </div>
    </div>
  );
}
