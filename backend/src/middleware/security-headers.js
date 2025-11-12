// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - Security Headers Middleware (A05)                    ║
// ║              Helmet.js, CSP, HSTS, CORS, HPP Protection                     ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import helmet from 'helmet';
import cors from 'cors';
import hpp from 'hpp';
import { randomUUID } from 'crypto';
import { config } from '../config/environment.js';

/**
 * Security headers middleware
 */
export function securityHeaders() {
  return helmet({
    // Content Security Policy
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.ussrx.com"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.ussrx.com"],
        imgSrc: ["'self'", "data:", "https:", "blob:"],
        fontSrc: ["'self'", "https://cdn.ussrx.com"],
        connectSrc: ["'self'", "https://api.ussrx.com", "wss://ws.ussrx.com"],
        mediaSrc: ["'self'", "https://media.ussrx.com"],
        objectSrc: ["'none'"],
        frameSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        frameAncestors: ["'none'"],
        upgradeInsecureRequests: []
      }
    },

    // Strict-Transport-Security (HSTS)
    hsts: {
      maxAge: 31536000, // 1 year
      includeSubDomains: true,
      preload: true
    },

    // X-Frame-Options
    frameguard: {
      action: 'deny'
    },

    // X-Content-Type-Options
    noSniff: true,

    // Referrer-Policy
    referrerPolicy: {
      policy: 'strict-origin-when-cross-origin'
    },

    // Permissions-Policy
    permissionsPolicy: {
      features: {
        geolocation: ["'self'"],
        camera: ["'none'"],
        microphone: ["'none'"],
        payment: ["'none'"]
      }
    }
  });
}

/**
 * CORS configuration
 */
export function corsConfig() {
  const allowedOrigins = [
    'https://ussrx.com',
    'https://www.ussrx.com',
    ...(config.NODE_ENV === 'development' ? ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5177'] : [])
  ].filter(Boolean);

  return cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile apps, curl, etc.)
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    optionsSuccessStatus: 200,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-Request-ID'],
    exposedHeaders: ['X-RateLimit-Limit', 'X-RateLimit-Remaining', 'X-RateLimit-Reset', 'X-Request-ID']
  });
}

/**
 * HTTP Parameter Pollution (HPP) protection
 */
export function hppProtection() {
  return hpp({
    whitelist: ['sort', 'filter', 'tags'] // Allow duplicate parameters
  });
}

/**
 * Hide sensitive server information
 */
export function hideServerInfo(req, res, next) {
  res.removeHeader('X-Powered-By');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  next();
}

/**
 * Request ID для трейсинга
 */
export function requestId(req, res, next) {
  const id = randomUUID();
  req.id = id;
  res.setHeader('X-Request-ID', id);
  next();
}

/**
 * Security audit logging
 */
export function securityAuditLog(req, res, next) {
  const sensitiveRoutes = ['/api/auth/login', '/api/auth/register', '/api/admin'];

  if (sensitiveRoutes.some(route => req.path.startsWith(route))) {
    console.log('[SECURITY AUDIT]', {
      requestId: req.id,
      method: req.method,
      path: req.path,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
      timestamp: new Date().toISOString()
    });
  }

  next();
}

