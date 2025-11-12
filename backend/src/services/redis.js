// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - UNIFIED REDIS SERVICE                                 ║
// ║              Cache Layer + Pub/Sub для 1M Concurrent Users                   ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { createClient } from 'redis';
import { config } from '../config/environment.js';
import { redisOperations, redisOperationDuration, redisConnectionStatus } from '../utils/metrics.js';

// ====== REDIS CLIENTS ======
// Main client for commands
export let redis;
// Publisher client for Pub/Sub
export let redisPublisher;
// Subscriber client for Pub/Sub
export let redisSubscriber;

// ====== INITIALIZE REDIS ======
export async function initializeRedis() {
  try {
    // Main client
    redis = createClient({
      socket: {
        host: config.database.redis.host,
        port: config.database.redis.port,
        reconnectStrategy: (retries) => {
          if (retries > 10) {
            console.error('❌ Redis: Too many retries, giving up');
            return new Error('Too many retries');
          }
          return Math.min(retries * 100, 3000);
        },
      },
      password: config.database.redis.password || undefined,
      database: config.database.redis.db,
    });

    // Connection events with metrics
    redis.on('connect', () => {
      console.log('🔌 Redis: Connecting...');
    });

    redis.on('ready', () => {
      console.log('✅ Redis: Ready');
      // Update connection status metric
      try {
        redisConnectionStatus.set(1);
      } catch (error) {
        // Ignore metric errors during initialization
      }
    });

    redis.on('error', (err) => {
      // Graceful fallback: log error but don't crash
      if (err.message.includes('ECONNREFUSED') || err.message.includes('connect')) {
        console.warn('⚠️ Redis: Connection refused, some features may be unavailable');
      } else {
        console.error('❌ Redis Client Error:', err);
      }
      try {
        redisConnectionStatus.set(0);
      } catch (error) {
        // Ignore metric errors
      }
    });

    redis.on('end', () => {
      try {
        redisConnectionStatus.set(0);
      } catch (error) {
        // Ignore metric errors
      }
    });

    // Publisher client (for Pub/Sub)
    redisPublisher = redis.duplicate();
    
    // Subscriber client (for Pub/Sub)
    redisSubscriber = redis.duplicate();

    // Connect all clients
    await redis.connect();
    await redisPublisher.connect();
    await redisSubscriber.connect();

    console.log('✅ Redis: All clients connected');

    // Configure memory management (optional, may fail in Docker without config permissions)
    try {
      await configureMemory();
    } catch (memError) {
      console.warn('⚠️ Redis: Memory config failed (may need config permissions):', memError.message);
      // Continue without custom memory config (Docker compose sets it)
    }

    return { redis, redisPublisher, redisSubscriber };
  } catch (error) {
    console.error('❌ Redis initialization error:', error);
    // Graceful fallback: don't crash if Redis unavailable
    console.warn('⚠️ Redis: Service will operate in degraded mode without Redis');
    throw error;
  }
}

// ====== CONFIGURE MEMORY ======
async function configureMemory() {
  try {
    // Try to configure memory (may fail in Docker if config disabled)
    // Docker compose sets these via command line, so this is optional
    
    // Note: In production, memory settings are usually set via redis.conf or command line
    // This function provides a fallback for local development
    
    // Skip memory configuration if Redis requires auth and config is disabled
    // Docker compose already sets these via command line arguments
    if (!redis || !redis.isReady) {
      return;
    }
    
    const maxMemory = process.env.REDIS_MAX_MEMORY || '2gb'; // Default 2GB for Docker
    await redis.configSet('maxmemory', maxMemory);
    
    const policy = process.env.REDIS_MEMORY_POLICY || 'allkeys-lfu';
    await redis.configSet('maxmemory-policy', policy);
    
    await redis.configSet('lazyfree-lazy-user-del', 'yes');
    
    console.log(`✅ Redis: Memory configuration applied (${maxMemory}, ${policy})`);
  } catch (error) {
    // This is expected in Docker if config commands are disabled or auth is required
    if (error.message.includes('CONFIG') || error.message.includes('NOAUTH') || error.message.includes('not allowed')) {
      console.log('ℹ️ Redis: Memory config via command line (Docker) - skipping runtime config');
    } else {
      console.warn('⚠️ Redis: Could not configure memory:', error.message);
    }
  }
}

