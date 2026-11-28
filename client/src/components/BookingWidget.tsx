import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  differenceInCalendarDays,
  parseISO,
  format,
  startOfToday,
  addDays,
  subDays,
} from 'date-fns';
import { DayPicker, DateRange } from 'react-day-picker';
import 'react-day-picker/style.css';
import {
  AlertCircle,
  CalendarCheck2,
  Star,
  Calendar as CalendarIcon,
  Users,
  Tag,
  CheckCircle2,
  X,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import { Listing } from '../types';
import { apiRequest, formatINR } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { MockRazorpayModal } from './MockRazorpayModal';
import { loadRazorpaySdk } from '../utils/loadRazorpay';

interface BookedRange {
  checkIn: string;
  checkOut: string;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export function BookingWidget({ listing }: { listing: Listing }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [bookedRanges, setBookedRanges] = useState<BookedRange[]>([]);
  const [range, setRange] = useState<DateRange | undefined>(() => {
    const dFrom = addDays(startOfToday(), 2);
    const dTo = addDays(startOfToday(), 5);
    return { from: dFrom, to: dTo };
  });

  const [checkIn, setCheckIn] = useState<string>(() => {
    return format(addDays(startOfToday(), 2), 'yyyy-MM-dd');
  });
  const [checkOut, setCheckOut] = useState<string>(() => {
    return format(addDays(startOfToday(), 5), 'yyyy-MM-dd');
  });

  const [guestsCount, setGuestsCount] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Group Split-Pay state
  const [isSplitBooking, setIsSplitBooking] = useState(false);
  const [splitCount, setSplitCount] = useState(2);

  // Make an Offer state
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [offeredRate, setOfferedRate] = useState(() => Math.round(listing.pricePerNight * 0.85));
  const [offerMessage, setOfferMessage] = useState('');
  const [offerSubmitting, setOfferSubmitting] = useState(false);
  const [offerError, setOfferError] = useState('');
  const [offerSuccess, setOfferSuccess] = useState<{
    autoAccepted: boolean;
    checkoutToken?: string;
    message: string;
  } | null>(null);

  const [mockCheckout, setMockCheckout] = useState<{
    open: boolean;
    orderId: string;
    amountInPaise: number;
    bookingId: string;
  } | null>(null);

  const currentUserId = user?.id || user?._id;
  const isHost = Boolean(currentUserId && listing.host._id && currentUserId === listing.host._id);

  useEffect(() => {
    apiRequest<{ bookedRanges: BookedRange[] }>(`/api/listings/${listing._id}/booked-dates`)
      .then((res) => {
        setBookedRanges(res.bookedRanges);
        const initFrom = addDays(startOfToday(), 2);
        const initTo = addDays(startOfToday(), 5);
        const initFromStr = format(initFrom, 'yyyy-MM-dd');
        const initToStr = format(initTo, 'yyyy-MM-dd');
        const conflicts = res.bookedRanges.some(
          (r) => initFromStr < r.checkOut && initToStr > r.checkIn
        );
        if (conflicts) {
          setRange(undefined);
          setCheckIn('');
          setCheckOut('');
        }
      })
      .catch(() => setBookedRanges([]));
  }, [listing._id]);

  useEffect(() => {
    if (splitCount > guestsCount) {
      setSplitCount(Math.max(2, guestsCount));
    }
  }, [guestsCount, splitCount]);

  function isDateInBookedRange(date: Date): boolean {
    const dStr = format(date, 'yyyy-MM-dd');
    return bookedRanges.some((r) => dStr >= r.checkIn && dStr < r.checkOut);
  }

  function rangeSpansBookedDate(from: Date, to: Date): boolean {
    const fromStr = format(from, 'yyyy-MM-dd');
    const toStr = format(to, 'yyyy-MM-dd');
    return bookedRanges.some((r) => fromStr < r.checkOut && toStr > r.checkIn);
  }

  const disabledMatchers = useMemo(() => {
    const matchers: Array<
      { before: Date } | { from: Date; to: Date } | ((date: Date) => boolean)
    > = [{ before: startOfToday() }];

    bookedRanges.forEach((r) => {
      try {
        const fromDate = parseISO(r.checkIn);
        const toDate = subDays(parseISO(r.checkOut), 1);
        if (toDate >= fromDate) {
          matchers.push({ from: fromDate, to: toDate });
        }
      } catch {
        // ignore invalid dates
      }
    });

    return matchers;
  }, [bookedRanges]);

  function handleSelectRange(selected: DateRange | undefined) {
    setError('');
    if (!selected) {
      setRange(undefined);
      setCheckIn('');
      setCheckOut('');
      return;
    }

    if (selected.from && selected.to) {
      if (rangeSpansBookedDate(selected.from, selected.to)) {
        setError('Selected range spans across booked dates. Please pick an open interval.');
        setRange({ from: selected.to, to: undefined });
        setCheckIn(format(selected.to, 'yyyy-MM-dd'));
        setCheckOut('');
        return;
      }
      setRange(selected);
      setCheckIn(format(selected.from, 'yyyy-MM-dd'));
      setCheckOut(format(selected.to, 'yyyy-MM-dd'));
    } else if (selected.from) {
      setRange(selected);
      setCheckIn(format(selected.from, 'yyyy-MM-dd'));
      setCheckOut('');
    }
  }

  const nights = useMemo(() => {
    if (!checkIn || !checkOut) return 0;
    const diff = differenceInCalendarDays(parseISO(checkOut), parseISO(checkIn));
    return diff > 0 ? diff : 0;
  }, [checkIn, checkOut]);

  const hasDateConflict = useMemo(() => {
    if (!checkIn || !checkOut || nights < 1) return false;
    return bookedRanges.some((r) => checkIn < r.checkOut && checkOut > r.checkIn);
  }, [checkIn, checkOut, nights, bookedRanges]);

  const subtotal = listing.pricePerNight * nights;
  const serviceFee = Math.round(subtotal * 0.12);
  const total = subtotal + listing.cleaningFee + serviceFee;
  const perPersonSplit = isSplitBooking && splitCount > 1 ? Math.round(total / splitCount) : total;

  async function verifyAndRedirect(
    bookingId: string,
    paymentPayload: {
      razorpay_order_id: string;
      razorpay_payment_id: string;
      razorpay_signature: string;
    }
  ) {
    await apiRequest('/api/bookings/verify-payment', {
      method: 'POST',
      body: JSON.stringify({ bookingId, ...paymentPayload }),
    });
    navigate(`/bookings/${bookingId}/confirmation`);
  }

  async function handleReserve(offerTokenOverride?: string) {
    if (!user) {
      navigate('/auth', { state: { from: `/listings/${listing._id}` } });
      return;
    }

    if (!checkIn || !checkOut || nights < 1) {
      setError('Please select valid check-in and check-out dates.');
      return;
    }

    if (hasDateConflict) {
      setError('Selected dates are already booked. Please choose different dates.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      if (isSplitBooking && guestsCount >= 2 && !offerTokenOverride) {
        const res = await apiRequest<{
          bookingId: string;
          firstShareToken: string;
        }>('/api/bookings/create-split-order', {
          method: 'POST',
          body: JSON.stringify({
            listingId: listing._id,
            checkIn,
            checkOut,
            guestsCount,
            splitCount,
          }),
        });

        navigate(`/split-pay/${res.firstShareToken}`);
        return;
      }

      const payload: {
        listingId: string;
        checkIn: string;
        checkOut: string;
        guestsCount: number;
        offerToken?: string;
      } = {
        listingId: listing._id,
        checkIn,
        checkOut,
        guestsCount,
      };

      if (offerTokenOverride) {
        payload.offerToken = offerTokenOverride;
      }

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
        body: JSON.stringify(payload),
      });

      if (orderData.mode === 'mock') {
        setMockCheckout({
          open: true,
          orderId: orderData.orderId,
          amountInPaise: orderData.amount,
          bookingId: orderData.bookingId,
        });
        return;
      }

      const loaded = await loadRazorpaySdk();
      if (!loaded || !window.Razorpay) {
        setError('Payment gateway failed to load. Please try again.');
        return;
      }

      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'StayNest Stays',
        description: `Booking for ${orderData.listingTitle}`,
        order_id: orderData.orderId,
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          try {
            await verifyAndRedirect(orderData.bookingId, response);
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Payment verification failed');
          }
        },
        prefill: {
          name: user.name,
          email: user.email,
        },
        theme: {
          color: '#006EFE',
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reserve space');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSendOffer(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      navigate('/auth', { state: { from: `/listings/${listing._id}` } });
      return;
    }

    setOfferSubmitting(true);
    setOfferError('');
    setOfferSuccess(null);

    try {
      const res = await apiRequest<{
        offer: { _id: string; status: string; checkoutToken?: string };
        autoAccepted: boolean;
        checkoutToken?: string;
      }>('/api/offers', {
        method: 'POST',
        body: JSON.stringify({
          listingId: listing._id,
          checkIn,
          checkOut,
          guestsCount,
          offeredNightlyRate: offeredRate,
          message: offerMessage,
        }),
      });

      if (res.autoAccepted && res.checkoutToken) {
        setOfferSuccess({
          autoAccepted: true,
          checkoutToken: res.checkoutToken,
          message: 'Your offer meets the host’s minimum rate and was automatically accepted!',
        });
      } else {
        setOfferSuccess({
          autoAccepted: false,
          message: 'Your offer has been submitted! The host has 12 hours to accept or counter.',
        });
      }
    } catch (err) {
      setOfferError(err instanceof Error ? err.message : 'Failed to submit offer');
    } finally {
      setOfferSubmitting(false);
    }
  }

  const minOfferRate = Math.round(listing.pricePerNight * 0.5);
  const maxOfferRate = listing.pricePerNight - 1;
  const rateSavingsPerNight = Math.max(0, listing.pricePerNight - offeredRate);
  const totalOfferSavings = rateSavingsPerNight * nights;

  return (
    <div
      id="booking-widget"
      className="bg-white dark:bg-[#0A0A0A] rounded-2xl border border-neutral-200 dark:border-[#1F1F1F] shadow-xl p-6 sticky top-28 text-neutral-900 dark:text-[#EDEDED] transition-colors"
    >
      <div className="flex items-baseline justify-between mb-5">
        <div>
          <span className="text-2xl font-bold text-neutral-900 dark:text-[#EDEDED]">
            {formatINR(listing.pricePerNight)}
          </span>
          <span className="text-sm text-neutral-500 dark:text-[#9CA3AF] font-normal"> / night</span>
        </div>
        <div className="flex items-center gap-1 text-sm">
          <Star className="w-4 h-4 fill-neutral-900 dark:fill-[#006EFE] text-neutral-900 dark:text-[#006EFE]" />
          <span className="font-semibold text-neutral-900 dark:text-[#EDEDED]">{listing.rating.toFixed(2)}</span>
          <span className="text-neutral-500 dark:text-[#9CA3AF]">({listing.reviewCount})</span>
        </div>
      </div>

      <div className="rounded-xl border border-neutral-300 dark:border-[#262626] overflow-hidden mb-4">
        {/* Date Tiles */}
        <div className="grid grid-cols-2 border-b border-neutral-300 dark:border-[#262626] bg-white dark:bg-[#0A0A0A]">
          <div className="p-3 border-r border-neutral-300 dark:border-[#262626]">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-neutral-600 dark:text-[#9CA3AF]">
              Check-in
            </span>
            <span className="text-sm font-semibold text-neutral-900 dark:text-[#EDEDED] mt-0.5 block truncate">
              {range?.from ? format(range.from, 'dd MMM yyyy') : 'Add date'}
            </span>
          </div>
          <div className="p-3">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-neutral-600 dark:text-[#9CA3AF]">
              Check-out
            </span>
            <span className="text-sm font-semibold text-neutral-900 dark:text-[#EDEDED] mt-0.5 block truncate">
              {range?.to ? format(range.to, 'dd MMM yyyy') : 'Add date'}
            </span>
          </div>
        </div>

        {/* Visual DayPicker Calendar */}
        <div className="p-3 border-b border-neutral-300 dark:border-[#262626] bg-white dark:bg-[#0A0A0A] flex justify-center">
          <DayPicker
            mode="range"
            selected={range}
            onSelect={handleSelectRange}
            disabled={disabledMatchers}
            modifiers={{
              booked: (date: Date) => isDateInBookedRange(date),
            }}
            modifiersClassNames={{
              booked: 'rdp-booked-day',
            }}
          />
        </div>

        {/* Guests selector */}
        <div className="p-3 bg-white dark:bg-[#0A0A0A]">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-700 dark:text-[#9CA3AF]">
            Guests
          </label>
          <select
            value={guestsCount}
            onChange={(e) => setGuestsCount(Number(e.target.value))}
            className="w-full text-sm mt-0.5 focus:outline-none bg-transparent cursor-pointer font-medium text-neutral-900 dark:text-[#EDEDED] dark:[color-scheme:dark]"
          >
            {Array.from({ length: listing.maxGuests }, (_, i) => i + 1).map((num) => (
              <option key={num} value={num} className="bg-white dark:bg-[#141414] text-neutral-900 dark:text-[#EDEDED]">
                {num} guest{num > 1 ? 's' : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Group Split-Pay Option Card (for 2+ guests) */}
      {guestsCount >= 2 && (
        <div className="mb-4 rounded-xl border border-neutral-200 dark:border-[#262626] bg-neutral-50/80 dark:bg-[#141414] p-3.5 transition">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-brand dark:text-[#006EFE] shrink-0" />
              <div>
                <span className="text-xs font-bold text-neutral-900 dark:text-[#EDEDED] block">
                  Split payment with group
                </span>
                <span className="text-[11px] text-neutral-500 dark:text-[#9CA3AF]">
                  Generate shareable links so friends pay their part
                </span>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer min-h-[44px] min-w-[44px] justify-center">
              <input
                type="checkbox"
                checked={isSplitBooking}
                onChange={(e) => setIsSplitBooking(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-neutral-300 dark:bg-[#262626] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[14px] after:left-[4px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brand dark:peer-checked:bg-[#006EFE]"></div>
            </label>
          </div>

          {isSplitBooking && (
            <div className="mt-3 pt-3 border-t border-neutral-200 dark:border-[#262626] flex items-center justify-between gap-2">
              <span className="text-xs text-neutral-700 dark:text-[#9CA3AF] font-medium">Split total into:</span>
              <div className="flex items-center gap-2">
                <select
                  value={splitCount}
                  onChange={(e) => setSplitCount(Number(e.target.value))}
                  className="bg-white dark:bg-[#0A0A0A] border border-neutral-300 dark:border-[#262626] text-xs font-semibold px-2.5 py-1.5 rounded-lg focus:outline-none focus:border-brand dark:focus:border-[#006EFE] text-neutral-900 dark:text-[#EDEDED] dark:[color-scheme:dark]"
                >
                  {Array.from({ length: guestsCount - 1 }, (_, i) => i + 2).map((ways) => (
                    <option key={ways} value={ways} className="bg-white dark:bg-[#141414] text-neutral-900 dark:text-[#EDEDED]">
                      {ways} ways ({formatINR(Math.round(total / ways))} / person)
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>
      )}

      {bookedRanges.length > 0 && (
        <div className="mb-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200">
          <div className="flex items-center gap-1.5 font-semibold mb-1">
            <CalendarCheck2 className="w-3.5 h-3.5" />
            <span>Unavailable booked dates (crossed out):</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {bookedRanges.map((r, idx) => (
              <span key={idx} className="bg-amber-100 dark:bg-amber-900/50 px-2 py-0.5 rounded font-medium line-through">
                {r.checkIn} → {r.checkOut}
              </span>
            ))}
          </div>
        </div>
      )}

      {range?.from && !range?.to && (
        <div className="mb-4 flex items-center gap-2 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/40 p-3 text-xs text-blue-700 dark:text-blue-300">
          <CalendarIcon className="w-4 h-4 shrink-0" />
          <span>Select your check-out date on the calendar.</span>
        </div>
      )}

      {(error || hasDateConflict) && (
        <div className="mb-4 flex items-start gap-2 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/40 p-3 text-xs text-red-700 dark:text-red-300">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error || 'Selected dates are already booked.'}</span>
        </div>
      )}

      {/* Primary Booking Button */}
      <button
        type="button"
        disabled={submitting || nights < 1 || hasDateConflict}
        onClick={() => handleReserve()}
        className="w-full bg-brand hover:bg-brand-dark dark:bg-[#006EFE] dark:hover:bg-[#0057CC] disabled:opacity-50 text-white font-semibold py-3.5 rounded-xl transition text-sm shadow-md min-h-[44px] cursor-pointer"
      >
        {submitting
          ? isSplitBooking
            ? 'Creating Split Booking...'
            : 'Preparing Razorpay Checkout...'
          : isSplitBooking
          ? `Create Group Split (${formatINR(perPersonSplit)} / person)`
          : 'Reserve & Pay'}
      </button>

      {/* Secondary Make an Offer Button */}
      {nights > 0 && !hasDateConflict && !isHost && (
        <button
          type="button"
          onClick={() => {
            setShowOfferModal(true);
            setOfferSuccess(null);
            setOfferError('');
          }}
          className="w-full mt-2.5 bg-white dark:bg-[#141414] border border-neutral-300 dark:border-[#262626] hover:border-neutral-900 dark:hover:border-[#006EFE] text-neutral-800 dark:text-[#EDEDED] font-semibold py-2.5 rounded-xl transition text-sm flex items-center justify-center gap-2 min-h-[44px] cursor-pointer"
        >
          <Tag className="w-4 h-4 text-brand dark:text-[#006EFE]" />
          <span>Make an Offer</span>
        </button>
      )}

      {nights > 0 && (
        <div className="mt-5 pt-4 border-t border-neutral-200 dark:border-[#1F1F1F] space-y-2.5 text-sm">
          <div className="flex justify-between text-neutral-700 dark:text-[#9CA3AF]">
            <span className="underline">
              {formatINR(listing.pricePerNight)} × {nights} night{nights > 1 ? 's' : ''}
            </span>
            <span>{formatINR(subtotal)}</span>
          </div>
          <div className="flex justify-between text-neutral-700 dark:text-[#9CA3AF]">
            <span className="underline">Cleaning fee</span>
            <span>{formatINR(listing.cleaningFee)}</span>
          </div>
          <div className="flex justify-between text-neutral-700 dark:text-[#9CA3AF]">
            <span className="underline">StayNest service fee</span>
            <span>{formatINR(serviceFee)}</span>
          </div>
          <div className="flex justify-between font-bold text-base pt-3 border-t border-neutral-200 dark:border-[#1F1F1F] text-neutral-900 dark:text-[#EDEDED]">
            <span>Total (INR)</span>
            <span>{formatINR(total)}</span>
          </div>
          {isSplitBooking && splitCount > 1 && (
            <div className="flex justify-between text-xs text-brand dark:text-[#006EFE] font-semibold pt-1">
              <span>Your share ({splitCount} travelers)</span>
              <span>{formatINR(perPersonSplit)}</span>
            </div>
          )}
        </div>
      )}

      {/* Make an Offer Modal */}
      {showOfferModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-[#0A0A0A] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-neutral-200 dark:border-[#1F1F1F] relative animate-modal-3d text-neutral-900 dark:text-[#EDEDED]">
            <button
              type="button"
              onClick={() => setShowOfferModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full text-neutral-400 dark:text-[#9CA3AF] hover:text-neutral-700 dark:hover:text-[#EDEDED] hover:bg-neutral-100 dark:hover:bg-[#141414] transition cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-1">
              <span className="p-2 rounded-xl bg-brand/10 dark:bg-[#006EFE]/10 text-brand dark:text-[#006EFE]">
                <Tag className="w-5 h-5" />
              </span>
              <h2 className="text-lg font-bold text-neutral-900 dark:text-[#EDEDED]">Make a Price Offer</h2>
            </div>
            <p className="text-xs text-neutral-500 dark:text-[#9CA3AF] mb-5">
              Propose a custom nightly rate for {nights} night{nights > 1 ? 's' : ''} ({checkIn} →{' '}
              {checkOut}).
            </p>

            {offerSuccess ? (
              <div className="text-center py-4 space-y-4">
                <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h3 className="font-bold text-neutral-900 dark:text-[#EDEDED] text-base">
                  {offerSuccess.autoAccepted ? 'Offer Accepted Instantly!' : 'Offer Submitted!'}
                </h3>
                <p className="text-xs text-neutral-600 dark:text-[#9CA3AF]">{offerSuccess.message}</p>

                {offerSuccess.autoAccepted && offerSuccess.checkoutToken ? (
                  <button
                    type="button"
                    onClick={() => {
                      setShowOfferModal(false);
                      handleReserve(offerSuccess.checkoutToken);
                    }}
                    className="w-full bg-brand hover:bg-brand-dark dark:bg-[#006EFE] dark:hover:bg-[#0057CC] text-white font-semibold py-3 rounded-xl transition text-sm shadow-md min-h-[44px] cursor-pointer"
                  >
                    Book at Accepted Rate ({formatINR(offeredRate)} / night)
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setShowOfferModal(false);
                      navigate('/trips');
                    }}
                    className="w-full bg-neutral-900 hover:bg-black dark:bg-[#141414] dark:hover:bg-[#1F1F1F] dark:border dark:border-[#262626] text-white font-semibold py-2.5 rounded-xl transition text-sm min-h-[44px] cursor-pointer"
                  >
                    View in My Trips
                  </button>
                )}
              </div>
            ) : (
              <form onSubmit={handleSendOffer} className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1.5">
                    <span className="text-neutral-700 dark:text-[#9CA3AF]">Proposed Nightly Rate</span>
                    <span className="text-brand dark:text-[#006EFE] font-bold text-sm">
                      {formatINR(offeredRate)} / night
                    </span>
                  </div>

                  <input
                    type="range"
                    min={minOfferRate}
                    max={maxOfferRate}
                    step={100}
                    value={offeredRate}
                    onChange={(e) => setOfferedRate(Number(e.target.value))}
                    className="w-full accent-brand dark:accent-[#006EFE] cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-neutral-400 dark:text-[#9CA3AF] mt-1">
                    <span>Min {formatINR(minOfferRate)}</span>
                    <span>Listed {formatINR(listing.pricePerNight)}</span>
                  </div>
                </div>

                {/* Savings Breakdown */}
                <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40 rounded-xl p-3 text-xs text-emerald-900 dark:text-emerald-300 space-y-1">
                  <div className="flex justify-between font-medium">
                    <span>Listed Rate</span>
                    <span className="line-through text-neutral-500 dark:text-[#9CA3AF]">
                      {formatINR(listing.pricePerNight)}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold">
                    <span>Your Proposal</span>
                    <span>{formatINR(offeredRate)}</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-emerald-200 dark:border-emerald-800/40 font-semibold text-emerald-700 dark:text-emerald-400">
                    <span>Total stay savings ({nights} nights)</span>
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      Save {formatINR(totalOfferSavings)}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-[#9CA3AF] mb-1 flex items-center gap-1">
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Message to Host (optional)</span>
                  </label>
                  <textarea
                    rows={2}
                    maxLength={500}
                    placeholder="Introduce yourself or share why you'd love to stay..."
                    value={offerMessage}
                    onChange={(e) => setOfferMessage(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-[#262626] bg-white dark:bg-[#141414] text-neutral-900 dark:text-[#EDEDED] text-base sm:text-xs focus:border-brand dark:focus:border-[#006EFE] focus:outline-none resize-none"
                  />
                </div>

                {offerError && (
                  <p className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 p-2.5 rounded-xl border border-red-200 dark:border-red-800/40">
                    {offerError}
                  </p>
                )}

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowOfferModal(false)}
                    className="flex-1 py-2.5 rounded-xl border border-neutral-300 dark:border-[#262626] text-xs font-semibold text-neutral-700 dark:text-[#EDEDED] hover:bg-neutral-50 dark:hover:bg-[#141414] min-h-[44px] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={offerSubmitting}
                    className="flex-1 bg-brand hover:bg-brand-dark dark:bg-[#006EFE] dark:hover:bg-[#0057CC] text-white font-semibold py-2.5 rounded-xl transition text-xs shadow-sm disabled:opacity-50 min-h-[44px] cursor-pointer"
                  >
                    {offerSubmitting ? 'Sending Offer...' : 'Send Offer to Host'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {mockCheckout && (
        <MockRazorpayModal
          open={mockCheckout.open}
          amountInPaise={mockCheckout.amountInPaise}
          orderId={mockCheckout.orderId}
          listingTitle={listing.title}
          userEmail={user?.email || 'guest@demo.com'}
          onClose={() => setMockCheckout(null)}
          onSuccess={async (payload) => {
            await verifyAndRedirect(mockCheckout.bookingId, payload);
          }}
        />
      )}
    </div>
  );
}
