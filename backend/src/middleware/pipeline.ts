// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - API GATEWAY REQUEST PIPELINE                         ║
// ║              Unified routing, auth, rate limiting для 100K req/sec          ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import express, { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import morgan from 'morgan';
import { v4 as uuidv4 } from 'uuid';
import { authenticateJWT } from './auth.js';
import { validateRequestSchema } from './validation.js';
import { formatResponse, errorHandler } from './response.js';
import { redisRateLimitMiddleware } from './redis-rate-limit.js';

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      id?: string;
      startTime?: number;
      user?: {
        id: string;
        username: string;
        email?: string;
      };
    }
  }
}

/**
 * Setup unified API Gateway request pipeline
 * 
 * Pipeline order:
 * 1. Request ID (for tracing)
 * 2. Security headers (Helmet)
 * 3. CORS
 * 4. Compression
 * 5. Request logging (Morgan)
 * 6. Body parsing
 * 7. Rate limiting (Redis-based)
 * 8. JWT Authentication (optional)
 * 9. Request validation
 * 10. Response formatting
 * 11. Error handler (LAST)
 */
export function setupRequestPipeline(app: express.Application): void {
  // 1. Request ID (for tracing)
  app.use((req: Request, res: Response, next: NextFunction) => {
    req.id = uuidv4();
    req.startTime = Date.now();
    res.setHeader('X-Request-ID', req.id);
    next();
  });

  // 2. Security headers (Helmet)
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: ["'self'", process.env.FRONTEND_URL || 'http://localhost:5173'],
      },
    },
    hsts: {
      maxAge: 31536000, // 1 year
      includeSubDomains: true,
      preload: true,
    },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    crossOriginEmbedderPolicy: false, // Allow embedding
  }));

  // 3. CORS
  app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID', 'x-user-id'],
    exposedHeaders: ['X-Request-ID', 'X-RateLimit-Remaining', 'X-RateLimit-Limit'],
    maxAge: 86400, // 24 hours
  }));

  // 4. Compression
  app.use(compression({
    level: 6, // Balance speed vs compression
    threshold: 1024, // Only compress >1KB
    filter: (req: Request, res: Response) => {
      // Don't compress if client doesn't support it
      if (req.headers['x-no-compression']) {
        return false;
      }
      // Use compression filter
      return compression.filter(req, res);
    },
  }));

  // 5. Request logging (Morgan) - Enhanced with Request ID
  morgan.token('id', (req: Request) => req.id || '-');
  app.use(morgan(
    ':id :method :url :status :res[content-length] - :response-time ms',
    {
      skip: (req: Request) => {
        // Skip health checks and metrics in production
        return process.env.NODE_ENV === 'production' && 
               (req.path === '/health' || req.path === '/metrics');
      },
    }
  ));

  // 6. Body parsing
  app.use(express.json({ 
    limit: '10mb',
    verify: (req: Request, res: Response, buf: Buffer) => {
      // Store raw body for signature verification if needed
      (req as any).rawBody = buf;
    },
  }));
  app.use(express.urlencoded({ 
    limit: '10mb', 
    extended: true 
  }));

  // 7. Rate limiting (Redis-based) - before routes
  app.use('/api/', redisRateLimitMiddleware());

  // 8. JWT Authentication (optional - only for protected routes)
  // Apply to /api/ routes but allow some public endpoints
  app.use('/api/', authenticateJWT);

  // 9. Request validation (schema validation)
  app.use('/api/', validateRequestSchema);

  // 10. Response formatting
  app.use(formatResponse);

  // Error handler (MUST BE LAST)
  app.use(errorHandler);
}
