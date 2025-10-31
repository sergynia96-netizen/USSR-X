# ⚡ USSR X Backend - Quick Cheatsheet

**Version**: 2.0.0 | **Target**: 1B+ users

---

## 🚀 Quick Start

```bash
# Install dependencies
cd backend && npm install

# Run sharded schema
psql -U ussrx_admin -d ussrx_db < database/schema-sharded.sql

# Start production server
node src/index-production.js

# Expected output:
✅ Multi-Layer Caching (Local + Redis)
✅ Circuit Breakers (PostgreSQL, Redis, MongoDB, MinIO)
✅ Token Bucket Rate Limiting (Free/Premium/Enterprise)
✅ Database Sharding (4 shards)
✅ Prometheus Metrics
```

---

## 📁 Key Files

| File | Purpose | Lines |
|------|---------|-------|
| `src/index-production.js` | Production entry point | 310 |
| `src/utils/circuitBreaker.js` | Circuit breaker pattern | 165 |
| `src/utils/rateLimiter.js` | Token bucket rate limiting | 195 |
| `src/utils/cache.js` | Multi-layer caching | 265 |
| `src/utils/sharding.js` | Database sharding | 215 |
| `src/utils/metrics.js` | Prometheus metrics | 235 |
| `database/schema-sharded.sql` | Sharded DB schema | 315 |
| `prometheus/alerts.yml` | Alert rules | 235 |
| `nginx/load-balancer.conf` | Nginx LB config | 275 |

---

## 🔧 Utilities API

### Circuit Breaker
```javascript
import { withCircuitBreaker, circuitBreakers } from './utils/circuitBreaker.js';

// Execute with circuit breaker
await withCircuitBreaker('postgres', async () => {
  return await pgPool.query('SELECT * FROM users LIMIT 10');
});

// Check state
const state = circuitBreakers.postgres.getState();
// { state: 'CLOSED', failureCount: 0, ... }
```

### Rate Limiter
```javascript
import { rateLimiter } from './utils/rateLimiter.js';

// Check limit
const result = await rateLimiter.checkLimit(userId, 'premium', 'POST /api/posts');
// { allowed: true, remainingTokens: 95, resetTime: ... }

// Middleware
app.use(rateLimiter.middleware());
```

### Multi-Layer Cache
```javascript
import { cache, CacheKeys, CacheTTL } from './utils/cache.js';

// Get from cache
const user = await cache.get(CacheKeys.user(userId));

// Set to cache
await cache.set(CacheKeys.user(userId), userData, {
  localTTL: 5 * 60 * 1000,    // 5 minutes local
  redisTTL: CacheTTL.user,    // 15 minutes Redis
});

// Wrap function with caching
const posts = await cache.wrap(CacheKeys.feed(userId, page), async () => {
  return await fetchPostsFromDB(userId, page);
}, { redisTTL: CacheTTL.feed });

// Delete from cache
await cache.delete(CacheKeys.user(userId));
```

### Sharding
```javascript
import { getUserShard, getShardedTable, queryBuilder } from './utils/sharding.js';

// Get shard ID
const shardId = getUserShard(userId, 4);  // 0-3

// Get sharded table name
const table = getShardedTable('users', userId, 4);
// 'users_shard_2'

// Build sharded query
const query = queryBuilder.selectFromShard('users', userId, 'WHERE id = $1', [userId]);
const result = await pgPool.query(query.text, query.values);
```

### Metrics
```javascript
import { httpRequestDuration, dbQueryDuration } from './utils/metrics.js';

// Record HTTP request
httpRequestDuration.labels('GET', '/api/posts', 200).observe(0.045);  // 45ms

// Record DB query
dbQueryDuration.labels('SELECT', 'posts', 'shard_0').observe(0.012);  // 12ms
```

---

## 🌐 HTTP Endpoints

### Health Checks
```bash
# Basic health
GET /health
# → { status: "ok", uptime: 12345, memory: {...} }

# Database health (with circuit breakers)
GET /health/db
# → { status: "ok", databases: { postgres: "connected", ... } }

# Circuit breaker status
GET /health/circuit-breakers
# → { circuitBreakers: { postgres: { state: "CLOSED", ... } } }
```

### Metrics
```bash
# Prometheus metrics
GET /metrics
# → http_request_duration_seconds{method="GET",route="/api/posts",status_code="200"} 0.045
```

---

## 🎯 Performance Targets

| Metric | Target | How to Achieve |
|--------|--------|----------------|
| API Latency (p99) | <100ms | Multi-layer cache + sharding |
| Throughput | 100K req/s | Load balancing + horizontal scaling |
| Uptime | 99.99% | Circuit breakers + health checks |
| Cost per req | $0.001 | Caching (90% reduction) |

---

## 🛡️ Circuit Breaker States

```
CLOSED (Normal)
  ↓ (5 failures)
OPEN (Failing - reject all requests)
  ↓ (after 60s timeout)
HALF_OPEN (Testing - allow 1 request)
  ↓ (2 successes)
CLOSED (Recovered)
```

---

## 🗄️ Database Sharding

### Phases
```
Initial:  4 shards  (0-50K users)
Growth:   16 shards (50K-500K users)
Scale:    64 shards (500K+ users)
```

### Sharded Tables
```sql
users_shard_0, users_shard_1, users_shard_2, users_shard_3
posts_2025_10_shard_0, posts_2025_10_shard_1, ...
comments_shard_0, comments_shard_1, ...
messages_shard_0, messages_shard_1, ...
```

