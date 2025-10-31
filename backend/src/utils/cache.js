// Русский: Multi-Layer Caching Strategy
// Layer 1: Local in-memory cache (LRU)
// Layer 2: Redis distributed cache
// Layer 3: Database (last resort)

import { LRUCache } from 'lru-cache';
import { redis } from '../services/redis.js';

// Русский: Layer 1 - Local LRU Cache (in-process)
export class LocalCache {
  constructor(options = {}) {
    this.cache = new LRUCache({
      max: options.max || 1000, // Maximum 1000 items
      maxSize: options.maxSize || 100 * 1024 * 1024, // 100MB
      sizeCalculation: (value) => {
        return JSON.stringify(value).length;
      },
      ttl: options.ttl || 5 * 60 * 1000, // 5 minutes default
    });
  }

  get(key) {
    return this.cache.get(key);
  }

  set(key, value, ttl) {
    this.cache.set(key, value, { ttl });
  }

  delete(key) {
    this.cache.delete(key);
  }

  clear() {
    this.cache.clear();
  }

  getStats() {
    return {
      size: this.cache.size,
      calculatedSize: this.cache.calculatedSize,
    };
  }
}

// Русский: Layer 2 - Redis Distributed Cache
export class RedisCache {
  constructor(redisInstance = null) {
    this.redis = redisInstance || redis;
  }

  async get(key) {
    try {
      const value = await this.redis.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('[RedisCache] Error getting key:', key, error);
      return null;
    }
  }

  async set(key, value, ttl = 900) {
    try {
      await this.redis.setEx(key, ttl, JSON.stringify(value));
    } catch (error) {
      console.error('[RedisCache] Error setting key:', key, error);
    }
  }

  async delete(key) {
    try {
      await this.redis.del(key);
    } catch (error) {
      console.error('[RedisCache] Error deleting key:', key, error);
    }
  }

  async deletePattern(pattern) {
    try {
      const keys = await this.redis.keys(pattern);
      if (keys.length > 0) {
        await this.redis.del(keys);
      }
    } catch (error) {
      console.error('[RedisCache] Error deleting pattern:', pattern, error);
    }
  }
}

// Русский: Multi-Layer Cache Manager
export class MultiLayerCache {
  constructor(redis) {
    this.localCache = new LocalCache({
      max: 1000,
      maxSize: 100 * 1024 * 1024, // 100MB
      ttl: 5 * 60 * 1000, // 5 minutes
    });
    this.redisCache = new RedisCache(redis);
  }

  /**
   * Get value from cache (checks local first, then Redis)
   */
  async get(key) {
    // Layer 1: Check local cache
    const localValue = this.localCache.get(key);
    if (localValue !== undefined) {
      console.log(`[Cache HIT] Local: ${key}`);
      return localValue;
    }

    // Layer 2: Check Redis
    const redisValue = await this.redisCache.get(key);
    if (redisValue !== null) {
      console.log(`[Cache HIT] Redis: ${key}`);
      // Populate local cache
      this.localCache.set(key, redisValue);
      return redisValue;
    }

    console.log(`[Cache MISS] ${key}`);
    return null;
  }

  /**
   * Set value in both caches
   */
  async set(key, value, options = {}) {
    const localTTL = options.localTTL || 5 * 60 * 1000; // 5 minutes
    const redisTTL = options.redisTTL || 900; // 15 minutes

    // Set in both layers
    this.localCache.set(key, value, localTTL);
    await this.redisCache.set(key, value, redisTTL);
  }

  /**
   * Delete from both caches
   */
  async delete(key) {
    this.localCache.delete(key);
    await this.redisCache.delete(key);
  }

  /**
   * Delete pattern from Redis (and clear local cache)
   */
  async deletePattern(pattern) {
    this.localCache.clear(); // Clear entire local cache for safety
    await this.redisCache.deletePattern(pattern);
  }

  /**
   * Wrap a function with caching
   */
  async wrap(key, fn, options = {}) {
    // Check cache first
    const cached = await this.get(key);
    if (cached !== null) {
      return cached;
    }

    // Execute function and cache result
    const result = await fn();
    await this.set(key, result, options);
    return result;
  }

  getStats() {
    return {
      local: this.localCache.getStats(),
    };
  }
}

// Русский: Cache key generators
export const CacheKeys = {
  user: (userId) => `user:${userId}`,
  userProfile: (userId) => `user:profile:${userId}`,
  post: (postId) => `post:${postId}`,
  posts: (userId, page = 1) => `posts:${userId}:${page}`,
  postsAdvanced: (page, limit, sort, order, search) => 
    `posts:advanced:${page}:${limit}:${sort}:${order}:${search || 'none'}`,
  feed: (userId, page = 1) => `feed:${userId}:${page}`,
  trending: (period = '7d') => `trending:posts:${period}`,
  search: (query, type, page) => `search:${type}:${query}:${page}`,
  recommendations: (userId) => `recommendations:${userId}`,
  analytics: () => `analytics:dashboard`,
  community: (communityId) => `community:${communityId}`,
  communityPosts: (communityId, page = 1) => `community:${communityId}:posts:${page}`,
};

// Русский: Cache TTL configurations (в секундах)
export const CacheTTL = {
  user: 900, // 15 minutes
  post: 300, // 5 minutes
  postsAdvanced: 300, // 5 minutes
  feed: 60, // 1 minute
  trending: 1800, // 30 minutes
  search: 600, // 10 minutes
  recommendations: 3600, // 1 hour
  analytics: 3600, // 1 hour
  community: 600, // 10 minutes
  export: 300, // 5 minutes (for export results)
};

// Русский: Global cache instance (будет инициализирован)
export let cache;

export function initializeCache(redis) {
  cache = new MultiLayerCache(redis);
  console.log('✅ Multi-Layer Cache initialized');
  return cache;
}

