import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { z } from 'zod';
import { User } from '../models/User.js';
import { AuthRequest, getOptionalUser, requireAuth, signToken } from '../middleware/auth.js';

const router = Router();

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(60),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

function attachSessionCookie(res: Response, token: string) {
  res.cookie('staynest_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

router.post('/register', async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.errors[0].message });
    return;
  }

  const { name, email, password } = parsed.data;
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    res.status(409).json({ message: 'An account with this email already exists' });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash });

  const token = signToken(user._id.toString());
  attachSessionCookie(res, token);

  res.status(201).json({
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      bio: user.bio,
      wishlist: (user.wishlist || []).map((id) => id.toString()),
    },
  });
});

router.post('/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: 'Invalid email or password format' });
    return;
  }

  const { email, password } = parsed.data;
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    res.status(401).json({ message: 'Invalid email or password' });
    return;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ message: 'Invalid email or password' });
    return;
  }

  const token = signToken(user._id.toString());
  attachSessionCookie(res, token);

  res.json({
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      bio: user.bio,
      wishlist: (user.wishlist || []).map((id) => id.toString()),
    },
  });
});

router.post('/logout', (_req, res) => {
  res.clearCookie('staynest_token');
  res.json({ message: 'Logged out' });
});

router.get('/session', async (req: AuthRequest, res) => {
  const user = await getOptionalUser(req);
  if (!user) {
    res.json({ user: null });
    return;
  }

  res.json({
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      bio: user.bio,
      wishlist: (user.wishlist || []).map((id) => id.toString()),
    },
  });
});

router.get('/me', requireAuth, (req: AuthRequest, res) => {
  const user = req.user!;
  res.json({
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      bio: user.bio,
      wishlist: (user.wishlist || []).map((id) => id.toString()),
    },
  });
});

router.post('/wishlist/:listingId', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = req.user!;
    const rawListingId = req.params.listingId;
    const listingId = Array.isArray(rawListingId) ? rawListingId[0] : rawListingId;

    if (!listingId || !mongoose.Types.ObjectId.isValid(listingId)) {
      res.status(400).json({ message: 'Invalid listing ID' });
      return;
    }

    const currentWishlist = (user.wishlist || []).map((id) => id.toString());
    const exists = currentWishlist.includes(listingId);

    if (exists) {
      user.wishlist = (user.wishlist || []).filter((id) => id.toString() !== listingId);
    } else {
      user.wishlist = [...(user.wishlist || []), new mongoose.Types.ObjectId(listingId)];
    }

    await user.save();

    res.json({
      wishlist: user.wishlist.map((id) => id.toString()),
    });
  } catch (err) {
    res.status(400).json({ message: err instanceof Error ? err.message : 'Unable to update wishlist' });
  }
});

router.get('/wishlist', requireAuth, async (req: AuthRequest, res) => {
  try {
    const populatedUser = await User.findById(req.user!._id).populate({
      path: 'wishlist',
      populate: { path: 'host', select: 'name avatar email' },
    });

    const listings = (populatedUser?.wishlist || []).filter(Boolean);
    res.json({ listings });
  } catch {
    res.status(500).json({ message: 'Unable to fetch wishlist' });
  }
});

export default router;
