import React, { useState } from 'react';
import { ListingCategory, ListingFormData } from '../types';

const CATEGORIES: ListingCategory[] = [
  'Beachfront',
  'Cabins',
  'Modern',
  'Countryside',
  'Luxury',
  'City Lofts',
  'Heritage',
];

const AMENITY_OPTIONS = [
  'High-Speed Wi-Fi',
  'Air Conditioning',
  'Private Pool',
  'Chef Kitchen',
  'Free Parking',
  'Dedicated Workspace',
  'Mountain View',
  'Ocean View',
  'Washer & Dryer',
  'Indoor Fireplace',
];

export interface ListingFormProps {
  mode: 'create' | 'edit';
  initialData?: Partial<ListingFormData>;
  onSubmit: (data: ListingFormData) => Promise<void>;
  isSubmitting?: boolean;
  error?: string;
  submitLabel?: string;
}

export function ListingForm({
  mode,
  initialData,
  onSubmit,
  isSubmitting = false,
  error: externalError = '',
  submitLabel,
}: ListingFormProps) {
  const [step, setStep] = useState(1);
  const [localError, setLocalError] = useState('');

  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [category, setCategory] = useState<ListingCategory>(initialData?.category || 'Modern');
  const [city, setCity] = useState(initialData?.city || '');
  const [state, setState] = useState(initialData?.state || '');
  const [country, setCountry] = useState(initialData?.country || 'India');
  const [maxGuests, setMaxGuests] = useState(initialData?.maxGuests ?? 4);
  const [bedrooms, setBedrooms] = useState(initialData?.bedrooms ?? 2);
  const [beds, setBeds] = useState(initialData?.beds ?? 2);
  const [bathrooms, setBathrooms] = useState(initialData?.bathrooms ?? 2);
  const [pricePerNight, setPricePerNight] = useState(initialData?.pricePerNight ?? 6500);
  const [minOfferPrice, setMinOfferPrice] = useState<number | undefined>(initialData?.minOfferPrice);
  const [cleaningFee, setCleaningFee] = useState(initialData?.cleaningFee ?? 800);
  const [amenities, setAmenities] = useState<string[]>(
    initialData?.amenities || ['High-Speed Wi-Fi', 'Air Conditioning']
  );
  const [imageUrls, setImageUrls] = useState(
    initialData?.images?.join('\n') ||
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80'
  );

  function toggleAmenity(item: string) {
    setAmenities((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLocalError('');

    const images = imageUrls
      .split('\n')
      .map((u) => u.trim())
      .filter(Boolean);

    if (images.length === 0) {
      setLocalError('Please provide at least one valid image URL');
      return;
    }

    if (pricePerNight < 500) {
      setLocalError('Nightly rate must be at least ₹500');
      return;
    }

    if (minOfferPrice !== undefined && minOfferPrice !== null && minOfferPrice > pricePerNight) {
      setLocalError('Minimum auto-accept offer cannot exceed the listed nightly rate');
      return;
    }

    await onSubmit({
      title,
      description,
      category,
      city,
      state,
      country,
      maxGuests,
      bedrooms,
      beds,
      bathrooms,
      pricePerNight,
      minOfferPrice: minOfferPrice && minOfferPrice >= 500 ? minOfferPrice : undefined,
      cleaningFee,
      amenities,
      images,
    });
  }

  const displayedError = localError || externalError;

  return (
    <div className="max-w-2xl mx-auto text-neutral-900 dark:text-[#EDEDED]">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand dark:text-[#006EFE]">Step {step} of 3</p>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-[#EDEDED] mt-0.5">
            {mode === 'edit' ? 'Update your listing' : 'List your space'}
          </h1>
        </div>
        <div className="flex gap-1.5">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-2 w-10 rounded-full transition-all duration-200 ${
                s <= step ? 'bg-brand dark:bg-[#006EFE]' : 'bg-neutral-200 dark:bg-[#262626]'
              }`}
            />
          ))}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-[#0A0A0A] rounded-2xl border border-neutral-200 dark:border-[#1F1F1F] shadow-sm p-7 space-y-5"
      >
        {step === 1 && (
          <>
            <div>
              <label className="block text-sm font-semibold mb-2 text-neutral-900 dark:text-[#EDEDED]">
                Property Category
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    type="button"
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition min-h-[44px] cursor-pointer ${
                      category === cat
                        ? 'border-neutral-900 bg-neutral-900 text-white dark:border-[#006EFE] dark:bg-[#006EFE]'
                        : 'border-neutral-200 dark:border-[#262626] hover:border-neutral-400 dark:hover:border-[#333333] text-neutral-700 dark:text-[#9CA3AF] bg-transparent'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1 text-neutral-900 dark:text-[#EDEDED]">
                Listing Title
              </label>
              <input
                type="text"
                required
                minLength={5}
                maxLength={120}
                placeholder="e.g. Modern Glass Villa with Infinity Pool"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-[#262626] bg-white dark:bg-[#141414] text-neutral-900 dark:text-[#EDEDED] text-base sm:text-sm focus:border-brand dark:focus:border-[#006EFE] focus:outline-none min-h-[44px]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1 text-neutral-900 dark:text-[#EDEDED]">
                Description
              </label>
              <textarea
                required
                rows={4}
                minLength={20}
                placeholder="Describe what makes your space special, the views, proximity to attractions..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-[#262626] bg-white dark:bg-[#141414] text-neutral-900 dark:text-[#EDEDED] text-base sm:text-sm focus:border-brand dark:focus:border-[#006EFE] focus:outline-none resize-none"
              />
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1 text-neutral-900 dark:text-[#EDEDED]">City</label>
                <input
                  type="text"
                  required
                  placeholder="Goa"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-[#262626] bg-white dark:bg-[#141414] text-neutral-900 dark:text-[#EDEDED] text-base sm:text-sm focus:border-brand dark:focus:border-[#006EFE] focus:outline-none min-h-[44px]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-neutral-900 dark:text-[#EDEDED]">State / Province</label>
                <input
                  type="text"
                  required
                  placeholder="Goa"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-[#262626] bg-white dark:bg-[#141414] text-neutral-900 dark:text-[#EDEDED] text-base sm:text-sm focus:border-brand dark:focus:border-[#006EFE] focus:outline-none min-h-[44px]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-neutral-900 dark:text-[#EDEDED]">Country</label>
                <input
                  type="text"
                  required
                  placeholder="India"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-[#262626] bg-white dark:bg-[#141414] text-neutral-900 dark:text-[#EDEDED] text-base sm:text-sm focus:border-brand dark:focus:border-[#006EFE] focus:outline-none min-h-[44px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div>
                <label className="block text-xs font-semibold mb-1 text-neutral-900 dark:text-[#EDEDED]">Max Guests</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={maxGuests}
                  onChange={(e) => setMaxGuests(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-[#262626] bg-white dark:bg-[#141414] text-neutral-900 dark:text-[#EDEDED] text-base sm:text-sm focus:border-brand dark:focus:border-[#006EFE] focus:outline-none min-h-[44px] dark:[color-scheme:dark]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-neutral-900 dark:text-[#EDEDED]">Bedrooms</label>
                <input
                  type="number"
                  min={1}
                  max={15}
                  value={bedrooms}
                  onChange={(e) => setBedrooms(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-[#262626] bg-white dark:bg-[#141414] text-neutral-900 dark:text-[#EDEDED] text-base sm:text-sm focus:border-brand dark:focus:border-[#006EFE] focus:outline-none min-h-[44px] dark:[color-scheme:dark]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-neutral-900 dark:text-[#EDEDED]">Beds</label>
                <input
                  type="number"
                  min={1}
                  max={25}
                  value={beds}
                  onChange={(e) => setBeds(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-[#262626] bg-white dark:bg-[#141414] text-neutral-900 dark:text-[#EDEDED] text-base sm:text-sm focus:border-brand dark:focus:border-[#006EFE] focus:outline-none min-h-[44px] dark:[color-scheme:dark]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-neutral-900 dark:text-[#EDEDED]">Bathrooms</label>
                <input
                  type="number"
                  min={1}
                  max={15}
                  value={bathrooms}
                  onChange={(e) => setBathrooms(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-[#262626] bg-white dark:bg-[#141414] text-neutral-900 dark:text-[#EDEDED] text-base sm:text-sm focus:border-brand dark:focus:border-[#006EFE] focus:outline-none min-h-[44px] dark:[color-scheme:dark]"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2 text-neutral-900 dark:text-[#EDEDED]">Amenities</label>
              <div className="grid grid-cols-2 gap-2">
                {AMENITY_OPTIONS.map((item) => (
                  <button
                    type="button"
                    key={item}
                    onClick={() => toggleAmenity(item)}
                    className={`py-2 px-3 rounded-xl border text-xs font-medium text-left transition min-h-[44px] cursor-pointer ${
                      amenities.includes(item)
                        ? 'border-brand dark:border-[#006EFE] bg-brand/5 dark:bg-[#006EFE]/15 text-brand dark:text-[#006EFE] font-semibold'
                        : 'border-neutral-200 dark:border-[#262626] text-neutral-600 dark:text-[#9CA3AF] hover:border-neutral-300 dark:hover:border-[#333333] bg-transparent'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold mb-1 text-neutral-900 dark:text-[#EDEDED]">
                  Nightly Rate (₹)
                </label>
                <input
                  type="number"
                  required
                  min={500}
                  value={pricePerNight}
                  onChange={(e) => setPricePerNight(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-[#262626] bg-white dark:bg-[#141414] text-neutral-900 dark:text-[#EDEDED] text-base sm:text-sm focus:border-brand dark:focus:border-[#006EFE] focus:outline-none min-h-[44px] dark:[color-scheme:dark]"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1 text-neutral-900 dark:text-[#EDEDED]">
                  Cleaning Fee (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={cleaningFee}
                  onChange={(e) => setCleaningFee(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-[#262626] bg-white dark:bg-[#141414] text-neutral-900 dark:text-[#EDEDED] text-base sm:text-sm focus:border-brand dark:focus:border-[#006EFE] focus:outline-none min-h-[44px] dark:[color-scheme:dark]"
                />
              </div>
            </div>

            <div className="p-4 bg-neutral-50 dark:bg-[#141414] rounded-xl border border-neutral-200 dark:border-[#262626]">
              <label className="block text-sm font-semibold text-neutral-900 dark:text-[#EDEDED] mb-0.5">
                Minimum Auto-Accept Offer (₹ / night)
              </label>
              <p className="text-xs text-neutral-500 dark:text-[#9CA3AF] mb-2">
                Optional: Automatically accept guest price negotiation offers at or above this nightly rate.
              </p>
              <div className="relative">
                <span className="absolute left-3.5 top-3 text-sm text-neutral-400 dark:text-[#9CA3AF]">₹</span>
                <input
                  type="number"
                  min={500}
                  max={pricePerNight}
                  placeholder={`e.g. ${Math.round(pricePerNight * 0.85)}`}
                  value={minOfferPrice ?? ''}
                  onChange={(e) =>
                    setMinOfferPrice(e.target.value ? Number(e.target.value) : undefined)
                  }
                  className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-neutral-300 dark:border-[#262626] text-base sm:text-sm bg-white dark:bg-[#0A0A0A] text-neutral-900 dark:text-[#EDEDED] focus:border-brand dark:focus:border-[#006EFE] focus:outline-none min-h-[44px] dark:[color-scheme:dark]"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1 text-neutral-900 dark:text-[#EDEDED]">
                Photo URLs <span className="text-xs font-normal text-neutral-500 dark:text-[#9CA3AF]">(one per line)</span>
              </label>
              <textarea
                required
                rows={4}
                placeholder="https://images.unsplash.com/..."
                value={imageUrls}
                onChange={(e) => setImageUrls(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-[#262626] bg-white dark:bg-[#141414] text-neutral-900 dark:text-[#EDEDED] text-base sm:text-xs font-mono focus:border-brand dark:focus:border-[#006EFE] focus:outline-none"
              />
            </div>
          </>
        )}

        {displayedError && (
          <p className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 p-3 rounded-xl border border-red-200 dark:border-red-800/40">
            {displayedError}
          </p>
        )}

        <div className="flex justify-between items-center pt-3 border-t border-neutral-100 dark:border-[#1F1F1F]">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => {
                setLocalError('');
                setStep((s) => s - 1);
              }}
              className="px-5 py-2.5 rounded-xl border border-neutral-300 dark:border-[#262626] text-sm font-semibold text-neutral-700 dark:text-[#EDEDED] hover:bg-neutral-50 dark:hover:bg-[#141414] transition min-h-[44px] cursor-pointer"
            >
              Back
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={() => {
                setLocalError('');
                if (step === 1) {
                  if (title.trim().length < 5) {
                    setLocalError('Title must be at least 5 characters');
                    return;
                  }
                  if (description.trim().length < 20) {
                    setLocalError('Description must be at least 20 characters');
                    return;
                  }
                } else if (step === 2) {
                  if (!city.trim() || !state.trim() || !country.trim()) {
                    setLocalError('Please fill out city, state, and country');
                    return;
                  }
                }
                setStep((s) => s + 1);
              }}
              className="bg-neutral-900 dark:bg-[#006EFE] text-white text-sm font-semibold px-6 py-2.5 rounded-xl hover:bg-black dark:hover:bg-[#0057CC] transition min-h-[44px] cursor-pointer shadow-sm"
            >
              Next Step
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-brand dark:bg-[#006EFE] text-white text-sm font-semibold px-6 py-2.5 rounded-xl hover:bg-brand-dark dark:hover:bg-[#0057CC] transition disabled:opacity-50 min-h-[44px] cursor-pointer shadow-md"
            >
              {isSubmitting
                ? 'Saving...'
                : submitLabel || (mode === 'edit' ? 'Save Changes' : 'Publish Space')}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
