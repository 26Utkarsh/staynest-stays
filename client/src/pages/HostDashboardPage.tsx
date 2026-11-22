import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Trash2,
  Pencil,
  IndianRupee,
  Home,
  CalendarCheck,
  Tag,
  Check,
  X,
  CornerDownRight,
  MessageSquare,
} from 'lucide-react';
import { Booking, Listing, Offer } from '../types';
import { apiRequest, formatINR } from '../api/client';
import { Navbar } from '../components/Navbar';
import { Tilt3DCard } from '../components/Tilt3DCard';

interface DashboardResponse {
  stats: {
    totalListings: number;
    confirmedReservations: number;
    totalEarnings: number;
  };
  listings: Listing[];
  reservations: Booking[];
}

export function HostDashboardPage() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [offersLoading, setOffersLoading] = useState(true);

  // Counter offer input state per offer id
  const [counterInputs, setCounterInputs] = useState<Record<string, number>>({});
  const [activeCounterOfferId, setActiveCounterOfferId] = useState<string | null>(null);
  const [actionInProgress, setActionInProgress] = useState<string | null>(null);

  function loadDashboard() {
    setLoading(true);
    apiRequest<DashboardResponse>('/api/host/dashboard')
      .then(setData)
      .finally(() => setLoading(false));
  }

  function loadOffers() {
    setOffersLoading(true);
    apiRequest<{ offers: Offer[] }>('/api/offers/host-offers')
      .then((res) => setOffers(res.offers))
      .catch(() => setOffers([]))
      .finally(() => setOffersLoading(false));
  }

  useEffect(() => {
    loadDashboard();
    loadOffers();
  }, []);

  async function handleDelete(id: string) {
    if (!window.confirm('Remove this property listing permanently?')) return;
    await apiRequest(`/api/listings/${id}`, { method: 'DELETE' });
    loadDashboard();
  }

  async function handleRespond(offerId: string, action: 'ACCEPT' | 'DECLINE' | 'COUNTER', counterNightlyRate?: number) {
    setActionInProgress(offerId);
    try {
      await apiRequest(`/api/offers/${offerId}/respond`, {
        method: 'PATCH',
        body: JSON.stringify({ action, counterNightlyRate }),
      });
      setActiveCounterOfferId(null);
      loadOffers();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to update offer');
    } finally {
      setActionInProgress(null);
    }
  }

  return (
    <div className="min-h-[100dvh] bg-neutral-50 dark:bg-black text-neutral-900 dark:text-[#EDEDED] pb-24 transition-colors">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-[#EDEDED]">Host Dashboard</h1>
            <p className="text-sm text-neutral-500 dark:text-[#9CA3AF] mt-0.5">
              Track your earnings, manage properties, and review incoming offers & guests.
            </p>
          </div>
          <Link
            to="/host/create"
            className="inline-flex items-center gap-2 bg-brand hover:bg-brand-dark dark:bg-[#006EFE] dark:hover:bg-[#0057CC] text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition shadow-md min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            New Listing
          </Link>
        </div>

        {loading || !data ? (
          <div className="h-48 bg-white dark:bg-[#0A0A0A] rounded-2xl border border-neutral-200 dark:border-[#1F1F1F] animate-pulse mb-8" />
        ) : (
          <>
            {/* 3D Hardware-Accelerated Stats Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10">
              <Tilt3DCard maxTilt={7}>
                <div className="bg-white dark:bg-[#0A0A0A] rounded-2xl border border-neutral-200 dark:border-[#1F1F1F] p-5 shadow-xs h-full">
                  <div className="flex items-center justify-between text-neutral-500 dark:text-[#9CA3AF] text-xs font-semibold uppercase">
                    <span>Confirmed Earnings</span>
                    <IndianRupee className="w-4 h-4 text-emerald-600 dark:text-[#006EFE]" />
                  </div>
                  <p className="text-2xl font-bold text-neutral-900 dark:text-[#EDEDED] mt-2">
                    {formatINR(data.stats.totalEarnings)}
                  </p>
                </div>
              </Tilt3DCard>

              <Tilt3DCard maxTilt={7}>
                <div className="bg-white dark:bg-[#0A0A0A] rounded-2xl border border-neutral-200 dark:border-[#1F1F1F] p-5 shadow-xs h-full">
                  <div className="flex items-center justify-between text-neutral-500 dark:text-[#9CA3AF] text-xs font-semibold uppercase">
                    <span>Active Listings</span>
                    <Home className="w-4 h-4 text-brand dark:text-[#006EFE]" />
                  </div>
                  <p className="text-2xl font-bold text-neutral-900 dark:text-[#EDEDED] mt-2">
                    {data.stats.totalListings}
                  </p>
                </div>
              </Tilt3DCard>

              <Tilt3DCard maxTilt={7}>
                <div className="bg-white dark:bg-[#0A0A0A] rounded-2xl border border-neutral-200 dark:border-[#1F1F1F] p-5 shadow-xs h-full">
                  <div className="flex items-center justify-between text-neutral-500 dark:text-[#9CA3AF] text-xs font-semibold uppercase">
                    <span>Confirmed Bookings</span>
                    <CalendarCheck className="w-4 h-4 text-blue-600 dark:text-[#006EFE]" />
                  </div>
                  <p className="text-2xl font-bold text-neutral-900 dark:text-[#EDEDED] mt-2">
                    {data.stats.confirmedReservations}
                  </p>
                </div>
              </Tilt3DCard>
            </div>

            {/* Guest Price Offers Section */}
            <section className="mb-12">
              <div className="flex items-center gap-2 mb-4">
                <Tag className="w-5 h-5 text-brand dark:text-[#006EFE]" />
                <h2 className="text-lg font-bold text-neutral-900 dark:text-[#EDEDED]">Guest Price Offers</h2>
              </div>

              {offersLoading ? (
                <div className="h-32 bg-white dark:bg-[#0A0A0A] rounded-2xl border border-neutral-200 dark:border-[#1F1F1F] animate-pulse" />
              ) : offers.length === 0 ? (
                <div className="bg-white dark:bg-[#0A0A0A] rounded-2xl border border-neutral-200 dark:border-[#1F1F1F] p-8 text-center shadow-xs">
                  <p className="text-sm text-neutral-600 dark:text-[#9CA3AF]">No guest price offers at this time.</p>
                  <p className="text-xs text-neutral-400 dark:text-[#9CA3AF]/70 mt-1">
                    When guests propose custom rates on open dates, you can accept, decline, or send a counter-offer here.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {offers.map((offer) => {
                    const isPending = offer.status === 'PENDING';
                    const isBusy = actionInProgress === offer._id;
                    const isCounterMode = activeCounterOfferId === offer._id;
                    const counterVal =
                      counterInputs[offer._id] ??
                      Math.round((offer.listedNightlyRate + offer.offeredNightlyRate) / 2);

                    return (
                      <div
                        key={offer._id}
                        className="bg-white dark:bg-[#0A0A0A] rounded-2xl border border-neutral-200 dark:border-[#1F1F1F] p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                      >
                        <div className="flex items-start gap-4">
                          <img
                            src={offer.guest?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
                            alt={offer.guest?.name || 'Guest'}
                            className="w-12 h-12 rounded-full object-cover shrink-0 border border-neutral-200 dark:border-[#262626]"
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-neutral-900 dark:text-[#EDEDED]">
                                {offer.guest?.name}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                                  offer.status === 'ACCEPTED'
                                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400'
                                    : offer.status === 'COUNTERED'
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
                            </div>

                            <p className="text-xs font-semibold text-neutral-700 dark:text-[#EDEDED] mt-0.5">
                              {offer.listing?.title}
                            </p>
                            <p className="text-xs text-neutral-500 dark:text-[#9CA3AF] mt-0.5">
                              {offer.checkIn.slice(0, 10)} → {offer.checkOut.slice(0, 10)} ({offer.nights} night{offer.nights > 1 ? 's' : ''}, {offer.guestsCount} guests)
                            </p>

                            <div className="flex items-center gap-3 mt-2 text-xs">
                              <span className="text-neutral-500 dark:text-[#9CA3AF] line-through">
                                Listed: {formatINR(offer.listedNightlyRate)} / nt
                              </span>
                              <span className="font-bold text-brand dark:text-[#006EFE]">
                                Proposed: {formatINR(offer.offeredNightlyRate)} / nt
                              </span>
                            </div>

                            {offer.message && (
                              <p className="text-xs text-neutral-600 dark:text-[#EDEDED]/80 mt-2 bg-neutral-50 dark:bg-[#141414] p-2.5 rounded-xl border border-neutral-100 dark:border-[#262626] flex items-start gap-1.5">
                                <MessageSquare className="w-3.5 h-3.5 text-neutral-400 dark:text-[#9CA3AF] shrink-0 mt-0.5" />
                                <span>"{offer.message}"</span>
                              </p>
                            )}

                            {offer.status === 'COUNTERED' && offer.counterNightlyRate && (
                              <p className="text-xs text-blue-700 dark:text-[#006EFE] font-semibold mt-1.5">
                                You sent counter-offer: {formatINR(offer.counterNightlyRate)} / night
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Action Controls for Host */}
                        {isPending && (
                          <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2 shrink-0">
                            {isCounterMode ? (
                              <div className="flex items-center gap-2 bg-neutral-50 dark:bg-[#141414] p-2 rounded-xl border border-neutral-200 dark:border-[#262626]">
                                <span className="text-xs font-semibold text-neutral-600 dark:text-[#9CA3AF]">₹</span>
                                <input
                                  type="number"
                                  min={Math.round(offer.listedNightlyRate * 0.5)}
                                  max={offer.listedNightlyRate}
                                  value={counterVal}
                                  onChange={(e) =>
                                    setCounterInputs((prev) => ({
                                      ...prev,
                                      [offer._id]: Number(e.target.value),
                                    }))
                                  }
                                  className="w-24 text-base sm:text-xs font-semibold px-2 py-1 bg-white dark:bg-[#0A0A0A] text-neutral-900 dark:text-[#EDEDED] border border-neutral-300 dark:border-[#262626] rounded-lg focus:outline-none focus:border-brand dark:focus:border-[#006EFE] min-h-[44px] sm:min-h-0"
                                />
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleRespond(offer._id, 'COUNTER', counterVal)}
                                  className="bg-blue-600 dark:bg-[#006EFE] hover:bg-blue-700 dark:hover:bg-[#0057CC] text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition min-h-[44px] sm:min-h-0 flex items-center justify-center cursor-pointer"
                                >
                                  Send
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setActiveCounterOfferId(null)}
                                  className="text-neutral-400 hover:text-neutral-700 dark:hover:text-white p-2 min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleRespond(offer._id, 'ACCEPT')}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition shadow-xs flex items-center gap-1 cursor-pointer min-h-[44px]"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Accept</span>
                                </button>

                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => {
                                    setActiveCounterOfferId(offer._id);
                                    if (!counterInputs[offer._id]) {
                                      setCounterInputs((prev) => ({
                                        ...prev,
                                        [offer._id]: Math.round(
                                          (offer.listedNightlyRate + offer.offeredNightlyRate) / 2
                                        ),
                                      }));
                                    }
                                  }}
                                  className="bg-neutral-100 dark:bg-[#141414] hover:bg-neutral-200 dark:hover:bg-[#1F1F1F] text-neutral-800 dark:text-[#EDEDED] border border-transparent dark:border-[#262626] text-xs font-semibold px-3.5 py-2 rounded-xl transition flex items-center gap-1 cursor-pointer min-h-[44px]"
                                >
                                  <CornerDownRight className="w-3.5 h-3.5" />
                                  <span>Counter</span>
                                </button>

                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleRespond(offer._id, 'DECLINE')}
                                  className="bg-white dark:bg-[#0A0A0A] hover:bg-red-50 dark:hover:bg-red-950/30 text-red-600 dark:text-red-400 border border-neutral-200 dark:border-[#262626] hover:border-red-200 dark:hover:border-red-800/40 text-xs font-semibold px-3.5 py-2 rounded-xl transition flex items-center gap-1 cursor-pointer min-h-[44px]"
                                >
                                  <X className="w-3.5 h-3.5" />
                                  <span>Decline</span>
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Your Properties */}
            <section className="mb-12">
              <h2 className="text-lg font-bold text-neutral-900 dark:text-[#EDEDED] mb-4">Your Properties</h2>
              {data.listings.length === 0 ? (
                <div className="bg-white dark:bg-[#0A0A0A] rounded-2xl border border-neutral-200 dark:border-[#1F1F1F] p-8 text-center shadow-xs">
                  <p className="text-sm text-neutral-600 dark:text-[#9CA3AF]">You have not published any spaces yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {data.listings.map((item) => (
                    <div
                      key={item._id}
                      className="bg-white dark:bg-[#0A0A0A] rounded-2xl border border-neutral-200 dark:border-[#1F1F1F] p-4 flex items-center justify-between gap-4 shadow-xs"
                    >
                      <Link to={`/listings/${item._id}`} className="flex items-center gap-4 min-w-0">
                        <img
                          src={item.images[0]}
                          alt={item.title}
                          className="w-20 h-20 rounded-xl object-cover shrink-0 border border-neutral-200 dark:border-[#262626]"
                        />
                        <div className="min-w-0">
                          <h3 className="font-semibold text-neutral-900 dark:text-[#EDEDED] text-sm truncate">
                            {item.title}
                          </h3>
                          <p className="text-xs text-neutral-500 dark:text-[#9CA3AF] mt-0.5">
                            {item.city}, {item.state}
                          </p>
                          <p className="text-sm font-semibold text-neutral-900 dark:text-[#EDEDED] mt-1">
                            {formatINR(item.pricePerNight)} / night
                            {item.minOfferPrice && (
                              <span className="text-[11px] font-normal text-emerald-600 dark:text-emerald-400 block">
                                Min offer: {formatINR(item.minOfferPrice)}
                              </span>
                            )}
                          </p>
                        </div>
                      </Link>
                      <div className="flex items-center gap-1 shrink-0">
                        <Link
                          to={`/host/edit/${item._id}`}
                          title="Edit property"
                          className="p-2.5 rounded-xl text-neutral-500 dark:text-[#9CA3AF] hover:text-neutral-900 dark:hover:text-[#EDEDED] hover:bg-neutral-100 dark:hover:bg-[#141414] transition min-h-[44px] min-w-[44px] flex items-center justify-center"
                        >
                          <Pencil className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(item._id)}
                          title="Delete property"
                          className="p-2.5 rounded-xl text-neutral-500 dark:text-[#9CA3AF] hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Incoming Reservations */}
            <section>
              <h2 className="text-lg font-bold text-neutral-900 dark:text-[#EDEDED] mb-4">Incoming Reservations</h2>
              {data.reservations.length === 0 ? (
                <div className="bg-white dark:bg-[#0A0A0A] rounded-2xl border border-neutral-200 dark:border-[#1F1F1F] p-8 text-center shadow-xs">
                  <p className="text-sm text-neutral-600 dark:text-[#9CA3AF]">No guest reservations yet.</p>
                </div>
              ) : (
                <div className="bg-white dark:bg-[#0A0A0A] rounded-2xl border border-neutral-200 dark:border-[#1F1F1F] overflow-hidden shadow-xs">
                  <div className="divide-y divide-neutral-200 dark:divide-[#1F1F1F]">
                    {data.reservations.map((res) => (
                      <div
                        key={res._id}
                        className="p-4 sm:px-6 flex flex-wrap items-center justify-between gap-4"
                      >
                        <div>
                          <p className="font-semibold text-sm text-neutral-900 dark:text-[#EDEDED]">
                            {res.guest.name}{' '}
                            <span className="font-normal text-neutral-500 dark:text-[#9CA3AF]">
                              booked {res.listing.title}
                            </span>
                          </p>
                          <p className="text-xs text-neutral-500 dark:text-[#9CA3AF] mt-0.5">
                            {res.checkIn.slice(0, 10)} → {res.checkOut.slice(0, 10)} ·{' '}
                            {res.guestsCount} guest{res.guestsCount > 1 ? 's' : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-semibold text-sm text-neutral-900 dark:text-[#EDEDED]">
                            {formatINR(res.nightlyRate * res.nights + res.cleaningFee)}
                          </span>
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                              res.status === 'CONFIRMED'
                                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400'
                                : 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400'
                            }`}
                          >
                            {res.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
