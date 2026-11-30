'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { AVAILABILITY_STATUSES } from '@/lib/realEstateMeta';
import { AvailabilityStatus } from '@/types';
import {
  Pencil,
  Trash2,
  ExternalLink,
  MapPin,
  Search,
  PlusCircle,
  CheckCircle2,
  Clock,
} from 'lucide-react';

const AVAILABILITY_BADGES: Record<string, string> = {
  Available: 'bg-emerald-100 text-emerald-800',
  Sold: 'bg-rose-100 text-rose-800',
  Rented: 'bg-indigo-100 text-indigo-800',
  Reserved: 'bg-amber-100 text-amber-800',
};

export default function BrokerListPage() {
  const { currentUser, properties, loading, updateAvailability, deleteProperty } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  const myProperties = useMemo(() => {
    if (!currentUser) return [];
    const base =
      currentUser.role === 'admin'
        ? properties
        : properties.filter((p) => p.broker_id === currentUser.id);

    return base.filter((p) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        (p.plot_number || '').toLowerCase().includes(q);

      const matchesStatus =
        statusFilter === 'All' || (p.availability || 'Available') === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [currentUser, properties, search, statusFilter]);

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <div className="h-10 w-64 rounded-xl bg-slate-100 animate-pulse" />
        <div className="h-64 w-full rounded-xl bg-slate-100 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Filter by title, city, plot #, or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-xl text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['All', ...AVAILABILITY_STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                statusFilter === st
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {myProperties.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-slate-200 rounded-xl space-y-3">
          <p className="text-slate-500 text-sm">No listings match this view.</p>
          <Link
            href="/broker/add"
            className="inline-flex items-center gap-1.5 bg-emerald-600 text-white text-xs font-semibold px-4 py-2 rounded-lg"
          >
            <PlusCircle className="w-4 h-4" /> Add Your First Property
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-3 pr-4">Property</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Price & %</th>
                <th className="py-3 px-4">Mark Availability</th>
                <th className="py-3 px-4">Approval</th>
                <th className="py-3 pl-4 text-right">Edit / Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myProperties.map((prop) => {
                const avail = prop.availability || 'Available';
                return (
                  <tr key={prop.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 pr-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={prop.image_url || prop.image || ''}
                          alt={prop.title}
                          className="w-16 h-12 rounded-lg object-cover bg-slate-100 shrink-0"
                        />
                        <div>
                          <Link
                            href={`/properties/${prop.id}`}
                            className="font-bold text-slate-900 hover:text-emerald-600 inline-flex items-center gap-1"
                          >
                            {prop.title}
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                          <p className="text-xs text-slate-500 font-mono">
                            {prop.id} • {prop.listing_type} • {prop.category}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      <p className="flex items-center gap-1 font-medium text-slate-800">
                        <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        {[prop.city, prop.district].filter(Boolean).join(', ')}
                      </p>
                      <p className="text-slate-400 mt-0.5">
                        {prop.floor || '—'}
                        {prop.plot_number ? ` • Plot #${prop.plot_number}` : ''}
                      </p>
                    </td>

                    <td className="py-3.5 px-4">
                      <p className="font-bold text-emerald-600">
                        ${Number(prop.price).toLocaleString()}
                      </p>
                      <p className="text-xs text-amber-700 font-medium">
                        Fee: {prop.broker_commission ?? 2.5}%
                      </p>
                    </td>

                    <td className="py-3.5 px-4">
                      <select
                        value={avail}
                        onChange={(e) =>
                          updateAvailability(prop.id, e.target.value as AvailabilityStatus)
                        }
                        className={`rounded-lg px-2.5 py-1.5 text-xs font-bold border border-slate-200 cursor-pointer ${
                          AVAILABILITY_BADGES[avail] || 'bg-slate-100 text-slate-800'
                        }`}
                      >
                        {AVAILABILITY_STATUSES.map((st) => (
                          <option key={st} value={st} className="bg-white text-slate-900">
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                          prop.status === 'Approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {prop.status === 'Approved' ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                        {prop.status}
                      </span>
                    </td>

                    <td className="py-3.5 pl-4 text-right space-x-2 whitespace-nowrap">
                      <Link
                        href={`/broker/edit/${encodeURIComponent(prop.id)}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </Link>

                      <button
                        type="button"
                        onClick={() => {
                          if (
                            confirm(
                              `Permanently remove "${prop.title}" and delete all its photos from R2?`
                            )
                          ) {
                            deleteProperty(prop.id);
                          }
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-700 text-xs font-semibold transition"
                        title="Permanently Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}