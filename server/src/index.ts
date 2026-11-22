import express, { Request } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import { connectDatabase } from './config/db.js';
import { seedDatabase } from './seed/seedData.js';
import authRoutes from './routes/auth.js';
import listingRoutes from './routes/listings.js';
import hostRoutes from './routes/host.js';
import bookingRoutes from './routes/bookings.js';
import webhookRoutes from './routes/webhooks.js';
import offerRoutes from './routes/offers.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);

app.use(
  express.json({
    verify: (req: Request & { rawBody?: Buffer }, _res, buf) => {
      req.rawBody = buf;
    },
  })
);
app.use(cookieParser());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'staynest-api' });
});

app.use('/api/auth', authRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/host', hostRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use('/api/offers', offerRoutes);

async function start() {
  await connectDatabase();
  await seedDatabase();

  app.listen(PORT, () => {
    console.log(`StayNest API running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
