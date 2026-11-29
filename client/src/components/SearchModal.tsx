import React, { useEffect, useState } from 'react';
import { X, Search, Minus, Plus, MapPin } from 'lucide-react';
import { SearchFilters } from '../types';

const POPULAR_DESTINATIONS = [
  'Goa',
  'Manali',
  'Udaipur',
  'Mumbai',
  'Munnar',
  'Bengaluru',
  'Alibaug',
  'New Delhi',
];

interface SearchModalProps {
  open: boolean;
  filters: SearchFilters;
  onClose: () => void;
  onApply: (next: SearchFilters) => void;
  onReset: () => void;
}

export function SearchModal({ open, filters, onClose, onApply, onReset }: SearchModalProps) {
  const [draft, setDraft] = useState<SearchFilters>(filters);

  useEffect(() => {
    if (open) {
      setDraft(filters);
    }
  }, [open, filters]);

  if (!open) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onApply(draft);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#0A0A0A] rounded-2xl max-w-lg w-full shadow-2xl border border-neutral-200 dark:border-[#1F1F1F] overflow-hidden animate-modal-3d text-neutral-900 dark:text-[#EDEDED]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 dark:border-[#1F1F1F]">
          <h2 className="font-bold text-base text-neutral-900 dark:text-[#EDEDED]">Search Stays &amp; Filters</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search modal"
            className="p-2 rounded-full text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-[#141414] transition min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 dark:text-[#9CA3AF] mb-1.5">
              Destination
            </label>
            <input
              type="text"
              placeholder="City, state, or property name (e.g. Goa, Manali, Udaipur)"
              value={draft.location}
              onChange={(e) => setDraft({ ...draft, location: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-[#262626] bg-white dark:bg-[#0F0F0F] text-neutral-900 dark:text-[#EDEDED] focus:outline-none focus:border-neutral-900 dark:focus:border-[#006EFE] text-base sm:text-sm min-h-[44px]"
            />

            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {POPULAR_DESTINATIONS.map((city) => {
                const selected = draft.location.trim().toLowerCase() === city.toLowerCase();
                return (
                  <button
                    key={city}
                    type="button"
                    onClick={() => setDraft({ ...draft, location: selected ? '' : city })}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border transition cursor-pointer ${
                      selected
                        ? 'border-brand dark:border-[#006EFE] bg-brand/10 dark:bg-[#006EFE]/20 text-brand dark:text-[#60A5FA]'
                        : 'border-neutral-200 dark:border-[#262626] bg-neutral-50 dark:bg-[#141414] text-neutral-600 dark:text-[#9CA3AF] hover:border-neutral-400 dark:hover:border-[#383838]'
                    }`}
                  >
                    <MapPin className="w-3 h-3" />
                    {city}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 dark:text-[#9CA3AF] mb-1.5">
                Check-in
              </label>
              <input
                type="date"
                value={draft.checkIn}
                min={new Date().toISOString().slice(0, 10)}
                onChange={(e) => setDraft({ ...draft, checkIn: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-[#262626] bg-white dark:bg-[#0F0F0F] text-neutral-900 dark:text-[#EDEDED] focus:outline-none focus:border-neutral-900 dark:focus:border-[#006EFE] text-base sm:text-sm min-h-[44px] dark:[color-scheme:dark]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 dark:text-[#9CA3AF] mb-1.5">
                Check-out
              </label>
              <input
                type="date"
                value={draft.checkOut}
                min={draft.checkIn || new Date().toISOString().slice(0, 10)}
                onChange={(e) => setDraft({ ...draft, checkOut: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-[#262626] bg-white dark:bg-[#0F0F0F] text-neutral-900 dark:text-[#EDEDED] focus:outline-none focus:border-neutral-900 dark:focus:border-[#006EFE] text-base sm:text-sm min-h-[44px] dark:[color-scheme:dark]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 dark:text-[#9CA3AF] mb-1.5">
                Guests
              </label>
              <div className="flex items-center justify-between px-2 py-1 rounded-xl border border-neutral-300 dark:border-[#262626] bg-white dark:bg-[#0F0F0F] min-h-[44px]">
                <button
                  type="button"
                  onClick={() => setDraft({ ...draft, guests: Math.max(1, draft.guests - 1) })}
                  aria-label="Decrease guests"
                  className="w-9 h-9 rounded-lg hover:bg-neutral-100 dark:hover:bg-[#1F1F1F] flex items-center justify-center text-neutral-700 dark:text-[#EDEDED] disabled:opacity-40 cursor-pointer"
                  disabled={draft.guests <= 1}
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-sm font-semibold text-neutral-900 dark:text-[#EDEDED]">
                  {draft.guests} {draft.guests === 1 ? 'guest' : 'guests'}
                </span>
                <button
                  type="button"
                  onClick={() => setDraft({ ...draft, guests: Math.min(20, draft.guests + 1) })}
                  aria-label="Increase guests"
                  className="w-9 h-9 rounded-lg hover:bg-neutral-100 dark:hover:bg-[#1F1F1F] flex items-center justify-center text-neutral-700 dark:text-[#EDEDED] disabled:opacity-40 cursor-pointer"
                  disabled={draft.guests >= 20}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 dark:text-[#9CA3AF] mb-1.5">
                Max Nightly Rate (₹)
              </label>
              <input
                type="number"
                min={500}
                step={500}
                placeholder="Any budget"
                value={draft.maxPrice}
                onChange={(e) => setDraft({ ...draft, maxPrice: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-[#262626] bg-white dark:bg-[#0F0F0F] text-neutral-900 dark:text-[#EDEDED] focus:outline-none focus:border-neutral-900 dark:focus:border-[#006EFE] text-base sm:text-sm min-h-[44px]"
              />
            </div>
          </div>

          <div className="pt-3 flex items-center justify-between border-t border-neutral-100 dark:border-[#1F1F1F]">
            <button
              type="button"
              onClick={() => {
                onReset();
                onClose();
              }}
              className="text-sm font-semibold underline text-neutral-700 dark:text-[#9CA3AF] hover:text-neutral-900 dark:hover:text-[#EDEDED] min-h-[44px] flex items-center cursor-pointer"
            >
              Clear all
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 bg-brand dark:bg-[#006EFE] hover:bg-brand-dark dark:hover:bg-[#0057CC] text-white font-semibold px-6 py-2.5 rounded-xl transition text-sm min-h-[44px] shadow-sm cursor-pointer"
            >
              <Search className="w-4 h-4" />
              Show stays
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
