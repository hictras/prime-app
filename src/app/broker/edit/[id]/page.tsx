'use client';

import { Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import BrokerPropertyForm from '@/components/BrokerPropertyForm';

function BrokerEditContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { properties, currentUser } = useApp();

  const property = properties.find((p) => p.id === id);

  if (!property) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center space-y-3">
        <p className="text-slate-600">Property not found.</p>
        <button
          type="button"
          onClick={() => router.push('/broker')}
          className="text-emerald-600 font-semibold text-sm hover:underline"
        >
          ← Back to My Listings
        </button>
      </div>
    );
  }

  if (currentUser?.role === 'broker' && property.broker_id !== currentUser.id) {
    return (
      <div className="p-6 bg-rose-50 text-rose-700 rounded-xl border border-rose-200">
        You can only edit properties listed under your own broker account.
      </div>
    );
  }

  return <BrokerPropertyForm initialProperty={property} />;
}

export default function BrokerEditPage() {
  return (
    <Suspense
      fallback={
        <div className="h-96 w-full rounded-2xl bg-slate-100 animate-pulse" />
      }
    >
      <BrokerEditContent />
    </Suspense>
  );
}