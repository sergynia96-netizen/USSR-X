// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - REDIS RATE LIMIT MIDDLEWARE                           ║
// ║              Express middleware для rate limiting                          ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { checkRateLimit } from '../services/redis-rate-limit.js';

/**
 * Rate limit middleware
 * Checks rate limit for authenticated users
 */
export function redisRateLimitMiddleware() {
  return async (req, res, next) => {
    // Skip rate limiting for health and metrics endpoints
    if (req.path === '/health' || req.path === '/metrics') {
      return next();
    }

    // For unauthenticated requests, use IP-based rate limiting
    // For authenticated requests, use user-based rate limiting
    const identifier = req.user?.id || req.ip;
    const tier = req.user?.tier || 'free';
    const method = req.method;
    const path = req.route?.path || req.path;

    try {
      // Use IP-based rate limiting for unauthenticated, user-based for authenticated
      const key = identifier;
      const result = await checkRateLimit(key, tier, method, path);

      // Add rate limit headers
      res.setHeader('X-RateLimit-Remaining', result.remaining);
      if (result.retryAfter) {
        res.setHeader('X-RateLimit-Retry-After', result.retryAfter);
        res.setHeader('X-RateLimit-Reset', new Date(Date.now() + result.retryAfter * 1000).toISOString());
      }

      if (!result.allowed) {
        return res.status(429).json({
          success: false,
          error: 'Rate limit exceeded',
          message: `You have exceeded the rate limit for this endpoint. Please upgrade your tier or wait ${result.retryAfter} seconds.`,
          retryAfter: result.retryAfter,
          tier,
        });
      }

      next();
    } catch (error) {
      console.error('❌ Rate limit middleware error:', error);
      // Fail open on error
      next();
    }
  };
}

export default redisRateLimitMiddleware;
