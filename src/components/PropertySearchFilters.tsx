'use client';

import { useState } from 'react';
import {
  PROPERTY_TYPES,
  PROPERTY_BUSINESS_TYPES,
  NUMBER_OF_BEDROOMS,
  FURNISHED_LIST,
  AMENITIES,
} from '@/lib/realEstateMeta';
import LocationCascader from '@/components/LocationCascader';
import { SlidersHorizontal, RotateCcw } from 'lucide-react';

export interface ListingSearchFilterState {
  query: string;
  country: string;
  city: string;
  area: string;
  propertyType: string;
  businessType: string;
  bedrooms: string;
  furnished: string;
  amenities: string[];
}

export const INITIAL_SEARCH_FILTERS: ListingSearchFilterState = {
  query: '',
  country: 'Lebanon',
  city: '',
  area: '',
  propertyType: '',
  businessType: '',
  bedrooms: 'Any',
  furnished: '',
  amenities: [],
};

interface PropertySearchFiltersProps {
  filters: ListingSearchFilterState;
  onChange: (next: ListingSearchFilterState) => void;
}

export default function PropertySearchFilters({
  filters,
  onChange,
}: PropertySearchFiltersProps) {
  const [showAmenities, setShowAmenities] = useState(false);

  const toggleAmenity = (name: string) => {
    const exists = filters.amenities.includes(name);
    onChange({
      ...filters,
      amenities: exists
        ? filters.amenities.filter((a) => a !== name)
        : [...filters.amenities, name],
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-4">
      {/* Row 1: Keyword + Purpose + Property Type + Bedrooms + Furnished */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <input
          type="text"
          value={filters.query}
          onChange={(e) => onChange({ ...filters, query: e.target.value })}
          placeholder="Keyword, title, or ID..."
          className="px-3.5 py-2 text-sm border border-slate-300 rounded-xl bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-600"
        />

        <select
          aria-label="Sale or Rental"
          value={filters.businessType}
          onChange={(e) =>
            onChange({ ...filters, businessType: e.target.value })
          }
          className="px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
        >
          <option value="">Sale &amp; Rental</option>
          {PROPERTY_BUSINESS_TYPES.map((bt) => (
            <option key={bt.id} value={bt.value}>
              {bt.value}
            </option>
          ))}
        </select>

        <select
          aria-label="Property Type"
          value={filters.propertyType}
          onChange={(e) =>
            onChange({ ...filters, propertyType: e.target.value })
          }
          className="px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
        >
          <option value="">All Property Types</option>
          {PROPERTY_TYPES.map((pt) => (
            <option key={pt.id} value={pt.name}>
              {pt.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Bedrooms"
          value={filters.bedrooms}
          onChange={(e) => onChange({ ...filters, bedrooms: e.target.value })}
          className="px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
        >
          {NUMBER_OF_BEDROOMS.map((b) => (
            <option key={b.id} value={b.value}>
              {b.id === 0 ? 'Bedrooms: Any' : `${b.value} Bed${b.id === 1 ? '' : 's'}`}
            </option>
          ))}
        </select>

        <select
          aria-label="Furnishing"
          value={filters.furnished}
          onChange={(e) => onChange({ ...filters, furnished: e.target.value })}
          className="px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
        >
          <option value="">Furnishing: Any</option>
          {FURNISHED_LIST.map((f) => (
            <option key={f.id} value={f.value}>
              {f.value}
            </option>
          ))}
        </select>
      </div>

      {/* Row 2: Cascading Country -> City/District -> Area */}
      <LocationCascader
        country={filters.country}
        city={filters.city}
        area={filters.area}
        allowAll
        onChange={({ country, city, area }) =>
          onChange({ ...filters, country, city, area })
        }
      />

      {/* Row 3: Expandable Amenities & Reset */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={() => setShowAmenities((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-emerald-700"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          {showAmenities ? 'Hide Amenities' : 'Filter by Amenities'}
          {filters.amenities.length > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              {filters.amenities.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => onChange(INITIAL_SEARCH_FILTERS)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Filters
        </button>
      </div>

      {showAmenities && (
        <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-1.5">
          {AMENITIES.map((am) => {
            const active = filters.amenities.includes(am.value);
            return (
              <button
                key={am.id}
                type="button"
                onClick={() => toggleAmenity(am.value)}
                className={`px-2.5 py-1 rounded-full text-xs font-medium border transition ${
                  active
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {am.value}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}