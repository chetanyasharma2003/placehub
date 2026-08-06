import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import * as Sentry from '@sentry/node';
import { connectDB } from './config/database.js';
import config from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { generalLimiter, authLimiter, searchLimiter } from './middleware/rateLimiter.js';
import { sanitizeInput, preventInjection } from './middleware/sanitize.js';

// Import routes
import authRoutes from './routes/auth.js';
import companiesRoutes from './routes/companies.js';
import experiencesRoutes from './routes/experiences.js';
import searchRoutes from './routes/search.js';
import adminRoutes from './routes/admin.js';

const app = express();

// Initialize Sentry for error tracking
if (config.NODE_ENV === 'production' && config.SENTRY_DSN) {
  Sentry.init({
    dsn: config.SENTRY_DSN,
    environment: config.NODE_ENV,
    tracesSampleRate: 0.5,
    maxBreadcrumbs: 50,
    beforeSend(event) {
      if (event.exception) {
        const error = event.exception.values[0];
        if (error.type === 'ValidationError' || error.type === 'NotFoundError') {
          return null; // Don't send expected errors
        }
      }
      return event;
    },
  });
}

// Middleware
app.use(helmet());
app.use(Sentry.Handlers.requestHandler()); // Sentry request tracking
app.use(cors({
  origin: config.CLIENT_URL,
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use(cookieParser());
app.use(generalLimiter); // Rate limiting
app.use(sanitizeInput); // Input sanitization
app.use(preventInjection); // Injection prevention

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes (Book 3, Chapter 3)
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/companies', companiesRoutes);
app.use('/api/v1/experiences', experiencesRoutes);
app.use('/api/v1/search', searchRoutes);
app.use('/api/v1/admin', adminRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'Route not found',
    },
  });
});

// Sentry error handler (must be before custom error handler)
app.use(Sentry.Handlers.errorHandler());

// Error handler (must be last)
app.use(errorHandler);

// Connect to database and start server
const startServer = async () => {
  try {
    await connectDB();

    const server = app.listen(config.PORT, () => {
      console.log(`
╔════════════════════════════════════════╗
║   PlaceHub Server Started              ║
╠════════════════════════════════════════╣
║   Port: ${config.PORT}                          ║
║   Env: ${config.NODE_ENV}                      ║
║   Client URL: ${config.CLIENT_URL}  ║
╚════════════════════════════════════════╝
      `);
    });

    // Graceful shutdown
    process.on('SIGTERM', () => {
      console.log('SIGTERM received, shutting down gracefully');
      server.close(() => {
        console.log('Server closed');
        process.exit(0);
      });
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

export default app;
