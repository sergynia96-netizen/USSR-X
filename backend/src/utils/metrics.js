// Русский: Prometheus Metrics для monitoring и alerting
import prometheus from 'prom-client';

// Русский: Создаем default registry
const register = new prometheus.Registry();

// Русский: Добавляем default metrics (CPU, memory, etc.)
prometheus.collectDefaultMetrics({ register });

// ============ HTTP Metrics ============

// HTTP request duration histogram
export const httpRequestDuration = new prometheus.Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.01, 0.05, 0.1, 0.5, 1, 2, 5], // 10ms, 50ms, 100ms, 500ms, 1s, 2s, 5s
  registers: [register],
});

// HTTP request counter
export const httpRequestTotal = new prometheus.Counter({
  name: 'http_requests_total',
  help: 'Total HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register],
});

// HTTP request size
export const httpRequestSize = new prometheus.Histogram({
  name: 'http_request_size_bytes',
  help: 'HTTP request size in bytes',
  labelNames: ['method', 'route'],
  buckets: [100, 1000, 10000, 100000, 1000000, 10000000], // 100B, 1KB, 10KB, 100KB, 1MB, 10MB
  registers: [register],
});

// HTTP response size
export const httpResponseSize = new prometheus.Histogram({
  name: 'http_response_size_bytes',
  help: 'HTTP response size in bytes',
  labelNames: ['method', 'route'],
  buckets: [100, 1000, 10000, 100000, 1000000, 10000000],
  registers: [register],
});

// ============ Database Metrics ============

// Database query duration
export const dbQueryDuration = new prometheus.Histogram({
  name: 'db_query_duration_seconds',
  help: 'Database query duration in seconds',
  labelNames: ['operation', 'table', 'shard'],
  buckets: [0.001, 0.01, 0.05, 0.1, 0.5, 1, 2], // 1ms, 10ms, 50ms, 100ms, 500ms, 1s, 2s
  registers: [register],
});

// Database query counter
export const dbQueryTotal = new prometheus.Counter({
  name: 'db_queries_total',
  help: 'Total database queries',
  labelNames: ['operation', 'table', 'shard', 'status'],
  registers: [register],
});

// Database connection pool
export const dbConnectionPoolSize = new prometheus.Gauge({
  name: 'db_connection_pool_size',
  help: 'Database connection pool size',
  labelNames: ['database'],
  registers: [register],
});

export const dbConnectionPoolActive = new prometheus.Gauge({
  name: 'db_connection_pool_active',
  help: 'Active database connections',
  labelNames: ['database'],
  registers: [register],
});

export const dbConnectionPoolIdle = new prometheus.Gauge({
  name: 'db_connection_pool_idle',
  help: 'Idle database connections',
  labelNames: ['database'],
  registers: [register],
});

// ============ Cache Metrics ============

// Cache hit rate
export const cacheHits = new prometheus.Counter({
  name: 'cache_hits_total',
  help: 'Total cache hits',
  labelNames: ['cache_layer', 'key_prefix'],
  registers: [register],
});

export const cacheMisses = new prometheus.Counter({
  name: 'cache_misses_total',
  help: 'Total cache misses',
  labelNames: ['cache_layer', 'key_prefix'],
  registers: [register],
});

// ============ Redis Metrics ============

// Redis operations
export const redisOperations = new prometheus.Counter({
  name: 'redis_operations_total',
  help: 'Total Redis operations',
  labelNames: ['operation', 'status'],
  registers: [register],
});

export const redisOperationDuration = new prometheus.Histogram({
  name: 'redis_operation_duration_seconds',
  help: 'Redis operation duration in seconds',
  labelNames: ['operation'],
  buckets: [0.001, 0.005, 0.01, 0.05, 0.1, 0.5], // 1ms, 5ms, 10ms, 50ms, 100ms, 500ms
  registers: [register],
});

// Redis connection status
export const redisConnectionStatus = new prometheus.Gauge({
  name: 'redis_connection_status',
  help: 'Redis connection status (1 = connected, 0 = disconnected)',
  registers: [register],
});

// Redis memory usage
export const redisMemoryUsage = new prometheus.Gauge({
  name: 'redis_memory_usage_bytes',
  help: 'Redis memory usage in bytes',
  registers: [register],
});

// Pub/Sub messages
export const redisPubSubMessages = new prometheus.Counter({
  name: 'redis_pubsub_messages_total',
  help: 'Total Pub/Sub messages',
  labelNames: ['channel'],
  registers: [register],
});

// Session metrics
export const redisSessionsTotal = new prometheus.Gauge({
  name: 'redis_sessions_total',
  help: 'Total active sessions in Redis',
  registers: [register],
});

// Online users
export const redisOnlineUsers = new prometheus.Gauge({
  name: 'redis_online_users',
  help: 'Number of online users',
  registers: [register],
});

// Rate limit hits
export const redisRateLimitHits = new prometheus.Counter({
  name: 'redis_rate_limit_hits_total',
  help: 'Total rate limit checks',
  labelNames: ['tier', 'endpoint', 'result'], // result: allowed/denied
  registers: [register],
});

export const cacheSize = new prometheus.Gauge({
  name: 'cache_size_bytes',
  help: 'Cache size in bytes',
  labelNames: ['cache_layer'],
  registers: [register],
});

