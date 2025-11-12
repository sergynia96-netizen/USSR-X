// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - API GATEWAY REQUEST PIPELINE                         ║
// ║              Unified routing, auth, rate limiting для 100K req/sec          ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { v4 as uuidv4 } from 'uuid';
import { authenticateJWT } from './auth.js';
import { validateRequestSchema } from './validation.js';
import { formatResponse, errorHandler } from './response.js';
import { redisRateLimitMiddleware } from './redis-rate-limit.js';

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
export function setupRequestPipeline(app) {
  // 1. Request ID (for tracing)
  app.use((req, res, next) => {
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

  // 3. CORS (обновленные настройки)
  app.use(cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }));
  
  // Дополнительные CORS headers для предварительных запросов (OPTIONS)
  app.options('*', cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }));

  // 4. Cookie Parser (для httpOnly cookies)
  app.use(cookieParser());

  // 5. Compression
  app.use(compression({
    level: 6, // Balance speed vs compression
    threshold: 1024, // Only compress >1KB
    filter: (req, res) => {
      // Don't compress if client doesn't support it
      if (req.headers['x-no-compression']) {
        return false;
      }
      // Use compression filter
      return compression.filter(req, res);
    },
  }));

  // 6. Request logging (Morgan) - Enhanced with Request ID
  morgan.token('id', (req) => req.id || '-');
  app.use(morgan(
    ':id :method :url :status :res[content-length] - :response-time ms',
    {
      skip: (req) => {
        // Skip health checks and metrics in production
        return process.env.NODE_ENV === 'production' && 
               (req.path === '/health' || req.path === '/metrics');
      },
    }
  ));

  // 7. Body parsing
  app.use(express.json({ 
    limit: '10mb',
    verify: (req, res, buf) => {
      // Store raw body for signature verification if needed
      req.rawBody = buf;
    },
  }));
  app.use(express.urlencoded({ 
    limit: '10mb', 
    extended: true 
  }));

  // 8. Rate limiting (Redis-based) - before routes
  app.use('/api/', redisRateLimitMiddleware());

  // 9. JWT Authentication (optional - only for protected routes)
  app.use('/api/', authenticateJWT);

  // 10. Request validation (schema validation)
  app.use('/api/', validateRequestSchema);

  // 11. Response formatting - for all routes
  app.use(formatResponse);

  // Error handler (MUST BE LAST)
  app.use(errorHandler);
}
