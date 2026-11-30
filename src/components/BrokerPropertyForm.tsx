'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import {
  LEBANON_LOCATIONS,
  LISTING_TYPES,
  RENT_PERIODS,
  PROPERTY_CATEGORIES,
  AVAILABILITY_STATUSES,
  FLOOR_OPTIONS,
  PROPERTY_AMENITIES,
} from '@/lib/realEstateMeta';
import { AvailabilityStatus, Property, PropertyImage } from '@/types';
import {
  PlusCircle,
  Save,
  Upload,
  X,
  MapPin,
  LocateFixed,
  Building2,
  CheckSquare,
  Trash2,
} from 'lucide-react';

const PropertyMap = dynamic(() => import('@/components/PropertyMap'), {
  ssr: false,
  loading: () => (
    <div className="h-72 w-full rounded-xl bg-slate-100 animate-pulse flex items-center justify-center text-sm text-slate-500">
      Loading interactive map...
    </div>
  ),
});

const NO_BED_BATH_CATEGORIES = ['Store / Retail Shop', 'Office', 'Warehouse', 'Land / Plot'];

interface Props {
  initialProperty?: Property;
}

export default function BrokerPropertyForm({ initialProperty }: Props) {
  const router = useRouter();
  const { addProperty, updateProperty } = useApp();
  const isEdit = Boolean(initialProperty);

  const initialImages: PropertyImage[] = (() => {
    if (!initialProperty) return [];
    if (initialProperty.images_json) {
      try {
        const parsed = JSON.parse(initialProperty.images_json);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch {
        // fallback below
      }
    }
    return initialProperty.image_url
      ? [{ url: initialProperty.image_url, key: initialProperty.image_key || '' }]
      : [];
  })();

  const initialAmenities: string[] = (() => {
    if (!initialProperty?.amenities_json) return [];
    try {
      const parsed = JSON.parse(initialProperty.amenities_json);
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  })();

  const muhafazaNames = Object.keys(LEBANON_LOCATIONS);
  const [title, setTitle] = useState(initialProperty?.title || '');
  const [price, setPrice] = useState(initialProperty ? String(initialProperty.price) : '');
  const [listingType, setListingType] = useState<string>(
    initialProperty?.listing_type || 'For Sale'
  );
  const [rentPeriod, setRentPeriod] = useState<string>(
    initialProperty?.rent_period || 'Per Month'
  );
  const [brokerCommission, setBrokerCommission] = useState<string>(
    initialProperty?.broker_commission !== undefined
      ? String(initialProperty.broker_commission)
      : '2.5'
  );
  const [availability, setAvailability] = useState<AvailabilityStatus>(
    initialProperty?.availability || 'Available'
  );

  const [category, setCategory] = useState<string>(initialProperty?.category || 'Apartment');
  const [bedrooms, setBedrooms] = useState(
    initialProperty ? String(initialProperty.bedrooms) : '2'
  );
  const [bathrooms, setBathrooms] = useState(
    initialProperty ? String(initialProperty.bathrooms) : '2'
  );
  const [area, setArea] = useState(initialProperty ? String(initialProperty.area) : '150');
  const [floor, setFloor] = useState(initialProperty?.floor || '1st Floor');

  const [muhafaza, setMuhafaza] = useState(initialProperty?.muhafaza || 'Beirut');
  const [district, setDistrict] = useState(initialProperty?.district || 'Beirut');
  const [city, setCity] = useState(initialProperty?.city || '');
  const [street, setStreet] = useState(initialProperty?.street || '');
  const [plotNumber, setPlotNumber] = useState(initialProperty?.plot_number || '');

  const [latitude, setLatitude] = useState<number | null>(
    initialProperty?.latitude ?? null
  );
  const [longitude, setLongitude] = useState<number | null>(
    initialProperty?.longitude ?? null
  );

  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(initialAmenities);
  const [description, setDescription] = useState(initialProperty?.description || '');

  const [existingImages, setExistingImages] = useState<PropertyImage[]>(initialImages);
  const [removedImageKeys, setRemovedImageKeys] = useState<string[]>([]);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const handleMuhafazaChange = (newMuhafaza: string) => {
    setMuhafaza(newMuhafaza);
    const districts = LEBANON_LOCATIONS[newMuhafaza] || [];
    setDistrict(districts[0] || '');
  };

  const toggleAmenity = (item: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    );
  };

  const handleUseCurrentGPS = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(Number(pos.coords.latitude.toFixed(6)));
        setLongitude(Number(pos.coords.longitude.toFixed(6)));
      },
      () => {
        alert('Unable to fetch GPS location. Click directly on the map instead.');
      }
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files || []);
    if (picked.length > 0) {
      setNewFiles((prev) => [...prev, ...picked]);
    }
    e.target.value = '';
  };

  const removeNewFile = (index: number) => {
    setNewFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const removeExistingImage = (index: number) => {
    const target = existingImages[index];
    if (target?.key) {
      setRemovedImageKeys((prev) => [...prev, target.key]);
    }
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  };

  const isLand = category === 'Land / Plot';
  const hideBedBath = NO_BED_BATH_CATEGORIES.includes(category);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (existingImages.length + newFiles.length === 0) {
      alert('Please keep or upload at least one property photo.');
      return;
    }

    setSubmitting(true);
    try {
      const uploadedImages: PropertyImage[] = [...existingImages];

      for (const file of newFiles) {
        const formData = new FormData();
        formData.append('file', file);

        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        if (!uploadRes.ok) {
          const err = await uploadRes.json();
          throw new Error(err.error || `Failed to upload ${file.name}`);
        }

        const uploaded = await uploadRes.json();
        uploadedImages.push({ url: uploaded.url, key: uploaded.key });
      }

      const payload = {
        title,
        price: Number(price),
        listing_type: listingType,
        rent_period: listingType === 'For Rent' ? rentPeriod : '',
        broker_commission: Number(brokerCommission || 0),
        availability,
        muhafaza,
        district,
        city,
        street,
        plot_number: plotNumber,
        floor: isLand ? 'Land / Plot' : floor,
        latitude,
        longitude,
        amenities: selectedAmenities,
        category,
        bedrooms: hideBedBath ? 0 : Number(bedrooms),
        bathrooms: hideBedBath ? 0 : Number(bathrooms),
        area: Number(area),
        description,
        image_url: uploadedImages[0].url,
        image_key: uploadedImages[0].key,
        images: uploadedImages,
      };

      if (isEdit && initialProperty) {
        await updateProperty(initialProperty.id, {
          ...payload,
          removedImageKeys,
        });
      } else {
        await addProperty(payload);
      }

      router.push('/broker');
    } catch (err: any) {
      alert(err.message || 'Failed to save property');
    } finally {
      setSubmitting(false);
    }
  };

  const availableDistricts = LEBANON_LOCATIONS[muhafaza] || [];

  return (
    <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
      <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2 mb-6">
        {isEdit ? (
          <>
            <Save className="w-6 h-6 text-emerald-600" />
            Edit Property ({initialProperty?.id})
          </>
        ) : (
          <>
            <PlusCircle className="w-6 h-6 text-emerald-600" />
            Add New Property Listing
          </>
        )}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Section 1: Transaction, Category & Specs */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-emerald-600" />
            1. Transaction Terms & Property Specifications
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-500 mb-1">
                Listing Title
              </label>
              <input
                required
                type="text"
                placeholder="e.g. Prime Verdun Retail Store / 3-BR Sea View Apt"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                Transaction Type
              </label>
              <select
                value={listingType}
                onChange={(e) => setListingType(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-white"
              >
                {LISTING_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                Availability Status
              </label>
              <select
                value={availability}
                onChange={(e) => setAvailability(e.target.value as AvailabilityStatus)}
                className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-white"
              >
                {AVAILABILITY_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                Price ($ USD)
              </label>
              <input
                required
                type="number"
                placeholder="Price ($ USD)"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                Rent Billing Period
              </label>
              <select
                value={rentPeriod}
                disabled={listingType !== 'For Rent'}
                onChange={(e) => setRentPeriod(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-white disabled:bg-slate-100 disabled:text-slate-400"
              >
                {RENT_PERIODS.map((rp) => (
                  <option key={rp} value={rp}>
                    {rp}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                Broker Commission (%)
              </label>
              <input
                required
                type="number"
                step="0.1"
                min="0"
                max="50"
                value={brokerCommission}
                onChange={(e) => setBrokerCommission(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                Property Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-white"
              >
                {PROPERTY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                Floor Level
              </label>
              <select
                value={floor}
                disabled={isLand}
                onChange={(e) => setFloor(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-white disabled:bg-slate-100"
              >
                {FLOOR_OPTIONS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                Area (m²)
              </label>
              <input
                required
                type="number"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                Bedrooms
              </label>
              <input
                required
                type="number"
                disabled={hideBedBath}
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg text-sm disabled:bg-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                Bathrooms
              </label>
              <input
                required
                type="number"
                disabled={hideBedBath}
                value={bathrooms}
                onChange={(e) => setBathrooms(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg text-sm disabled:bg-slate-100"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Structured Address */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-emerald-600" />
            2. Address Details (Muhafaza / District / City / Street / Plot #)
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                Muhafaza (Governorate)
              </label>
              <select
                value={muhafaza}
                onChange={(e) => handleMuhafazaChange(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-white"
              >
                {muhafazaNames.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                District (Caza)
              </label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-white"
              >
                {availableDistricts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                City / Neighborhood
              </label>
              <input
                required
                type="text"
                placeholder="e.g. Verdun, Achrafieh, Broummana"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-500 mb-1">
                Street / Building Name
              </label>
              <input
                required
                type="text"
                placeholder="e.g. Rome Street, Al Zarif Tower"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                Plot # (رقم العقار)
              </label>
              <input
                required
                type="text"
                placeholder="e.g. 1935"
                value={plotNumber}
                onChange={(e) => setPlotNumber(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg text-sm"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Interactive Map Location */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-600" />
              3. Pin Exact Location on Map
            </h2>
            <button
              type="button"
              onClick={handleUseCurrentGPS}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
            >
              <LocateFixed className="w-3.5 h-3.5 text-emerald-600" />
              Use My Current GPS
            </button>
          </div>

          <PropertyMap
            latitude={latitude}
            longitude={longitude}
            interactive={true}
            onChange={(lat, lng) => {
              setLatitude(lat);
              setLongitude(lng);
            }}
          />

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-2 bg-slate-50 rounded-lg border border-slate-200 text-slate-600">
              Latitude:{' '}
              <strong className="font-mono text-slate-900">
                {latitude !== null ? latitude : 'Click map to set pin'}
              </strong>
            </div>
            <div className="p-2 bg-slate-50 rounded-lg border border-slate-200 text-slate-600">
              Longitude:{' '}
              <strong className="font-mono text-slate-900">
                {longitude !== null ? longitude : 'Click map to set pin'}
              </strong>
            </div>
          </div>
        </div>

        {/* Section 4: Amenities */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
            <CheckSquare className="w-4 h-4 text-emerald-600" />
            4. Building & Property Amenities ({selectedAmenities.length} selected)
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
            {PROPERTY_AMENITIES.map((item) => {
              const checked = selectedAmenities.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleAmenity(item)}
                  className={`text-left px-3 py-2 rounded-lg border text-xs font-medium transition ${
                    checked
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {checked ? '✓ ' : '+ '}
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 5: Existing & New Photos + Description */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
            <Upload className="w-4 h-4 text-emerald-600" />
            5. Photos & Description
          </h2>

          {existingImages.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-500">
                Saved R2 Gallery Photos ({existingImages.length})
              </p>
              <div className="flex flex-wrap gap-3">
                {existingImages.map((img, idx) => (
                  <div
                    key={`${img.url}-${idx}`}
                    className="relative w-28 h-20 rounded-lg overflow-hidden border border-slate-200 group"
                  >
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                    {idx === 0 && (
                      <span className="absolute bottom-1 left-1 bg-emerald-600 text-white text-[10px] font-bold px-1.5 rounded">
                        Cover
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => removeExistingImage(idx)}
                      className="absolute top-1 right-1 p-1 rounded bg-rose-600 text-white opacity-90 hover:opacity-100"
                      title="Delete photo from R2"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <label className="flex items-center gap-2 p-3 border border-dashed border-slate-300 rounded-lg text-sm cursor-pointer hover:bg-slate-50">
            <Upload className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="truncate text-slate-600">
              {newFiles.length > 0
                ? `${newFiles.length} new photo(s) queued — click to add more`
                : 'Add Property Photos (select multiple, uploads to R2 prime/estate)...'}
            </span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          {newFiles.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {newFiles.map((f, idx) => (
                <span
                  key={`${f.name}-${idx}`}
                  className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-700 text-xs px-3 py-1.5 rounded-full"
                >
                  <span className="max-w-[180px] truncate">{f.name}</span>
                  <button
                    type="button"
                    onClick={() => removeNewFile(idx)}
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}

          <textarea
            required
            rows={3}
            placeholder="Detailed property description, orientation, finishing quality, payment terms..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full p-2.5 border border-slate-300 rounded-lg text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white font-semibold py-3 rounded-xl transition"
          >
            {submitting
              ? 'Saving & Syncing with R2...'
              : isEdit
              ? 'Save Property Changes'
              : 'Publish Pro Listing'}
          </button>

          <button
            type="button"
            onClick={() => router.push('/broker')}
            className="px-6 py-3 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 transition"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}