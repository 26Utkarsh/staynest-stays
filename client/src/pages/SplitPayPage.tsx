import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Copy,
  Check,
  CreditCard,
  Users,
  Calendar,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { apiRequest, formatINR } from '../api/client';
import { Navbar } from '../components/Navbar';
import { MockRazorpayModal } from '../components/MockRazorpayModal';
import { loadRazorpaySdk } from '../utils/loadRazorpay';

interface SplitPayData {
  bookingId: string;
  listing: {
    title: string;
    city: string;
    state: string;
    images: string[];
    pricePerNight: number;
  };
  checkIn: string;
  checkOut: string;
  guestsCount: number;
  totalAmount: number;
  status: string;
  expiresAt?: string;
  splitShares: Array<{
    label: string;
    amount: number;
    status: 'PENDING' | 'PAID';
    paidAt?: string;
    shareToken: string;
  }>;
  activeShare: {
    shareToken: string;
    label: string;
    amount: number;
    status: 'PENDING' | 'PAID';
    orderId: string;
    amountInPaise: number;
    keyId: string;
    mode: 'mock' | 'razorpay';
  };
}

export function SplitPayPage() {
  const { shareToken } = useParams<{ shareToken: string }>();
  const [data, setData] = useState<SplitPayData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  const [mockCheckoutOpen, setMockCheckoutOpen] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  function loadSplitData() {
    if (!shareToken) return;
    setLoading(true);
    apiRequest<SplitPayData>(`/api/bookings/split/${shareToken}`)
      .then((res) => {
        setData(res);
        setError('');
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Unable to load split booking');
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadSplitData();
  }, [shareToken]);

  function handleCopyLink(token: string) {
    const url = `${window.location.origin}/split-pay/${token}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedToken(token);
      setTimeout(() => setCopiedToken(null), 2500);
    });
  }

  async function handleVerifyPayment(payload: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) {
    if (!shareToken) return;
    try {
      await apiRequest(`/api/bookings/split/${shareToken}/verify`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setPaymentSuccess(true);
      loadSplitData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment verification failed');
    }
  }

  async function initiatePayment() {
    if (!data) return;
    const { activeShare, listing } = data;

    if (activeShare.mode === 'mock') {
      setMockCheckoutOpen(true);
      return;
    }

    const loaded = await loadRazorpaySdk();
    if (!loaded || !window.Razorpay) {
      setError('Payment gateway failed to load. Please refresh.');
      return;
    }

    const options = {
      key: activeShare.keyId,
      amount: activeShare.amountInPaise,
      currency: 'INR',
      name: 'StayNest Group Split',
      description: `Payment for ${activeShare.label} - ${listing.title}`,
      order_id: activeShare.orderId,
      handler: async (response: {
        razorpay_payment_id: string;
        razorpay_order_id: string;
        razorpay_signature: string;
      }) => {
        await handleVerifyPayment(response);
      },
      theme: {
        color: '#006EFE',
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  }

  const paidSharesCount = data?.splitShares.filter((s) => s.status === 'PAID').length || 0;
  const totalSharesCount = data?.splitShares.length || 0;
  const paidAmount =
    data?.splitShares
      .filter((s) => s.status === 'PAID')
      .reduce((sum, s) => sum + s.amount, 0) || 0;
  const remainingAmount = data ? Math.max(0, data.totalAmount - paidAmount) : 0;
  const progressPercent = totalSharesCount > 0 ? (paidSharesCount / totalSharesCount) * 100 : 0;
  const allPaid = totalSharesCount > 0 && paidSharesCount === totalSharesCount;

  return (
    <div className="min-h-[100dvh] bg-neutral-50 dark:bg-black text-neutral-900 dark:text-[#EDEDED] pb-24 transition-colors">
      <Navbar />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-10">
        {loading ? (
          <div className="bg-white dark:bg-[#0A0A0A] rounded-2xl border border-neutral-200 dark:border-[#1F1F1F] p-12 text-center shadow-xs">
            <div className="animate-spin w-7 h-7 border-2 border-brand dark:border-[#006EFE] border-t-transparent rounded-full mx-auto mb-3" />
            <p className="text-xs text-neutral-500 dark:text-[#9CA3AF] font-medium">Loading group split details...</p>
          </div>
        ) : error || !data ? (
          <div className="bg-white dark:bg-[#0A0A0A] rounded-2xl border border-neutral-200 dark:border-[#1F1F1F] p-10 text-center shadow-xs">
            <h2 className="text-lg font-bold text-neutral-900 dark:text-[#EDEDED]">Link Not Found</h2>
            <p className="text-xs text-neutral-500 dark:text-[#9CA3AF] mt-1 max-w-sm mx-auto">
              {error || 'This split payment link may have expired or is invalid.'}
            </p>
            <Link
              to="/"
              className="mt-5 inline-block bg-brand hover:bg-brand-dark dark:bg-[#006EFE] dark:hover:bg-[#0057CC] text-white text-xs font-semibold px-5 py-2.5 rounded-xl min-h-[44px] transition cursor-pointer"
            >
              Back to Home
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Header info */}
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand/10 dark:bg-[#006EFE]/15 text-brand dark:text-[#006EFE] text-xs font-bold mb-2">
                <Users className="w-3.5 h-3.5" />
                <span>Split the Stay • Group Checkout</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-[#EDEDED]">
                Group Payment for {data.listing.title}
              </h1>
              <p className="text-xs text-neutral-500 dark:text-[#9CA3AF] mt-1 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-neutral-400 dark:text-[#9CA3AF]" />
                <span>
                  {data.listing.city}, {data.listing.state}
                </span>
                <span>•</span>
                <Calendar className="w-3.5 h-3.5 text-neutral-400 dark:text-[#9CA3AF]" />
                <span>
                  {data.checkIn.slice(0, 10)} → {data.checkOut.slice(0, 10)}
                </span>
              </p>
            </div>

            {/* Stay Summary Card */}
            <div className="bg-white dark:bg-[#0A0A0A] rounded-2xl border border-neutral-200 dark:border-[#1F1F1F] p-5 shadow-xs flex flex-col sm:flex-row items-center gap-4">
              <img
                src={data.listing.images[0]}
                alt={data.listing.title}
                className="w-full sm:w-28 h-28 rounded-xl object-cover shrink-0 border border-neutral-200 dark:border-[#262626]"
              />
              <div className="flex-1 min-w-0">
                <span className="text-xs text-neutral-500 dark:text-[#9CA3AF] font-medium block">
                  Total Reservation Cost
                </span>
                <span className="text-2xl font-bold text-neutral-900 dark:text-[#EDEDED] block mt-0.5">
                  {formatINR(data.totalAmount)}
                </span>
                <p className="text-xs text-neutral-500 dark:text-[#9CA3AF] mt-1">
                  Split between {totalSharesCount} travelers ({formatINR(Math.round(data.totalAmount / totalSharesCount))} each)
                </p>
              </div>
            </div>

            {/* Progress Bar Card */}
            <div className="bg-white dark:bg-[#0A0A0A] rounded-2xl border border-neutral-200 dark:border-[#1F1F1F] p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-neutral-900 dark:text-[#EDEDED]">Group Progress:</span>
                  <span className="text-sm font-bold text-brand dark:text-[#006EFE]">
                    {paidSharesCount} of {totalSharesCount} shares paid
                  </span>
                </div>
                <div className="text-xs font-semibold text-neutral-500 dark:text-[#9CA3AF]">
                  {remainingAmount > 0
                    ? `${formatINR(remainingAmount)} remaining`
                    : '100% Paid in Full'}
                </div>
              </div>

              {/* Progress track */}
              <div className="w-full h-3 bg-neutral-100 dark:bg-[#141414] rounded-full overflow-hidden">
                <div
                  className="h-full bg-brand dark:bg-[#006EFE] transition-all duration-500 rounded-full"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              {allPaid ? (
                <div className="mt-4 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 text-center">
                  <div className="flex items-center justify-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-bold text-sm">
                    <Sparkles className="w-4 h-4" />
                    <span>All shares have been paid! Reservation is confirmed.</span>
                  </div>
                  <Link
                    to={`/bookings/${data.bookingId}/confirmation`}
                    className="mt-2.5 inline-block text-xs font-semibold text-emerald-800 dark:text-emerald-300 underline hover:text-emerald-900"
                  >
                    View Official Booking Receipt →
                  </Link>
                </div>
              ) : (
                <p className="text-[11px] text-neutral-400 dark:text-[#9CA3AF]/70 mt-2">
                  The reservation dates are held while travelers complete their payments.
                </p>
              )}
            </div>

            {/* Active Share Payment Action (if current share is pending) */}
            {data.activeShare.status === 'PENDING' && (
              <div className="bg-gradient-to-br from-brand/5 to-brand/10 dark:from-[#006EFE]/10 dark:to-[#006EFE]/20 rounded-2xl border border-brand/20 dark:border-[#006EFE]/30 p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-brand dark:text-[#006EFE]">
                      Your Payment Share
                    </span>
                    <h3 className="text-xl font-bold text-neutral-900 dark:text-[#EDEDED] mt-0.5">
                      {data.activeShare.label}
                    </h3>
                    <p className="text-xs text-neutral-600 dark:text-[#9CA3AF] mt-1">
                      Pay your portion of {formatINR(data.activeShare.amount)} to confirm your spot.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={initiatePayment}
                    className="bg-brand hover:bg-brand-dark dark:bg-[#006EFE] dark:hover:bg-[#0057CC] text-white font-semibold text-sm px-7 py-3 rounded-xl transition shadow-md flex items-center justify-center gap-2 shrink-0 cursor-pointer min-h-[44px]"
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Pay My Share ({formatINR(data.activeShare.amount)})</span>
                  </button>
                </div>
              </div>
            )}

            {paymentSuccess && (
              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 text-emerald-800 dark:text-emerald-300 text-xs font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Your payment was recorded successfully! Progress updated above.</span>
              </div>
            )}

            {/* Itemized Traveler Share Rows */}
            <div className="bg-white dark:bg-[#0A0A0A] rounded-2xl border border-neutral-200 dark:border-[#1F1F1F] p-6 shadow-xs">
              <h2 className="text-base font-bold text-neutral-900 dark:text-[#EDEDED] mb-4">Traveler Shares</h2>
              <div className="divide-y divide-neutral-100 dark:divide-[#1F1F1F]">
                {data.splitShares.map((share, idx) => {
                  const isCurrentShare = share.shareToken === data.activeShare.shareToken;
                  const isCopied = copiedToken === share.shareToken;

                  return (
                    <div
                      key={idx}
                      className={`py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isCurrentShare ? 'bg-neutral-50/60 dark:bg-[#141414] -mx-3 px-3 rounded-xl' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold ${
                            share.status === 'PAID'
                              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                              : 'bg-neutral-100 dark:bg-[#141414] text-neutral-600 dark:text-[#9CA3AF]'
                          }`}
                        >
                          {idx + 1}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm text-neutral-900 dark:text-[#EDEDED]">
                              {share.label}
                            </span>
                            {isCurrentShare && (
                              <span className="text-[10px] font-bold bg-neutral-900 dark:bg-[#006EFE] text-white px-2 py-0.5 rounded-full">
                                You
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-neutral-500 dark:text-[#9CA3AF] mt-0.5">
                            {formatINR(share.amount)}
                            {share.paidAt && ` • Paid on ${share.paidAt.slice(0, 10)}`}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 self-end sm:self-center">
                        <span
                          className={`text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 ${
                            share.status === 'PAID'
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400'
                              : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {share.status === 'PAID' ? (
                            <>
                              <CheckCircle2 className="w-3 h-3" />
                              <span>PAID</span>
                            </>
                          ) : (
                            <>
                              <Clock className="w-3 h-3" />
                              <span>PENDING</span>
                            </>
                          )}
                        </span>

                        {share.status === 'PENDING' && (
                          <button
                            type="button"
                            onClick={() => handleCopyLink(share.shareToken)}
                            title="Copy payment link to share with traveler"
                            className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-[#262626] text-neutral-700 dark:text-[#EDEDED] hover:border-neutral-400 dark:hover:border-[#333333] bg-white dark:bg-[#0A0A0A] transition cursor-pointer min-h-[44px]"
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                <span className="text-emerald-600 dark:text-emerald-400">Copied!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5 text-neutral-400 dark:text-[#9CA3AF]" />
                                <span>Copy Link</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>

      {mockCheckoutOpen && data && (
        <MockRazorpayModal
          open={mockCheckoutOpen}
          amountInPaise={data.activeShare.amountInPaise}
          orderId={data.activeShare.orderId}
          listingTitle={`${data.activeShare.label} - ${data.listing.title}`}
          userEmail="traveler@splitpay.com"
          onClose={() => setMockCheckoutOpen(false)}
          onSuccess={async (payload) => {
            setMockCheckoutOpen(false);
            await handleVerifyPayment(payload);
          }}
        />
      )}
    </div>
  );
}
