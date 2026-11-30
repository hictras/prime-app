'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { AVAILABILITY_STATUSES } from '@/lib/realEstateMeta';
import { AvailabilityStatus } from '@/types';
import {
  ShieldCheck,
  UserPlus,
  CheckCircle2,
  Clock,
  Trash2,
  Building2,
  Users,
  ExternalLink,
  MapPin,
  Layers,
  Percent,
  Calendar,
} from 'lucide-react';

export default function AdminDashboard() {
  const {
    currentUser,
    users,
    properties,
    loading,
    addBroker,
    togglePropertyStatus,
    updateAvailability,
    deleteProperty,
    deleteUser,
  } = useApp();

  const [brokerName, setBrokerName] = useState('');
  const [brokerEmail, setBrokerEmail] = useState('');
  const [brokerPhone, setBrokerPhone] = useState('');
  const [brokerPassword, setBrokerPassword] = useState('');
  const [creatingBroker, setCreatingBroker] = useState(false);
  const [brokerMsg, setBrokerMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  if (loading || !currentUser) {
    return null;
  }

  if (currentUser.role !== 'admin') {
    return (
      <div className="p-8 bg-rose-50 text-rose-700 rounded-xl border border-rose-200">
        Access Denied. Only <strong>Admins</strong> can view this control panel.
      </div>
    );
  }

  const handleCreateBroker = async (e: React.FormEvent) => {
    e.preventDefault();
    setBrokerMsg(null);
    setCreatingBroker(true);

    try {
      const created = await addBroker(brokerName, brokerEmail, brokerPassword, brokerPhone);
      setBrokerName('');
      setBrokerEmail('');
      setBrokerPhone('');
      setBrokerPassword('');
      setBrokerMsg({
        type: 'ok',
        text: `Broker account created for ${created.name} (${created.email}).`,
      });
    } catch (err: any) {
      setBrokerMsg({
        type: 'err',
        text: err.message || 'Failed to create broker account.',
      });
    } finally {
      setCreatingBroker(false);
    }
  };

  const pendingCount = properties.filter((p) => p.status === 'Pending').length;
  const approvedCount = properties.filter((p) => p.status === 'Approved').length;
  const brokersCount = users.filter((u) => u.role === 'broker').length;

  return (
    <div className="space-y-10">
      {/* Header & KPI Summary */}
      <div className="bg-slate-900 text-white p-6 md:p-8 rounded-2xl shadow-md flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold flex items-center gap-2.5">
            <ShieldCheck className="w-7 h-7 text-emerald-400" />
            Admin Control Center
          </h1>
          <p className="text-slate-300 text-sm mt-1">
            Approve or remove listings, manage availability, commission rates, and broker accounts.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="bg-slate-800 px-4 py-3 rounded-xl">
            <p className="text-xs text-slate-400">Pending</p>
            <p className="text-xl font-extrabold text-amber-400">{pendingCount}</p>
          </div>
          <div className="bg-slate-800 px-4 py-3 rounded-xl">
            <p className="text-xs text-slate-400">Approved</p>
            <p className="text-xl font-extrabold text-emerald-400">{approvedCount}</p>
          </div>
          <div className="bg-slate-800 px-4 py-3 rounded-xl">
            <p className="text-xs text-slate-400">Brokers</p>
            <p className="text-xl font-extrabold text-sky-400">{brokersCount}</p>
          </div>
        </div>
      </div>

      {/* Add New Broker Account */}
      <section className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2 mb-4">
          <UserPlus className="w-5 h-5 text-emerald-600" />
          Add New Broker Account
        </h2>

        {brokerMsg && (
          <div
            className={`mb-4 p-3 rounded-lg text-sm font-medium ${
              brokerMsg.type === 'ok'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-rose-50 text-rose-700 border border-rose-200'
            }`}
          >
            {brokerMsg.text}
          </div>
        )}

        <form onSubmit={handleCreateBroker} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            required
            type="text"
            placeholder="Broker Full Name"
            value={brokerName}
            onChange={(e) => setBrokerName(e.target.value)}
            className="p-2.5 border border-slate-300 rounded-lg text-sm"
          />
          <input
            required
            type="email"
            placeholder="Broker Email"
            value={brokerEmail}
            onChange={(e) => setBrokerEmail(e.target.value)}
            className="p-2.5 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="Phone (e.g. +961 3 000000)"
            value={brokerPhone}
            onChange={(e) => setBrokerPhone(e.target.value)}
            className="p-2.5 border border-slate-300 rounded-lg text-sm"
          />
          <input
            required
            type="password"
            minLength={6}
            placeholder="Temporary Password (min 6)"
            value={brokerPassword}
            onChange={(e) => setBrokerPassword(e.target.value)}
            className="p-2.5 border border-slate-300 rounded-lg text-sm"
          />
          <button
            type="submit"
            disabled={creatingBroker}
            className="md:col-span-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white font-semibold py-2.5 rounded-lg text-sm transition"
          >
            {creatingBroker ? 'Creating Broker...' : 'Create Broker Account'}
          </button>
        </form>
      </section>

      {/* Property Moderation Table */}
      <section className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-emerald-600" />
            All Property Listings ({properties.length})
          </h2>
          <Link
            href="/broker"
            className="text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-2 rounded-lg transition"
          >
            + Add Listing as Admin
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-3 pr-4">Property & Date</th>
                <th className="py-3 px-4">Location & Plot</th>
                <th className="py-3 px-4">Terms & Price</th>
                <th className="py-3 px-4">Broker & %</th>
                <th className="py-3 px-4">Availability</th>
                <th className="py-3 px-4">Approval</th>
                <th className="py-3 pl-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {properties.map((prop) => {
                const loc = [prop.city, prop.district, prop.muhafaza].filter(Boolean).join(', ');
                const postedDate = prop.created_at
                  ? new Date(prop.created_at).toLocaleDateString('en-GB', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })
                  : '—';

                return (
                  <tr key={prop.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 pr-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={prop.image_url || prop.image || ''}
                          alt={prop.title}
                          className="w-14 h-11 rounded-lg object-cover bg-slate-100 shrink-0"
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
                            {prop.id} • {prop.category} • {prop.area} m²
                          </p>
                          <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                            <Calendar className="w-3 h-3" /> Posted {postedDate}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      <p className="flex items-center gap-1 font-medium text-slate-800">
                        <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        {loc || prop.city}
                      </p>
                      {(prop.floor || prop.plot_number) && (
                        <p className="flex items-center gap-1 text-slate-500 mt-0.5">
                          <Layers className="w-3 h-3 shrink-0" />
                          {prop.floor || '—'}
                          {prop.plot_number ? ` • Plot #${prop.plot_number}` : ''}
                        </p>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 mb-1">
                        {prop.listing_type || 'For Sale'}
                      </span>
                      <p className="font-bold text-emerald-600">
                        ${Number(prop.price).toLocaleString()}
                        {prop.listing_type === 'For Rent' && prop.rent_period ? (
                          <span className="text-xs font-normal text-slate-500">
                            {' '}
                            / {prop.rent_period.replace('Per ', '')}
                          </span>
                        ) : null}
                      </p>
                    </td>

                    <td className="py-3.5 px-4 text-xs">
                      <p className="font-medium text-slate-800">{prop.broker_name}</p>
                      <p className="inline-flex items-center gap-0.5 text-amber-700 font-semibold mt-0.5">
                        <Percent className="w-3 h-3" />
                        {prop.broker_commission ?? 2.5}% fee
                      </p>
                    </td>

                    <td className="py-3.5 px-4">
                      <select
                        value={prop.availability || 'Available'}
                        onChange={(e) =>
                          updateAvailability(prop.id, e.target.value as AvailabilityStatus)
                        }
                        className="border border-slate-300 rounded-lg px-2 py-1 text-xs font-semibold bg-white"
                      >
                        {AVAILABILITY_STATUSES.map((st) => (
                          <option key={st} value={st}>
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
                      <button
                        type="button"
                        onClick={() => togglePropertyStatus(prop.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                          prop.status === 'Approved'
                            ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                            : 'bg-emerald-600 text-white hover:bg-emerald-700'
                        }`}
                      >
                        {prop.status === 'Approved' ? 'Set Pending' : 'Approve'}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Delete "${prop.title}" and all its R2 photos?`)) {
                            deleteProperty(prop.id);
                          }
                        }}
                        className="p-1.5 bg-rose-100 text-rose-600 hover:bg-rose-200 rounded-lg inline-flex items-center align-middle transition"
                        title="Delete Property & R2 Images"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}

              {properties.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No properties found in the database.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Registered Users & Brokers Table */}
      <section className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2 mb-5">
          <Users className="w-5 h-5 text-emerald-600" />
          Users & Brokers ({users.length})
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-3 pr-4">Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Phone</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 pl-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/70">
                  <td className="py-3 pr-4 font-semibold text-slate-900">{u.name}</td>
                  <td className="py-3 px-4 text-slate-600">{u.email}</td>
                  <td className="py-3 px-4 text-slate-500">{u.phone || '—'}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`uppercase px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        u.role === 'admin'
                          ? 'bg-sky-100 text-sky-800'
                          : u.role === 'broker'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 pl-4 text-right">
                    {u.id !== currentUser.id ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Remove user "${u.name}"?`)) {
                            deleteUser(u.id);
                          }
                        }}
                        className="p-1.5 bg-rose-100 text-rose-600 hover:bg-rose-200 rounded-lg inline-flex items-center transition"
                        title="Delete User"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400 italic">Current Admin</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}