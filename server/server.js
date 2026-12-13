import { monitor } from './middleware/monitor.js';
import 'dotenv/config';
import { Registration } from './models/Registration.js';
import express from 'express';
import cors from 'cors';

import { connectDB, checkDBConnection } from './config/db.js';
import { firewall, apiLimit } from './middleware/security.js';
import { syncEventsWithSeed } from './controllers/eventController.js';
import { getOrCreateRegistrationSettings } from './controllers/settingsController.js';
import eventRoutes from './routes/eventRoutes.js';
import registrationRoutes from './routes/registrationRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import { notFoundHandler, errorHandler } from './middleware/errorMiddleware.js';

const app = express();
const PORT = process.env.PORT || 9000;

app.disable('x-powered-by');
app.set('query parser', 'simple');
if (process.env.TRUSTED_PROXY) app.set('trust proxy', process.env.TRUSTED_PROXY);
const origins = new Set(['https://srijan-zeta.vercel.app', process.env.CLIENT_URL]);
if (process.env.NODE_ENV === 'development') {
  origins.add('http://localhost:3000');
  origins.add('http://localhost:5173');
}
app.use(monitor);
app.use((req, res, next) => {
  res.set({
    'Cache-Control': 'private, no-store',
    'CDN-Cache-Control': 'no-store',
    'Vercel-CDN-Cache-Control': 'no-store',
    'Strict-Transport-Security': 'max-age=31536000',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    'Referrer-Policy': 'no-referrer',
    'X-Robots-Tag': 'noindex, nofollow, noarchive',
  });
  if (req.headers.origin && !origins.has(req.headers.origin)) return res.sendStatus(403);
  next();
});
app.use(cors({ origin: true }), apiLimit, express.json({ limit: '32kb', inflate: false }), firewall);

let initialized = false;
let initPromise = null;
const ensureInitialized = async () => {
  if (initialized && checkDBConnection()) return;
  if (!initPromise) {
    initPromise = (async () => {
      const connected = checkDBConnection() ? true : await connectDB();
      if (connected && !initialized) {
        const indexes = await Registration.collection.indexes();
        const unique = indexes.some(i => i.unique && i.name === 'unique_event_participants' &&
          i.key.eventId === 1 && i.key.participantEmails === 1 && Object.keys(i.key).length === 2 &&
          i.partialFilterExpression?.participantEmails?.$exists === true && Object.keys(i.partialFilterExpression).length === 1);
        if (!unique || !indexes.some(i => i.unique && i.key.registrationId === 1 &&
            Object.keys(i.key).length === 1 && !i.partialFilterExpression)) throw new Error('Registration indexes required');
        await Promise.all([
          syncEventsWithSeed(),
          getOrCreateRegistrationSettings(),
        ]);
        initialized = true;
      }
    })().finally(() => {
      initPromise = null;
    });
  }
  await initPromise;
};

// Ensure DB & seed sync for both standalone and serverless deployments
app.use(async (req, res, next) => {
  if (req.path === '/api/health') return next();
  try {
    await ensureInitialized();
    if (!checkDBConnection()) return res.status(503).json({ success: false, message: 'Unavailable' });
    next();
  } catch (error) { next(error); }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    fest: 'SRIJAN 2026',
  });
});

// API Routes
app.use('/api/events', eventRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/settings', settingsRoutes);

// Error Handling Middlewares
app.use(notFoundHandler);
app.use(errorHandler);

// Start server
const startServer = async () => {
  try {
    await ensureInitialized();
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`🏥 Health check: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error('Failed to initialize database or registration indexes');
    process.exit(1);
  }
};

if (!process.env.VERCEL && process.env.NODE_ENV !== 'test') {
  startServer();
}

export default app;