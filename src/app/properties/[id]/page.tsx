'use client';

import { Suspense, useState, useMemo, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useParams, useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import {
  MapPin,
  Bed,
  Bath,
  Maximize,
  Heart,
  ArrowLeft,
  UserCheck,
  Send,
  ChevronLeft,
  ChevronRight,
  Layers,
  CheckCircle2,
  ExternalLink,
  Calendar,
  Percent,
} from 'lucide-react';

const PropertyMap = dynamic(() => import('@/components/PropertyMap'), {
  ssr: false,
  loading: () => (
    <div className="h-72 w-full rounded-xl bg-slate-100 animate-pulse flex items-center justify-center text-sm text-slate-500">
      Loading map...
    </div>
  ),
});

const AVAILABILITY_STYLES: Record<string, string> = {
  Available: 'bg-emerald-600 text-white',
  Sold: 'bg-rose-600 text-white',
  Rented: 'bg-indigo-600 text-white',
  Reserved: 'bg-amber-500 text-slate-950',
};

const WATERMARK_STYLES: Record<string, string> = {
  Sold: 'border-rose-400 text-rose-100 bg-rose-950/70',
  Rented: 'border-indigo-300 text-indigo-100 bg-indigo-950/70',
};

function PropertyDetailsContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { properties, currentUser, toggleFavorite, loading } = useApp();

  const [activeIndex, setActiveIndex] = useState(0);
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [sendingInquiry, setSendingInquiry] = useState(false);
  const [inquiryError, setInquiryError] = useState<string | null>(null);
  const [messageSent, setMessageSent] = useState(false);

  const property = properties.find((p) => p.id === id);

  useEffect(() => {
    if (currentUser?.name) {
      setSenderName((prev) => prev || currentUser.name);
    }
    if (currentUser?.email) {
      setSenderEmail((prev) => prev || currentUser.email);
    }
  }, [currentUser]);

  useEffect(() => {
    if (property) {
      setInquiryMessage(
        `Hi, I am interested in "${property.title}" (ID: ${property.id}).`
      );
      setMessageSent(false);
      setInquiryError(null);
    }
  }, [property?.id, property?.title]);

  const galleryUrls = useMemo(() => {
    if (!property) return [];
    const fallback = property.image_url || property.image || '';
    if (property.images_json) {
      try {
        const parsed = JSON.parse(property.images_json);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((item: any) => String(item.url || '')).filter(Boolean);
        }
      } catch {
        // fallback below
      }
    }
    return fallback ? [fallback] : [];
  }, [property]);

  const amenitiesList = useMemo(() => {
    if (!property?.amenities_json) return [];
    try {
      const parsed = JSON.parse(property.amenities_json);
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  }, [property]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto py-12">
        <div className="h-96 w-full rounded-2xl bg-slate-200 animate-pulse" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="text-center py-20">
        <p className="text-slate-600 text-lg">Property not found.</p>
        <button
          onClick={() => router.push('/')}
          className="mt-4 text-emerald-600 font-semibold hover:underline"
        >
          ← Back to Listings
        </button>
      </div>
    );
  }

  const isFavorite = currentUser?.favorites.includes(property.id) || false;
  const safeIndex = activeIndex < galleryUrls.length ? activeIndex : 0;
  const currentImg = galleryUrls[safeIndex] || '';

  const prevImage = () =>
    setActiveIndex((prev) => (prev - 1 + galleryUrls.length) % galleryUrls.length);
  const nextImage = () =>
    setActiveIndex((prev) => (prev + 1) % galleryUrls.length);

  const hasCoords =
    typeof property.latitude === 'number' &&
    typeof property.longitude === 'number' &&
    !Number.isNaN(property.latitude) &&
    !Number.isNaN(property.longitude);

  const googleMapsUrl = hasCoords
    ? `https://www.google.com/maps/search/?api=1&query=${property.latitude},${property.longitude}`
    : null;

  const availability = property.availability || 'Available';
  const availClass = AVAILABILITY_STYLES[availability] || 'bg-emerald-600 text-white';
  const showWatermark = availability === 'Sold' || availability === 'Rented';

  const postedDate = property.created_at
    ? new Date(property.created_at).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '—';

  const handleInquirySubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setInquiryError(null);
    setSendingInquiry(true);

    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyId: property.id,
          propertyTitle: property.title,
          brokerName: property.broker_name || 'Assigned Broker',
          senderName: senderName.trim(),
          senderEmail: senderEmail.trim(),
          message: inquiryMessage.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not send inquiry.');
      }

      setMessageSent(true);
    } catch (err: any) {
      setInquiryError(err?.message || 'Failed to send inquiry. Please try again.');
    } finally {
      setSendingInquiry(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-6 text-sm font-medium"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Listings
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Main Photo Viewer */}
        <div className="relative h-96 w-full bg-slate-900 overflow-hidden">
          {currentImg && (
            <img
              src={currentImg}
              alt={`${property.title} - Photo ${safeIndex + 1}`}
              className={`w-full h-full object-cover ${showWatermark ? 'opacity-75' : ''}`}
            />
          )}

          {showWatermark && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-slate-950/30 z-10">
              <span
                className={`-rotate-12 border-4 px-10 py-2.5 text-3xl md:text-4xl font-black uppercase tracking-[0.3em] rounded-xl shadow-2xl ${
                  WATERMARK_STYLES[availability]
                }`}
              >
                {availability}
              </span>
              <span className="mt-3 bg-slate-950/80 text-white text-xs font-medium px-3.5 py-1 rounded-full">
                This property is marked {availability.toLowerCase()}
              </span>
            </div>
          )}

          <div className="absolute top-4 left-4 flex flex-wrap gap-2 z-20">
            <span className={`px-3 py-1 rounded-md text-xs font-bold shadow ${availClass}`}>
              {availability}
            </span>
            <span className="bg-slate-900/85 text-white px-3 py-1 rounded-md text-xs font-semibold">
              {property.listing_type || 'For Sale'}
            </span>
            <span className="bg-white/95 text-slate-900 px-3 py-1 rounded-md text-xs font-semibold">
              {property.category}
            </span>
            <span className="bg-emerald-600 text-white px-3 py-1 rounded-md text-xs font-mono">
              ID: {property.id}
            </span>
          </div>

          {galleryUrls.length > 1 && (
            <>
              <button
                type="button"
                onClick={prevImage}
                className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow transition z-20"
                title="Previous Photo"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={nextImage}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow transition z-20"
                title="Next Photo"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <span className="absolute bottom-4 right-4 bg-slate-900/80 text-white text-xs font-medium px-3 py-1 rounded-full z-20">
                {safeIndex + 1} / {galleryUrls.length}
              </span>
            </>
          )}
        </div>

        {/* Thumbnail Strip */}
        {galleryUrls.length > 1 && (
          <div className="px-6 pt-4 flex gap-3 overflow-x-auto">
            {galleryUrls.map((url, idx) => (
              <button
                key={`${url}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`relative h-16 w-24 rounded-lg overflow-hidden shrink-0 border-2 transition ${
                  idx === safeIndex
                    ? 'border-emerald-600 ring-2 ring-emerald-500/30'
                    : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <img
                  src={url}
                  alt={`Thumbnail ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}

        <div className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-slate-900">{property.title}</h1>
                <p className="flex items-center text-slate-500 mt-2">
                  <MapPin className="w-4 h-4 mr-1 text-emerald-600 shrink-0" />
                  {[property.street, property.city, property.district, property.muhafaza]
                    .filter(Boolean)
                    .join(', ')}
                </p>
                <p className="flex items-center gap-3 text-xs text-slate-400 mt-2">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    Posted on {postedDate}
                  </span>
                  <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                    <Percent className="w-3.5 h-3.5" />
                    Broker Commission: {property.broker_commission ?? 2.5}%
                  </span>
                </p>
              </div>
              <button
                onClick={() => toggleFavorite(property.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition shrink-0 ${
                  isFavorite
                    ? 'bg-rose-50 border-rose-200 text-rose-600'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-500' : ''}`} />
                {isFavorite ? 'Saved' : 'Save'}
              </button>
            </div>

            <div className="flex flex-wrap items-baseline gap-3">
              <p className="text-3xl font-extrabold text-emerald-600">
                ${Number(property.price).toLocaleString()}
                {property.listing_type === 'For Rent' && property.rent_period ? (
                  <span className="text-lg font-semibold text-slate-500">
                    {' '}
                    / {property.rent_period.replace('Per ', '')}
                  </span>
                ) : null}
              </p>
              <span className="text-xs font-bold uppercase px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                {property.listing_type || 'For Sale'}
              </span>
            </div>

            {/* Core Specs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
              <div className="flex items-center gap-3">
                <Bed className="w-5 h-5 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">Bedrooms</p>
                  <p className="font-bold text-slate-800">{property.bedrooms}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Bath className="w-5 h-5 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">Bathrooms</p>
                  <p className="font-bold text-slate-800">{property.bathrooms}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Maximize className="w-5 h-5 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">Area</p>
                  <p className="font-bold text-slate-800">{property.area} m²</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Layers className="w-5 h-5 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">Floor</p>
                  <p className="font-bold text-slate-800">{property.floor || '—'}</p>
                </div>
              </div>
            </div>

            {/* Structured Location Breakdown */}
            <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3">
              <h2 className="text-base font-bold text-slate-900">Location & Cadastral Details</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                <div>
                  <span className="text-xs text-slate-500 block">Muhafaza</span>
                  <span className="font-semibold text-slate-800">{property.muhafaza || '—'}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">District</span>
                  <span className="font-semibold text-slate-800">{property.district || '—'}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">City / Area</span>
                  <span className="font-semibold text-slate-800">{property.city || '—'}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Street / Building</span>
                  <span className="font-semibold text-slate-800">{property.street || '—'}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Plot # (رقم العقار)</span>
                  <span className="font-mono font-semibold text-slate-800">
                    {property.plot_number || '—'}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Floor</span>
                  <span className="font-semibold text-slate-800">{property.floor || '—'}</span>
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <h2 className="text-lg font-bold text-slate-900 mb-2">Description</h2>
              <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                {property.description}
              </p>
            </div>

            {/* Amenities */}
            {amenitiesList.length > 0 && (
              <div>
                <h2 className="text-lg font-bold text-slate-900 mb-3">Amenities & Features</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                  {amenitiesList.map((amenity) => (
                    <div
                      key={amenity}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-50/70 border border-emerald-200/70 text-slate-800 text-sm"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Interactive Map */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">Map Location</h2>
                {googleMapsUrl && (
                  <a
                    href={googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:underline"
                  >
                    Open in Google Maps <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              {hasCoords ? (
                <PropertyMap
                  latitude={property.latitude!}
                  longitude={property.longitude!}
                  interactive={false}
                />
              ) : (
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-500">
                  Exact GPS coordinates were not pinned for this listing.
                </div>
              )}
            </div>
          </div>

          {/* Broker Contact Sidebar */}
          <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 h-fit space-y-4">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
              <div className="bg-amber-100 p-2.5 rounded-full text-amber-700">
                <UserCheck className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Listed By Broker</p>
                <p className="font-bold text-slate-900">{property.broker_name}</p>
                <p className="text-xs text-amber-700 font-semibold">
                  Commission: {property.broker_commission ?? 2.5}%
                </p>
              </div>
            </div>

            {messageSent ? (
              <div className="space-y-3">
                <div className="p-4 bg-emerald-100 text-emerald-800 rounded-lg text-sm font-medium">
                  Inquiry sent to {property.broker_name}! They will contact you shortly.
                </div>
                <button
                  type="button"
                  onClick={() => setMessageSent(false)}
                  className="text-xs font-semibold text-emerald-700 hover:underline"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="space-y-3">
                <h3 className="font-semibold text-slate-800 text-sm">Contact Broker</h3>
                {inquiryError && (
                  <p className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                    {inquiryError}
                  </p>
                )}
                <input
                  required
                  type="text"
                  placeholder="Your Name"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  className="w-full p-2.5 text-sm border border-slate-300 rounded-lg bg-white"
                />
                <input
                  required
                  type="email"
                  placeholder="Your Email"
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  className="w-full p-2.5 text-sm border border-slate-300 rounded-lg bg-white"
                />
                <textarea
                  required
                  rows={3}
                  value={inquiryMessage}
                  onChange={(e) => setInquiryMessage(e.target.value)}
                  className="w-full p-2.5 text-sm border border-slate-300 rounded-lg bg-white"
                />
                <button
                  type="submit"
                  disabled={sendingInquiry}
                  className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg text-sm transition"
                >
                  <Send className="w-4 h-4" /> {sendingInquiry ? 'Sending...' : 'Send Inquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PropertyDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-5xl mx-auto py-12">
          <div className="h-96 w-full rounded-2xl bg-slate-200 animate-pulse" />
        </div>
      }
    >
      <PropertyDetailsContent />
    </Suspense>
  );
}