'use client';

import {
  PROPERTY_TYPES,
  PROPERTY_BUSINESS_TYPES,
  PROPERTY_STATUSES,
  PAYMENT_TYPES,
  FURNISHED_LIST,
  NUMBER_OF_BEDROOMS,
  NUMBER_OF_BATHROOMS,
  NUMBER_OF_PARKING_SPACES,
  FLOORS,
  AMENITIES,
} from '@/lib/realEstateMeta';
import LocationCascader from '@/components/LocationCascader';

export interface PropertyFormValues {
  country: string;
  city: string;
  area: string;
  propertyType: string;
  businessType: string;
  propertyStatus: string;
  paymentType: string;
  furnished: string;
  bedrooms: string;
  bathrooms: string;
  parkingSpaces: string;
  floor: string;
  amenities: string[];
}

interface PropertyFormFieldsProps {
  values: PropertyFormValues;
  onChange: (updated: PropertyFormValues) => void;
}

export default function PropertyFormFields({
  values,
  onChange,
}: PropertyFormFieldsProps) {
  const setField = <K extends keyof PropertyFormValues>(
    key: K,
    val: PropertyFormValues[K]
  ) => {
    onChange({ ...values, [key]: val });
  };

  const toggleAmenity = (amenityValue: string) => {
    const exists = values.amenities.includes(amenityValue);
    const next = exists
      ? values.amenities.filter((item) => item !== amenityValue)
      : [...values.amenities, amenityValue];
    setField('amenities', next);
  };

  return (
    <div className="space-y-6">
      {/* 1. Location Cascader (Defaulting to Lebanon) */}
      <div className="space-y-2">
        <h3 className="text-sm font-bold text-slate-900">Location</h3>
        <LocationCascader
          country={values.country}
          city={values.city}
          area={values.area}
          required
          onChange={({ country, city, area }) =>
            onChange({ ...values, country, city, area })
          }
        />
      </div>

      {/* 2. Property Type Selector with Icons */}
      <div className="space-y-2">
        <label className="block text-sm font-bold text-slate-900">
          Property Type
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {PROPERTY_TYPES.map((pt) => {
            const selected = values.propertyType === pt.name;
            return (
              <button
                key={pt.id}
                type="button"
                onClick={() => setField('propertyType', pt.name)}
                className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition ${
                  selected
                    ? 'border-emerald-600 bg-emerald-50/70 text-emerald-950 ring-2 ring-emerald-500/20'
                    : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-800'
                }`}
              >
                <img
                  src={pt.imgUrl}
                  alt={pt.name}
                  className="w-7 h-7 object-contain shrink-0"
                />
                <span className="text-xs font-semibold leading-tight">
                  {pt.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Transaction, Status, Payment & Furnishing */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Listing Purpose
          </label>
          <select
            value={values.businessType}
            onChange={(e) => setField('businessType', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
          >
            {PROPERTY_BUSINESS_TYPES.map((bt) => (
              <option key={bt.id} value={bt.value}>
                {bt.value}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Property Status
          </label>
          <select
            value={values.propertyStatus}
            onChange={(e) => setField('propertyStatus', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
          >
            {PROPERTY_STATUSES.map((st) => (
              <option key={st.id} value={st.value}>
                {st.value}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Payment Method
          </label>
          <select
            value={values.paymentType}
            onChange={(e) => setField('paymentType', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
          >
            {PAYMENT_TYPES.map((pm) => (
              <option key={pm.id} value={pm.value}>
                {pm.value}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Furnishing
          </label>
          <select
            value={values.furnished}
            onChange={(e) => setField('furnished', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
          >
            {FURNISHED_LIST.map((f) => (
              <option key={f.id} value={f.value}>
                {f.value}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 4. Bedrooms, Bathrooms, Parking & Floor */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Bedrooms
          </label>
          <select
            value={values.bedrooms}
            onChange={(e) => setField('bedrooms', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
          >
            {NUMBER_OF_BEDROOMS.filter((b) => b.id !== 0).map((b) => (
              <option key={b.id} value={b.value}>
                {b.value}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Bathrooms
          </label>
          <select
            value={values.bathrooms}
            onChange={(e) => setField('bathrooms', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
          >
            {NUMBER_OF_BATHROOMS.filter((b) => b.id !== 0).map((b) => (
              <option key={b.id} value={b.value}>
                {b.value}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Parking Spaces
          </label>
          <select
            value={values.parkingSpaces}
            onChange={(e) => setField('parkingSpaces', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
          >
            {NUMBER_OF_PARKING_SPACES.filter((p) => p.id !== 0).map((p) => (
              <option key={p.id} value={p.value}>
                {p.value}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Floor Level
          </label>
          <select
            value={values.floor}
            onChange={(e) => setField('floor', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
          >
            {FLOORS.filter((fl) => fl.id !== null).map((fl) => (
              <option key={String(fl.id)} value={fl.value}>
                {fl.value}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 5. Amenities Multi-Select Pills */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-sm font-bold text-slate-900">
            Amenities ({values.amenities.length} selected)
          </label>
          {values.amenities.length > 0 && (
            <button
              type="button"
              onClick={() => setField('amenities', [])}
              className="text-xs font-semibold text-rose-600 hover:underline"
            >
              Clear all
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {AMENITIES.map((am) => {
            const active = values.amenities.includes(am.value);
            return (
              <button
                key={am.id}
                type="button"
                onClick={() => toggleAmenity(am.value)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                  active
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {active ? `✓ ${am.value}` : am.value}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}