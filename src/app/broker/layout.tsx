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
        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition border ${
          isListActive
            ? 'bg-orange-600 text-white border-orange-600 shadow-2xs'
            : 'bg-white text-slate-700 border-orange-200 hover:bg-orange-50 hover:text-orange-700'
        }`}
      >
        <List className="w-4 h-4" />
        My Listings
      </Link>

      <Link
        href="/broker/add"
        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition border ${
          isAddActive
            ? 'bg-orange-600 text-white border-orange-600 shadow-2xs'
            : 'bg-white text-slate-700 border-orange-200 hover:bg-orange-50 hover:text-orange-700'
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
      <div className="bg-gradient-to-br from-orange-50 via-white to-amber-50 border border-orange-200 text-slate-900 p-6 rounded-2xl shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2 text-slate-900">
            <span className="p-2 rounded-xl bg-orange-600 text-white shadow-2xs">
              <Building2 className="w-5 h-5" />
            </span>
            Broker Studio
          </h1>
          <p className="text-slate-600 text-xs mt-1.5">
            Manage your property portfolio, mark Sold/Rented status, or publish new listings.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="flex items-center gap-2">
              <div className="h-8 w-24 rounded-xl bg-orange-100/80 animate-pulse" />
              <div className="h-8 w-28 rounded-xl bg-orange-100/80 animate-pulse" />
            </div>
          }
        >
          <BrokerStudioNav />
        </Suspense>
      </div>

      {!loading && !currentUser ? (
        <div className="p-8 bg-white text-slate-700 rounded-2xl border border-orange-200 shadow-2xs">
          Please{' '}
          <Link href="/login" className="text-orange-600 font-bold underline">
            log in
          </Link>{' '}
          to access the Broker Studio.
        </div>
      ) : !loading &&
        currentUser &&
        currentUser.role !== 'broker' &&
        currentUser.role !== 'admin' ? (
        <div className="p-8 bg-rose-50 text-rose-700 rounded-2xl border border-rose-200">
          Access Denied. Please log in as a <strong>Broker</strong> or <strong>Admin</strong> to
          manage listings.
        </div>
      ) : (
        children
      )}
    </div>
  );
}