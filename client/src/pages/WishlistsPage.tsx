import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Compass } from 'lucide-react';
import { Listing } from '../types';
import { apiRequest } from '../api/client';
import { Navbar } from '../components/Navbar';
import { ListingCard } from '../components/ListingCard';

export function WishlistsPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ listings: Listing[] }>('/api/auth/wishlist')
      .then((res) => setListings(res.listings || []))
      .catch(() => setListings([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-[100dvh] bg-white dark:bg-black text-neutral-900 dark:text-[#EDEDED] transition-colors pb-20">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <div className="flex items-center gap-2 text-brand dark:text-[#006EFE] mb-1">
            <Heart className="w-5 h-5 fill-brand dark:fill-[#006EFE]" />
            <span className="text-xs font-bold uppercase tracking-wider">Saved Places</span>
          </div>
          <h1 className="text-3xl font-bold text-neutral-900 dark:text-[#EDEDED] tracking-tight">Your Wishlist</h1>
          <p className="text-sm text-neutral-500 dark:text-[#9CA3AF] mt-1">
            Properties and dream destinations you’ve bookmarked for your upcoming adventures.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-9">
            {Array.from({ length: 4 }).map((_, idx) => (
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
            <div className="w-16 h-16 rounded-full bg-rose-50 dark:bg-rose-950/30 flex items-center justify-center mx-auto mb-4 border border-rose-100 dark:border-rose-900/40">
              <Heart className="w-8 h-8 text-brand dark:text-[#006EFE] stroke-[1.75]" />
            </div>
            <h2 className="text-xl font-bold text-neutral-900 dark:text-[#EDEDED]">Your wishlist is empty</h2>
            <p className="text-sm text-neutral-500 dark:text-[#9CA3AF] mt-2 leading-relaxed">
              As you search, tap the heart icon on properties you like to save them for later and plan your trips.
            </p>
            <Link
              to="/"
              className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 dark:bg-[#006EFE] dark:hover:bg-[#0057CC] text-white text-sm font-semibold transition shadow-md min-h-[44px]"
            >
              <Compass className="w-4 h-4" />
              Explore stays
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-9">
            {listings.map((listing) => (
              <ListingCard key={listing._id} listing={listing} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
