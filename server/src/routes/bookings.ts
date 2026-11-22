import crypto from 'crypto';
import { Router, Request, Response } from 'express';
import Razorpay from 'razorpay';
import { z } from 'zod';
import { Listing } from '../models/Listing.js';
import { Booking, ISplitShare } from '../models/Booking.js';
import { Offer } from '../models/Offer.js';
import { AuthRequest, requireAuth } from '../middleware/auth.js';
import { calculateNights, computeBookingQuote, normalizeUtcDate } from '../utils/dateOverlap.js';

const router = Router();

const createOrderSchema = z.object({
  listingId: z.string().min(1),
  checkIn: z.string().min(1),
  checkOut: z.string().min(1),
  guestsCount: z.number().int().min(1),
  offerToken: z.string().optional(),
});

const createSplitOrderSchema = z.object({
  listingId: z.string().min(1),
  checkIn: z.string().min(1),
  checkOut: z.string().min(1),
  guestsCount: z.number().int().min(2),
  splitCount: z.number().int().min(2),
});

function isMockRazorpay(): boolean {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  return !keyId || keyId === 'mock';
}

router.get('/my-trips', requireAuth, async (req: AuthRequest, res) => {
  const bookings = await Booking.find({
    guest: req.user!._id,
    status: { $in: ['CONFIRMED', 'PENDING_SPLIT', 'CANCELLED'] },
  })
    .populate({
      path: 'listing',
      select: 'title city state country images pricePerNight host',
      populate: { path: 'host', select: 'name avatar email' },
    })
    .sort({ checkIn: -1 });

  res.json({ bookings });
});

router.get('/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate({
      path: 'listing',
      populate: { path: 'host', select: 'name email avatar' },
    });

    if (!booking) {
      res.status(404).json({ message: 'Booking not found' });
      return;
    }

    if (booking.guest.toString() !== req.user!._id.toString()) {
      res.status(403).json({ message: 'Access denied' });
      return;
    }

    res.json({ booking });
  } catch {
    res.status(404).json({ message: 'Booking not found' });
  }
});

