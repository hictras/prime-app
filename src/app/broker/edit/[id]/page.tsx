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
      <div className="bg-white p-8 rounded-2xl border border-orange-200 shadow-2xs text-center space-y-3">
        <p className="text-slate-600 font-medium">Property not found.</p>
        <button
          type="button"
          onClick={() => router.push('/broker')}
          className="text-orange-600 hover:text-orange-700 font-bold text-sm hover:underline cursor-pointer"
        >
          ← Back to My Listings
        </button>
      </div>
    );
  }

  if (currentUser?.role === 'broker' && property.broker_id !== currentUser.id) {
    return (
      <div className="p-6 bg-rose-50 text-rose-700 rounded-2xl border border-rose-200 font-medium">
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
        <div className="h-96 w-full rounded-2xl bg-orange-50/70 border border-orange-100 animate-pulse" />
      }
    >
      <BrokerEditContent />
    </Suspense>
  );
}