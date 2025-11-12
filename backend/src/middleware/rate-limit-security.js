// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - Advanced Rate Limiting (A04)                          ║
// ║              Token Bucket, Brute Force Protection, Distributed Limiting  ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { redis } from '../services/redis.js';

/**
 * Token Bucket Algorithm для Rate Limiting
 */
class TokenBucket {
  constructor(capacity, refillRate) {
    this.capacity = capacity; // Максимум токенов
    this.refillRate = refillRate; // Токенов в секунду
    this.redis = redis;
  }

  /**
   * Try to consume tokens
   */
  async consume(key, tokens = 1) {
    if (!this.redis || !this.redis.isReady) {
      // Fail open - allow request if Redis unavailable
      return { allowed: true, remainingTokens: this.capacity };
    }

    const bucketKey = `ratelimit:${key}`;

    // Lua script для atomic операции
    const luaScript = `
      local bucket_key = KEYS[1]
      local capacity = tonumber(ARGV[1])
      local refill_rate = tonumber(ARGV[2])
      local tokens_requested = tonumber(ARGV[3])
      local now = tonumber(ARGV[4])
      
      -- Get current bucket state
      local bucket = redis.call('HMGET', bucket_key, 'tokens', 'last_refill')
      local tokens = tonumber(bucket[1]) or capacity
      local last_refill = tonumber(bucket[2]) or now
      
      -- Refill tokens based on time passed
      local time_passed = now - last_refill
      local tokens_to_add = time_passed * refill_rate
      tokens = math.min(capacity, tokens + tokens_to_add)
      
      -- Try to consume tokens
      if tokens >= tokens_requested then
        tokens = tokens - tokens_requested
        
        -- Update bucket
        redis.call('HMSET', bucket_key, 'tokens', tokens, 'last_refill', now)
        redis.call('EXPIRE', bucket_key, 3600) -- 1 hour TTL
        
        return {1, tokens} -- Success
      else
        return {0, tokens} -- Rate limit exceeded
      end
    `;

    try {
      const now = Date.now() / 1000;
      const result = await this.redis.eval(
        luaScript,
        1,
        bucketKey,
        this.capacity.toString(),
        this.refillRate.toString(),
        tokens.toString(),
        now.toString()
      );

      return {
        allowed: result[0] === 1,
        remainingTokens: result[1] || 0
      };
    } catch (error) {
      console.error('[TOKEN BUCKET ERROR]', error);
      // Fail open
      return { allowed: true, remainingTokens: this.capacity };
    }
  }
}

/**
 * Rate limiting middleware
 */
export function rateLimit(options = {}) {
  const {
    capacity = 100, // Max requests
    refillRate = 1, // Per second
    keyGenerator = (req) => req.ip || 'unknown',
    message = 'Too many requests, please try again later',
    statusCode = 429
  } = options;

  const bucket = new TokenBucket(capacity, refillRate);

  return async (req, res, next) => {
    try {
      const key = keyGenerator(req);
      const result = await bucket.consume(key);

      // Add rate limit headers
      res.set('X-RateLimit-Limit', capacity.toString());
      res.set('X-RateLimit-Remaining', Math.floor(result.remainingTokens).toString());
      res.set('X-RateLimit-Reset', (Date.now() + 1000).toString());

      if (!result.allowed) {
        return res.status(statusCode).json({
          success: false,
          error: message,
          code: 'RATE_LIMIT_EXCEEDED',
          retryAfter: Math.ceil((1 - result.remainingTokens) / refillRate)
        });
      }

      next();
    } catch (error) {
      console.error('[RATE LIMIT ERROR]', error);
      next(); // Fail open - allow request on error
    }
  };
}

/**
 * Brute force protection для login
 */
export class BruteForceProtection {
  constructor() {
    this.redis = redis;
    this.maxAttempts = 5;
    this.lockoutDuration = 900; // 15 minutes
  }

  /**
   * Record failed login attempt
   */
  async recordFailedAttempt(identifier) {
    if (!this.redis || !this.redis.isReady) {
      return { locked: false, attempts: 0, remainingAttempts: this.maxAttempts };
    }

    const key = `bruteforce:${identifier}`;

    try {
      const attempts = await this.redis.incr(key);
      if (attempts === 1) {
        // Set expiration on first attempt
        await this.redis.expire(key, this.lockoutDuration);
      }

      if (attempts >= this.maxAttempts) {
        // Lock account
        await this.redis.setEx(`locked:${identifier}`, this.lockoutDuration, '1');

        console.warn(`[BRUTE FORCE] Account locked: ${identifier}`);

        return {
          locked: true,
          attempts,
          remainingTime: this.lockoutDuration
        };
      }

      return {
        locked: false,
        attempts,
        remainingAttempts: this.maxAttempts - attempts
      };
    } catch (error) {
      console.error('[BRUTE FORCE ERROR]', error);
      return { locked: false, attempts: 0, remainingAttempts: this.maxAttempts };
    }
  }

  /**
   * Check if account is locked
   */
  async isLocked(identifier) {
    if (!this.redis || !this.redis.isReady) {
      return { locked: false };
    }

    try {
      const locked = await this.redis.get(`locked:${identifier}`);

      if (locked) {
        const ttl = await this.redis.ttl(`locked:${identifier}`);
        return {
          locked: true,
          remainingTime: ttl
        };
      }

      return { locked: false };
    } catch (error) {
      console.error('[BRUTE FORCE CHECK ERROR]', error);
      return { locked: false };
    }
  }

  /**
   * Reset attempts on successful login
   */
  async resetAttempts(identifier) {
    if (!this.redis || !this.redis.isReady) {
      return;
    }

    try {
      await this.redis.del(`bruteforce:${identifier}`);
      await this.redis.del(`locked:${identifier}`);
    } catch (error) {
      console.error('[BRUTE FORCE RESET ERROR]', error);
    }
  }
}

/**
 * Distributed Rate Limiter для микросервисов
 */
export class DistributedRateLimiter {
  constructor() {
    this.redis = redis;
  }

  /**
   * Sliding Window Counter
   */
  async checkLimit(key, limit, windowSizeSeconds) {
    if (!this.redis || !this.redis.isReady) {
      return { allowed: true, remaining: limit };
    }

    const now = Date.now();
    const windowStart = now - (windowSizeSeconds * 1000);

    const luaScript = `
      local key = KEYS[1]
      local limit = tonumber(ARGV[1])
      local window_start = tonumber(ARGV[2])
      local now = tonumber(ARGV[3])
      
      -- Remove old entries
      redis.call('ZREMRANGEBYSCORE', key, '-inf', window_start)
      
      -- Count current requests
      local current = redis.call('ZCARD', key)
      
      if current < limit then
        -- Add new request
        redis.call('ZADD', key, now, now)
        redis.call('EXPIRE', key, ${windowSizeSeconds})
        return {1, limit - current - 1}
      else
        return {0, 0}
      end
    `;

    try {
      const result = await this.redis.eval(
        luaScript,
        1,
        `ratelimit:sliding:${key}`,
        limit.toString(),
        windowStart.toString(),
        now.toString()
      );

      return {
        allowed: result[0] === 1,
        remaining: result[1] || 0
      };
    } catch (error) {
      console.error('[SLIDING WINDOW ERROR]', error);
      return { allowed: true, remaining: limit };
    }
  }
}

export const bruteForceProtection = new BruteForceProtection();