// ====== MEMORY ANALYSIS ======
export async function analyzeMemoryUsage() {
  try {
    const info = await redis.info('memory');
    const lines = info.split('\r\n');
    const memory = {};

    lines.forEach(line => {
      const [key, value] = line.split(':');
      if (key && value) {
        memory[key] = value;
      }
    });

    return {
      used: memory.used_memory_human || '0',
      peak: memory.used_memory_peak_human || '0',
      dataset: memory.used_memory_dataset_human || '0',
      overhead: memory.used_memory_overhead_human || '0',
      fragmentation: parseFloat(memory.mem_fragmentation_ratio || '1'),
      evictions: parseInt(memory.evicted_keys || '0', 10),
    };
  } catch (error) {
    console.error('❌ Memory analysis error:', error);
    return null;
  }
}

// ====== GRACEFUL SHUTDOWN ======
export async function closeRedis() {
  try {
    if (redisSubscriber) await redisSubscriber.quit();
    if (redisPublisher) await redisPublisher.quit();
    if (redis) await redis.quit();
    console.log('✅ Redis: All clients disconnected');
  } catch (error) {
    console.error('❌ Redis disconnect error:', error);
  }
}

// ====== HEALTH CHECK ======
export async function redisHealthCheck() {
  try {
    const start = Date.now();
    const result = await redis.ping();
    const latency = Date.now() - start;
    
    return {
      status: result === 'PONG' ? 'healthy' : 'unhealthy',
      latency: `${latency}ms`,
      connected: true,
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      latency: 'N/A',
      connected: false,
      error: error.message,
    };
  }
}

// ====== BATCH OPERATIONS ======
/**
 * Batch операции для оптимизации
 */
export async function batchGetCache(keys) {
  if (!redis || keys.length === 0) return [];

  try {
    const pipeline = redis.multi();
    keys.forEach(key => pipeline.get(key));
    const results = await pipeline.exec();

    return results.map(([err, value]) => {
      if (err) return null;
      try {
        return value ? JSON.parse(value) : null;
      } catch {
        return value;
      }
    });
  } catch (error) {
    console.error('❌ Batch get cache error:', error);
    return [];
  }
}

/**
 * Batch SET с TTL
 */
export async function batchSetCache(entries, ttl = 300) {
  if (!redis || entries.length === 0) return;

  try {
    const pipeline = redis.multi();
    entries.forEach(({ key, value }) => {
      const serialized = typeof value === 'string' ? value : JSON.stringify(value);
      pipeline.setEx(key, ttl, serialized);
    });
    await pipeline.exec();
  } catch (error) {
    console.error('❌ Batch set cache error:', error);
  }
}

/**
 * Leaky bucket rate limiting (более гибкий)
 */
export async function checkRateLimit(key, maxTokens = 60, refillRate = 1) {
  if (!redis) {
    return { allowed: true, remaining: maxTokens, resetIn: 0 };
  }

  try {
    const now = Date.now();
    const bucketKey = `ratelimit:${key}`;

    const bucket = await redis.get(bucketKey);
    let tokens, lastRefill;

    if (bucket) {
      const data = JSON.parse(bucket);
      tokens = data.tokens;
      lastRefill = data.lastRefill;

      // Пополняем токены
      const timePassed = (now - lastRefill) / 1000;
      const tokensToAdd = timePassed * refillRate;
      tokens = Math.min(maxTokens, tokens + tokensToAdd);
    } else {
      tokens = maxTokens;
      lastRefill = now;
    }

    if (tokens < 1) {
      return {
        allowed: false,
        remaining: 0,
        resetIn: Math.ceil((1 - tokens) / refillRate)
      };
    }

    // Потребляем токен
    tokens -= 1;

    await redis.setEx(
      bucketKey,
      Math.ceil(maxTokens / refillRate),
      JSON.stringify({ tokens, lastRefill: now })
    );

    return { allowed: true, remaining: Math.floor(tokens), resetIn: 0 };
  } catch (error) {
    console.error('❌ Rate limit check error:', error);
    // Fail-open: разрешаем запрос при ошибке
    return { allowed: true, remaining: maxTokens, resetIn: 0 };
  }
}

// ====== EXPORT ======
export default {
  initializeRedis,
  closeRedis,
  analyzeMemoryUsage,
  redisHealthCheck,
  batchGetCache,
  batchSetCache,
  checkRateLimit,
};
