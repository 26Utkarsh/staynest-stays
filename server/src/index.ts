import express, { Request } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { connectDatabase } from './config/db.js';
import { seedDatabase } from './seed/seedData.js';
import authRoutes from './routes/auth.js';
import listingRoutes from './routes/listings.js';
import hostRoutes from './routes/host.js';
import bookingRoutes from './routes/bookings.js';
import webhookRoutes from './routes/webhooks.js';
import offerRoutes from './routes/offers.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDistCandidates = [
  path.resolve(__dirname, '../../client/dist'),
  path.resolve(process.cwd(), 'client/dist'),
];
const clientDistPath = clientDistCandidates.find((dir) => fs.existsSync(dir));

const app = express();
const PORT = Number(process.env.PORT) || 5000;

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5000',
  process.env.CLIENT_URL,
].filter(Boolean) as string[];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. mobile apps, curl, or same-origin static)
      if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.onrender.com')) {
        callback(null, true);
      } else {
        callback(null, true); // Permissive fallback for public demo deployment
      }
    },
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

// API Health Check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'staynest-api', timestamp: new Date().toISOString() });
});

// REST API Routes
app.use('/api/auth', authRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/host', hostRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use('/api/offers', offerRoutes);

// In production, serve the built React Vite frontend if present
if (clientDistPath) {
  console.log(`Serving static client from: ${clientDistPath}`);
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
} else {
  console.log('No client/dist directory found, running in API-only mode.');
}

async function start() {
  await connectDatabase();
  await seedDatabase();

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`StayNest API running on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