router.post('/create-order', requireAuth, async (req: AuthRequest, res) => {
  const parsed = createOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.errors[0].message });
    return;
  }

  try {
    const { listingId, guestsCount, offerToken } = parsed.data;
    const checkIn = normalizeUtcDate(parsed.data.checkIn);
    const checkOut = normalizeUtcDate(parsed.data.checkOut);
    const today = normalizeUtcDate(new Date());

    if (checkIn < today) {
      res.status(400).json({ message: 'Check-in date cannot be in the past' });
      return;
    }

    const nights = calculateNights(checkIn, checkOut);
    if (nights < 1) {
      res.status(400).json({ message: 'Check-out must be at least 1 night after check-in' });
      return;
    }

    const listing = await Listing.findById(listingId);
    if (!listing) {
      res.status(404).json({ message: 'Listing not found' });
      return;
    }

    if (guestsCount > listing.maxGuests) {
      res.status(400).json({ message: `Maximum ${listing.maxGuests} guests allowed for this stay` });
      return;
    }

    // Check against confirmed bookings, active 15-minute checkout locks, and active 24h split locks
    const conflict = await Booking.findOne({
      listing: listing._id,
      $or: [
        { status: 'CONFIRMED' },
        { status: 'PENDING_PAYMENT', expiresAt: { $gt: new Date() } },
        { status: 'PENDING_SPLIT', expiresAt: { $gt: new Date() } },
      ],
      checkIn: { $lt: checkOut },
      checkOut: { $gt: checkIn },
    });

    if (conflict) {
      res.status(409).json({ message: 'Selected dates are no longer available. Please choose different dates.' });
      return;
    }

    let effectiveNightlyRate = listing.pricePerNight;

    if (offerToken) {
      const offer = await Offer.findOne({
        checkoutToken: offerToken,
        status: 'ACCEPTED',
        expiresAt: { $gt: new Date() },
        guest: req.user!._id,
      });

      if (!offer) {
        res.status(400).json({ message: 'Accepted price negotiation offer is invalid or has expired' });
        return;
      }
      effectiveNightlyRate = offer.offeredNightlyRate;
    }

    const quote = computeBookingQuote(effectiveNightlyRate, listing.cleaningFee, nights);
    const amountInPaise = quote.totalAmount * 100;
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    let razorpayOrderId: string;
    let keyId: string;
    let mode: 'mock' | 'razorpay';

    if (isMockRazorpay()) {
      mode = 'mock';
      keyId = 'rzp_test_mock';
      razorpayOrderId = `order_mock_${crypto.randomBytes(8).toString('hex')}`;
    } else {
      mode = 'razorpay';
      keyId = process.env.RAZORPAY_KEY_ID!;
      const razorpay = new Razorpay({
        key_id: keyId,
        key_secret: process.env.RAZORPAY_KEY_SECRET!,
      });

      const order = await razorpay.orders.create({
        amount: amountInPaise,
        currency: 'INR',
        receipt: `stay_${Date.now()}`,
      });
      razorpayOrderId = order.id;
    }

    const booking = await Booking.create({
      listing: listing._id,
      guest: req.user!._id,
      checkIn,
      checkOut,
      guestsCount,
      nights: quote.nights,
      nightlyRate: quote.nightlyRate,
      cleaningFee: quote.cleaningFee,
      serviceFee: quote.serviceFee,
      totalAmount: quote.totalAmount,
      status: 'PENDING_PAYMENT',
      razorpayOrderId,
      offerToken,
      expiresAt,
    });

    res.status(201).json({
      mode,
      keyId,
      orderId: razorpayOrderId,
      amount: amountInPaise,
      currency: 'INR',
      bookingId: booking._id,
      listingTitle: listing.title,
    });
  } catch (err) {
    res.status(400).json({ message: err instanceof Error ? err.message : 'Unable to initiate booking' });
  }
});

router.post('/create-split-order', requireAuth, async (req: AuthRequest, res) => {
  const parsed = createSplitOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.errors[0].message });
    return;
  }

  try {
    const { listingId, guestsCount, splitCount } = parsed.data;

    if (splitCount > guestsCount) {
      res.status(400).json({ message: 'Split count cannot exceed the number of guests' });
      return;
    }

    const checkIn = normalizeUtcDate(parsed.data.checkIn);
    const checkOut = normalizeUtcDate(parsed.data.checkOut);
    const today = normalizeUtcDate(new Date());

    if (checkIn < today) {
      res.status(400).json({ message: 'Check-in date cannot be in the past' });
      return;
    }

    const nights = calculateNights(checkIn, checkOut);
    if (nights < 1) {
      res.status(400).json({ message: 'Check-out must be at least 1 night after check-in' });
      return;
    }

    const listing = await Listing.findById(listingId);
    if (!listing) {
      res.status(404).json({ message: 'Listing not found' });
      return;
    }

    if (guestsCount > listing.maxGuests) {
      res.status(400).json({ message: `Maximum ${listing.maxGuests} guests allowed for this stay` });
      return;
    }

    const conflict = await Booking.findOne({
      listing: listing._id,
      $or: [
        { status: 'CONFIRMED' },
        { status: 'PENDING_PAYMENT', expiresAt: { $gt: new Date() } },
        { status: 'PENDING_SPLIT', expiresAt: { $gt: new Date() } },
      ],
      checkIn: { $lt: checkOut },
      checkOut: { $gt: checkIn },
    });

    if (conflict) {
      res.status(409).json({ message: 'Selected dates are no longer available. Please choose different dates.' });
      return;
    }

    const quote = computeBookingQuote(listing.pricePerNight, listing.cleaningFee, nights);
    const totalAmount = quote.totalAmount;

    // Integer share division with remainder added to Traveler 1 (Organizer)
    const baseShare = Math.floor(totalAmount / splitCount);
    const remainder = totalAmount % splitCount;

    const splitShares: ISplitShare[] = [];
    let razorpay: Razorpay | null = null;
    if (!isMockRazorpay()) {
      razorpay = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID!,
        key_secret: process.env.RAZORPAY_KEY_SECRET!,
      });
    }

    for (let i = 0; i < splitCount; i++) {
      const shareAmount = i === 0 ? baseShare + remainder : baseShare;
      const shareToken = crypto.randomBytes(12).toString('hex');
      const label = i === 0 ? 'Traveler 1 (Organizer)' : `Traveler ${i + 1}`;

      let razorpayOrderId: string;
      if (isMockRazorpay() || !razorpay) {
        razorpayOrderId = `order_mock_split_${crypto.randomBytes(8).toString('hex')}`;
      } else {
        const order = await razorpay.orders.create({
          amount: shareAmount * 100,
          currency: 'INR',
          receipt: `split_${Date.now()}_${i + 1}`,
        });
        razorpayOrderId = order.id;
      }

      splitShares.push({
        shareToken,
        label,
        amount: shareAmount,
        status: 'PENDING',
        razorpayOrderId,
      });
    }

    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24-hour lock for split bookings
    const primaryOrderId = `grp_split_${crypto.randomBytes(8).toString('hex')}`;

    const booking = await Booking.create({
      listing: listing._id,
      guest: req.user!._id,
      checkIn,
      checkOut,
      guestsCount,
      nights: quote.nights,
      nightlyRate: quote.nightlyRate,
      cleaningFee: quote.cleaningFee,
      serviceFee: quote.serviceFee,
      totalAmount,
      status: 'PENDING_SPLIT',
      razorpayOrderId: primaryOrderId,
      isSplitBooking: true,
      splitShares,
      expiresAt,
    });

    res.status(201).json({
      bookingId: booking._id,
      firstShareToken: splitShares[0].shareToken,
    });
  } catch (err) {
    res.status(400).json({ message: err instanceof Error ? err.message : 'Unable to create split booking' });
  }
});

