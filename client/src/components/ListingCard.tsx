import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Star, Heart } from 'lucide-react';
import { Listing } from '../types';
import { formatINR } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Tilt3DCard } from './Tilt3DCard';

export function ListingCard({ listing }: { listing: Listing }) {
  const { user, toggleWishlist } = useAuth();
  const navigate = useNavigate();

  const isSaved = Boolean(user?.wishlist?.includes(listing._id));

  async function handleToggleHeart(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      navigate('/auth', { state: { from: `/listings/${listing._id}` } });
      return;
    }

    try {
      await toggleWishlist(listing._id);
    } catch {
      // Handled optimistically
    }
  }

  return (
    <Tilt3DCard className="rounded-2xl">
      <Link to={`/listings/${listing._id}`} className="group block">
        <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl bg-neutral-100 dark:bg-[#141414] mb-3 relative border border-neutral-200/70 dark:border-[#1F1F1F]">
          <img
            src={listing.images[0]}
            alt={listing.title}
            loading="lazy"
            className="h-full w-full object-cover group-hover:scale-105 transition duration-500 ease-out"
          />
          <span className="absolute top-3 left-3 bg-white/95 dark:bg-black/90 backdrop-blur-xs text-neutral-900 dark:text-[#EDEDED] text-xs font-semibold px-2.5 py-1 rounded-full shadow-xs border border-neutral-200/50 dark:border-[#262626]">
            {listing.category}
          </span>

          {/* Floating Heart Button */}
          <button
            type="button"
            onClick={handleToggleHeart}
            aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
            className="absolute top-2.5 right-2.5 p-2 rounded-full hover:scale-115 active:scale-90 transition z-10 cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <Heart
              className={`w-6 h-6 transition ${
                isSaved
                  ? 'fill-brand dark:fill-[#006EFE] text-brand dark:text-[#006EFE] stroke-[2]'
                  : 'fill-black/30 text-white stroke-[2] drop-shadow-sm'
              }`}
            />
          </button>
        </div>

        <div className="flex items-start justify-between gap-2 px-0.5">
          <h3 className="font-semibold text-neutral-900 dark:text-[#EDEDED] text-[15px] leading-snug truncate">
            {listing.city}, {listing.state}
          </h3>
          <div className="flex items-center gap-1 text-sm shrink-0 text-neutral-900 dark:text-[#EDEDED]">
            <Star className="w-3.5 h-3.5 fill-current text-current" />
            <span className="font-medium">{listing.rating.toFixed(2)}</span>
          </div>
        </div>

        <p className="text-neutral-500 dark:text-[#9CA3AF] text-sm truncate mt-0.5 px-0.5">
          {listing.title}
        </p>
        <p className="text-neutral-400 dark:text-[#737373] text-xs mt-0.5 px-0.5">
          {listing.maxGuests} guests · {listing.bedrooms} bedroom{listing.bedrooms > 1 ? 's' : ''}
        </p>

        <p className="mt-1.5 text-[15px] px-0.5">
          <span className="font-semibold text-neutral-900 dark:text-[#EDEDED]">
            {formatINR(listing.pricePerNight)}
          </span>{' '}
          <span className="text-neutral-500 dark:text-[#9CA3AF] text-sm">/ night</span>
        </p>
      </Link>
    </Tilt3DCard>
  );
}
