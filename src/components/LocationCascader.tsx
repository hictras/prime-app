'use client';

import {
  COUNTRIES,
  getCitiesByCountry,
  getAreasByCity,
} from '@/lib/realEstateMeta';

interface LocationCascaderProps {
  country: string;
  city: string;
  area: string;
  onChange: (next: { country: string; city: string; area: string }) => void;
  allowAll?: boolean;
  required?: boolean;
}

export default function LocationCascader({
  country,
  city,
  area,
  onChange,
  allowAll = false,
  required = false,
}: LocationCascaderProps) {
  const cities = country ? getCitiesByCountry(country) : [];
  const areas = country && city ? getAreasByCity(country, city) : [];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {/* Country */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Country
        </label>
        <select
          required={required}
          value={country}
          onChange={(e) =>
            onChange({
              country: e.target.value,
              city: '',
              area: '',
            })
          }
          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-600"
        >
          <option value="">{allowAll ? 'All Countries' : 'Select Country'}</option>
          {COUNTRIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* City / District */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          City / District
        </label>
        <select
          required={required && cities.length > 0}
          disabled={!country}
          value={city}
          onChange={(e) =>
            onChange({
              country,
              city: e.target.value,
              area: '',
            })
          }
          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-600"
        >
          <option value="">
            {allowAll ? 'All Cities / Districts' : 'Select City / District'}
          </option>
          {cities.map((ct) => (
            <option key={ct} value={ct}>
              {ct}
            </option>
          ))}
        </select>
      </div>

      {/* Area / Sub-location */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Area / Neighborhood
        </label>
        <select
          required={required && areas.length > 0}
          disabled={!city || areas.length === 0}
          value={area}
          onChange={(e) =>
            onChange({
              country,
              city,
              area: e.target.value,
            })
          }
          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-600"
        >
          <option value="">
            {areas.length === 0 && city
              ? 'No sub-areas'
              : allowAll
              ? 'All Areas'
              : 'Select Area'}
          </option>
          {areas.map((ar) => (
            <option key={ar} value={ar}>
              {ar}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}