### Get Shard
```javascript
function getUserShard(userId, totalShards = 4) {
  const hash = hashUserId(userId);
  return hash % totalShards;
}
```

---

## 💾 Caching Strategy

### Layer 1: Local (LRU)
- **Size**: 100MB per server
- **TTL**: 5 minutes
- **Hit Rate**: ~40%

### Layer 2: Redis
- **Size**: 64GB (1M users)
- **TTL**: 15-60 minutes
- **Hit Rate**: ~50%

### Layer 3: Database
- **Query Cache**: 5-10 minutes
- **Hit Rate**: ~10%

### Cache Keys
```javascript
user:${userId}
post:${postId}
feed:${userId}:${page}
trending:posts
```

---

## 🚦 Rate Limiting (Token Bucket)

### Free Tier
- 10 posts/hour
- 100 messages/min
- 1000 reads/min

### Premium Tier
- 100 posts/hour
- 1000 messages/min
- 10000 reads/min

### Enterprise Tier
- 1000 posts/hour
- 10000 messages/min
- 100000 reads/min

---

## 📊 Prometheus Metrics

### HTTP
- `http_request_duration_seconds` (histogram)
- `http_requests_total` (counter)

### Database
- `db_query_duration_seconds` (histogram)
- `db_connection_pool_active` (gauge)

### Cache
- `cache_hits_total` (counter)
- `cache_misses_total` (counter)

### WebSocket
- `websocket_connections_active` (gauge)
- `websocket_messages_total` (counter)

### Circuit Breakers
- `circuit_breaker_state` (gauge: 0=CLOSED, 1=HALF_OPEN, 2=OPEN)
- `circuit_breaker_failures_total` (counter)

---

## 🚨 Alert Rules (Prometheus)

### Critical (PagerDuty)
- High error rate (>1% for 5min)
- DB connection pool exhausted (>80% for 2min)
- Circuit breaker open (1min)

### Warning (Slack)
- High API latency (p99 >200ms for 5min)
- Slow DB queries (p95 >100ms for 5min)
- Low cache hit rate (<70% for 10min)

### Info (Email)
- Cache size growing (1h)
- High rate limit hits (>100/s for 5min)

---

## ⚖️ Nginx Load Balancer

### Upstream
```nginx
upstream ussrx_backend {
    least_conn;
    server backend1:3000;
    server backend2:3000;
    server backend3:3000;
    keepalive 64;
}

upstream ussrx_websocket {
    ip_hash;  # Sticky sessions
    server backend1:3000;
    server backend2:3000;
    server backend3:3000;
}
```

### Rate Limits
```nginx
limit_req zone=api_limit burst=50;      # API: 100 req/s
limit_req zone=auth_limit burst=20;     # Auth: 10 req/s
limit_req zone=upload_limit burst=10;   # Upload: 5 req/s
```

---

## 🧪 Load Testing

```bash
# Autocannon
autocannon -c 100 -d 30 -R 100 http://localhost:3000/api/posts

# Expected:
Latency (p50): <40ms
Latency (p95): <80ms
Latency (p99): <120ms
Throughput: 2.5K req/s (single instance)
```

---

## 🔐 Security

### JWT
- **Algorithm**: HS256
- **Access Token**: 1 hour
- **Refresh Token**: 7 days

### Password
- **Algorithm**: bcrypt
- **Salt Rounds**: 10
- **Min Length**: 8 chars

### Headers
- **HSTS**: max-age=31536000
- **CSP**: default-src 'self'
- **X-Frame-Options**: DENY

---

## 🚀 Deployment

### Docker Compose (Dev)
```bash
docker-compose up -d postgres redis mongodb minio
npm run dev
```

### Production (Kubernetes)
```yaml
replicas: 3
strategy: RollingUpdate
resources:
  requests: { cpu: "500m", memory: "512Mi" }
  limits: { cpu: "2000m", memory: "2Gi" }
livenessProbe: /health
readinessProbe: /health
```

---

## 💰 Cost Estimates

### Phase 1 (0-50K users)
- Backend: 3x t3.medium
- PostgreSQL: 4 shards
- Cost: ~$290/month

### Phase 2 (50K-500K users)
- Backend: 10x t3.large
- PostgreSQL: 16 shards
- Cost: ~$2,500/month

### Phase 3 (500K+ users)
- Backend: 50+ instances
- PostgreSQL: 64 shards
- Cost: ~$25,000/month

---

## 📚 Documentation

- `UNIFIED_BACKEND_ARCHITECTURE.md` (800+ lines) - Full architecture
- `SCALABLE_BACKEND_SUMMARY.md` (600+ lines) - Implementation summary
- `BACKEND_QUICK_CHEATSHEET.md` (this file) - Quick reference

---

## ✅ Pre-Launch Checklist

- [ ] Install dependencies (`npm install`)
- [ ] Run sharded schema
- [ ] Test circuit breakers
- [ ] Verify metrics endpoint
- [ ] Load test (100K req/s)
- [ ] Deploy Prometheus
- [ ] Configure Grafana
- [ ] Set up alerts
- [ ] Deploy Nginx LB
- [ ] Test health checks

---

**Товарищ, быстрый доступ к production backend!** ⚡🚀

*Cheatsheet for 1B+ users scalability*

