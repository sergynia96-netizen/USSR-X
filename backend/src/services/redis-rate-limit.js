// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - REDIS RATE LIMITING                                  ║
// ║              Token bucket algorithm для 1M users                             ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { redis } from './redis.js';
import { redisRateLimitHits } from '../utils/metrics.js';

// ====== RATE LIMIT CONFIGURATION ======
/**
 * @typedef {Object} RateLimitConfig
 * @property {number} tokensPerInterval
 * @property {number} interval - in seconds
 */

const LIMITS = {
  // Free tier
  'free:POST:/api/posts': { tokensPerInterval: 10, interval: 3600 }, // 10 posts/hour
  'free:POST:/api/messages': { tokensPerInterval: 100, interval: 60 }, // 100 msgs/min
  'free:POST:/api/comments': { tokensPerInterval: 50, interval: 60 }, // 50 comments/min
  'free:GET:/api/search': { tokensPerInterval: 200, interval: 60 }, // 200 searches/min
  
  // Premium tier
  'premium:POST:/api/posts': { tokensPerInterval: 100, interval: 60 }, // 100 posts/min
  'premium:POST:/api/messages': { tokensPerInterval: 500, interval: 60 }, // 500 msgs/min
  'premium:POST:/api/comments': { tokensPerInterval: 200, interval: 60 }, // 200 comments/min
  'premium:GET:/api/search': { tokensPerInterval: 1000, interval: 60 }, // 1000 searches/min
  
  // Enterprise tier
  'enterprise:POST:/api/posts': { tokensPerInterval: 1000, interval: 60 }, // 1000 posts/min
  'enterprise:POST:/api/messages': { tokensPerInterval: 5000, interval: 60 }, // 5000 msgs/min
  'enterprise:POST:/api/comments': { tokensPerInterval: 2000, interval: 60 }, // 2000 comments/min
  'enterprise:GET:/api/search': { tokensPerInterval: 10000, interval: 60 }, // 10000 searches/min
};

// ====== KEY FORMAT ======
const RATE_LIMIT_KEY_PREFIX = 'ratelimit:';

/**
 * Check rate limit using token bucket algorithm
 * @param {string} userId
 * @param {string} tier - 'free' | 'premium' | 'enterprise'
 * @param {string} method - HTTP method
 * @param {string} path - API path
 * @returns {Promise<{allowed: boolean, remaining: number, retryAfter?: number}>}
 */
export async function checkRateLimit(userId, tier, method, path) {
  try {
    const key = `${tier}:${method}:${path}`;
    const config = LIMITS[key];

    if (!config) {
      // No rate limit for this endpoint
      return { allowed: true, remaining: -1 };
    }

    const rateLimitKey = `${RATE_LIMIT_KEY_PREFIX}${userId}:${key}`;
    const current = await redis.get(rateLimitKey);

    let tokens = current ? parseInt(current, 10) : config.tokensPerInterval;

    if (tokens > 0) {
      tokens--;
      await redis.setEx(rateLimitKey, config.interval, tokens.toString());

      // Track metrics
      try {
        redisRateLimitHits.inc({ tier, endpoint: key, result: 'allowed' });
      } catch (metricError) {
        // Ignore metric errors
      }

      return {
        allowed: true,
        remaining: tokens,
      };
    } else {
      // Out of tokens, get retry time
      const ttl = await redis.ttl(rateLimitKey);

      // Track metrics
      try {
        redisRateLimitHits.inc({ tier, endpoint: key, result: 'denied' });
      } catch (metricError) {
        // Ignore metric errors
      }

      return {
        allowed: false,
        remaining: 0,
        retryAfter: ttl > 0 ? ttl : config.interval,
      };
    }
  } catch (error) {
    console.error('❌ Rate limit check error:', error);
    // Fail open (allow request) on error
    return { allowed: true, remaining: -1 };
  }
}

/**
 * Get remaining tokens for a user/endpoint
 * @param {string} userId
 * @param {string} tier
 * @param {string} method
 * @param {string} path
 * @returns {Promise<number>}
 */
export async function getRemainingTokens(userId, tier, method, path) {
  try {
    const key = `${tier}:${method}:${path}`;
    const config = LIMITS[key];

    if (!config) return -1;

    const rateLimitKey = `${RATE_LIMIT_KEY_PREFIX}${userId}:${key}`;
    const current = await redis.get(rateLimitKey);

    return current ? parseInt(current, 10) : config.tokensPerInterval;
  } catch (error) {
    console.error('❌ Get remaining tokens error:', error);
    return -1;
  }
}

/**
 * Reset rate limit for a user/endpoint
 * @param {string} userId
 * @param {string} tier
 * @param {string} method
 * @param {string} path
 */
export async function resetRateLimit(userId, tier, method, path) {
  try {
    const key = `${tier}:${method}:${path}`;
    const rateLimitKey = `${RATE_LIMIT_KEY_PREFIX}${userId}:${key}`;
    await redis.del(rateLimitKey);
    return true;
  } catch (error) {
    console.error('❌ Reset rate limit error:', error);
    return false;
  }
}

/**
 * Get rate limit statistics
 * @returns {Object}
 */
export function getRateLimitConfig() {
  return LIMITS;
}

export default {
  checkRateLimit,
  getRemainingTokens,
  resetRateLimit,
  getRateLimitConfig,
};
