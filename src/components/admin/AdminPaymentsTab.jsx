import React, { useState } from 'react';
import { Eye, CheckCircle2, XCircle, X, ShieldAlert } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { formatINR, formatDateTime } from '../../lib/utils';
import StatusBadge from '../StatusBadge';

export default function AdminPaymentsTab({ payments = [], onRefresh }) {
  const { user } = useAuth();
  const [filter, setFilter] = useState('all');
  const [remarks, setRemarks] = useState({});
  const [busyId, setBusyId] = useState('');
  const [proofModal, setProofModal] = useState(null);

  const handleViewProof = async (payment) => {
    const { data, error } = await supabase.storage
      .from('payment-proofs')
      .createSignedUrl(payment.screenshot_path, 600);

    if (error || !data?.signedUrl) {
      alert('Could not load payment screenshot: ' + (error?.message || 'File not found'));
      return;
    }
    setProofModal({ payment, url: data.signedUrl });
  };

  const handleDecision = async (payment, newStatus) => {
    const remarkText = (remarks[payment.id] || '').trim();
    if (newStatus === 'rejected' && !remarkText) {
      alert('Please enter a brief remark explaining why the UPI payment was rejected.');
      return;
    }

    setBusyId(payment.id);
    try {
      const { error } = await supabase
        .from('payments')
        .update({
          status: newStatus,
          admin_remarks: remarkText || (newStatus === 'verified' ? 'UPI payment verified.' : ''),
          verified_by: user.id,
          verified_at: new Date().toISOString(),
        })
        .eq('id', payment.id);

      if (error) throw error;
      await onRefresh();
    } catch (err) {
      alert(err.message || 'Could not update payment status.');
    } finally {
      setBusyId('');
    }
  };

  const filtered = payments.filter((p) => (filter === 'all' ? true : p.status === filter));

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
          <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" />
          <span>
            Manual Verification Enforced: Match each UTR in your bank/UPI app before approving.
          </span>
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="input-luxury sm:w-56"
        >
          <option value="all">All Payments ({payments.length})</option>
          <option value="pending_verification">Pending Verification</option>
          <option value="verified">Verified</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <div className="space-y-4">
        {filtered.map((p) => (
          <div key={p.id} className="card-luxury p-5">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded bg-gold-500/15 px-2.5 py-0.5 font-mono text-xs font-bold text-gold-300">
                    {p.booking?.booking_code || 'BOOKING'}
                  </span>
                  <StatusBadge status={p.status} />
                  <span className="text-xs text-neutral-500">{formatDateTime(p.created_at)}</span>
                </div>
                <p className="font-mono text-sm font-bold text-white">
                  UTR / Ref: <span className="text-gold-400">{p.upi_reference}</span> —{' '}
                  {formatINR(p.amount)}
                </p>
                <p className="text-xs text-neutral-400">
                  Customer: {p.customer?.full_name || p.customer?.email} ({p.customer?.phone || 'N/A'})
                </p>
                {p.admin_remarks && (
                  <p className="text-xs text-amber-300">Remark: {p.admin_remarks}</p>
                )}
              </div>

              <button
                type="button"
                onClick={() => handleViewProof(p)}
                className="btn-outline-gold shrink-0 !py-2 !px-3.5 !text-xs"
              >
                <Eye className="h-4 w-4" />
                View Screenshot
              </button>
            </div>

            {p.status === 'pending_verification' && (
              <div className="mt-4 flex flex-col gap-3 border-t border-white/10 pt-4 sm:flex-row sm:items-center">
                <input
                  type="text"
                  value={remarks[p.id] || ''}
                  onChange={(e) => setRemarks((prev) => ({ ...prev, [p.id]: e.target.value }))}
                  placeholder="Optional approval note or required rejection reason..."
                  className="input-luxury flex-1 !py-2 !text-xs"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={busyId === p.id}
                    onClick={() => handleDecision(p, 'verified')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-black hover:bg-emerald-400 disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Verify & Confirm Booking
                  </button>
                  <button
                    type="button"
                    disabled={busyId === p.id}
                    onClick={() => handleDecision(p, 'rejected')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/50 bg-rose-500/15 px-4 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/25 disabled:opacity-50"
                  >
                    <XCircle className="h-4 w-4" />
                    Reject
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="card-luxury p-10 text-center text-sm text-neutral-400">
            No UPI payment submissions found.
          </div>
        )}
      </div>

      {/* Screenshot Preview Modal */}
      {proofModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setProofModal(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-2xl overflow-auto rounded-2xl border border-gold-500/40 bg-obsidian-950 p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <p className="font-mono text-sm font-bold text-gold-400">
                  UTR: {proofModal.payment.upi_reference}
                </p>
                <p className="text-xs text-neutral-400">
                  Amount: {formatINR(proofModal.payment.amount)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProofModal(null)}
                className="rounded-lg p-1.5 text-neutral-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <img
              src={proofModal.url}
              alt="UPI Payment Proof"
              className="mx-auto max-h-[70vh] rounded-lg object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
