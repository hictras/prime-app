'use client';

import { useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { useApp } from '@/context/AppContext';
import PropertyCard from '@/components/PropertyCard';
import LocationCascader from '@/components/LocationCascader';
import {
  LEBANON_LOCATIONS,
  LISTING_TYPES,
  PROPERTY_CATEGORIES,
  PROPERTY_TYPES,
  AVAILABILITY_STATUSES,
  PROPERTY_AMENITIES,
  AMENITIES,
} from '@/lib/realEstateMeta';
import {
  Search,
  SlidersHorizontal,
  Heart,
  LayoutGrid,
  Map as MapIcon,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

const PropertiesAllMap = dynamic(() => import('@/components/PropertiesAllMap'), {
  ssr: false,
  loading: () => (
    <div className="h-[560px] w-full rounded-2xl bg-orange-50/80 border border-orange-200 animate-pulse flex items-center justify-center text-sm text-orange-800">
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
  const [locationFilter, setLocationFilter] = useState({
    country: '',
    city: '',
    area: '',
  });
  const [amenityFilter, setAmenityFilter] = useState<string>('All');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');

  const approvedProperties = useMemo(
    () => properties.filter((p) => p.status === 'Approved'),
    [properties]
  );

  const filtered = useMemo(() => {
    return approvedProperties.filter((p) => {
      const rec = p as unknown as Record<string, unknown>;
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
        listingTypeFilter === 'All' ||
        (p.listing_type || 'For Sale') === listingTypeFilter;

      const currentAvail = p.availability || 'Available';
      const matchesAvailability =
        availabilityFilter === 'All'
          ? true
          : availabilityFilter === 'Active'
          ? currentAvail === 'Available' || currentAvail === 'Reserved'
          : currentAvail === availabilityFilter;

      const matchesCategory =
        category === 'All' ||
        p.category?.trim().toLowerCase() === category.trim().toLowerCase();

      const matchesMuhafaza = muhafaza === 'All' || p.muhafaza === muhafaza;

      const propCountry = String(rec.country ?? '').trim();
      const propCity = String(p.city ?? '').trim();
      const propArea = String(rec.area ?? p.district ?? '').trim();

      const matchesCountry =
        !locationFilter.country ||
        !propCountry ||
        propCountry.toLowerCase() === locationFilter.country.toLowerCase();

      const matchesCity =
        !locationFilter.city ||
        propCity.toLowerCase() === locationFilter.city.toLowerCase() ||
        propArea.toLowerCase() === locationFilter.city.toLowerCase();

      const matchesArea =
        !locationFilter.area ||
        propArea.toLowerCase() === locationFilter.area.toLowerCase() ||
        (p.street || '').toLowerCase().includes(locationFilter.area.toLowerCase());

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
        amenityFilter === 'All' ||
        propAmenities.some(
          (a) => a.trim().toLowerCase() === amenityFilter.trim().toLowerCase()
        );

      const matchesFav =
        !onlyFavorites || (currentUser?.favorites.includes(p.id) ?? false);

      return (
        matchesSearch &&
        matchesListingType &&
        matchesAvailability &&
        matchesCategory &&
        matchesMuhafaza &&
        matchesCountry &&
        matchesCity &&
        matchesArea &&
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
    locationFilter,
    amenityFilter,
    onlyFavorites,
    currentUser,
  ]);

  const categories = useMemo(() => {
    const merged = new Set<string>([...PROPERTY_CATEGORIES]);
    for (const pt of PROPERTY_TYPES) {
      merged.add(pt.name);
    }
    return Array.from(merged);
  }, []);

  const allAmenities = useMemo(() => {
    const merged = new Set<string>([...PROPERTY_AMENITIES]);
    for (const am of AMENITIES) {
      merged.add(am.value);
    }
    return Array.from(merged);
  }, []);

  const muhafazat = ['All', ...Object.keys(LEBANON_LOCATIONS)];

  const resetAllFilters = () => {
    setSearch('');
    setListingTypeFilter('All');
    setAvailabilityFilter('Active');
    setCategory('All');
    setMuhafaza('All');
    setLocationFilter({ country: '', city: '', area: '' });
    setAmenityFilter('All');
    setOnlyFavorites(false);
  };

  return (
    <div className="space-y-8">
      {/* Bright Red-Orange Hero & Search */}
      <section className="bg-gradient-to-br from-orange-50 via-white to-amber-50 border border-orange-200/80 rounded-2xl p-6 md:p-8 shadow-xs">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-bold mb-3">
          <Sparkles className="w-3.5 h-3.5 text-orange-600" />
          Fresh &amp; Verified Listings
        </div>

        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900">
          Find Verified Properties Across Lebanon
        </h1>
        <p className="text-slate-600 mt-2 max-w-2xl text-sm md:text-base">
          Browse apartments, villas, stores, offices, warehouses, and land for sale, rent,
          or co-ownership with exact map pins and cadastral plot numbers.2823
        </p>

        {/* Row 1: Search + Deal Type + Category Dropdown + Muhafaza + Amenities */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="sm:col-span-2 relative">
            <Search className="w-4 h-4 text-orange-600 absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="Search city, district, street, plot # or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-orange-200 text-slate-900 text-sm focus:ring-2 focus:ring-orange-500/30 focus:border-orange-600 outline-none shadow-2xs"
            />
          </div>

          <select
            aria-label="Deal Type"
            value={listingTypeFilter}
            onChange={(e) => setListingTypeFilter(e.target.value)}
            className="p-2.5 rounded-xl bg-white border border-orange-200 text-slate-800 text-sm focus:ring-2 focus:ring-orange-500/30 focus:border-orange-600 outline-none shadow-2xs"
          >
            <option value="All">All Deal Types</option>
            {LISTING_TYPES.map((lt) => (
              <option key={lt} value={lt}>
                {lt}
              </option>
            ))}
          </select>

          <select
            aria-label="Property Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="p-2.5 rounded-xl bg-white border border-orange-200 text-slate-800 text-sm focus:ring-2 focus:ring-orange-500/30 focus:border-orange-600 outline-none shadow-2xs"
          >
            <option value="All">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            aria-label="Muhafaza"
            value={muhafaza}
            onChange={(e) => setMuhafaza(e.target.value)}
            className="p-2.5 rounded-xl bg-white border border-orange-200 text-slate-800 text-sm focus:ring-2 focus:ring-orange-500/30 focus:border-orange-600 outline-none shadow-2xs"
          >
            {muhafazat.map((m) => (
              <option key={m} value={m}>
                {m === 'All' ? 'All Muhafazat' : m}
              </option>
            ))}
          </select>

          <select
            aria-label="Amenities"
            value={amenityFilter}
            onChange={(e) => setAmenityFilter(e.target.value)}
            className="p-2.5 rounded-xl bg-white border border-orange-200 text-slate-800 text-sm focus:ring-2 focus:ring-orange-500/30 focus:border-orange-600 outline-none shadow-2xs"
          >
            <option value="All">All Amenities</option>
            {allAmenities.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>

        {/* Row 2: Cascading Country -> City/District -> Area */}
        <div className="mt-3 bg-white border border-orange-200/80 rounded-xl p-3.5 shadow-2xs [&_select]:border-orange-200 [&_select:focus]:border-orange-600 [&_select:focus]:ring-orange-500/30">
          <LocationCascader
            country={locationFilter.country}
            city={locationFilter.city}
            area={locationFilter.area}
            allowAll
            onChange={setLocationFilter}
          />
        </div>

        {/* Row 3: Availability + Saved + Reset */}
        <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
          <select
            aria-label="Availability Status"
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-white border border-orange-200 text-slate-700 text-xs font-semibold outline-none focus:border-orange-600"
          >
            <option value="Active">Active (Available &amp; Reserved)</option>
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
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition border cursor-pointer ${
                onlyFavorites
                  ? 'bg-orange-600 text-white border-orange-600'
                  : 'bg-white text-slate-700 border-orange-200 hover:bg-orange-50 hover:border-orange-300'
              }`}
            >
              <Heart
                className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-white' : 'text-orange-600'}`}
              />
              Saved ({currentUser.favorites.length})
            </button>
          )}

          <button
            type="button"
            onClick={resetAllFilters}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-white border border-orange-200 text-orange-700 hover:bg-orange-50 text-xs font-semibold transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </section>

      {/* Results Header + Grid / Map Switcher */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-orange-600" />
            Available Properties ({filtered.length})
          </h2>

          <div className="inline-flex rounded-xl bg-orange-50 border border-orange-200 p-1">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-orange-600 text-white shadow-2xs'
                  : 'text-slate-700 hover:text-orange-800'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              Grid View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                viewMode === 'map'
                  ? 'bg-orange-600 text-white shadow-2xs'
                  : 'text-slate-700 hover:text-orange-800'
              }`}
            >
              <MapIcon className="w-4 h-4" />
              Map View
            </button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-orange-200/80 text-center text-slate-500">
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