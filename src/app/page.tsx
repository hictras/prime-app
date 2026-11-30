'use client';

import { useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { useApp } from '@/context/AppContext';
import PropertyCard from '@/components/PropertyCard';
import {
  LEBANON_LOCATIONS,
  LISTING_TYPES,
  PROPERTY_CATEGORIES,
  AVAILABILITY_STATUSES,
  PROPERTY_AMENITIES,
} from '@/lib/realEstateMeta';
import { Search, SlidersHorizontal, Heart, LayoutGrid, Map as MapIcon } from 'lucide-react';

const PropertiesAllMap = dynamic(() => import('@/components/PropertiesAllMap'), {
  ssr: false,
  loading: () => (
    <div className="h-[560px] w-full rounded-2xl bg-slate-100 animate-pulse flex items-center justify-center text-sm text-slate-500">
      Loading properties map...
    </div>
  ),
});

export default function HomePage() {
  const { properties, currentUser } = useApp();

  const [search, setSearch] = useState('');
  const [listingTypeFilter, setListingTypeFilter] = useState<string>('All');
  const [availabilityFilter, setAvailabilityFilter] = useState<string>('Active');
  const [category, setCategory] = useState<string>('All');
  const [muhafaza, setMuhafaza] = useState<string>('All');
  const [amenityFilter, setAmenityFilter] = useState<string>('All');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');

  const approvedProperties = useMemo(
    () => properties.filter((p) => p.status === 'Approved'),
    [properties]
  );

  const filtered = useMemo(() => {
    return approvedProperties.filter((p) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        (p.district || '').toLowerCase().includes(q) ||
        (p.street || '').toLowerCase().includes(q) ||
        (p.plot_number || '').toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q);

      const matchesListingType =
        listingTypeFilter === 'All' || (p.listing_type || 'For Sale') === listingTypeFilter;

      const currentAvail = p.availability || 'Available';
      const matchesAvailability =
        availabilityFilter === 'All'
          ? true
          : availabilityFilter === 'Active'
          ? currentAvail === 'Available' || currentAvail === 'Reserved'
          : currentAvail === availabilityFilter;

      const matchesCategory = category === 'All' || p.category === category;
      const matchesMuhafaza = muhafaza === 'All' || p.muhafaza === muhafaza;

      let propAmenities: string[] = [];
      if (p.amenities_json) {
        try {
          const parsed = JSON.parse(p.amenities_json);
          if (Array.isArray(parsed)) propAmenities = parsed.map(String);
        } catch {
          // ignore
        }
      }
      const matchesAmenity =
        amenityFilter === 'All' || propAmenities.includes(amenityFilter);

      const matchesFav =
        !onlyFavorites || (currentUser?.favorites.includes(p.id) ?? false);

      return (
        matchesSearch &&
        matchesListingType &&
        matchesAvailability &&
        matchesCategory &&
        matchesMuhafaza &&
        matchesAmenity &&
        matchesFav
      );
    });
  }, [
    approvedProperties,
    search,
    listingTypeFilter,
    availabilityFilter,
    category,
    muhafaza,
    amenityFilter,
    onlyFavorites,
    currentUser,
  ]);

  const categories = ['All', ...PROPERTY_CATEGORIES];
  const muhafazat = ['All', ...Object.keys(LEBANON_LOCATIONS)];

  return (
    <div className="space-y-8">
      {/* Hero & Search */}
      <section className="bg-slate-900 text-white rounded-2xl p-8 md:p-10 shadow-md">
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
          Find Verified Properties Across Lebanon
        </h1>
        <p className="text-slate-300 mt-2 max-w-2xl text-sm md:text-base">
          Browse apartments, villas, stores, offices, warehouses, and land for sale, rent,
          or co-ownership with exact map pins and cadastral plot numbers.
        </p>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-5 gap-3">
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="Search city, district, street, plot # or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white text-slate-900 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <select
            value={listingTypeFilter}
            onChange={(e) => setListingTypeFilter(e.target.value)}
            className="p-2.5 rounded-xl bg-white text-slate-900 text-sm outline-none"
          >
            <option value="All">All Deal Types</option>
            {LISTING_TYPES.map((lt) => (
              <option key={lt} value={lt}>
                {lt}
              </option>
            ))}
          </select>

          <select
            value={muhafaza}
            onChange={(e) => setMuhafaza(e.target.value)}
            className="p-2.5 rounded-xl bg-white text-slate-900 text-sm outline-none"
          >
            {muhafazat.map((m) => (
              <option key={m} value={m}>
                {m === 'All' ? 'All Muhafazat' : m}
              </option>
            ))}
          </select>

          <select
            value={amenityFilter}
            onChange={(e) => setAmenityFilter(e.target.value)}
            className="p-2.5 rounded-xl bg-white text-slate-900 text-sm outline-none"
          >
            <option value="All">All Amenities</option>
            {PROPERTY_AMENITIES.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>

        {/* Category Pills + Availability + Saved */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                  category === cat
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <select
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              className="px-3 py-1.5 rounded-full bg-slate-800 text-slate-200 text-xs font-semibold outline-none"
            >
              <option value="Active">Active (Available & Reserved)</option>
              <option value="All">All Statuses (Include Sold/Rented)</option>
              {AVAILABILITY_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            {currentUser && (
              <button
                type="button"
                onClick={() => setOnlyFavorites((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                  onlyFavorites
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-white' : ''}`} />
                Saved ({currentUser.favorites.length})
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Results Header + Grid / Map Switcher */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-emerald-600" />
            Available Properties ({filtered.length})
          </h2>

          <div className="inline-flex rounded-xl bg-slate-200/80 p-1">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                viewMode === 'grid'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              Grid View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                viewMode === 'map'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MapIcon className="w-4 h-4 text-emerald-600" />
              Map View
            </button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-500">
            No approved properties match your current filters.
          </div>
        ) : viewMode === 'map' ? (
          <PropertiesAllMap properties={filtered} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filtered.map((prop) => (
              <PropertyCard key={prop.id} property={prop} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}