// Public route to view split booking payment details for a share
router.get('/split/:shareToken', async (req: Request, res: Response) => {
  try {
    const { shareToken } = req.params;
    const booking = await Booking.findOne({ 'splitShares.shareToken': shareToken }).populate({
      path: 'listing',
      select: 'title city state images pricePerNight cleaningFee',
    });

    if (!booking) {
      res.status(404).json({ message: 'Split payment link not found or invalid' });
      return;
    }

    const activeShare = booking.splitShares.find((s) => s.shareToken === shareToken);
    if (!activeShare) {
      res.status(404).json({ message: 'Share token not found' });
      return;
    }

    const mode = isMockRazorpay() ? 'mock' : 'razorpay';
    const keyId = isMockRazorpay() ? 'rzp_test_mock' : (process.env.RAZORPAY_KEY_ID || 'rzp_test_mock');

    res.json({
      bookingId: booking._id,
      listing: booking.listing,
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      guestsCount: booking.guestsCount,
      totalAmount: booking.totalAmount,
      status: booking.status,
      expiresAt: booking.expiresAt,
      splitShares: booking.splitShares.map((s) => ({
        label: s.label,
        amount: s.amount,
        status: s.status,
        paidAt: s.paidAt,
        shareToken: s.shareToken,
      })),
      activeShare: {
        shareToken: activeShare.shareToken,
        label: activeShare.label,
        amount: activeShare.amount,
        status: activeShare.status,
        orderId: activeShare.razorpayOrderId,
        amountInPaise: activeShare.amount * 100,
        keyId,
        mode,
      },
    });
  } catch (err) {
    res.status(400).json({ message: 'Failed to retrieve split booking details' });
  }
});

