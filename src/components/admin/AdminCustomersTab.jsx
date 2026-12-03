import React, { useState } from 'react';
import { Search, Users } from 'lucide-react';
import { formatDate } from '../../lib/utils';

export default function AdminCustomersTab({ customers = [], bookings = [] }) {
  const [search, setSearch] = useState('');

  const bookingCountMap = bookings.reduce((acc, b) => {
    acc[b.customer_id] = (acc[b.customer_id] || 0) + 1;
    return acc;
  }, {});

  const filtered = customers.filter((c) => {
    const q = search.toLowerCase().trim();
    if (!q) return true;
    return (
      c.full_name?.toLowerCase().includes(q) ||
      c.email?.toLowerCase().includes(q) ||
      c.phone?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-neutral-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers by name, email, or phone..."
            className="input-luxury pl-10"
          />
        </div>
        <div className="inline-flex items-center gap-2 text-xs text-neutral-400">
          <Users className="h-4 w-4 text-gold-400" />
          <span>{filtered.length} Customers</span>
        </div>
      </div>

      <div className="card-luxury overflow-x-auto p-5">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-white/10 text-neutral-400">
              <th className="pb-3 pr-4">Name</th>
              <th className="pb-3 pr-4">Email</th>
              <th className="pb-3 pr-4">Phone</th>
              <th className="pb-3 pr-4">Role</th>
              <th className="pb-3 pr-4">Bookings</th>
              <th className="pb-3">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filtered.map((c) => (
              <tr key={c.id} className="text-neutral-200">
                <td className="py-3 pr-4 font-semibold text-white">{c.full_name || '—'}</td>
                <td className="py-3 pr-4">{c.email}</td>
                <td className="py-3 pr-4">{c.phone || '—'}</td>
                <td className="py-3 pr-4">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                      c.role === 'admin'
                        ? 'bg-gold-500/20 text-gold-300'
                        : 'bg-white/10 text-neutral-300'
                    }`}
                  >
                    {c.role}
                  </span>
                </td>
                <td className="py-3 pr-4 font-semibold text-gold-400">
                  {bookingCountMap[c.id] || 0}
                </td>
                <td className="py-3 text-neutral-400">{formatDate(c.created_at)}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-neutral-500">
                  No customers found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
