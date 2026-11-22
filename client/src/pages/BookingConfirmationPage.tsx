import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Calendar,
  MapPin,
  Receipt,
  RotateCw,
  QrCode,
  KeyRound,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { Booking } from '../types';
import { apiRequest, formatINR } from '../api/client';
import { Navbar } from '../components/Navbar';
import { BrandLogo } from '../components/BrandLogo';

export function BookingConfirmationPage() {
  const { id } = useParams<{ id: string }>();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    if (!id) return;
    apiRequest<{ booking: Booking }>(`/api/bookings/${id}`)
      .then((res) => setBooking(res.booking))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div className="min-h-[100dvh] bg-neutral-50 dark:bg-black text-neutral-900 dark:text-[#EDEDED] pb-20 transition-colors">
      <Navbar />

      <div className="max-w-2xl mx-auto px-4 pt-10">
        {loading || !booking ? (
          <div className="h-80 bg-white dark:bg-[#0A0A0A] rounded-2xl border border-neutral-200 dark:border-[#1F1F1F] animate-pulse" />
        ) : (
          <div>
            {/* Flip toggle bar */}
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-[#9CA3AF]">
                3D Interactive Stay Pass
              </span>
              <button
                type="button"
                onClick={() => setIsFlipped((prev) => !prev)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-[#141414] border border-neutral-300 dark:border-[#262626] text-xs font-bold text-neutral-800 dark:text-[#EDEDED] hover:border-neutral-900 dark:hover:border-[#006EFE] transition cursor-pointer shadow-xs min-h-[44px]"
              >
                <RotateCw className="w-3.5 h-3.5 text-brand dark:text-[#006EFE]" />
                <span>{isFlipped ? 'View Payment Receipt' : 'Flip to 3D Boarding Pass'}</span>
              </button>
            </div>

            {/* 3D Perspective Card Container */}
            <div className="[perspective:1400px]">
              <div
                className={`relative w-full transition-transform duration-700 [transform-style:preserve-3d] ${
                  isFlipped ? '[transform:rotateY(180deg)]' : ''
                }`}
              >
                {/* FRONT FACE: Standard Official Receipt */}
                <div className="bg-white dark:bg-[#0A0A0A] rounded-2xl border border-neutral-200 dark:border-[#1F1F1F] shadow-xl overflow-hidden [backface-visibility:hidden]">
                  <div className="bg-emerald-600 dark:bg-emerald-700 text-white px-7 py-6 flex items-center justify-between">
                    <div className="flex items-center gap-3.5">
                      <CheckCircle2 className="w-9 h-9 shrink-0" />
                      <div>
                        <p className="text-xs uppercase tracking-wider font-semibold text-emerald-100">
                          Reservation Confirmed
                        </p>
                        <h1 className="text-xl font-bold mt-0.5">You’re going to {booking.listing.city}!</h1>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsFlipped(true)}
                      title="Flip to Boarding Pass"
                      className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold backdrop-blur-xs transition cursor-pointer"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                      <span>Boarding Pass</span>
                    </button>
                  </div>

                  <div className="p-7 space-y-6">
                    <div className="flex items-center gap-4 pb-6 border-b border-neutral-200 dark:border-[#1F1F1F]">
                      <img
                        src={booking.listing.images[0]}
                        alt={booking.listing.title}
                        className="w-24 h-24 rounded-xl object-cover border border-neutral-200 dark:border-[#262626]"
                      />
                      <div>
                        <h2 className="font-bold text-lg text-neutral-900 dark:text-[#EDEDED]">
                          {booking.listing.title}
                        </h2>
                        <p className="text-sm text-neutral-600 dark:text-[#9CA3AF] flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3.5 h-3.5" />
                          {booking.listing.city}, {booking.listing.state}, {booking.listing.country}
                        </p>
                        <p className="text-xs text-neutral-500 dark:text-[#9CA3AF] mt-1">
                          Hosted by {booking.listing.host.name}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pb-6 border-b border-neutral-200 dark:border-[#1F1F1F] text-sm">
                      <div>
                        <p className="text-xs font-semibold uppercase text-neutral-500 dark:text-[#9CA3AF] flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" /> Check-in
                        </p>
                        <p className="font-semibold text-neutral-900 dark:text-[#EDEDED] mt-1">
                          {booking.checkIn.slice(0, 10)}
                        </p>
                        <p className="text-[11px] text-neutral-400">After 2:00 PM</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase text-neutral-500 dark:text-[#9CA3AF] flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" /> Check-out
                        </p>
                        <p className="font-semibold text-neutral-900 dark:text-[#EDEDED] mt-1">
                          {booking.checkOut.slice(0, 10)}
                        </p>
                        <p className="text-[11px] text-neutral-400">Before 11:00 AM</p>
                      </div>
                    </div>

                    <div className="space-y-2.5 text-sm">
                      <p className="text-xs font-semibold uppercase text-neutral-500 dark:text-[#9CA3AF] flex items-center gap-1.5 mb-2">
                        <Receipt className="w-3.5 h-3.5" /> Payment Receipt
                      </p>
                      <div className="flex justify-between text-neutral-700 dark:text-[#9CA3AF]">
                        <span>
                          {formatINR(booking.nightlyRate)} × {booking.nights} nights
                        </span>
                        <span>{formatINR(booking.nightlyRate * booking.nights)}</span>
                      </div>
                      <div className="flex justify-between text-neutral-700 dark:text-[#9CA3AF]">
                        <span>Cleaning fee</span>
                        <span>{formatINR(booking.cleaningFee)}</span>
                      </div>
                      <div className="flex justify-between text-neutral-700 dark:text-[#9CA3AF]">
                        <span>Service fee</span>
                        <span>{formatINR(booking.serviceFee)}</span>
                      </div>
                      <div className="flex justify-between font-bold text-base pt-3 border-t border-neutral-200 dark:border-[#1F1F1F] text-neutral-900 dark:text-[#EDEDED]">
                        <span>Total Paid (INR)</span>
                        <span>{formatINR(booking.totalAmount)}</span>
                      </div>
                      {booking.razorpayPaymentId && (
                        <p className="text-xs text-neutral-400 dark:text-[#9CA3AF] pt-2 font-mono">
                          Payment Ref: {booking.razorpayPaymentId}
                        </p>
                      )}
                    </div>

                    <div className="pt-2 flex flex-wrap gap-3">
                      <Link
                        to="/trips"
                        className="bg-neutral-900 dark:bg-[#006EFE] hover:bg-neutral-800 dark:hover:bg-[#0057CC] text-white font-semibold px-5 py-2.5 rounded-xl text-sm min-h-[44px] flex items-center justify-center transition cursor-pointer"
                      >
                        View My Trips
                      </Link>
                      <Link
                        to="/"
                        className="border border-neutral-300 dark:border-[#262626] hover:border-neutral-900 dark:hover:border-[#006EFE] text-neutral-800 dark:text-[#EDEDED] font-semibold px-5 py-2.5 rounded-xl text-sm min-h-[44px] flex items-center justify-center transition cursor-pointer"
                      >
                        Explore More Stays
                      </Link>
                    </div>
                  </div>
                </div>

                {/* BACK FACE: Airline-Grade 3D Boarding Pass */}
                <div className="absolute inset-0 w-full h-full bg-[#0A0A0A] text-[#EDEDED] rounded-2xl border border-[#262626] shadow-2xl overflow-hidden [transform:rotateY(180deg)] [backface-visibility:hidden] flex flex-col justify-between">
                  {/* Top Bar */}
                  <div className="bg-[#141414] px-6 py-4 border-b border-[#262626] flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <BrandLogo showWordmark={true} iconClassName="w-6 h-6" />
                      <span className="text-[11px] uppercase tracking-widest font-mono text-[#006EFE] font-bold">
                        Stay Pass / Boarding Ticket
                      </span>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 font-bold">
                      VERIFIED PASS
                    </span>
                  </div>

                  {/* Body Content */}
                  <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-[10px] uppercase font-mono tracking-wider text-[#9CA3AF]">
                            Guest Name
                          </p>
                          <p className="text-base font-bold text-white flex items-center gap-1.5 mt-0.5">
                            <UserCheck className="w-4 h-4 text-[#006EFE]" />
                            {booking.guest.name}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] uppercase font-mono tracking-wider text-[#9CA3AF]">
                            Destination
                          </p>
                          <p className="text-base font-bold text-white mt-0.5">
                            {booking.listing.city.toUpperCase()}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 mt-4 p-3.5 rounded-xl bg-[#141414] border border-[#262626]">
                        <div>
                          <p className="text-[10px] font-mono uppercase text-[#9CA3AF]">Departure Check-in</p>
                          <p className="text-sm font-bold text-white mt-0.5">{booking.checkIn.slice(0, 10)}</p>
                          <p className="text-[11px] text-[#006EFE] font-mono">14:00 HRS</p>
                        </div>
                        <div className="border-l border-[#262626] pl-3">
                          <p className="text-[10px] font-mono uppercase text-[#9CA3AF]">Arrival Check-out</p>
                          <p className="text-sm font-bold text-white mt-0.5">{booking.checkOut.slice(0, 10)}</p>
                          <p className="text-[11px] text-[#006EFE] font-mono">11:00 HRS</p>
                        </div>
                      </div>

                      {/* Access info */}
                      <div className="mt-4 p-3 rounded-xl bg-[#141414] border border-[#262626] flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <KeyRound className="w-4 h-4 text-[#006EFE]" />
                          <div>
                            <p className="font-bold text-white">Smart Lock Door Code</p>
                            <p className="text-[11px] text-[#9CA3AF]">Auto-activates on arrival day</p>
                          </div>
                        </div>
                        <span className="font-mono text-sm font-bold tracking-widest text-[#006EFE] bg-black px-2.5 py-1 rounded border border-[#262626]">
                          *#8492#
                        </span>
                      </div>
                    </div>

                    {/* Barcode & Security Stamp */}
                    <div className="pt-3 border-t border-dashed border-[#262626]">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <p className="text-[10px] font-mono text-[#9CA3AF]">
                            REF: {booking.razorpayPaymentId || `PAY-${booking._id.slice(-8).toUpperCase()}`}
                          </p>
                          <p className="text-[10px] font-mono text-[#9CA3AF]">
                            ID: {booking._id}
                          </p>
                          {/* Stylized Barcode SVG */}
                          <svg className="w-44 h-8 mt-1 text-white" viewBox="0 0 176 32" fill="currentColor">
                            <rect x="0" y="0" width="3" height="32" />
                            <rect x="5" y="0" width="1" height="32" />
                            <rect x="8" y="0" width="4" height="32" />
                            <rect x="14" y="0" width="2" height="32" />
                            <rect x="18" y="0" width="5" height="32" />
                            <rect x="25" y="0" width="1" height="32" />
                            <rect x="28" y="0" width="3" height="32" />
                            <rect x="33" y="0" width="2" height="32" />
                            <rect x="37" y="0" width="6" height="32" />
                            <rect x="45" y="0" width="1" height="32" />
                            <rect x="48" y="0" width="3" height="32" />
                            <rect x="53" y="0" width="4" height="32" />
                            <rect x="59" y="0" width="2" height="32" />
                            <rect x="63" y="0" width="1" height="32" />
                            <rect x="66" y="0" width="5" height="32" />
                            <rect x="73" y="0" width="2" height="32" />
                            <rect x="77" y="0" width="4" height="32" />
                            <rect x="83" y="0" width="1" height="32" />
                            <rect x="86" y="0" width="3" height="32" />
                            <rect x="91" y="0" width="5" height="32" />
                            <rect x="98" y="0" width="2" height="32" />
                            <rect x="102" y="0" width="1" height="32" />
                            <rect x="105" y="0" width="4" height="32" />
                            <rect x="111" y="0" width="2" height="32" />
                            <rect x="115" y="0" width="6" height="32" />
                            <rect x="123" y="0" width="1" height="32" />
                            <rect x="126" y="0" width="3" height="32" />
                            <rect x="131" y="0" width="5" height="32" />
                            <rect x="138" y="0" width="2" height="32" />
                            <rect x="142" y="0" width="4" height="32" />
                            <rect x="148" y="0" width="1" height="32" />
                            <rect x="151" y="0" width="3" height="32" />
                            <rect x="156" y="0" width="5" height="32" />
                            <rect x="163" y="0" width="2" height="32" />
                            <rect x="167" y="0" width="4" height="32" />
                            <rect x="173" y="0" width="3" height="32" />
                          </svg>
                        </div>

                        {/* Geometric QR Code Stamp */}
                        <div className="p-2 rounded-xl bg-white text-black shrink-0">
                          <QrCode className="w-12 h-12" />
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-4">
                        <span className="text-[10px] text-[#9CA3AF] flex items-center gap-1 font-mono">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                          Tamper-Proof Electronic Token
                        </span>
                        <button
                          type="button"
                          onClick={() => setIsFlipped(false)}
                          className="text-xs font-semibold text-[#006EFE] hover:underline cursor-pointer"
                        >
                          Flip back to Receipt ↻
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
