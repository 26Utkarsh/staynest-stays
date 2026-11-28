import { useEffect, useState } from 'react';
import { SearchX } from 'lucide-react';
import { Listing, SearchFilters } from '../types';
import { apiRequest } from '../api/client';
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
};

export function HomePage() {
  const [filters, setFilters] = useState<SearchFilters>(INITIAL_FILTERS);
  const [activeDealId, setActiveDealId] = useState<string | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);

  function handleSelectDeal(deal: DealPromo) {
    setActiveDealId(deal.id);
    setFilters({ ...INITIAL_FILTERS, ...deal.filterPatch });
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

    setLoading(true);
    apiRequest<{ listings: Listing[] }>(`/api/listings?${params.toString()}`)
      .then((res) => setListings(res.listings))
      .catch(() => setListings([]))
      .finally(() => setLoading(false));
  }, [filters]);

  const hasActiveFilters = Boolean(
    filters.location || filters.guests > 1 || filters.checkIn || filters.maxPrice
  );

  return (
    <div className="min-h-[100dvh] bg-white dark:bg-black text-neutral-900 dark:text-[#EDEDED] transition-colors">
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

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <DealsBanner
          activeDealId={activeDealId}
          onSelectDeal={handleSelectDeal}
          onClearDeal={handleResetAll}
        />

        <div className="flex items-center justify-between gap-4 mb-4">
          <p className="text-sm font-medium text-neutral-600 dark:text-[#9CA3AF]">
            {loading
              ? 'Loading curated stays...'
              : `${listings.length} ${listings.length === 1 ? 'stay' : 'stays'} available${
                  filters.category !== 'All' ? ` in ${filters.category}` : ''
                }${filters.location ? ` · ${filters.location}` : ''}`}
          </p>
          {(hasActiveFilters || filters.category !== 'All' || activeDealId) && (
            <button
              type="button"
              onClick={handleResetAll}
              className="text-xs font-semibold text-brand dark:text-[#006EFE] hover:underline cursor-pointer"
            >
              Reset view
            </button>
          )}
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
