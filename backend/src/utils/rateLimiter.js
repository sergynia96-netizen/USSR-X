// Русский: Advanced Rate Limiting с Token Bucket Algorithm
// Поддержка разных tier'ов пользователей (free, premium, enterprise)

import { redis } from '../services/redis.js';

// Русский: Конфигурация лимитов для разных tier'ов
export const RATE_LIMITS = {
  free: {
    'POST /api/posts': { tokens: 10, refillRate: 1, window: 3600 }, // 10 posts/hour
    'POST /api/comments': { tokens: 50, refillRate: 5, window: 3600 }, // 50 comments/hour
    'POST /api/messages': { tokens: 100, refillRate: 10, window: 60 }, // 100 msgs/min
    'POST /api/posts/:id/like': { tokens: 200, refillRate: 20, window: 60 }, // 200 likes/min
    'GET /api/posts': { tokens: 1000, refillRate: 100, window: 60 }, // 1000 reads/min
    'GET /api/users/:id': { tokens: 500, refillRate: 50, window: 60 }, // 500 reads/min
  },
  premium: {
    'POST /api/posts': { tokens: 100, refillRate: 10, window: 3600 },
    'POST /api/comments': { tokens: 500, refillRate: 50, window: 3600 },
    'POST /api/messages': { tokens: 1000, refillRate: 100, window: 60 },
    'POST /api/posts/:id/like': { tokens: 2000, refillRate: 200, window: 60 },
    'GET /api/posts': { tokens: 10000, refillRate: 1000, window: 60 },
    'GET /api/users/:id': { tokens: 5000, refillRate: 500, window: 60 },
  },
  enterprise: {
    'POST /api/posts': { tokens: 1000, refillRate: 100, window: 3600 },
    'POST /api/comments': { tokens: 5000, refillRate: 500, window: 3600 },
    'POST /api/messages': { tokens: 10000, refillRate: 1000, window: 60 },
    'POST /api/posts/:id/like': { tokens: 20000, refillRate: 2000, window: 60 },
    'GET /api/posts': { tokens: 100000, refillRate: 10000, window: 60 },
    'GET /api/users/:id': { tokens: 50000, refillRate: 5000, window: 60 },
  },
};

// Русский: Token Bucket Rate Limiter
export class TokenBucketRateLimiter {
  constructor(redisInstance = null) {
    this.redis = redisInstance || redis;
  }

  /**
   * Проверяет rate limit для пользователя
   * @param {string} userId - ID пользователя
   * @param {string} tier - Tier пользователя (free, premium, enterprise)
   * @param {string} endpoint - Endpoint (method + path)
   * @returns {Promise<{allowed: boolean, remainingTokens: number, resetTime: number}>}
   */
  async checkLimit(userId, tier, endpoint) {
    const limits = RATE_LIMITS[tier];
    if (!limits || !limits[endpoint]) {
      // No limit configured, allow by default
      return { allowed: true, remainingTokens: Infinity, resetTime: null };
    }

    const config = limits[endpoint];
    const key = `rate_limit:${userId}:${endpoint}`;
    
    try {
      // Get current bucket state
      const data = await this.redis.get(key);
      const now = Date.now();
      
      let tokens, lastRefillTime;
      
      if (data) {
        const parsed = JSON.parse(data);
        tokens = parsed.tokens;
        lastRefillTime = parsed.lastRefillTime;
        
        // Refill tokens based on elapsed time
        const elapsedSeconds = (now - lastRefillTime) / 1000;
        const tokensToAdd = Math.floor(elapsedSeconds * config.refillRate);
        tokens = Math.min(config.tokens, tokens + tokensToAdd);
        lastRefillTime = now;
      } else {
        // Initialize bucket
        tokens = config.tokens;
        lastRefillTime = now;
      }
      
      // Check if request can proceed
      if (tokens >= 1) {
        tokens -= 1;
        
        // Save updated state
        await this.redis.setEx(
          key,
          config.window,
          JSON.stringify({ tokens, lastRefillTime })
        );
        
        return {
          allowed: true,
          remainingTokens: tokens,
          resetTime: lastRefillTime + (config.window * 1000),
        };
      } else {
        return {
          allowed: false,
          remainingTokens: 0,
          resetTime: lastRefillTime + (config.window * 1000),
        };
      }
    } catch (error) {
      console.error('[RateLimiter] Error checking limit:', error);
      // On error, allow request (fail open)
      return { allowed: true, remainingTokens: Infinity, resetTime: null };
    }
  }

  /**
   * Express middleware для rate limiting
   */
  middleware() {
    return async (req, res, next) => {
      // Skip if no user (public endpoints)
      if (!req.user || !req.user.id) {
        return next();
      }

      const userId = req.user.id;
      const tier = req.user.tier || 'free';
      const endpoint = `${req.method} ${req.route?.path || req.path}`;

      const result = await this.checkLimit(userId, tier, endpoint);

      // Add rate limit headers
      res.setHeader('X-RateLimit-Remaining', result.remainingTokens);
      if (result.resetTime) {
        res.setHeader('X-RateLimit-Reset', new Date(result.resetTime).toISOString());
      }

      if (!result.allowed) {
        return res.status(429).json({
          error: 'Rate limit exceeded',
          message: `You have exceeded the rate limit for this endpoint. Please upgrade your tier or wait.`,
          resetTime: result.resetTime,
          tier,
        });
      }

      next();
    };
  }
}

// Русский: Инстанс rate limiter (будет инициализирован с Redis client)
export let rateLimiter;

export function initializeRateLimiter(redisInstance = null) {
  rateLimiter = new TokenBucketRateLimiter(redisInstance);
  console.log('✅ Token Bucket Rate Limiter initialized');
  return rateLimiter;
}