// Public route to verify an individual split payment
router.post('/split/:shareToken/verify', async (req: Request, res: Response) => {
  const schema = z.object({
    razorpay_order_id: z.string().min(1),
    razorpay_payment_id: z.string().min(1),
    razorpay_signature: z.string().min(1),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: 'Incomplete payment verification payload' });
    return;
  }

  const { shareToken } = req.params;
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;

  const booking = await Booking.findOne({ 'splitShares.shareToken': shareToken });
  if (!booking) {
    res.status(404).json({ message: 'Booking not found' });
    return;
  }

  const share = booking.splitShares.find((s) => s.shareToken === shareToken);
  if (!share) {
    res.status(404).json({ message: 'Share not found' });
    return;
  }

  if (share.razorpayOrderId !== razorpay_order_id) {
    res.status(400).json({ message: 'Order ID mismatch' });
    return;
  }

  if (share.status === 'PAID') {
    res.json({ booking, allPaid: booking.status === 'CONFIRMED' });
    return;
  }

  const isMockOrder = razorpay_order_id.startsWith('order_mock_');
  if (!isMockOrder) {
    const secret = process.env.RAZORPAY_KEY_SECRET || '';
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const sigBuffer = Buffer.from(razorpay_signature);
    const expBuffer = Buffer.from(expectedSignature);
    if (sigBuffer.length !== expBuffer.length || !crypto.timingSafeEqual(sigBuffer, expBuffer)) {
      res.status(400).json({ message: 'Invalid Razorpay payment signature' });
      return;
    }
  }

  share.status = 'PAID';
  share.razorpayPaymentId = razorpay_payment_id;
  share.paidAt = new Date();

  // If all group shares are paid, confirm the booking and remove expiration lock
  const allPaid = booking.splitShares.every((s) => s.status === 'PAID');
  if (allPaid) {
    booking.status = 'CONFIRMED';
    booking.expiresAt = undefined;
  }

  await booking.save();
  res.json({ booking, allPaid });
});

router.post('/verify-payment', requireAuth, async (req: AuthRequest, res) => {
  const schema = z.object({
    bookingId: z.string().min(1),
    razorpay_order_id: z.string().min(1),
    razorpay_payment_id: z.string().min(1),
    razorpay_signature: z.string().min(1),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: 'Incomplete payment verification payload' });
    return;
  }

  const { bookingId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;
  const booking = await Booking.findById(bookingId);
  if (!booking) {
    res.status(404).json({ message: 'Booking not found' });
    return;
  }

  if (booking.razorpayOrderId !== razorpay_order_id) {
    res.status(400).json({ message: 'Order ID mismatch' });
    return;
  }

  if (booking.status === 'CONFIRMED') {
    res.json({ booking });
    return;
  }

  const isMockOrder = razorpay_order_id.startsWith('order_mock_');
  if (!isMockOrder) {
    const secret = process.env.RAZORPAY_KEY_SECRET || '';
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const sigBuffer = Buffer.from(razorpay_signature);
    const expBuffer = Buffer.from(expectedSignature);
    if (sigBuffer.length !== expBuffer.length || !crypto.timingSafeEqual(sigBuffer, expBuffer)) {
      res.status(400).json({ message: 'Invalid Razorpay payment signature' });
      return;
    }
  }

  booking.status = 'CONFIRMED';
  booking.razorpayPaymentId = razorpay_payment_id;
  booking.razorpaySignature = razorpay_signature;
  booking.expiresAt = undefined;
  await booking.save();

  // If this booking had an accepted price offer, mark the offer as BOOKED
  if (booking.offerToken) {
    await Offer.findOneAndUpdate(
      { checkoutToken: booking.offerToken },
      { status: 'BOOKED' }
    );
  }

  res.json({ booking });
});

router.patch('/:id/cancel', requireAuth, async (req: AuthRequest, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    res.status(404).json({ message: 'Booking not found' });
    return;
  }

  if (booking.guest.toString() !== req.user!._id.toString()) {
    res.status(403).json({ message: 'You can only cancel your own trips' });
    return;
  }

  if (booking.status !== 'CONFIRMED') {
    res.status(400).json({ message: 'Only confirmed reservations can be cancelled' });
    return;
  }

  booking.status = 'CANCELLED';
  await booking.save();

  res.json({ booking });
});

export default router;
