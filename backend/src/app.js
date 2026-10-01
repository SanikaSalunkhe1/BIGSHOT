import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { config } from './config/env.js';
import { apiRouter } from './routes/index.js';
import { healthRoutes } from './routes/healthRoutes.js';
import { HealthController } from './controllers/healthController.js';
import { errorHandler } from './middleware/errorHandler.js';
import { generalApiLimiter } from './middleware/rateLimiter.js';
import { AppError } from './errors/AppError.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', config.TRUST_PROXY_HOPS);

  // Security Headers
  app.use(helmet({
    contentSecurityPolicy: false // Allows self-hosted SPAs
  }));

  // CORS
  app.use(cors({
    origin: config.APP_ORIGIN,
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id']
  }));

  // Body and cookie parsing
  app.use(express.json({ limit: '32kb' }));
  app.use(express.urlencoded({ extended: true, limit: '32kb' }));
  app.use(cookieParser());

  // General rate limiter
  app.use(generalApiLimiter);

  // Health checks
  app.use('/health', healthRoutes);
  app.get('/ready', HealthController.getReady);

  // API v1
  app.use('/api/v1', apiRouter);

  // 404 handler
  app.use((req, res, next) => {
    next(AppError.notFound(`Endpoint ${req.method} ${req.originalUrl} not found`));
  });

  // Centralized error handler
  app.use(errorHandler);

  return app;
}
