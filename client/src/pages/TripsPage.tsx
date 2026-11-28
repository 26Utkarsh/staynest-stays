import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Tag, Users, Sparkles } from 'lucide-react';
import { Booking, Offer } from '../types';
import { apiRequest, formatINR } from '../api/client';
import { Navbar } from '../components/Navbar';
import { MockRazorpayModal } from '../components/MockRazorpayModal';
import { useAuth } from '../context/AuthContext';
import { loadRazorpaySdk } from '../utils/loadRazorpay';

export function TripsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [offersLoading, setOffersLoading] = useState(true);
  const [error, setError] = useState('');

  const [bookingOffer, setBookingOffer] = useState<{
    open: boolean;
    orderId: string;
    amountInPaise: number;
    bookingId: string;
    listingTitle: string;
  } | null>(null);

  function fetchTrips() {
    setLoading(true);
    apiRequest<{ bookings: Booking[] }>('/api/bookings/my-trips')
      .then((res) => setBookings(res.bookings))
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  }

  function fetchOffers() {
    setOffersLoading(true);
    apiRequest<{ offers: Offer[] }>('/api/offers/my-offers')
      .then((res) => setOffers(res.offers))
      .catch(() => setOffers([]))
      .finally(() => setOffersLoading(false));
  }

  useEffect(() => {
    fetchTrips();
    fetchOffers();
  }, []);

  async function handleCancel(id: string) {
    if (!window.confirm('Cancel this confirmed reservation?')) return;
    await apiRequest(`/api/bookings/${id}/cancel`, { method: 'PATCH' });
    fetchTrips();
  }

  async function handleAcceptCounter(offerId: string) {
    try {
      await apiRequest(`/api/offers/${offerId}/accept-counter`, {
        method: 'PATCH',
      });
      fetchOffers();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to accept counter-offer');
    }
  }

  async function handleBookNegotiatedOffer(offer: Offer) {
    if (!offer.checkoutToken) return;
    setError('');
    try {
      const orderData = await apiRequest<{
        mode: 'mock' | 'razorpay';
        keyId: string;
        orderId: string;
        amount: number;
        currency: string;
        bookingId: string;
        listingTitle: string;
      }>('/api/bookings/create-order', {
        method: 'POST',
        body: JSON.stringify({
          listingId: offer.listing._id,
          checkIn: offer.checkIn.slice(0, 10),
          checkOut: offer.checkOut.slice(0, 10),
          guestsCount: offer.guestsCount,
          offerToken: offer.checkoutToken,
        }),
      });

      if (orderData.mode === 'mock') {
        setBookingOffer({
          open: true,
          orderId: orderData.orderId,
          amountInPaise: orderData.amount,
          bookingId: orderData.bookingId,
          listingTitle: orderData.listingTitle,
        });
        return;
      }

      const loaded = await loadRazorpaySdk();
      if (!loaded || !window.Razorpay) {
        alert('Payment gateway failed to load. Please try again.');
        return;
      }

      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: 'INR',
        name: 'StayNest Negotiated Rate',
        description: `Booking for ${orderData.listingTitle}`,
        order_id: orderData.orderId,
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          await apiRequest('/api/bookings/verify-payment', {
            method: 'POST',
            body: JSON.stringify({
              bookingId: orderData.bookingId,
              ...response,
            }),
          });
          navigate(`/bookings/${orderData.bookingId}/confirmation`);
        },
        prefill: {
          name: user?.name,
          email: user?.email,
        },
        theme: {
          color: '#006EFE',
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to book negotiated stay');
    }
  }

  return (
    <div className="min-h-[100dvh] bg-neutral-50 dark:bg-black text-neutral-900 dark:text-[#EDEDED] pb-24 transition-colors">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <h1 className="text-2xl font-bold text-neutral-900 dark:text-[#EDEDED] mb-6">My Trips</h1>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/40 text-xs text-red-700 dark:text-red-300 font-medium">
            {error}
          </div>
        )}

        {/* Reservations list */}
        {loading ? (
          <div className="h-44 bg-white dark:bg-[#0A0A0A] rounded-2xl border border-neutral-200 dark:border-[#1F1F1F] animate-pulse mb-10" />
        ) : bookings.length === 0 ? (
          <div className="bg-white dark:bg-[#0A0A0A] rounded-2xl border border-neutral-200 dark:border-[#1F1F1F] p-10 text-center mb-10 shadow-xs">
            <h2 className="font-semibold text-lg text-neutral-900 dark:text-[#EDEDED]">No trips booked... yet!</h2>
            <p className="text-sm text-neutral-500 dark:text-[#9CA3AF] mt-1">
              Time to dust off your bags and start planning your next adventure.
            </p>
            <Link
              to="/"
              className="mt-4 inline-block bg-brand hover:bg-brand-dark dark:bg-[#006EFE] dark:hover:bg-[#0057CC] text-white font-semibold px-5 py-2.5 rounded-xl text-sm min-h-[44px] transition cursor-pointer"
            >
              Start exploring
            </Link>
          </div>
        ) : (
          <div className="space-y-4 mb-12">
            {bookings.map((booking) => {
              const isSplit = booking.status === 'PENDING_SPLIT';
              const firstToken = booking.splitShares?.[0]?.shareToken;

              return (
                <div
                  key={booking._id}
                  className="bg-white dark:bg-[#0A0A0A] rounded-2xl border border-neutral-200 dark:border-[#1F1F1F] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-xs"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={booking.listing.images[0]}
                      alt={booking.listing.title}
                      className="w-24 h-24 rounded-xl object-cover shrink-0 border border-neutral-200 dark:border-[#262626]"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        {isSplit ? (
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            <span>AWAITING GROUP SPLIT</span>
                          </span>
                        ) : (
                          <span
                            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                              booking.status === 'CONFIRMED'
                                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400'
                                : 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400'
                            }`}
                          >
                            {booking.status}
                          </span>
                        )}
                        <span className="text-xs text-neutral-500 dark:text-[#9CA3AF]">
                          {booking.nights} night{booking.nights > 1 ? 's' : ''}
                        </span>
                      </div>
                      <h2 className="font-bold text-neutral-900 dark:text-[#EDEDED] mt-1">{booking.listing.title}</h2>
                      <p className="text-xs text-neutral-500 dark:text-[#9CA3AF]">
                        {booking.listing.city}, {booking.listing.state}
                      </p>
                      <p className="text-xs font-medium text-neutral-700 dark:text-[#EDEDED]/90 mt-1.5">
                        {booking.checkIn.slice(0, 10)} → {booking.checkOut.slice(0, 10)} · Total{' '}
                        {formatINR(booking.totalAmount)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
                    {isSplit && firstToken ? (
                      <Link
                        to={`/split-pay/${firstToken}`}
                        className="px-4 py-2 rounded-xl bg-brand dark:bg-[#006EFE] hover:bg-brand-dark dark:hover:bg-[#0057CC] text-white text-xs font-semibold transition shadow-xs flex items-center gap-1.5 min-h-[44px]"
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>Manage Split Links</span>
                      </Link>
                    ) : (
                      <Link
                        to={`/bookings/${booking._id}/confirmation`}
                        className="px-4 py-2 rounded-xl border border-neutral-300 dark:border-[#262626] hover:border-neutral-900 dark:hover:border-[#006EFE] text-neutral-800 dark:text-[#EDEDED] text-xs font-semibold transition min-h-[44px] flex items-center justify-center"
                      >
                        View Receipt
                      </Link>
                    )}

                    {booking.status === 'CONFIRMED' && (
                      <button
                        onClick={() => handleCancel(booking._id)}
                        className="px-4 py-2 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition cursor-pointer min-h-[44px]"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* My Price Offers Section */}
        <section className="pt-4 border-t border-neutral-200 dark:border-[#1F1F1F]">
          <div className="flex items-center gap-2 mb-4">
            <Tag className="w-5 h-5 text-brand dark:text-[#006EFE]" />
            <h2 className="text-lg font-bold text-neutral-900 dark:text-[#EDEDED]">My Price Offers</h2>
          </div>

          {offersLoading ? (
            <div className="h-32 bg-white dark:bg-[#0A0A0A] rounded-2xl border border-neutral-200 dark:border-[#1F1F1F] animate-pulse" />
          ) : offers.length === 0 ? (
            <div className="bg-white dark:bg-[#0A0A0A] rounded-2xl border border-neutral-200 dark:border-[#1F1F1F] p-8 text-center shadow-xs">
              <p className="text-sm text-neutral-600 dark:text-[#9CA3AF]">
                You have not submitted any custom price offers yet.
              </p>
              <p className="text-xs text-neutral-400 dark:text-[#9CA3AF]/70 mt-1">
                You can propose custom rates on open dates using the "Make an Offer" button on any listing!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {offers.map((offer) => {
                const isAccepted = offer.status === 'ACCEPTED';
                const isCountered = offer.status === 'COUNTERED';

                return (
                  <div
                    key={offer._id}
                    className="bg-white dark:bg-[#0A0A0A] rounded-2xl border border-neutral-200 dark:border-[#1F1F1F] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-xs"
                  >
                    <div className="flex items-center gap-4">
                      {offer.listing.images?.[0] && (
                        <img
                          src={offer.listing.images[0]}
                          alt={offer.listing.title}
                          className="w-20 h-20 rounded-xl object-cover shrink-0 border border-neutral-200 dark:border-[#262626]"
                        />
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                              isAccepted
                                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400'
                                : isCountered
                                ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400'
                                : offer.status === 'DECLINED'
                                ? 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400'
                                : offer.status === 'BOOKED'
                                ? 'bg-neutral-100 dark:bg-[#141414] text-neutral-700 dark:text-[#EDEDED]'
                                : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400'
                            }`}
                          >
                            {offer.status}
                          </span>
                          <span className="text-xs text-neutral-500 dark:text-[#9CA3AF]">
                            {offer.nights} night{offer.nights > 1 ? 's' : ''}
                          </span>
                        </div>
                        <h3 className="font-bold text-neutral-900 dark:text-[#EDEDED] mt-1">{offer.listing.title}</h3>
                        <p className="text-xs text-neutral-500 dark:text-[#9CA3AF]">
                          {offer.checkIn.slice(0, 10)} → {offer.checkOut.slice(0, 10)}
                        </p>
                        <div className="flex items-center gap-2 mt-1.5 text-xs">
                          <span className="text-neutral-500 dark:text-[#9CA3AF] line-through">
                            Listed: {formatINR(offer.listedNightlyRate)}/nt
                          </span>
                          <span className="font-bold text-neutral-900 dark:text-[#EDEDED]">
                            Offered: {formatINR(offer.offeredNightlyRate)}/nt
                          </span>
                        </div>

                        {isCountered && offer.counterNightlyRate && (
                          <p className="text-xs font-semibold text-blue-700 dark:text-[#006EFE] mt-1 bg-blue-50 dark:bg-blue-950/30 px-2.5 py-1 rounded-lg inline-block border border-blue-200 dark:border-blue-900/40">
                            Host countered at {formatINR(offer.counterNightlyRate)} / night
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 self-end sm:self-center shrink-0">
                      {isCountered && (
                        <button
                          type="button"
                          onClick={() => handleAcceptCounter(offer._id)}
                          className="bg-blue-600 dark:bg-[#006EFE] hover:bg-blue-700 dark:hover:bg-[#0057CC] text-white font-semibold text-xs px-4 py-2 rounded-xl transition shadow-xs min-h-[44px] cursor-pointer"
                        >
                          Accept Counter-Offer
                        </button>
                      )}

                      {isAccepted && offer.checkoutToken && (
                        <button
                          type="button"
                          onClick={() => handleBookNegotiatedOffer(offer)}
                          className="bg-brand dark:bg-[#006EFE] hover:bg-brand-dark dark:hover:bg-[#0057CC] text-white font-semibold text-xs px-4 py-2 rounded-xl transition shadow-xs flex items-center gap-1.5 min-h-[44px] cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Book at Negotiated Rate</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {bookingOffer && (
        <MockRazorpayModal
          open={bookingOffer.open}
          amountInPaise={bookingOffer.amountInPaise}
          orderId={bookingOffer.orderId}
          listingTitle={bookingOffer.listingTitle}
          userEmail={user?.email || 'guest@demo.com'}
          onClose={() => setBookingOffer(null)}
          onSuccess={async (payload) => {
            await apiRequest('/api/bookings/verify-payment', {
              method: 'POST',
              body: JSON.stringify({
                bookingId: bookingOffer.bookingId,
                ...payload,
              }),
            });
            setBookingOffer(null);
            navigate(`/bookings/${bookingOffer.bookingId}/confirmation`);
          }}
        />
      )}
    </div>
  );
}
