import { useEffect, useState } from 'react';
import { SearchX, X, ArrowUpDown } from 'lucide-react';
import { Listing, SearchFilters, SortOption } from '../types';
import { apiRequest, formatINR } from '../api/client';
import { Navbar } from '../components/Navbar';
import { CategoryBar } from '../components/CategoryBar';
import { SearchModal } from '../components/SearchModal';
import { ListingCard } from '../components/ListingCard';
import { DealsBanner, DealPromo } from '../components/DealsBanner';

const INITIAL_FILTERS: SearchFilters = {
  category: 'All',
  location: '',
  guests: 1,
  checkIn: '',
  checkOut: '',
  maxPrice: '',
  sort: 'recommended',
};

export function HomePage() {
  const [filters, setFilters] = useState<SearchFilters>(INITIAL_FILTERS);
  const [activeDealId, setActiveDealId] = useState<string | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);

  function handleSelectDeal(deal: DealPromo) {
    setActiveDealId(deal.id);
    setFilters((prev) => ({
      ...INITIAL_FILTERS,
      sort: prev.sort || 'recommended',
      ...deal.filterPatch,
    }));
  }

  function handleResetAll() {
    setActiveDealId(null);
    setFilters(INITIAL_FILTERS);
  }

  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.category && filters.category !== 'All') params.set('category', filters.category);
    if (filters.location.trim()) params.set('location', filters.location.trim());
    if (filters.guests > 1) params.set('guests', String(filters.guests));
    if (filters.checkIn && filters.checkOut) {
      params.set('checkIn', filters.checkIn);
      params.set('checkOut', filters.checkOut);
    }
    if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);
    if (filters.sort && filters.sort !== 'recommended') params.set('sort', filters.sort);

    setLoading(true);
    apiRequest<{ listings: Listing[] }>(`/api/listings?${params.toString()}`)
      .then((res) => setListings(res.listings))
      .catch(() => setListings([]))
      .finally(() => setLoading(false));
  }, [filters]);

  const hasActiveFilters = Boolean(
    filters.location || filters.guests > 1 || filters.checkIn || filters.maxPrice
  );

  const activeChips: Array<{ key: string; label: string; clear: () => void }> = [];
  if (filters.category !== 'All') {
    activeChips.push({
      key: 'category',
      label: `Category: ${filters.category}`,
      clear: () => {
        setActiveDealId(null);
        setFilters((p) => ({ ...p, category: 'All' }));
      },
    });
  }
  if (filters.location.trim()) {
    activeChips.push({
      key: 'location',
      label: `Where: ${filters.location.trim()}`,
      clear: () => {
        setActiveDealId(null);
        setFilters((p) => ({ ...p, location: '' }));
      },
    });
  }
  if (filters.guests > 1) {
    activeChips.push({
      key: 'guests',
      label: `${filters.guests}+ guests`,
      clear: () => {
        setActiveDealId(null);
        setFilters((p) => ({ ...p, guests: 1 }));
      },
    });
  }
  if (filters.checkIn && filters.checkOut) {
    activeChips.push({
      key: 'dates',
      label: `${filters.checkIn} → ${filters.checkOut}`,
      clear: () => setFilters((p) => ({ ...p, checkIn: '', checkOut: '' })),
    });
  }
  if (filters.maxPrice) {
    activeChips.push({
      key: 'maxPrice',
      label: `Up to ${formatINR(Number(filters.maxPrice))}/nt`,
      clear: () => setFilters((p) => ({ ...p, maxPrice: '' })),
    });
  }

  return (
    <div className="min-h-[100dvh] bg-white dark:bg-black text-neutral-900 dark:text-[#EDEDED] transition-colors flex flex-col">
      <Navbar
        onOpenSearch={() => setSearchOpen(true)}
        activeLocation={filters.location}
        activeGuests={filters.guests}
      />

      <CategoryBar
        selected={filters.category}
        onSelect={(category) => {
          setActiveDealId(null);
          setFilters((prev) => ({ ...prev, category }));
        }}
        onOpenFilters={() => setSearchOpen(true)}
        hasActiveFilters={hasActiveFilters}
      />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex-1">
        <DealsBanner
          activeDealId={activeDealId}
          onSelectDeal={handleSelectDeal}
          onClearDeal={handleResetAll}
        />

        {/* Results Bar: Count, Active Filter Chips & Sort Selector */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-neutral-800 dark:text-[#EDEDED] mr-1">
              {loading
                ? 'Loading curated stays...'
                : `${listings.length} ${listings.length === 1 ? 'stay' : 'stays'} available`}
            </p>

            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.clear}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-neutral-100 dark:bg-[#141414] border border-neutral-200 dark:border-[#262626] text-neutral-700 dark:text-[#EDEDED] hover:border-neutral-400 dark:hover:border-[#383838] transition cursor-pointer"
              >
                <span>{chip.label}</span>
                <X className="w-3 h-3 text-neutral-500" />
              </button>
            ))}

            {activeChips.length > 0 && (
              <button
                type="button"
                onClick={handleResetAll}
                className="text-xs font-semibold text-brand dark:text-[#006EFE] hover:underline px-1.5 py-1 cursor-pointer"
              >
                Reset all
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
            <ArrowUpDown className="w-3.5 h-3.5 text-neutral-500 dark:text-[#9CA3AF]" />
            <label htmlFor="sort-stays" className="text-xs font-medium text-neutral-500 dark:text-[#9CA3AF]">
              Sort:
            </label>
            <select
              id="sort-stays"
              value={filters.sort || 'recommended'}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, sort: e.target.value as SortOption }))
              }
              className="text-xs font-semibold rounded-xl border border-neutral-200 dark:border-[#262626] bg-white dark:bg-[#0A0A0A] text-neutral-800 dark:text-[#EDEDED] px-3 py-2 focus:outline-none focus:border-neutral-900 dark:focus:border-[#006EFE] cursor-pointer dark:[color-scheme:dark]"
            >
              <option value="recommended">Recommended</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating_desc">Top Rated</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-9">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="animate-pulse space-y-3">
                <div className="aspect-[4/3] rounded-xl bg-neutral-200 dark:bg-[#141414]" />
                <div className="h-4 bg-neutral-200 dark:bg-[#141414] rounded w-2/3" />
                <div className="h-3.5 bg-neutral-100 dark:bg-[#1F1F1F] rounded w-1/2" />
                <div className="h-4 bg-neutral-200 dark:bg-[#141414] rounded w-1/3" />
              </div>
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="text-center py-20 max-w-md mx-auto">
            <SearchX className="w-12 h-12 text-neutral-400 dark:text-[#9CA3AF] mx-auto mb-3" />
            <h2 className="text-lg font-semibold text-neutral-900 dark:text-[#EDEDED]">No exact matches found</h2>
            <p className="text-sm text-neutral-500 dark:text-[#9CA3AF] mt-1">
              Try adjusting your destination, dates, or price filter to explore more properties.
            </p>
            <button
              onClick={handleResetAll}
              className="mt-5 px-5 py-2.5 rounded-xl bg-neutral-900 dark:bg-[#006EFE] text-white text-sm font-semibold hover:bg-neutral-800 dark:hover:bg-[#0057CC] transition min-h-[44px] cursor-pointer"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-9">
            {listings.map((listing) => (
              <ListingCard key={listing._id} listing={listing} />
            ))}
          </div>
        )}
      </main>

      <SearchModal
        open={searchOpen}
        filters={filters}
        onClose={() => setSearchOpen(false)}
        onApply={(next) => {
          setActiveDealId(null);
          setFilters(next);
        }}
        onReset={handleResetAll}
      />

      <footer className="border-t border-neutral-200 dark:border-[#1F1F1F] mt-12 py-8 text-center text-xs text-neutral-500 dark:text-[#9CA3AF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-medium text-neutral-700 dark:text-[#EDEDED]">
            StayNest — Independent Full-Stack Stay Booking Showcase
          </p>
          <p>
            Portfolio &amp; sandbox demo environment. No real financial transactions or personal banking data are processed.
          </p>
        </div>
      </footer>
    </div>
  );
}
