'use client';

import { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import LocationCascader from '@/components/LocationCascader';
import PropertyCard, { type PropertyItem } from '@/components/PropertyCard';
import {
  LEBANON_LOCATIONS,
  LISTING_TYPES,
  RENT_PERIODS,
  PROPERTY_TYPES,
  PAYMENT_TYPES,
  PROPERTY_STATUSES,
  FURNISHED_LIST,
  NUMBER_OF_BEDROOMS,
  NUMBER_OF_BATHROOMS,
  NUMBER_OF_PARKING_SPACES,
  FLOORS,
  AMENITIES,
  PROPERTY_AMENITIES,
} from '@/lib/realEstateMeta';
import {
  PlusCircle,
  Briefcase,
  CheckCircle2,
  Image as ImageIcon,
  Trash2,
} from 'lucide-react';

export default function BrokerPage() {
  const app = useApp() as {
    properties?: PropertyItem[];
    currentUser?: { id?: string; name?: string; email?: string; role?: string } | null;
    addProperty?: (prop: Record<string, unknown>) => Promise<void> | void;
    deleteProperty?: (id: string) => Promise<void> | void;
  };

  const [showForm, setShowForm] = useState(true);
  const [savedNotice, setSavedNotice] = useState('');

  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState('$');
  const [listingType, setListingType] = useState<string>('For Sale');
  const [rentPeriod, setRentPeriod] = useState<string>('Per Month');
  const [category, setCategory] = useState<string>('Apartment');
  const [propertyStatus, setPropertyStatus] = useState<string>('Ready');
  const [paymentType, setPaymentType] = useState<string>('Cash');
  const [furnished, setFurnished] = useState<string>('Unfurnished');

  const [muhafaza, setMuhafaza] = useState<string>('Beirut');
  const [location, setLocation] = useState({
    country: 'Lebanon',
    city: 'Beirut',
    area: '',
  });
  const [street, setStreet] = useState('');
  const [plotNumber, setPlotNumber] = useState('');

  const [areaSqm, setAreaSqm] = useState('');
  const [bedrooms, setBedrooms] = useState('2');
  const [bathrooms, setBathrooms] = useState('2');
  const [parkingSpaces, setParkingSpaces] = useState('1');
  const [floor, setFloor] = useState('1');
  const [description, setDescription] = useState('');

  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [imageInput, setImageInput] = useState('');
  const [imageUrls, setImageUrls] = useState<string[]>([]);

  const allAmenities = useMemo(() => {
    const set = new Set<string>([...PROPERTY_AMENITIES]);
    for (const am of AMENITIES) set.add(am.value);
    return Array.from(set);
  }, []);

  const toggleAmenity = (item: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    );
  };

  const handleAddImageUrl = () => {
    const trimmed = imageInput.trim();
    if (!trimmed) return;
    setImageUrls((prev) => [...prev, trimmed]);
    setImageInput('');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setImageUrls((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !price) return;

    const newId = `PROP-${Math.floor(100 + Math.random() * 900)}`;
    const payload = {
      id: newId,
      title: title.trim(),
      price: Number(price),
      currency,
      listing_type: listingType,
      rent_period: listingType === 'For Rent' ? rentPeriod : '',
      category,
      property_status: propertyStatus,
      payment_type: paymentType,
      furnished,
      country: location.country || 'Lebanon',
      muhafaza,
      city: location.city || muhafaza,
      district: location.area || location.city || '',
      area: location.area || '',
      street: street.trim(),
      plot_number: plotNumber.trim(),
      area_sqm: areaSqm ? Number(areaSqm) : 0,
      bedrooms: bedrooms === 'Any' ? 0 : parseInt(bedrooms, 10) || 0,
      bathrooms: bathrooms === 'Any' ? 0 : parseInt(bathrooms, 10) || 0,
      parking_spaces: parkingSpaces === 'Any' ? 0 : parseInt(parkingSpaces, 10) || 0,
      floor,
      description: description.trim(),
      amenities_json: JSON.stringify(selectedAmenities),
      images_json: JSON.stringify(imageUrls),
      status: 'Approved',
      availability: 'Available',
      owner_id: app.currentUser?.id || 'broker-1',
      owner_name: app.currentUser?.name || 'Premier Broker',
      created_at: new Date().toISOString(),
    };

    await app.addProperty?.(payload);

    setTitle('');
    setPrice('');
    setStreet('');
    setPlotNumber('');
    setAreaSqm('');
    setDescription('');
    setSelectedAmenities([]);
    setImageUrls([]);
    setSavedNotice(`Listing ${newId} published!`);
    setTimeout(() => setSavedNotice(''), 3500);
  };

  const properties = app.properties ?? [];

  return (
    <div className="space-y-8">
      {/* Bright Red-Orange Header */}
      <section className="bg-gradient-to-br from-orange-50 via-white to-amber-50 border border-orange-200 rounded-2xl p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4 shadow-2xs">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-bold">
            <Briefcase className="w-3.5 h-3.5 text-orange-600" />
            Broker Studio
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Manage &amp; Publish Properties
          </h1>
          <p className="text-sm text-slate-600">
            Create verified listings with cascading country/district/area locations, specs, and amenities.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-2xs transition cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          {showForm ? 'Hide Add Form' : 'New Listing'}
        </button>
      </section>

      {savedNotice && (
        <div className="p-3.5 rounded-xl bg-orange-50 border border-orange-300 text-orange-900 text-sm font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-orange-600" />
          {savedNotice}
        </div>
      )}

      {/* Add Property Form */}
      {showForm && (
        <form
          onSubmit={handleCreateListing}
          className="bg-white rounded-2xl border border-orange-200 p-6 sm:p-8 shadow-xs space-y-6"
        >
          <h2 className="text-lg font-extrabold text-slate-900 border-b border-orange-100 pb-3">
            Add New Property Listing
          </h2>

          {/* Property Type Icon Selector */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700">
              Property Type
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
              {PROPERTY_TYPES.map((pt) => {
                const active = category === pt.name;
                return (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => setCategory(pt.name)}
                    className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border text-center transition cursor-pointer ${
                      active
                        ? 'bg-orange-50 border-orange-600 text-orange-900 ring-2 ring-orange-500/20'
                        : 'bg-white border-orange-200/80 text-slate-700 hover:bg-orange-50/50'
                    }`}
                  >
                    <img
                      src={pt.imgUrl}
                      alt={pt.name}
                      className="w-7 h-7 object-contain"
                    />
                    <span className="text-[11px] font-bold leading-tight">
                      {pt.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Listing Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Sunny 3-Bedroom Apartment in Achrafieh"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-orange-200 text-sm text-slate-900 focus:border-orange-600 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Deal Type
              </label>
              <select
                value={listingType}
                onChange={(e) => setListingType(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-white border border-orange-200 text-sm text-slate-800 focus:border-orange-600 outline-none"
              >
                {LISTING_TYPES.map((lt) => (
                  <option key={lt} value={lt}>
                    {lt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Price ({currency}) *
              </label>
              <div className="flex gap-1.5">
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-20 p-2.5 rounded-xl bg-white border border-orange-200 text-sm font-bold text-slate-800 outline-none"
                >
                  <option value="$">$</option>
                  <option value="€">€</option>
                  <option value="AED ">AED</option>
                </select>
                <input
                  type="number"
                  required
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="250000"
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-orange-200 text-sm text-slate-900 focus:border-orange-600 outline-none"
                />
              </div>
            </div>
          </div>

          {/* Payment, Status, Furnishing, Rent Period */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Payment Method
              </label>
              <select
                value={paymentType}
                onChange={(e) => setPaymentType(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-white border border-orange-200 text-sm text-slate-800 outline-none"
              >
                {PAYMENT_TYPES.map((pm) => (
                  <option key={pm.id} value={pm.value}>
                    {pm.value}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Property Status
              </label>
              <select
                value={propertyStatus}
                onChange={(e) => setPropertyStatus(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-white border border-orange-200 text-sm text-slate-800 outline-none"
              >
                {PROPERTY_STATUSES.map((st) => (
                  <option key={st.id} value={st.value}>
                    {st.value}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Furnishing
              </label>
              <select
                value={furnished}
                onChange={(e) => setFurnished(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-white border border-orange-200 text-sm text-slate-800 outline-none"
              >
                {FURNISHED_LIST.map((f) => (
                  <option key={f.id} value={f.value}>
                    {f.value}
                  </option>
                ))}
              </select>
            </div>

            {listingType === 'For Rent' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Rent Period
                </label>
                <select
                  value={rentPeriod}
                  onChange={(e) => setRentPeriod(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-white border border-orange-200 text-sm text-slate-800 outline-none"
                >
                  {RENT_PERIODS.map((rp) => (
                    <option key={rp} value={rp}>
                      {rp}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Location Section */}
          <div className="p-4 rounded-xl bg-orange-50/60 border border-orange-200/80 space-y-3 [&_select]:border-orange-200">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-orange-800">
              Location Details
            </h3>

            <LocationCascader
              country={location.country}
              city={location.city}
              area={location.area}
              required
              onChange={setLocation}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Muhafaza (Lebanon)
                </label>
                <select
                  value={muhafaza}
                  onChange={(e) => setMuhafaza(e.target.value)}
                  className="w-full p-2 text-sm border border-orange-200 rounded-xl bg-white text-slate-800 outline-none"
                >
                  {Object.keys(LEBANON_LOCATIONS).map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Street / Building
                </label>
                <input
                  type="text"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="e.g., Rome Street"
                  className="w-full px-3 py-2 text-sm border border-orange-200 rounded-xl bg-white text-slate-900 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Cadastral Plot #
                </label>
                <input
                  type="text"
                  value={plotNumber}
                  onChange={(e) => setPlotNumber(e.target.value)}
                  placeholder="e.g., 1935"
                  className="w-full px-3 py-2 text-sm border border-orange-200 rounded-xl bg-white text-slate-900 outline-none"
                />
              </div>
            </div>
          </div>

          {/* Specs: Area, Bedrooms, Bathrooms, Parking, Floor */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Area (m²)
              </label>
              <input
                type="number"
                min="0"
                value={areaSqm}
                onChange={(e) => setAreaSqm(e.target.value)}
                placeholder="180"
                className="w-full px-3 py-2 rounded-xl bg-white border border-orange-200 text-sm text-slate-900 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Bedrooms
              </label>
              <select
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                className="w-full p-2 rounded-xl bg-white border border-orange-200 text-sm text-slate-800 outline-none"
              >
                {NUMBER_OF_BEDROOMS.filter((b) => b.id !== 0).map((b) => (
                  <option key={b.id} value={b.value}>
                    {b.value}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Bathrooms
              </label>
              <select
                value={bathrooms}
                onChange={(e) => setBathrooms(e.target.value)}
                className="w-full p-2 rounded-xl bg-white border border-orange-200 text-sm text-slate-800 outline-none"
              >
                {NUMBER_OF_BATHROOMS.filter((b) => b.id !== 0).map((b) => (
                  <option key={b.id} value={b.value}>
                    {b.value}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Parking
              </label>
              <select
                value={parkingSpaces}
                onChange={(e) => setParkingSpaces(e.target.value)}
                className="w-full p-2 rounded-xl bg-white border border-orange-200 text-sm text-slate-800 outline-none"
              >
                {NUMBER_OF_PARKING_SPACES.filter((p) => p.id !== 0).map((p) => (
                  <option key={p.id} value={p.value}>
                    {p.value}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Floor
              </label>
              <select
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                className="w-full p-2 rounded-xl bg-white border border-orange-200 text-sm text-slate-800 outline-none"
              >
                {FLOORS.filter((fl) => fl.id !== null).map((fl) => (
                  <option key={String(fl.id)} value={fl.value}>
                    {fl.value}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Amenities Chips */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700">
              Amenities ({selectedAmenities.length} selected)
            </label>
            <div className="flex flex-wrap gap-2">
              {allAmenities.map((am) => {
                const active = selectedAmenities.includes(am);
                return (
                  <button
                    key={am}
                    type="button"
                    onClick={() => toggleAmenity(am)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                      active
                        ? 'bg-orange-600 text-white border-orange-600'
                        : 'bg-white text-slate-700 border-orange-200 hover:bg-orange-50'
                    }`}
                  >
                    {active ? `✓ ${am}` : am}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Photos */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700">
              Property Photos ({imageUrls.length})
            </label>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={imageInput}
                onChange={(e) => setImageInput(e.target.value)}
                placeholder="Paste image URL (https://...)"
                className="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl bg-white border border-orange-200 text-sm text-slate-900 outline-none"
              />
              <button
                type="button"
                onClick={handleAddImageUrl}
                className="px-4 py-2 rounded-xl bg-orange-100 hover:bg-orange-200 text-orange-800 text-xs font-bold transition cursor-pointer"
              >
                Add URL
              </button>
              <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-50 hover:bg-orange-100 border border-orange-200 text-orange-800 text-xs font-bold cursor-pointer transition">
                <ImageIcon className="w-4 h-4 text-orange-600" />
                Upload Files
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            {imageUrls.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-2">
                {imageUrls.map((url, idx) => (
                  <div
                    key={idx}
                    className="relative w-24 h-20 rounded-xl overflow-hidden border border-orange-200"
                  >
                    <img
                      src={url}
                      alt={`Upload ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setImageUrls((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="absolute top-1 right-1 p-1 rounded-lg bg-white/90 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold shadow-2xs transition cursor-pointer"
            >
              Publish Property
            </button>
          </div>
        </form>
      )}

      {/* Existing Listings */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold text-slate-900">
          Your Portfolio ({properties.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {properties.map((prop) => (
            <PropertyCard key={prop.id} property={prop} />
          ))}
        </div>
      </section>
    </div>
  );
}