# 🚩 USSR X - Redis Unified Service Documentation

## 🎯 Overview

Unified Redis layer для 1M concurrent users с поддержкой:
- ✅ Session Management
- ✅ Online Status Tracking
- ✅ Post Cache (Hot Posts)
- ✅ Feed Cache
- ✅ Trending Data (Sorted Sets)
- ✅ Rate Limiting (Token Bucket)
- ✅ Pub/Sub (Real-time Events)
- ✅ WebSocket Integration
- ✅ Monitoring & Metrics

## 📦 Services

### 1. Redis Core (`services/redis.js`)
```javascript
import { initializeRedis, redis, redisPublisher, redisSubscriber } from './services/redis.js';

// Initialize (called in database.js)
await initializeRedis();

// Use clients
await redis.get('key');
await redisPublisher.publish('channel', 'message');
```

### 2. Session Management (`services/redis-sessions.js`)
```javascript
import * as SessionService from './services/redis-sessions.js';

// Create session
await SessionService.createSession(sessionId, {
  userId: 'user-123',
  username: 'username',
  tier: 'premium',
});

// Get session
const session = await SessionService.getSession(sessionId);

// Refresh session
await SessionService.refreshSession(sessionId);

// Delete session
await SessionService.deleteSession(sessionId);
```

### 3. Online Status (`services/redis-online-status.js`)
```javascript
import * as OnlineService from './services/redis-online-status.js';

// Mark online
await OnlineService.markUserOnline(userId);

// Check if online
const isOnline = await OnlineService.isUserOnline(userId);

// Get online users
const onlineUsers = await OnlineService.getOnlineUsers(100);

// Get online count
const count = await OnlineService.getOnlineCount();
```

### 4. Post Cache (`services/redis-cache.js`)
```javascript
import * as CacheService from './services/redis-cache.js';

// Cache post
await CacheService.cachePost({
  id: 'post-123',
  userId: 'user-123',
  content: 'Hello world',
  likesCount: 42,
});

// Get cached post
const post = await CacheService.getCachedPost('post-123');

// Invalidate cache
await CacheService.invalidatePostCache('post-123');

// Cache feed
await CacheService.cacheFeed(userId, 1, posts);

// Get cached feed
const feed = await CacheService.getCachedFeed(userId, 1);
```

### 5. Trending Data (`services/redis-trending.js`)
```javascript
import * as TrendingService from './services/redis-trending.js';

// Hashtags
await TrendingService.incrementHashtagCount('#soviet');
const trending = await TrendingService.getTrendingHashtags(20);

// Posts
await TrendingService.updatePostEngagementScore('post-123', 100);
const trendingPosts = await TrendingService.getTrendingPosts(50);

// Users
await TrendingService.updateUserTrendingScore('user-123', 1000);
const trendingUsers = await TrendingService.getTrendingUsers(30);
```

### 6. Rate Limiting (`services/redis-rate-limit.js`)
```javascript
import { checkRateLimit } from './services/redis-rate-limit.js';

const result = await checkRateLimit(userId, 'premium', 'POST', '/api/posts');

if (!result.allowed) {
  return res.status(429).json({
    error: 'Rate limit exceeded',
    retryAfter: result.retryAfter,
  });
}
```

### 7. Pub/Sub (`services/redis-pubsub.js`)
```javascript
import { publishPostLiked, setupRedisSubscribers } from './services/redis-pubsub.js';

// Publish event
await publishPostLiked('post-123', 'user-123');

// Setup subscribers
await setupRedisSubscribers({
  'channel:post:liked': (event) => {
    console.log('Post liked:', event);
  },
});
```

### 8. WebSocket Integration (`services/redis-websocket.js`)
```javascript
import { setupWebSocketWithRedis } from './services/redis-websocket.js';

// In index.js
setupWebSocketWithRedis(io);
```

### 9. Monitoring (`services/redis-monitoring.js`)
```javascript
import { getMetrics, redisHealthCheck } from './services/redis-monitoring.js';

// Get metrics
const metrics = getMetrics();
// {
//   operations: { get: 1000, set: 500, pubsub: 100 },
//   latency: { avg: '1.5ms', p50: '1ms', p95: '3ms', p99: '5ms' },
//   cache: { hits: 850, misses: 150, hitRate: '85.00%' }
// }

// Health check
const health = await redisHealthCheck();
```

## 🔧 Integration

### Update `index.js` or `index-production.js`

```javascript
import { setupRedisSubscribers } from './services/redis-pubsub.js';
import { setupWebSocketWithRedis } from './services/redis-websocket.js';
import { cleanupOfflineUsers, cleanupTrendingData } from './services/redis-online-status.js';

// After Redis initialization
await setupRedisSubscribers({
  'channel:post:liked': async (event) => {
    // Handle post liked event
  },
});

// Setup WebSocket
setupWebSocketWithRedis(io);

// Periodic cleanup (every hour)
setInterval(async () => {
  await cleanupOfflineUsers();
  await cleanupTrendingData(10); // Remove scores < 10
}, 3600000);
```

## 📊 Performance Targets

- ✅ **Cache Hit Rate**: >85%
- ✅ **Pub/Sub Latency**: <10ms
- ✅ **Session Lookup**: <1ms
- ✅ **Rate Limit Check**: <500μs
- ✅ **GET Operation**: <1ms
- ✅ **SET Operation**: <1ms
- ✅ **ZADD Operation**: <2ms

## 🐳 Docker Cluster

```bash
# Start Redis cluster
docker-compose -f docker-compose-redis-cluster.yml up -d

# Check cluster status
docker exec -it ussrx-redis-node-1 redis-cli cluster nodes
```

## 🚀 Production Checklist

- [ ] ✅ Redis cluster configured (3 nodes minimum)
- [ ] ✅ Memory management (64GB, allkeys-lfu)
- [ ] ✅ AOF persistence enabled
- [ ] ✅ Monitoring & alerts set up
- [ ] ✅ Rate limiting configured per tier
- [ ] ✅ Pub/Sub channels documented
- [ ] ✅ Cache TTLs optimized
- [ ] ✅ Health checks implemented
- [ ] ✅ Graceful shutdown handled

## 📝 Key Formats

```
session:{sessionId}           - User sessions (TTL: 24h)
online_users                  - Sorted set of online users
post:{postId}                 - Cached posts (TTL: 24h)
feed:{userId}:{page}          - User feeds (TTL: 5min)
trending:hashtags             - Trending hashtags (sorted set)
trending:posts                - Trending posts (sorted set)
trending:users                - Trending users (sorted set)
ratelimit:{userId}:{key}      - Rate limit counters
```

## 🎉 Ready for 1M Users!

**Unified Redis service полностью реализован и готов к production!**

🚩 **USSR X - Redis Unified Service Complete!**
