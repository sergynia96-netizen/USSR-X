// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              Cache Middleware для Express Responses                         ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import cache from '../services/multi-level-cache.js';
import { createHash } from 'crypto';

/**
 * Response caching middleware
 */
export function cacheMiddleware(ttl = 60) {
  return async (req, res, next) => {
    // Only cache GET requests
    if (req.method !== 'GET') {
      return next();
    }

    // Skip cache for authenticated requests with user-specific data
    if (req.user && req.path.includes('/me')) {
      return next();
    }

    // Generate cache key from URL + query params
    const cacheKey = `http:${req.originalUrl}`;

    try {
      // Check cache
      const cached = await cache.get(cacheKey);

      if (cached) {
        if (process.env.NODE_ENV === 'development') {
          console.log(`[CACHE HIT] ${req.originalUrl}`);
        }
        res.set('X-Cache', 'HIT');
        return res.json(cached);
      }

      // Cache miss - intercept response
      const originalJson = res.json.bind(res);

      res.json = function(body) {
        // Cache successful responses only
        if (res.statusCode === 200) {
          cache.set(cacheKey, body, ttl).catch(console.error);
        }

        res.set('X-Cache', 'MISS');
        return originalJson(body);
      };

      next();
    } catch (error) {
      console.error('[CACHE MIDDLEWARE ERROR]', error);
      next();
    }
  };
}

/**
 * Cache middleware with custom key generator
 */
export function cacheMiddlewareCustom(keyGenerator, ttl = 60) {
  return async (req, res, next) => {
    if (req.method !== 'GET') {
      return next();
    }

    const cacheKey = keyGenerator(req);

    try {
      const cached = await cache.get(cacheKey);

      if (cached) {
        res.set('X-Cache', 'HIT');
        return res.json(cached);
      }

      const originalJson = res.json.bind(res);

      res.json = function(body) {
        if (res.statusCode === 200) {
          cache.set(cacheKey, body, ttl).catch(console.error);
        }

        res.set('X-Cache', 'MISS');
        return originalJson(body);
      };

      next();
    } catch (error) {
      console.error('[CACHE MIDDLEWARE ERROR]', error);
      next();
    }
  };
}

