// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - REDIS MONITORING & METRICS                            ║
// ║              Performance tracking для 1M users                               ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { redis } from './redis.js';

// ====== METRICS TRACKING ======
const metrics = {
  getOps: 0,
  setOps: 0,
  pubsubMessages: 0,
  latencies: [],
  hits: 0,
  misses: 0,
};

// ====== PERFORMANCE TRACKING ======
/**
 * Track operation latency
 * @param {string} operation
 * @param {number} startTime
 */
export function trackOperation(operation, startTime) {
  const duration = Date.now() - startTime;
  metrics.latencies.push(duration);

  // Keep only last 1000 measurements
  if (metrics.latencies.length > 1000) {
    metrics.latencies = metrics.latencies.slice(-1000);
  }

  if (operation === 'GET') {
    metrics.getOps++;
  } else if (operation === 'SET') {
    metrics.setOps++;
  }
}

/**
 * Track cache hit
 */
export function trackCacheHit() {
  metrics.hits++;
}

/**
 * Track cache miss
 */
export function trackCacheMiss() {
  metrics.misses++;
}

/**
 * Track Pub/Sub message
 */
export function trackPubSubMessage() {
  metrics.pubsubMessages++;
}

// ====== METRICS RETRIEVAL ======
/**
 * Get performance metrics
 * @returns {Object}
 */
export function getMetrics() {
  const latencies = metrics.latencies.sort((a, b) => a - b);
  const count = latencies.length;

  let p50 = 0;
  let p95 = 0;
  let p99 = 0;
  let avg = 0;

  if (count > 0) {
    p50 = latencies[Math.floor(count * 0.5)];
    p95 = latencies[Math.floor(count * 0.95)];
    p99 = latencies[Math.floor(count * 0.99)];
    avg = latencies.reduce((a, b) => a + b, 0) / count;
  }

  const totalRequests = metrics.hits + metrics.misses;
  const hitRate = totalRequests > 0 ? (metrics.hits / totalRequests) * 100 : 0;

  return {
    operations: {
      get: metrics.getOps,
      set: metrics.setOps,
      pubsub: metrics.pubsubMessages,
    },
    latency: {
      avg: `${avg.toFixed(2)}ms`,
      p50: `${p50}ms`,
      p95: `${p95}ms`,
      p99: `${p99}ms`,
    },
    cache: {
      hits: metrics.hits,
      misses: metrics.misses,
      hitRate: `${hitRate.toFixed(2)}%`,
    },
  };
}

// ====== REDIS INFO ======
/**
 * Get Redis server information
 * @returns {Promise<Object>}
 */
export async function getRedisInfo() {
  try {
    const info = await redis.info('server');
    const memory = await redis.info('memory');
    const stats = await redis.info('stats');
    const clients = await redis.info('clients');

    const parseInfo = (data) => {
      const lines = data.split('\r\n');
      const parsed = {};
      lines.forEach(line => {
        const [key, value] = line.split(':');
        if (key && value) {
          parsed[key] = value;
        }
      });
      return parsed;
    };

    return {
      server: parseInfo(info),
      memory: parseInfo(memory),
      stats: parseInfo(stats),
      clients: parseInfo(clients),
    };
  } catch (error) {
    console.error('❌ Get Redis info error:', error);
    return null;
  }
}

// ====== HEALTH CHECK ======
/**
 * Comprehensive Redis health check
 * @returns {Promise<Object>}
 */
export async function redisHealthCheck() {
  try {
    const start = Date.now();
    await redis.ping();
    const latency = Date.now() - start;

    const memory = await redis.info('memory');
    const memoryLines = memory.split('\r\n');
    let usedMemory = '0';
    
    memoryLines.forEach(line => {
      if (line.startsWith('used_memory_human:')) {
        usedMemory = line.split(':')[1];
      }
    });

    const metrics = getMetrics();

    return {
      status: 'healthy',
      latency: `${latency}ms`,
      memory: usedMemory,
      metrics,
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString(),
    };
  }
}

// ====== RESET METRICS ======
/**
 * Reset all metrics
 */
export function resetMetrics() {
  metrics.getOps = 0;
  metrics.setOps = 0;
  metrics.pubsubMessages = 0;
  metrics.latencies = [];
  metrics.hits = 0;
  metrics.misses = 0;
  console.log('✅ Metrics reset');
}

export default {
  trackOperation,
  trackCacheHit,
  trackCacheMiss,
  trackPubSubMessage,
  getMetrics,
  getRedisInfo,
  redisHealthCheck,
  resetMetrics,
};
