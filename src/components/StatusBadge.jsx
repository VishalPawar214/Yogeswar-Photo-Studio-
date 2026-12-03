import React from 'react';
import { useLanguage } from '../context/LanguageContext';

const STYLES = {
  pending_payment: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  payment_submitted: 'border-sky-500/40 bg-sky-500/10 text-sky-300',
  confirmed: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  in_progress: 'border-purple-500/40 bg-purple-500/10 text-purple-300',
  completed: 'border-gold-500/40 bg-gold-500/15 text-gold-300',
  cancelled: 'border-neutral-500/40 bg-neutral-500/10 text-neutral-300',
  rejected: 'border-rose-500/40 bg-rose-500/10 text-rose-300',
  pending_verification: 'border-sky-500/40 bg-sky-500/10 text-sky-300',
  verified: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
};

export default function StatusBadge({ status }) {
  const { t } = useLanguage();
  const label = t.status[status] || status;
  const style = STYLES[status] || 'border-white/20 bg-white/10 text-white';

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${style}`}
    >
      {label}
    </span>
  );
}
