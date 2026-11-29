import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Star,
  Users,
  BedDouble,
  Bath,
  Heart,
  Share2,
  Check,
  Images,
  Wifi,
  Waves,
  Flame,
  Car,
  Coffee,
  Wind,
  Utensils,
  Tv,
  Laptop,
  Trees,
} from 'lucide-react';
import { Listing, Review } from '../types';
import { apiRequest, formatINR } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Navbar } from '../components/Navbar';
import { BookingWidget } from '../components/BookingWidget';
import { PhotoLightbox } from '../components/PhotoLightbox';

function getAmenityIcon(amenity: string) {
  const lower = amenity.toLowerCase();
  if (lower.includes('wi-fi') || lower.includes('wifi')) return Wifi;
  if (lower.includes('pool') || lower.includes('ocean') || lower.includes('sea') || lower.includes('beach') || lower.includes('lake')) return Waves;
  if (lower.includes('fireplace') || lower.includes('firepit') || lower.includes('heated')) return Flame;
  if (lower.includes('parking') || lower.includes('ev')) return Car;
  if (lower.includes('coffee') || lower.includes('espresso') || lower.includes('breakfast')) return Coffee;
  if (lower.includes('air conditioning') || lower.includes('ac')) return Wind;
  if (lower.includes('kitchen') || lower.includes('chef')) return Utensils;
  if (lower.includes('tv')) return Tv;
  if (lower.includes('workspace') || lower.includes('library')) return Laptop;
  if (lower.includes('garden') || lower.includes('courtyard') || lower.includes('valley') || lower.includes('mountain') || lower.includes('trail')) return Trees;
  return CheckCircle2;
}

