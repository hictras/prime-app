'use client';

import { useApp } from '@/context/AppContext';
import PropertyCard from '@/components/PropertyCard';
import Link from 'next/link';

export default function FavoritesPage() {
  const { currentUser, properties } = useApp();

  if (!currentUser) {
    return (
      <div className="text-center py-16 bg-white rounded-xl border border-slate-200">
        <p className="text-slate-600 mb-4">You must be logged in to view saved properties.</p>
        <Link href="/login" className="bg-emerald-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium">
          Go to Login
        </Link>
      </div>
    );
  }

  const favoriteProperties = properties.filter((p) => currentUser.favorites.includes(p.id));

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">
        My Saved Favorites ({favoriteProperties.length})
      </h1>

      {favoriteProperties.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-slate-200">
          <p className="text-slate-500">You haven&apos;t added any properties to your favorites yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {favoriteProperties.map((prop) => (
            <PropertyCard key={prop.id} property={prop} />
          ))}
        </div>
      )}
    </div>
  );
}