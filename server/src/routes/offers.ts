import crypto from 'crypto';
import { Router } from 'express';
import { z } from 'zod';
import { Offer } from '../models/Offer.js';
import { Listing } from '../models/Listing.js';
import { Booking } from '../models/Booking.js';
import { AuthRequest, requireAuth } from '../middleware/auth.js';
import { calculateNights, normalizeUtcDate } from '../utils/dateOverlap.js';

const router = Router();

const createOfferSchema = z.object({
  listingId: z.string().min(1),
  checkIn: z.string().min(1),
  checkOut: z.string().min(1),
  guestsCount: z.number().int().min(1),
  offeredNightlyRate: z.number().int().min(1),
  message: z.string().max(500).optional(),
});

const respondOfferSchema = z.object({
  action: z.enum(['ACCEPT', 'DECLINE', 'COUNTER']),
  counterNightlyRate: z.number().int().optional(),
});

router.post('/', requireAuth, async (req: AuthRequest, res) => {
  const parsed = createOfferSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.errors[0].message });
    return;
  }

  try {
    const { listingId, guestsCount, offeredNightlyRate, message } = parsed.data;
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

    if (listing.host.toString() === req.user!._id.toString()) {
      res.status(400).json({ message: 'You cannot submit a price offer on your own listing' });
      return;
    }

    if (guestsCount > listing.maxGuests) {
      res.status(400).json({ message: `Maximum ${listing.maxGuests} guests allowed for this stay` });
      return;
    }

    const minFloor = Math.round(listing.pricePerNight * 0.5);
    if (offeredNightlyRate < minFloor) {
      res.status(400).json({
        message: `Offers must be at least 50% of the listed nightly rate (₹${minFloor})`,
      });
      return;
    }

    if (offeredNightlyRate >= listing.pricePerNight) {
      res.status(400).json({
        message: 'Proposed rate must be less than the current listed nightly rate',
      });
      return;
    }

    // Availability conflict check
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
      res.status(409).json({ message: 'Selected dates are already booked or reserved' });
      return;
    }

    // Check for auto-accept rule
    let status: 'PENDING' | 'ACCEPTED' = 'PENDING';
    let checkoutToken: string | undefined;
    let expiresAt: Date | undefined;

    if (listing.minOfferPrice && offeredNightlyRate >= listing.minOfferPrice) {
      status = 'ACCEPTED';
      checkoutToken = crypto.randomBytes(12).toString('hex');
      expiresAt = new Date(Date.now() + 12 * 60 * 60 * 1000); // 12-hour checkout window
    }

    const offer = await Offer.create({
      listing: listing._id,
      guest: req.user!._id,
      host: listing.host,
      checkIn,
      checkOut,
      guestsCount,
      nights,
      listedNightlyRate: listing.pricePerNight,
      offeredNightlyRate,
      message: message?.trim(),
      status,
      checkoutToken,
      expiresAt,
    });

    const populated = await offer.populate([
      { path: 'listing', select: 'title city state images pricePerNight cleaningFee' },
      { path: 'host', select: 'name avatar email' },
    ]);

    res.status(201).json({
      offer: populated,
      autoAccepted: status === 'ACCEPTED',
      checkoutToken,
    });
  } catch (err) {
    res.status(400).json({ message: err instanceof Error ? err.message : 'Unable to submit offer' });
  }
});

router.get('/my-offers', requireAuth, async (req: AuthRequest, res) => {
  try {
    const offers = await Offer.find({ guest: req.user!._id })
      .populate('listing', 'title city state images pricePerNight cleaningFee host')
      .sort({ createdAt: -1 });

    res.json({ offers });
  } catch (err) {
    res.status(400).json({ message: 'Failed to fetch your price offers' });
  }
});

router.get('/host-offers', requireAuth, async (req: AuthRequest, res) => {
  try {
    const offers = await Offer.find({ host: req.user!._id })
      .populate('listing', 'title city images pricePerNight')
      .populate('guest', 'name avatar email')
      .sort({ createdAt: -1 });

    res.json({ offers });
  } catch (err) {
    res.status(400).json({ message: 'Failed to fetch guest offers for your listings' });
  }
});

router.patch('/:id/respond', requireAuth, async (req: AuthRequest, res) => {
  const parsed = respondOfferSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.errors[0].message });
    return;
  }

  try {
    const offer = await Offer.findById(req.params.id);
    if (!offer) {
      res.status(404).json({ message: 'Offer not found' });
      return;
    }

    if (offer.host.toString() !== req.user!._id.toString()) {
      res.status(403).json({ message: 'Only the property host can respond to this offer' });
      return;
    }

    if (offer.status !== 'PENDING' && offer.status !== 'COUNTERED') {
      res.status(400).json({ message: `Cannot respond to an offer that is already ${offer.status}` });
      return;
    }

    const { action, counterNightlyRate } = parsed.data;

    if (action === 'ACCEPT') {
      offer.status = 'ACCEPTED';
      offer.checkoutToken = crypto.randomBytes(12).toString('hex');
      offer.expiresAt = new Date(Date.now() + 12 * 60 * 60 * 1000);
    } else if (action === 'DECLINE') {
      offer.status = 'DECLINED';
      offer.checkoutToken = undefined;
      offer.expiresAt = undefined;
    } else if (action === 'COUNTER') {
      if (!counterNightlyRate || counterNightlyRate < Math.round(offer.listedNightlyRate * 0.5)) {
        res.status(400).json({ message: 'Counter-offer must be at least 50% of the listed rate' });
        return;
      }
      if (counterNightlyRate > offer.listedNightlyRate) {
        res.status(400).json({ message: 'Counter-offer cannot exceed the listed nightly rate' });
        return;
      }
      offer.status = 'COUNTERED';
      offer.counterNightlyRate = counterNightlyRate;
      offer.checkoutToken = undefined;
      offer.expiresAt = undefined;
    }

    await offer.save();
    const populated = await offer.populate([
      { path: 'listing', select: 'title city images pricePerNight' },
      { path: 'guest', select: 'name avatar email' },
    ]);

    res.json({ offer: populated });
  } catch (err) {
    res.status(400).json({ message: 'Failed to update offer' });
  }
});

router.patch('/:id/accept-counter', requireAuth, async (req: AuthRequest, res) => {
  try {
    const offer = await Offer.findById(req.params.id);
    if (!offer) {
      res.status(404).json({ message: 'Offer not found' });
      return;
    }

    if (offer.guest.toString() !== req.user!._id.toString()) {
      res.status(403).json({ message: 'Only the guest can accept a counter-offer' });
      return;
    }

    if (offer.status !== 'COUNTERED' || !offer.counterNightlyRate) {
      res.status(400).json({ message: 'There is no pending counter-offer to accept' });
      return;
    }

    offer.offeredNightlyRate = offer.counterNightlyRate;
    offer.status = 'ACCEPTED';
    offer.checkoutToken = crypto.randomBytes(12).toString('hex');
    offer.expiresAt = new Date(Date.now() + 12 * 60 * 60 * 1000);

    await offer.save();
    const populated = await offer.populate([
      { path: 'listing', select: 'title city images pricePerNight' },
      { path: 'host', select: 'name avatar email' },
    ]);

    res.json({ offer: populated, checkoutToken: offer.checkoutToken });
  } catch (err) {
    res.status(400).json({ message: 'Failed to accept counter-offer' });
  }
});

export default router;
