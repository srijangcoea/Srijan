import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import { connectDB, checkDBConnection } from './config/db.js';
import { ensureDefaultAdmin } from './controllers/adminController.js';
import { syncEventsWithSeed } from './controllers/eventController.js';
import { getOrCreateRegistrationSettings } from './controllers/settingsController.js';
import eventRoutes from './routes/eventRoutes.js';
import registrationRoutes from './routes/registrationRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import { notFoundHandler, errorHandler } from './middleware/errorMiddleware.js';

const app = express();
const PORT = process.env.PORT || 9000;

// CORS setup
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  process.env.CLIENT_URL,
  "https://srijan-zeta.vercel.app",
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, postman), allowed list, or any Vercel preview/prod deployment
      const isVercelOrigin = origin && /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin);
      if (!origin || allowedOrigins.includes(origin) || isVercelOrigin || process.env.NODE_ENV !== 'production') {
        callback(null, true);
      } else {
        callback(new Error('CORS not allowed for this origin'));
      }
    },
    credentials: true,
  })
);

// JSON body parser
app.use(express.json());

let initialized = false;
let initPromise = null;
const ensureInitialized = async () => {
  if (initialized && checkDBConnection()) return;
  if (!initPromise) {
    initPromise = (async () => {
      const connected = checkDBConnection() ? true : await connectDB();
      if (connected && !initialized) {
        await Promise.all([
          ensureDefaultAdmin(),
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
  await ensureInitialized();
  next();
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    fest: 'SRIJAN 2026',
    databaseConnected: checkDBConnection(),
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
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

if (!process.env.VERCEL) {
  startServer();
}

export default app;