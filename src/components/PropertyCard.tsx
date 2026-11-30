'use client';

import Link from 'next/link';
import { Property } from '@/types';
import { useApp } from '@/context/AppContext';
import { Heart, MapPin, Bed, Bath, Maximize, Trash2, Images, Layers, Calendar } from 'lucide-react';

interface Props {
  property: Property;
  showDelete?: boolean;
}

const AVAILABILITY_STYLES: Record<string, string> = {
  Available: 'bg-emerald-600 text-white',
  Sold: 'bg-rose-600 text-white',
  Rented: 'bg-indigo-600 text-white',
  Reserved: 'bg-amber-500 text-slate-950',
};

const WATERMARK_STYLES: Record<string, string> = {
  Sold: 'border-rose-500 text-rose-100 bg-rose-950/65',
  Rented: 'border-indigo-400 text-indigo-100 bg-indigo-950/65',
};

export default function PropertyCard({ property, showDelete = false }: Props) {
  const { currentUser, toggleFavorite, deleteProperty } = useApp();
  const isFavorite = currentUser?.favorites.includes(property.id) || false;
  const imgSrc = property.image_url || property.image || '';

  let photoCount = imgSrc ? 1 : 0;
  if (property.images_json) {
    try {
      const parsed = JSON.parse(property.images_json);
      if (Array.isArray(parsed) && parsed.length > 0) {
        photoCount = parsed.length;
      }
    } catch {
      // fallback to 1
    }
  }

  const locationLine = [property.city, property.district, property.muhafaza]
    .filter(Boolean)
    .join(', ');

  const availability = property.availability || 'Available';
  const availClass = AVAILABILITY_STYLES[availability] || 'bg-emerald-600 text-white';
  const showWatermark = availability === 'Sold' || availability === 'Rented';

  const postedDate = property.created_at
    ? new Date(property.created_at).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '';

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition flex flex-col">
      <div className="relative h-52 w-full bg-slate-100 overflow-hidden">
        {imgSrc && (
          <img
            src={imgSrc}
            alt={property.title}
            className={`w-full h-full object-cover ${showWatermark ? 'opacity-80' : ''}`}
          />
        )}

        {showWatermark && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-950/25">
            <span
              className={`-rotate-12 border-2 px-6 py-1.5 text-xl font-black uppercase tracking-[0.25em] rounded-lg shadow-lg backdrop-blur-[1px] ${
                WATERMARK_STYLES[availability]
              }`}
            >
              {availability}
            </span>
          </div>
        )}

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          <span className="bg-slate-900/85 text-white text-xs font-semibold px-2.5 py-1 rounded">
            {property.listing_type || 'For Sale'}
          </span>
          <span className="bg-white/95 text-slate-900 text-xs font-semibold px-2.5 py-1 rounded shadow-sm">
            {property.category}
          </span>
        </div>

        <div className="absolute bottom-3 left-3 flex items-center gap-1.5 z-10">
          <span className={`text-xs font-bold px-2.5 py-0.5 rounded shadow ${availClass}`}>
            {availability}
          </span>
          <span className="bg-slate-900/80 text-white text-xs font-mono px-2 py-0.5 rounded">
            {property.id}
          </span>
        </div>

        {photoCount > 1 && (
          <span className="absolute bottom-3 right-3 bg-slate-900/80 text-white text-xs font-medium px-2 py-0.5 rounded inline-flex items-center gap-1 z-10">
            <Images className="w-3.5 h-3.5" />
            {photoCount}
          </span>
        )}

        <button
          onClick={() => toggleFavorite(property.id)}
          className="absolute top-3 right-3 p-2 rounded-full bg-white/90 hover:bg-white shadow transition z-10"
          title="Save to Favorites"
        >
          <Heart
            className={`w-5 h-5 ${isFavorite ? 'fill-rose-500 text-rose-500' : 'text-slate-600'}`}
          />
        </button>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-lg font-bold text-slate-900 line-clamp-1">{property.title}</h3>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1">
            ${Number(property.price).toLocaleString()}
            {property.listing_type === 'For Rent' && property.rent_period ? (
              <span className="text-sm font-semibold text-slate-500">
                {' '}
                / {property.rent_period.replace('Per ', '')}
              </span>
            ) : null}
          </p>

          <p className="flex items-center text-slate-500 text-sm mt-2 line-clamp-1">
            <MapPin className="w-4 h-4 mr-1 text-slate-400 shrink-0" />
            {locationLine || property.city}
          </p>

          <div className="flex items-center justify-between text-slate-500 text-xs mt-1.5">
            {property.floor ? (
              <span className="flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                {property.floor}
                {property.plot_number ? ` • #${property.plot_number}` : ''}
              </span>
            ) : (
              <span />
            )}
            {postedDate && (
              <span className="flex items-center gap-1 text-slate-400">
                <Calendar className="w-3 h-3" />
                {postedDate}
              </span>
            )}
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-slate-600 text-sm">
          {property.bedrooms > 0 || property.bathrooms > 0 ? (
            <>
              <span className="flex items-center gap-1">
                <Bed className="w-4 h-4" /> {property.bedrooms} Beds
              </span>
              <span className="flex items-center gap-1">
                <Bath className="w-4 h-4" /> {property.bathrooms} Baths
              </span>
            </>
          ) : (
            <span className="text-xs font-medium text-slate-500">{property.category}</span>
          )}
          <span className="flex items-center gap-1">
            <Maximize className="w-4 h-4" /> {property.area} m²
          </span>
        </div>

        <div className="mt-4 flex gap-2">
          <Link
            href={`/properties/${property.id}`}
            className="flex-1 text-center bg-slate-900 hover:bg-slate-800 text-white py-2 rounded-lg text-sm font-medium transition"
          >
            View Details
          </Link>

          {showDelete && (
            <button
              onClick={() => deleteProperty(property.id)}
              className="p-2 bg-rose-100 text-rose-600 hover:bg-rose-200 rounded-lg transition"
              title="Delete Property"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}