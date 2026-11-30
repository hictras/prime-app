'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import {
  MapPin,
  Layers,
  Calendar,
  Maximize2,
  Heart,
  Image as ImageIcon,
} from 'lucide-react';

export interface PropertyItem {
  id: string;
  title: string;
  price: number;
  currency?: string;
  listing_type?: string;
  rent_period?: string;
  category: string;
  muhafaza: string;
  city: string;
  district?: string;
  street?: string;
  plot_number?: string;
  floor?: string;
  area_sqm?: number;
  bedrooms?: number;
  bathrooms?: number;
  status?: string;
  availability?: string;
  images_json?: string;
  images?: unknown;
  photos?: unknown;
  imageUrl?: string;
  created_at?: string;
  owner_name?: string;
  [key: string]: unknown;
}

function normalizeImageUrl(raw: unknown): string {
  if (!raw) return '';
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return '';
    if (
      trimmed.startsWith('http://') ||
      trimmed.startsWith('https://') ||
      trimmed.startsWith('data:') ||
      trimmed.startsWith('blob:') ||
      trimmed.startsWith('/')
    ) {
      return trimmed;
    }
    return `/${trimmed}`;
  }
  if (typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    return normalizeImageUrl(
      obj.url ?? obj.src ?? obj.imageUrl ?? obj.image_url ?? obj.path
    );
  }
  return '';
}

function extractCardImages(property: PropertyItem): string[] {
  const rec = property as unknown as Record<string, unknown>;
  const candidates = [
    rec.images_json,
    rec.images,
    rec.photos,
    rec.media,
    rec.gallery,
    rec.imageUrl,
    rec.image_url,
    rec.image,
    rec.coverImage,
    rec.cover_image,
    rec.thumbnail,
  ];

  for (const cand of candidates) {
    if (!cand) continue;

    if (Array.isArray(cand)) {
      const urls = cand.map(normalizeImageUrl).filter(Boolean);
      if (urls.length > 0) return urls;
    }

    if (typeof cand === 'string') {
      const trimmed = cand.trim();
      if (!trimmed) continue;

      if (trimmed.startsWith('[')) {
        try {
          const parsed = JSON.parse(trimmed);
          if (Array.isArray(parsed)) {
            const urls = parsed.map(normalizeImageUrl).filter(Boolean);
            if (urls.length > 0) return urls;
          }
        } catch {
          // fall through
        }
      } else if (trimmed.includes(',')) {
        const urls = trimmed.split(',').map(normalizeImageUrl).filter(Boolean);
        if (urls.length > 0) return urls;
      } else {
        const single = normalizeImageUrl(trimmed);
        if (single) return [single];
      }
    }
  }

  return [];
}

function formatPrice(amount: number, currency = '$', rentPeriod?: string) {
  const num = Number(amount);
  const formatted = Number.isFinite(num)
    ? num.toLocaleString('en-US')
    : String(amount);
  const suffix = rentPeriod ? ` / ${rentPeriod.replace(/^Per\s+/i, '')}` : '';
  return `${currency}${formatted}${suffix}`;
}

export default function PropertyCard({ property }: { property: PropertyItem }) {
  const { currentUser, toggleFavorite } = useApp();
  const [imgError, setImgError] = useState(false);

  const images = extractCardImages(property);
  const coverUrl = !imgError && images[0] ? images[0] : '';
  const isSaved = currentUser?.favorites?.includes(property.id) ?? false;

  const locationLine = [property.district, property.city, property.muhafaza]
    .filter((v) => v && String(v).trim().length > 0)
    .join(', ');

  const avail = property.availability || 'Available';

  const availStyle =
    avail === 'Available'
      ? 'bg-orange-600 text-white'
      : avail === 'Reserved'
      ? 'bg-amber-500 text-white'
      : 'bg-rose-600 text-white';

  const formattedDate = property.created_at
    ? new Date(property.created_at).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '';

  return (
    <div className="bg-white rounded-2xl border border-orange-200/80 shadow-xs hover:shadow-md hover:border-orange-300 transition overflow-hidden flex flex-col">
      {/* Image Container */}
      <div className="relative h-48 bg-orange-50/60 overflow-hidden">
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={property.title}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-orange-300 gap-1">
            <ImageIcon className="w-8 h-8" />
            <span className="text-xs font-medium text-slate-500">No photo</span>
          </div>
        )}

        {/* Top-Left Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-lg bg-orange-600 text-white text-[11px] font-bold shadow-2xs">
            {property.listing_type || 'For Sale'}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-white/95 text-orange-800 border border-orange-200 text-[11px] font-semibold shadow-2xs">
            {property.category}
          </span>
        </div>

        {/* Top-Right Favorite Button */}
        {currentUser && (
          <button
            type="button"
            onClick={() => toggleFavorite?.(property.id)}
            aria-label={isSaved ? 'Remove from saved' : 'Save property'}
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 hover:bg-orange-50 border border-orange-200 flex items-center justify-center shadow-2xs transition"
          >
            <Heart
              className={`w-4 h-4 ${
                isSaved ? 'fill-orange-600 text-orange-600' : 'text-slate-600'
              }`}
            />
          </button>
        )}

        {/* Bottom Badges */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold shadow-2xs ${availStyle}`}
            >
              {avail}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-white/95 text-slate-800 border border-orange-200 text-[11px] font-mono font-semibold shadow-2xs">
              {property.id}
            </span>
          </div>

          {images.length > 0 && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/95 text-orange-800 border border-orange-200 text-[11px] font-bold shadow-2xs">
              <ImageIcon className="w-3 h-3 text-orange-600" />
              {images.length}
            </span>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-1.5">
          <h3 className="text-lg font-bold text-slate-900 line-clamp-1">
            {property.title}
          </h3>

          <p className="text-xl font-extrabold text-orange-600">
            {formatPrice(property.price, property.currency, property.rent_period)}
          </p>

          {locationLine && (
            <p className="text-xs text-slate-600 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-orange-600 shrink-0" />
              <span className="line-clamp-1">{locationLine}</span>
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-0.5">
            <span className="inline-flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-orange-500 shrink-0" />
              {property.category}
              {property.plot_number ? ` • #${property.plot_number}` : ''}
            </span>
            {formattedDate && (
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                {formattedDate}
              </span>
            )}
          </div>
        </div>

        <div className="space-y-3 pt-3 border-t border-orange-100">
          <div className="flex items-center justify-between text-xs text-slate-700">
            <span className="font-medium text-slate-600">
              {property.category}
            </span>
            {property.area_sqm ? (
              <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                <Maximize2 className="w-3.5 h-3.5 text-orange-600" />
                {property.area_sqm} m²
              </span>
            ) : null}
          </div>

          <Link
            href={`/properties/${property.id}`}
            className="block w-full text-center py-2.5 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold shadow-2xs transition"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}