export function ListingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, toggleWishlist } = useAuth();
  const [listing, setListing] = useState<Listing | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [postingReview, setPostingReview] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  async function handleShare() {
    if (!listing) return;
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: listing.title,
          text: `${listing.title} in ${listing.city}, ${listing.state}`,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2200);
    } catch {
      // Clipboard unavailable
    }
  }

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    apiRequest<{ listing: Listing; reviews: Review[] }>(`/api/listings/${id}`)
      .then((res) => {
        setListing(res.listing);
        setReviews(res.reviews);
      })
      .finally(() => setLoading(false));
  }, [id]);

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!id) return;
    setPostingReview(true);
    setReviewError('');

    try {
      const res = await apiRequest<{ review: Review; rating: number; reviewCount: number }>(
        `/api/listings/${id}/reviews`,
        {
          method: 'POST',
          body: JSON.stringify({ rating, comment }),
        }
      );
      setReviews((prev) => [res.review, ...prev]);
      setListing((prev) =>
        prev ? { ...prev, rating: res.rating, reviewCount: res.reviewCount } : prev
      );
      setComment('');
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Unable to submit review');
    } finally {
      setPostingReview(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-[100dvh] bg-white dark:bg-black text-neutral-900 dark:text-[#EDEDED]">
        <Navbar />
        <div className="max-w-6xl mx-auto px-4 py-12 animate-pulse space-y-6">
          <div className="h-8 bg-neutral-200 dark:bg-[#141414] rounded w-1/2" />
          <div className="h-96 bg-neutral-200 dark:bg-[#141414] rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-[100dvh] bg-white dark:bg-black text-neutral-900 dark:text-[#EDEDED]">
        <Navbar />
        <div className="max-w-3xl mx-auto px-4 py-20 text-center">
          <h1 className="text-xl font-bold">Property not found</h1>
          <Link to="/" className="text-brand dark:text-[#006EFE] font-semibold underline mt-3 inline-block">
            Back to all stays
          </Link>
        </div>
      </div>
    );
  }

  const gallery = listing.images.slice(0, 5);
  const isSaved = Boolean(user?.wishlist?.includes(listing._id));

  return (
    <div className="min-h-[100dvh] bg-white dark:bg-black text-neutral-900 dark:text-[#EDEDED] pb-24 transition-colors">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="flex items-center justify-between mb-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 dark:text-[#9CA3AF] hover:text-neutral-900 dark:hover:text-[#EDEDED] transition min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to stays
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border border-neutral-300 dark:border-[#262626] hover:border-neutral-900 dark:hover:border-[#006EFE] transition text-sm font-semibold text-neutral-800 dark:text-[#EDEDED] bg-white dark:bg-[#0A0A0A] cursor-pointer shadow-2xs min-h-[44px]"
            >
              {copiedShare ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Link copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4 text-neutral-700 dark:text-[#9CA3AF]" />
                  <span>Share</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={async () => {
                if (!user) {
                  navigate('/auth', { state: { from: `/listings/${listing._id}` } });
                  return;
                }
                await toggleWishlist(listing._id);
              }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border border-neutral-300 dark:border-[#262626] hover:border-neutral-900 dark:hover:border-[#006EFE] transition text-sm font-semibold text-neutral-800 dark:text-[#EDEDED] bg-white dark:bg-[#0A0A0A] cursor-pointer shadow-2xs min-h-[44px]"
            >
              <Heart
                className={`w-4 h-4 transition ${
                  isSaved ? 'fill-brand dark:fill-[#006EFE] text-brand dark:text-[#006EFE]' : 'text-neutral-700 dark:text-[#9CA3AF]'
                }`}
              />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-[#EDEDED]">{listing.title}</h1>
        <div className="flex flex-wrap items-center gap-3 text-sm text-neutral-600 dark:text-[#9CA3AF] mt-2 mb-6">
          <span className="inline-flex items-center gap-1 font-semibold text-neutral-900 dark:text-[#EDEDED]">
            <Star className="w-4 h-4 fill-neutral-900 dark:fill-[#006EFE] text-neutral-900 dark:text-[#006EFE]" />
            {listing.rating.toFixed(2)} · {listing.reviewCount} reviews
          </span>
          <span>·</span>
          <span className="inline-flex items-center gap-1 font-medium underline">
            <MapPin className="w-4 h-4" />
            {listing.city}, {listing.state}, {listing.country}
          </span>
          <span>·</span>
          <span className="px-2.5 py-0.5 rounded-full bg-neutral-100 dark:bg-[#141414] text-neutral-800 dark:text-[#EDEDED] border border-transparent dark:border-[#1F1F1F] font-medium text-xs">
            {listing.category}
          </span>
        </div>

        {/* Mobile Swipeable Gallery Carousel (< md) */}
        <div className="md:hidden relative mb-8 rounded-2xl overflow-hidden border border-neutral-200 dark:border-[#1F1F1F]">
          <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar aspect-[4/3] bg-neutral-100 dark:bg-[#0A0A0A]">
            {gallery.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="w-full flex-shrink-0 snap-center h-full relative cursor-pointer"
              >
                <img
                  src={img}
                  alt={`${listing.title} view ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setLightboxIndex(0)}
            className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-xs text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Images className="w-3.5 h-3.5" />
            {listing.images.length} photos
          </button>
        </div>

        {/* Desktop Photo Gallery Bento Grid (md+) */}
        <div className="hidden md:grid md:grid-cols-4 gap-2.5 rounded-2xl overflow-hidden mb-10 max-h-[460px] border border-neutral-200 dark:border-[#1F1F1F] relative">
          <button
            type="button"
            onClick={() => setLightboxIndex(0)}
            className="md:col-span-2 md:row-span-2 h-72 md:h-[460px] overflow-hidden cursor-pointer"
          >
            <img
              src={gallery[0]}
              alt={listing.title}
              className="w-full h-full object-cover hover:brightness-95 hover:scale-[1.01] transition duration-300"
            />
          </button>
          {gallery.slice(1).map((img, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setLightboxIndex(idx + 1)}
              className="h-[225px] overflow-hidden cursor-pointer"
            >
              <img
                src={img}
                alt={`${listing.title} view ${idx + 2}`}
                className="w-full h-full object-cover hover:brightness-95 hover:scale-[1.02] transition duration-300"
              />
            </button>
          ))}
          <button
            type="button"
            onClick={() => setLightboxIndex(0)}
            className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/95 dark:bg-black/90 text-neutral-900 dark:text-[#EDEDED] border border-neutral-200 dark:border-[#262626] text-xs font-semibold shadow-md hover:scale-[1.02] transition cursor-pointer"
          >
            <Images className="w-4 h-4" />
            Show all {listing.images.length} photos
          </button>
        </div>

        {/* Two-Column Content + Sticky Quote Widget */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-8">
            <div className="flex items-center justify-between pb-6 border-b border-neutral-200 dark:border-[#1F1F1F]">
              <div>
                <h2 className="text-xl font-bold text-neutral-900 dark:text-[#EDEDED]">
                  Hosted by {listing.host.name}
                </h2>
                <div className="flex flex-wrap items-center gap-4 text-sm text-neutral-600 dark:text-[#9CA3AF] mt-1.5">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="w-4 h-4" /> {listing.maxGuests} guests
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <BedDouble className="w-4 h-4" /> {listing.bedrooms} bedrooms · {listing.beds} beds
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Bath className="w-4 h-4" /> {listing.bathrooms} baths
                  </span>
                </div>
              </div>
              <img
                src={listing.host.avatar}
                alt={listing.host.name}
                className="w-14 h-14 rounded-full object-cover border border-neutral-200 dark:border-[#262626]"
              />
            </div>

            <div className="pb-6 border-b border-neutral-200 dark:border-[#1F1F1F]">
              <h3 className="text-lg font-semibold mb-3 text-neutral-900 dark:text-[#EDEDED]">About this space</h3>
              <p className="text-neutral-700 dark:text-[#EDEDED]/90 leading-relaxed whitespace-pre-line">
                {listing.description}
              </p>
            </div>

            <div className="pb-6 border-b border-neutral-200 dark:border-[#1F1F1F]">
              <h3 className="text-lg font-semibold mb-4 text-neutral-900 dark:text-[#EDEDED]">What this place offers</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {listing.amenities.map((amenity) => {
                  const Icon = getAmenityIcon(amenity);
                  return (
                    <div key={amenity} className="flex items-center gap-3 text-neutral-700 dark:text-[#EDEDED] text-sm">
                      <Icon className="w-4 h-4 text-brand dark:text-[#006EFE] shrink-0" />
                      <span>{amenity}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Guest Reviews */}
            <div>
              <div className="flex items-center gap-2 text-lg font-bold mb-6 text-neutral-900 dark:text-[#EDEDED]">
                <Star className="w-5 h-5 fill-neutral-900 dark:fill-[#006EFE] text-neutral-900 dark:text-[#006EFE]" />
                <span>
                  {listing.rating.toFixed(2)} · {listing.reviewCount} reviews
                </span>
              </div>

              {user && (
                <form
                  onSubmit={handleReviewSubmit}
                  className="mb-8 rounded-2xl border border-neutral-200 dark:border-[#1F1F1F] bg-neutral-50 dark:bg-[#0A0A0A] p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-neutral-900 dark:text-[#EDEDED]">Share your experience</p>
                    <select
                      value={rating}
                      onChange={(e) => setRating(Number(e.target.value))}
                      className="rounded-lg border border-neutral-300 dark:border-[#262626] bg-white dark:bg-[#141414] text-neutral-900 dark:text-[#EDEDED] px-2.5 py-1 text-sm font-medium focus:outline-none dark:[color-scheme:dark]"
                    >
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>
                          {n} ★
                        </option>
                      ))}
                    </select>
                  </div>
                  <textarea
                    rows={2}
                    required
                    placeholder="What stood out about the location, host, or comfort?"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 dark:border-[#262626] bg-white dark:bg-[#141414] text-neutral-900 dark:text-[#EDEDED] p-3 text-sm focus:outline-none focus:border-neutral-900 dark:focus:border-[#006EFE]"
                  />
                  {reviewError && <p className="text-xs text-red-600 dark:text-red-400">{reviewError}</p>}
                  <button
                    type="submit"
                    disabled={postingReview}
                    className="px-4 py-2 rounded-xl bg-neutral-900 dark:bg-[#006EFE] text-white text-xs font-semibold hover:bg-neutral-800 dark:hover:bg-[#0057CC] transition min-h-[44px] cursor-pointer"
                  >
                    {postingReview ? 'Posting...' : 'Post review'}
                  </button>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {reviews.map((rev) => (
                  <div key={rev._id} className="space-y-2 p-4 rounded-xl border border-neutral-100 dark:border-[#1F1F1F] bg-neutral-50/50 dark:bg-[#0A0A0A]">
                    <div className="flex items-center gap-3">
                      <img
                        src={rev.author.avatar}
                        alt={rev.author.name}
                        className="w-10 h-10 rounded-full object-cover border border-neutral-200 dark:border-[#262626]"
                      />
                      <div>
                        <p className="font-semibold text-sm text-neutral-900 dark:text-[#EDEDED]">{rev.author.name}</p>
                        <p className="text-xs text-neutral-500 dark:text-[#9CA3AF]">
                          {new Date(rev.createdAt).toLocaleDateString('en-IN', {
                            month: 'short',
                            year: 'numeric',
                          })}{' '}
                          · {rev.rating}.0 ★
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-neutral-700 dark:text-[#EDEDED]/90 leading-relaxed">{rev.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div>
            <BookingWidget listing={listing} />
          </div>
        </div>
      </main>

      {/* Mobile Fixed Glassmorphic Reserve Bar (< lg) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#0A0A0A]/95 backdrop-blur-md border-t border-neutral-200 dark:border-[#1F1F1F] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex items-center justify-between shadow-xl">
        <div>
          <span className="text-lg font-bold text-neutral-900 dark:text-[#EDEDED]">
            {formatINR(listing.pricePerNight)}
          </span>
          <span className="text-xs text-neutral-500 dark:text-[#9CA3AF]"> / night</span>
          <div className="flex items-center gap-1 text-xs text-neutral-600 dark:text-[#9CA3AF]">
            <Star className="w-3.5 h-3.5 fill-neutral-900 dark:fill-[#006EFE] text-neutral-900 dark:text-[#006EFE]" />
            <span className="font-medium">{listing.rating.toFixed(2)}</span>
            <span>({listing.reviewCount})</span>
          </div>
        </div>
        <button
          onClick={() => {
            const el = document.getElementById('booking-widget');
            if (el) {
              el.scrollIntoView({ behavior: 'smooth' });
            }
          }}
          className="bg-brand dark:bg-[#006EFE] hover:bg-brand-dark dark:hover:bg-[#0057CC] text-white font-semibold px-6 py-2.5 rounded-xl text-sm min-h-[44px] flex items-center justify-center cursor-pointer shadow-md transition"
        >
          Reserve
        </button>
      </div>

      <PhotoLightbox
        images={listing.images}
        title={listing.title}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  );
}
