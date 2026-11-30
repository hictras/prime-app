'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { Building2, List, PlusCircle } from 'lucide-react';

function BrokerStudioNav() {
  const pathname = usePathname();
  const isListActive = pathname === '/broker';
  const isAddActive = pathname === '/broker/add';

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/broker"
        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition ${
          isListActive
            ? 'bg-emerald-600 text-white'
            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
        }`}
      >
        <List className="w-4 h-4" />
        My Listings
      </Link>

      <Link
        href="/broker/add"
        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition ${
          isAddActive
            ? 'bg-emerald-600 text-white'
            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
        }`}
      >
        <PlusCircle className="w-4 h-4" />
        Add Property
      </Link>
    </div>
  );
}

export default function BrokerLayout({ children }: { children: React.ReactNode }) {
  const { currentUser, loading } = useApp();

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <Building2 className="w-6 h-6 text-emerald-400" />
            Broker Studio
          </h1>
          <p className="text-slate-300 text-xs mt-1">
            Manage your property portfolio, mark Sold/Rented status, or publish new listings.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="flex items-center gap-2">
              <div className="h-8 w-24 rounded-xl bg-slate-800 animate-pulse" />
              <div className="h-8 w-28 rounded-xl bg-slate-800 animate-pulse" />
            </div>
          }
        >
          <BrokerStudioNav />
        </Suspense>
      </div>

      {!loading && !currentUser ? (
        <div className="p-8 bg-slate-50 text-slate-700 rounded-xl border border-slate-200">
          Please{' '}
          <Link href="/login" className="text-emerald-600 font-semibold underline">
            log in
          </Link>{' '}
          to access the Broker Studio.
        </div>
      ) : !loading &&
        currentUser &&
        currentUser.role !== 'broker' &&
        currentUser.role !== 'admin' ? (
        <div className="p-8 bg-rose-50 text-rose-700 rounded-xl border border-rose-200">
          Access Denied. Please log in as a <strong>Broker</strong> or <strong>Admin</strong> to
          manage listings.
        </div>
      ) : (
        children
      )}
    </div>
  );
}