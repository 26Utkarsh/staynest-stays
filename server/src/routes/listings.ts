import { Router } from 'express';
import { z } from 'zod';
import { Listing, LISTING_CATEGORIES } from '../models/Listing.js';
import { Booking } from '../models/Booking.js';
import { Review } from '../models/Review.js';
import { AuthRequest, requireAuth } from '../middleware/auth.js';
import { normalizeUtcDate } from '../utils/dateOverlap.js';

const router = Router();

const listingInputSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(120),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  category: z.enum(LISTING_CATEGORIES),
  city: z.string().min(2),
  state: z.string().min(2),
  country: z.string().min(2),
  pricePerNight: z.number().min(500, 'Minimum nightly rate is ₹500'),
  minOfferPrice: z.number().min(500, 'Minimum auto-accept offer must be at least ₹500').optional(),
  cleaningFee: z.number().min(0).default(800),
  maxGuests: z.number().int().min(1).max(20),
  bedrooms: z.number().int().min(1).max(15),
  beds: z.number().int().min(1).max(25),
  bathrooms: z.number().min(1).max(15),
  amenities: z.array(z.string()).default([]),
  images: z.array(z.string().url('Each image must be a valid URL')).min(1, 'Provide at least one photo URL'),
});

const SORT_OPTIONS: Record<string, Record<string, 1 | -1>> = {
  recommended: { createdAt: -1 },
  price_asc: { pricePerNight: 1 },
  price_desc: { pricePerNight: -1 },
  rating_desc: { rating: -1, reviewCount: -1 },
};

router.get('/', async (req, res) => {
  try {
    const { category, location, guests, minPrice, maxPrice, checkIn, checkOut, sort } = req.query;
    const filter: Record<string, unknown> = {};

    if (category && typeof category === 'string' && category !== 'All') {
      filter.category = category;
    }

    if (location && typeof location === 'string' && location.trim()) {
      const regex = new RegExp(location.trim(), 'i');
      filter.$or = [{ city: regex }, { state: regex }, { country: regex }, { title: regex }];
    }

    if (guests && Number(guests) > 0) {
      filter.maxGuests = { $gte: Number(guests) };
    }

    if (minPrice || maxPrice) {
      const priceQuery: Record<string, number> = {};
      if (minPrice) priceQuery.$gte = Number(minPrice);
      if (maxPrice) priceQuery.$lte = Number(maxPrice);
      filter.pricePerNight = priceQuery;
    }

    if (checkIn && checkOut && typeof checkIn === 'string' && typeof checkOut === 'string') {
      const start = normalizeUtcDate(checkIn);
      const end = normalizeUtcDate(checkOut);
      if (end > start) {
        const overlappingBookings = await Booking.find({
          $or: [
            { status: 'CONFIRMED' },
            { status: 'PENDING_PAYMENT', expiresAt: { $gt: new Date() } },
            { status: 'PENDING_SPLIT', expiresAt: { $gt: new Date() } },
          ],
          checkIn: { $lt: end },
          checkOut: { $gt: start },
        }).distinct('listing');

        if (overlappingBookings.length > 0) {
          filter._id = { $nin: overlappingBookings };
        }
      }
    }

    const sortKey = typeof sort === 'string' && SORT_OPTIONS[sort] ? sort : 'recommended';
    const listings = await Listing.find(filter)
      .populate('host', 'name avatar')
      .sort(SORT_OPTIONS[sortKey]);

    res.json({ listings });
  } catch (err) {
    res.status(400).json({ message: err instanceof Error ? err.message : 'Failed to fetch listings' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id).populate('host', 'name avatar bio createdAt');
    if (!listing) {
      res.status(404).json({ message: 'Listing not found' });
      return;
    }

    const reviews = await Review.find({ listing: listing._id })
      .populate('author', 'name avatar')
      .sort({ createdAt: -1 });

    res.json({ listing, reviews });
  } catch {
    res.status(404).json({ message: 'Listing not found' });
  }
});

router.get('/:id/booked-dates', async (req, res) => {
  try {
    const bookings = await Booking.find({
      listing: req.params.id,
      $or: [
        { status: 'CONFIRMED' },
        { status: 'PENDING_PAYMENT', expiresAt: { $gt: new Date() } },
        { status: 'PENDING_SPLIT', expiresAt: { $gt: new Date() } },
      ],
      checkOut: { $gte: new Date() },
    }).select('checkIn checkOut status');

    res.json({
      bookedRanges: bookings.map((b) => ({
        checkIn: b.checkIn.toISOString().slice(0, 10),
        checkOut: b.checkOut.toISOString().slice(0, 10),
      })),
    });
  } catch {
    res.status(400).json({ message: 'Unable to load availability' });
  }
});

router.post('/', requireAuth, async (req: AuthRequest, res) => {
  const parsed = listingInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.errors[0].message });
    return;
  }

  const listing = await Listing.create({
    ...parsed.data,
    host: req.user!._id,
    rating: 5.0,
    reviewCount: 0,
  });

  res.status(201).json({ listing });
});

router.put('/:id', requireAuth, async (req: AuthRequest, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) {
    res.status(404).json({ message: 'Listing not found' });
    return;
  }

  if (listing.host.toString() !== req.user!._id.toString()) {
    res.status(403).json({ message: 'You can only edit your own listings' });
    return;
  }

  const parsed = listingInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.errors[0].message });
    return;
  }

  Object.assign(listing, parsed.data);
  await listing.save();

  res.json({ listing });
});

router.delete('/:id', requireAuth, async (req: AuthRequest, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) {
    res.status(404).json({ message: 'Listing not found' });
    return;
  }

  if (listing.host.toString() !== req.user!._id.toString()) {
    res.status(403).json({ message: 'You can only delete your own listings' });
    return;
  }

  await listing.deleteOne();
  res.json({ message: 'Listing removed' });
});

router.post('/:id/reviews', requireAuth, async (req: AuthRequest, res) => {
  const schema = z.object({
    rating: z.number().int().min(1).max(5),
    comment: z.string().min(5, 'Please write at least a few words').max(1000),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.errors[0].message });
    return;
  }

  const listing = await Listing.findById(req.params.id);
  if (!listing) {
    res.status(404).json({ message: 'Listing not found' });
    return;
  }

  const review = await Review.create({
    listing: listing._id,
    author: req.user!._id,
    rating: parsed.data.rating,
    comment: parsed.data.comment,
  });

  const allReviews = await Review.find({ listing: listing._id });
  const avg = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
  listing.rating = Number(avg.toFixed(2));
  listing.reviewCount = allReviews.length;
  await listing.save();

  const populated = await review.populate('author', 'name avatar');
  res.status(201).json({ review: populated, rating: listing.rating, reviewCount: listing.reviewCount });
});

export default router;