// ============ WebSocket Metrics ============

// Active WebSocket connections
export const wsConnections = new prometheus.Gauge({
  name: 'websocket_connections_active',
  help: 'Active WebSocket connections',
  registers: [register],
});

// WebSocket message counter
export const wsMessagesTotal = new prometheus.Counter({
  name: 'websocket_messages_total',
  help: 'Total WebSocket messages',
  labelNames: ['direction', 'event'],
  registers: [register],
});

// WebSocket message duration
export const wsMessageDuration = new prometheus.Histogram({
  name: 'websocket_message_duration_seconds',
  help: 'WebSocket message processing duration',
  labelNames: ['event'],
  buckets: [0.001, 0.01, 0.05, 0.1, 0.5, 1],
  registers: [register],
});

// ============ Circuit Breaker Metrics ============

// Circuit breaker state
export const circuitBreakerState = new prometheus.Gauge({
  name: 'circuit_breaker_state',
  help: 'Circuit breaker state (0=CLOSED, 1=HALF_OPEN, 2=OPEN)',
  labelNames: ['service'],
  registers: [register],
});

// Circuit breaker failures
export const circuitBreakerFailures = new prometheus.Counter({
  name: 'circuit_breaker_failures_total',
  help: 'Total circuit breaker failures',
  labelNames: ['service'],
  registers: [register],
});

// ============ Rate Limiter Metrics ============

// Rate limit hits
export const rateLimitHits = new prometheus.Counter({
  name: 'rate_limit_hits_total',
  help: 'Total rate limit hits',
  labelNames: ['endpoint', 'tier'],
  registers: [register],
});

// Rate limit remaining tokens
export const rateLimitRemaining = new prometheus.Gauge({
  name: 'rate_limit_remaining_tokens',
  help: 'Remaining rate limit tokens',
  labelNames: ['user_id', 'endpoint'],
  registers: [register],
});

// ============ Business Metrics ============

// User signups
export const userSignups = new prometheus.Counter({
  name: 'user_signups_total',
  help: 'Total user signups',
  registers: [register],
});

// User logins
export const userLogins = new prometheus.Counter({
  name: 'user_logins_total',
  help: 'Total user logins',
  registers: [register],
});

// Posts created
export const postsCreated = new prometheus.Counter({
  name: 'posts_created_total',
  help: 'Total posts created',
  registers: [register],
});

// Messages sent
export const messagesSent = new prometheus.Counter({
  name: 'messages_sent_total',
  help: 'Total messages sent',
  registers: [register],
});

// ============ Middleware ============

/**
 * Express middleware для трекинга HTTP метрик
 */
export function metricsMiddleware() {
  return (req, res, next) => {
    const start = Date.now();

    // Track request size
    const requestSize = parseInt(req.headers['content-length'] || '0', 10);
    if (!isNaN(requestSize) && requestSize > 0) {
      httpRequestSize.labels(req.method, req.route?.path || 'unknown').observe(requestSize);
    }

    // Track response
    res.on('finish', () => {
      const duration = (Date.now() - start) / 1000; // Convert to seconds
      const route = req.route?.path || 'unknown';
      const status = res.statusCode;

      // Record metrics
      httpRequestDuration.labels(req.method, route, status).observe(duration);
      httpRequestTotal.labels(req.method, route, status).inc();

      // Track response size
      const responseSize = parseInt(res.getHeader('content-length') || '0', 10);
      if (!isNaN(responseSize) && responseSize > 0) {
        httpResponseSize.labels(req.method, route).observe(responseSize);
      }
    });

    next();
  };
}

/**
 * Metrics endpoint handler
 */
export async function metricsHandler(req, res) {
  try {
    // Update Redis metrics before returning
    try {
      const { redisHealthCheck, analyzeMemoryUsage } = await import('../services/redis.js');
      const { getOnlineCount } = await import('../services/redis-online-status.js');
      const { getSessionStats } = await import('../services/redis-sessions.js');
      
      // Redis connection status
      const redisHealth = await redisHealthCheck();
      redisConnectionStatus.set(redisHealth.connected ? 1 : 0);
      
      // Redis memory
      const memory = await analyzeMemoryUsage();
      if (memory && memory.used) {
        // Parse memory string (e.g., "2.1G" -> bytes)
        const match = memory.used.match(/([\d.]+)([KMGT]?)/);
        if (match) {
          const value = parseFloat(match[1]);
          const unit = match[2] || '';
          let multiplier = 1;
          if (unit === 'K') multiplier = 1024;
          else if (unit === 'M') multiplier = 1024 * 1024;
          else if (unit === 'G') multiplier = 1024 * 1024 * 1024;
          else if (unit === 'T') multiplier = 1024 * 1024 * 1024 * 1024;
          redisMemoryUsage.set(value * multiplier);
        }
      }
      
      // Online users
      const onlineCount = await getOnlineCount();
      redisOnlineUsers.set(onlineCount);
      
      // Sessions
      const sessionStats = await getSessionStats();
      redisSessionsTotal.set(sessionStats.total);
    } catch (error) {
      console.warn('⚠️ Error updating Redis metrics:', error.message);
      // Continue even if Redis metrics fail
    }

    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  } catch (error) {
    res.status(500).send(error.message);
  }
}

export { register };

