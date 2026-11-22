import { Router } from 'express';
import { Listing } from '../models/Listing.js';
import { Booking } from '../models/Booking.js';
import { AuthRequest, requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/dashboard', requireAuth, async (req: AuthRequest, res) => {
  const hostId = req.user!._id;
  const listings = await Listing.find({ host: hostId }).sort({ createdAt: -1 });
  const listingIds = listings.map((l) => l._id);

  const reservations = await Booking.find({
    listing: { $in: listingIds },
    status: { $in: ['CONFIRMED', 'CANCELLED'] },
  })
    .populate('listing', 'title city images')
    .populate('guest', 'name email avatar')
    .sort({ checkIn: -1 });

  const confirmedBookings = reservations.filter((r) => r.status === 'CONFIRMED');
  const totalEarnings = confirmedBookings.reduce((sum, b) => sum + (b.nightlyRate * b.nights + b.cleaningFee), 0);

  res.json({
    stats: {
      totalListings: listings.length,
      confirmedReservations: confirmedBookings.length,
      totalEarnings,
    },
    listings,
    reservations,
  });
});

export default router;
