'use client';

import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Trash2,
  Building2,
  Users,
} from 'lucide-react';

export default function AdminPage() {
  const app = useApp() as {
    properties?: Array<{
      id: string;
      title: string;
      price: number;
      currency?: string;
      category: string;
      city: string;
      status?: string;
      availability?: string;
      owner_name?: string;
    }>;
    users?: Array<{
      id: string;
      name: string;
      email: string;
      role: string;
    }>;
    updatePropertyStatus?: (id: string, status: string) => void;
    deleteProperty?: (id: string) => void;
  };

  const [filterStatus, setFilterStatus] = useState<'ALL' | 'Pending' | 'Approved' | 'Rejected'>('ALL');

  const properties = app.properties ?? [];
  const users = app.users ?? [];

  const filtered = properties.filter((p) =>
    filterStatus === 'ALL' ? true : (p.status || 'Approved') === filterStatus
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="bg-gradient-to-br from-orange-50 via-white to-amber-50 border border-orange-200 rounded-2xl p-6 sm:p-8 shadow-2xs flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-bold">
            <ShieldCheck className="w-3.5 h-3.5 text-orange-600" />
            Admin Control Panel
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Listing Moderation &amp; Directory
          </h1>
          <p className="text-sm text-slate-600">
            Review submitted properties, approve listings, and monitor registered accounts.
          </p>
        </div>

        <div className="flex gap-3">
          <div className="px-4 py-2.5 rounded-xl bg-white border border-orange-200 text-center">
            <div className="text-[11px] font-bold uppercase text-slate-500">
              Properties
            </div>
            <div className="text-xl font-extrabold text-orange-600">
              {properties.length}
            </div>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-white border border-orange-200 text-center">
            <div className="text-[11px] font-bold uppercase text-slate-500">
              Users
            </div>
            <div className="text-xl font-extrabold text-slate-900">
              {users.length}
            </div>
          </div>
        </div>
      </section>

      {/* Moderation Table */}
      <section className="bg-white rounded-2xl border border-orange-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-orange-100 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-orange-600" />
            Property Approvals ({filtered.length})
          </h2>

          <div className="flex gap-1.5">
            {(['ALL', 'Pending', 'Approved', 'Rejected'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilterStatus(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  filterStatus === st
                    ? 'bg-orange-600 text-white border-orange-600'
                    : 'bg-white text-slate-700 border-orange-200 hover:bg-orange-50'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-orange-50/70 text-xs font-bold uppercase text-orange-900 border-b border-orange-100">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Property</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-orange-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    No properties in this status.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const status = p.status || 'Approved';
                  return (
                    <tr key={p.id} className="hover:bg-orange-50/30">
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">
                        {p.id}
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-900">
                        {p.title}
                        <div className="text-xs font-normal text-slate-500">
                          {p.category}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-700">{p.city}</td>
                      <td className="px-4 py-3 font-bold text-orange-600">
                        {(p.currency || '$') + Number(p.price || 0).toLocaleString()}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            status === 'Approved'
                              ? 'bg-orange-100 text-orange-800'
                              : status === 'Pending'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => app.updatePropertyStatus?.(p.id, 'Approved')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold transition cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => app.updatePropertyStatus?.(p.id, 'Rejected')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold transition cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Reject
                        </button>
                        <button
                          type="button"
                          onClick={() => app.deleteProperty?.(p.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-800 text-xs font-bold transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Users Table */}
      {users.length > 0 && (
        <section className="bg-white rounded-2xl border border-orange-200 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-orange-100">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-orange-600" />
              Registered Accounts ({users.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-orange-50/70 text-xs font-bold uppercase text-orange-900 border-b border-orange-100">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-100">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3 font-bold text-slate-900">{u.name}</td>
                    <td className="px-4 py-3 text-slate-600">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className="px-2.5 py-0.5 rounded-md bg-orange-100 text-orange-800 text-xs font-bold uppercase">
                        {u.role}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}