# USSR X - Advanced API Documentation

## 🚀 Overview

Advanced production-ready API endpoints для СССР X social network с полной поддержкой:
- ✅ Pagination, sorting, full-text search
- ✅ Bulk operations (до 1000 records)
- ✅ Real-time WebSocket notifications
- ✅ ML-based recommendations
- ✅ Export в CSV/JSON
- ✅ Analytics dashboard
- ✅ Redis caching (multi-layer)
- ✅ Rate limiting
- ✅ Circuit breakers
- ✅ Prometheus metrics

---

## 📚 Table of Contents

1. [Posts Advanced](#1-posts-advanced)
2. [Search](#2-search)
3. [Export](#3-export)
4. [Recommendations](#4-recommendations)
5. [Analytics](#5-analytics)
6. [WebSocket Notifications](#6-websocket-notifications)
7. [Rate Limits](#rate-limits)
8. [Error Codes](#error-codes)
9. [Testing](#testing)

---

## 1. Posts Advanced

### 1.1 GET `/api/posts`

Получить посты с pagination, sorting, и full-text search.

**Query Parameters:**
- `page` (number, default: 1) - Номер страницы
- `limit` (number, default: 20, max: 100) - Количество постов на странице
- `sort` (string, default: created_at) - Поле для сортировки: `created_at`, `likes`, `comments`, `shares`, `title`
- `order` (string, default: desc) - Порядок сортировки: `asc`, `desc`
- `search` (string, optional) - Поисковый запрос (full-text search)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "title": "Post title",
      "content": "Post content...",
      "author_id": "uuid",
      "created_at": "2025-10-31T12:00:00Z",
      "updated_at": "2025-10-31T12:00:00Z",
      "likes": 150,
      "comments": 25,
      "shares": 10
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 1500,
    "pages": 75,
    "hasNext": true,
    "hasPrev": false
  },
  "sorting": {
    "sort": "created_at",
    "order": "desc"
  },
  "cached": false
}
```

**Example:**
```bash
GET /api/posts?page=1&limit=20&sort=likes&order=desc&search=bitcoin
```

**Cache:** 5 minutes

**Rate Limit:** 100 req/min

---

### 1.2 POST `/api/posts/bulk`

Массовое создание постов (до 1000 за раз).

**Request Body:**
```json
{
  "posts": [
    {
      "title": "Post 1",
      "content": "Content 1...",
      "author_id": "uuid",
      "tags": ["tag1", "tag2"],
      "community_id": "uuid" // optional
    },
    {
      "title": "Post 2",
      "content": "Content 2...",
      "author_id": "uuid"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "inserted": 2,
  "failed": 0,
  "errors": []
}
```

**Validation:**
- `title`: 1-500 characters
- `content`: 1-10000 characters
- `author_id`: Valid UUID
- `tags`: Max 10 tags, each max 50 characters
- Max 1000 posts per request

**Transaction:** All or nothing (если хотя бы один пост failed, откатываем всё)

**Rate Limit:** 10 req/min

---

### 1.3 GET `/api/posts/trending`

Получить trending посты по периоду.

**Query Parameters:**
- `period` (string, default: 7d) - Период: `24h`, `7d`, `30d`
- `limit` (number, default: 20, max: 100) - Количество постов

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "title": "Trending Post",
      "content": "...",
      "author_id": "uuid",
      "created_at": "2025-10-31T12:00:00Z",
      "likes": 100,
      "comments": 50,
      "shares": 25,
      "score": 425.0
    }
  ],
  "period": "7d",
  "limit": 20,
  "timestamp": "2025-10-31T14:30:00Z",
  "cached": false
}
```

**Ranking Formula:**
```
score = (likes × 1.0) + (comments × 2.0) + (shares × 5.0)
```

**Cache:** 30 minutes

**Rate Limit:** 50 req/min

---

## 2. Search

### 2.1 GET `/api/search/posts`

Full-text search по posts, users, tags.

**Query Parameters:**
- `q` (string, required) - Поисковый запрос (min: 1 char)
- `type` (string, default: posts) - Тип поиска: `posts`, `users`, `tags`
- `page` (number, default: 1) - Номер страницы
- `limit` (number, default: 20, max: 100) - Результатов на странице

**Response (type=posts):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "title": "...",
      "content": "...",
      "author_id": "uuid",
      "created_at": "2025-10-31T12:00:00Z",
      "likes": 10,
      "comments": 5,
      "rank": 0.75
    }
  ],
  "search": {
    "query": "bitcoin",
    "type": "posts"
  },
  "pagination": { ... }
}
```

**PostgreSQL Full-Text Search:**
- Uses `to_tsvector` and `plainto_tsquery`
- Ranking by `ts_rank`
- Fallback к ILIKE для partial matches

**Cache:** 10 minutes

**Rate Limit:** 50 req/min

---

### 2.2 GET `/api/search/suggestions`

Autocomplete suggestions для поиска.

**Query Parameters:**
- `q` (string, required, min: 2 chars)
- `limit` (number, default: 10, max: 20)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "suggestion": "bitcoin",
      "type": "tag",
      "count": 150
    },
    {
      "suggestion": "Bitcoin News Today",
      "type": "post",
      "count": 1
    }
  ],
  "query": "bit"
}
```

**Rate Limit:** 100 req/min

---

### 2.3 GET `/api/search/trending`

Trending поисковые запросы (tags).

**Query Parameters:**
- `period` (string, default: 7d) - `24h`, `7d`, `30d`
- `limit` (number, default: 20)

**Cache:** 30 minutes

---

## 3. Export

### 3.1 GET `/api/posts/export`

Экспорт постов в CSV или JSON.

**Query Parameters:**
- `format` (string, default: json) - `csv` или `json`
- `start_date` (ISO date, optional) - Начальная дата
- `end_date` (ISO date, optional) - Конечная дата
- `author_id` (UUID, optional) - Фильтр по автору
- `tags` (string, optional) - Comma-separated tags
- `limit` (number, default: 1000, max: 10000)

**Response (format=json):**
```json
{
  "success": true,
  "data": [ ... ],
  "export": {
    "format": "json",
    "filters": {
      "start_date": "2025-01-01",
      "end_date": "2025-10-31",
      "author_id": null,
      "tags": ["bitcoin", "crypto"]
    },
    "total": 500,
    "timestamp": "2025-10-31T14:30:00Z"
  }
}
```

**Response (format=csv):**
```csv
ID,Title,Content,Author ID,Created At,Updated At,Likes,Comments,Shares
uuid,Post Title,"Post content...",uuid,2025-10-31T12:00:00Z,2025-10-31T12:00:00Z,10,5,2
```

**Headers:**
```
Content-Type: text/csv (or application/json)
Content-Disposition: attachment; filename="posts_export_1698764400000.csv"
```

**Rate Limit:** 10 req/min (expensive operation)

---

### 3.2 GET `/api/users/export`

Экспорт пользователей в CSV или JSON.

**Query Parameters:**
- `format` (string, default: json)
- `start_date` (ISO date, optional) - Registration date
- `limit` (number, default: 1000, max: 10000)

**Rate Limit:** 10 req/min

---

### 3.3 GET `/api/analytics/export`

Экспорт аналитики в CSV или JSON.

**Query Parameters:**
- `format` (string, default: json)
- `metric` (string, default: users) - `users`, `posts`, `engagement`
- `start_date` (ISO date, required)
- `end_date` (ISO date, required)
- `granularity` (string, default: day) - `day`, `week`, `month`

**Rate Limit:** 10 req/min

---

## 4. Recommendations

### 4.1 GET `/api/users/:id/recommendations`

Персонализированные рекомендации для пользователя.

**Parameters:**
- `id` (UUID) - User ID

**Query Parameters:**
- `type` (string, default: posts) - `posts` или `users`
- `limit` (number, default: 10, max: 50)

**Response (type=posts):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "title": "...",
      "content": "...",
      "author_id": "uuid",
      "created_at": "2025-10-31T12:00:00Z",
      "likes": 50,
      "comments": 10,
      "score": 70.0,
      "tags": ["bitcoin", "crypto"]
    }
  ],
  "recommendations": {
    "type": "posts",
    "algorithm": "content_based",
    "limit": 10,
    "count": 10
  },
  "timestamp": "2025-10-31T14:30:00Z"
}
```

**Algorithms:**
- **Posts:**
  - `content_based`: По тегам и интересам пользователя
  - `collaborative_filtering`: По подпискам + trending
- **Users:**
  - `mutual_interests`: По общим интересам
  - `popular_similar`: Popular users + similar followers

**Cache:** 1 hour

**Rate Limit:** 20 req/min

---

### 4.2 GET `/api/recommendations/trending`

Non-personalized trending рекомендации.

**Query Parameters:**
- `type` (string, default: posts) - `users`, `posts`, `tags`
- `limit` (number, default: 20, max: 100)
- `period` (string, default: 7d) - `24h`, `7d`, `30d`

**Cache:** 30 minutes

---

## 5. Analytics

### 5.1 GET `/api/analytics/dashboard`

Dashboard аналитика (overview).

**Response:**
```json
{
  "success": true,
  "data": {
    "totals": {
      "users": 1000000,
      "posts": 5000000,
      "comments": 10000000,
      "likes": 25000000,
      "shares": 500000
    },
    "daily_active_users": 50000,
    "trending_topics": [
      {
        "tag": "bitcoin",
        "posts_count": 150,
        "authors_count": 80
      }
    ],
    "top_authors": [
      {
        "id": "uuid",
        "username": "satoshi",
        "display_name": "Satoshi Nakamoto",
        "avatar_url": "...",
        "posts_count": 100,
        "total_likes": 5000,
        "total_comments": 1000
      }
    ],
    "engagement": {
      "posts_with_engagement": 4500000,
      "avg_likes_per_post": "25.50",
      "avg_comments_per_post": "10.20",
      "median_likes": 10,
      "median_comments": 5
    },
    "growth": {
      "users": {
        "last_7_days": 5000,
        "last_30_days": 20000,
        "growth_percentage": 15.5
      },
      "posts": {
        "last_7_days": 10000,
        "last_30_days": 40000,
        "growth_percentage": 20.0
      }
    }
  },
  "timestamp": "2025-10-31T14:30:00Z"
}
```

**Cache:** 1 hour

**Rate Limit:** 100 req/min

---

### 5.2 GET `/api/analytics/users`

User growth аналитика (time series).

**Query Parameters:**
- `period` (string, default: 30d) - `7d`, `30d`, `90d`

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "date": "2025-10-01T00:00:00Z",
      "new_users": 500
    },
    {
      "date": "2025-10-02T00:00:00Z",
      "new_users": 550
    }
  ],
  "period": "30d"
}
```

---

### 5.3 GET `/api/analytics/posts`

Post creation аналитика (time series).

**Query Parameters:**
- `period` (string, default: 30d) - `7d`, `30d`, `90d`

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "date": "2025-10-01T00:00:00Z",
      "new_posts": 1000,
      "active_authors": 200
    }
  ],
  "period": "30d"
}
```

---

### 5.4 GET `/api/analytics/engagement`

Engagement аналитика (time series).

**Query Parameters:**
- `period` (string, default: 30d) - `7d`, `30d`, `90d`

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "date": "2025-10-01T00:00:00Z",
      "total_likes": 5000,
      "total_comments": 2000,
      "total_shares": 500
    }
  ],
  "period": "30d"
}
```

---

### 5.5 GET `/api/analytics/retention`

User retention metrics (cohort analysis).

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "cohort_week": "2025-10-01T00:00:00Z",
      "cohort_size": 1000,
      "retention": {
        "week_0": "100.00",
        "week_1": "45.50",
        "week_2": "32.10",
        "week_3": "25.00",
        "week_4": "20.50"
      }
    }
  ]
}
```

---

## 6. WebSocket Notifications

### 6.1 Connection

**Endpoint:** `ws://localhost:3000/notifications`

**Example (JavaScript):**
```javascript
import { io } from 'socket.io-client';

const socket = io('http://localhost:3000/notifications', {
  transports: ['websocket', 'polling'],
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionAttempts: 5,
});

socket.on('connect', () => {
  console.log('Connected to notifications');
  
  // Authenticate
  socket.emit('authenticate', {
    userId: 'user-uuid',
    token: 'jwt-token',
  });
});

socket.on('authenticated', (data) => {
  console.log('Authenticated:', data);
});
```

---

### 6.2 Events

#### Client → Server

**`authenticate`**
```javascript
socket.emit('authenticate', {
  userId: 'uuid',
  token: 'jwt-token'
});
```

**`subscribe_post`**
```javascript
socket.emit('subscribe_post', {
  postId: 'uuid'
});
```

**`unsubscribe_post`**
```javascript
socket.emit('unsubscribe_post', {
  postId: 'uuid'
});
```

**`subscribe_community`**
```javascript
socket.emit('subscribe_community', {
  communityId: 'uuid'
});
```

**`mark_read`**
```javascript
socket.emit('mark_read', {
  notificationId: 'uuid'
});
```

**`get_unread_count`**
```javascript
socket.emit('get_unread_count');
```

**`ping`** (heartbeat)
```javascript
socket.emit('ping');
```

---

#### Server → Client

**`notification`** (personal notification)
```javascript
socket.on('notification', (data) => {
  console.log('New notification:', data);
  // {
  //   id: 'uuid',
  //   event: 'new_like',
  //   data: {
  //     postId: 'uuid',
  //     userId: 'uuid',
  //     username: 'satoshi'
  //   },
  //   read: false,
  //   created_at: '2025-10-31T14:30:00Z',
  //   timestamp: '2025-10-31T14:30:00Z'
  // }
});
```

**`post_update`** (post real-time update)
```javascript
socket.on('post_update', (data) => {
  console.log('Post updated:', data);
  // {
  //   postId: 'uuid',
  //   type: 'new_comment',
  //   commentId: 'uuid',
  //   userId: 'uuid',
  //   username: 'satoshi',
  //   content: 'Great post!',
  //   timestamp: '2025-10-31T14:30:00Z'
  // }
});
```

**`community_update`** (community update)
```javascript
socket.on('community_update', (data) => {
  console.log('Community updated:', data);
  // {
  //   communityId: 'uuid',
  //   type: 'new_post',
  //   postId: 'uuid',
  //   userId: 'uuid',
  //   title: 'New post in community',
  //   timestamp: '2025-10-31T14:30:00Z'
  // }
});
```

**`unread_count`**
```javascript
socket.on('unread_count', (data) => {
  console.log('Unread count:', data.count);
});
```

**`pong`** (heartbeat response)
```javascript
socket.on('pong', (data) => {
  console.log('Pong received');
});
```

---

### 6.3 Notification Events

- `new_post` - Новый пост от подписки
- `new_comment` - Новый комментарий к твоему посту
- `new_like` - Лайк твоего поста
- `new_follower` - Новый подписчик
- `mention` - Упоминание в посте/комментарии
- `reply` - Ответ на твой комментарий
- `share` - Кто-то поделился твоим постом
- `post_update` - Обновление поста
- `community_post` - Новый пост в community

---

## Rate Limits

| Endpoint | Limit |
|----------|-------|
| `/api/posts` | 100 req/min |
| `/api/posts/bulk` | 10 req/min |
| `/api/posts/trending` | 50 req/min |
| `/api/search/*` | 50 req/min |
| `/api/search/suggestions` | 100 req/min |
| `/api/posts/export` | 10 req/min |
| `/api/users/export` | 10 req/min |
| `/api/analytics/export` | 10 req/min |
| `/api/users/:id/recommendations` | 20 req/min |
| `/api/analytics/dashboard` | 100 req/min |

**Headers:**
```
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1698764400
```

**429 Response:**
```json
{
  "success": false,
  "error": "Rate limit exceeded",
  "retryAfter": 60
}
```

---

## Error Codes

| Code | Message | Description |
|------|---------|-------------|
| 400 | Bad Request | Invalid parameters |
| 401 | Unauthorized | Missing or invalid auth token |
| 403 | Forbidden | No permission |
| 404 | Not Found | Resource not found |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Server error |
| 503 | Service Unavailable | Circuit breaker open |

**Error Response:**
```json
{
  "success": false,
  "error": "Error message",
  "message": "Detailed error description",
  "details": [
    {
      "field": "page",
      "message": "page must be a positive number"
    }
  ]
}
```

---

## Testing

### Unit Tests

```bash
cd backend
npm test
```

### Integration Tests

```bash
npm run test:integration
```

### Coverage

```bash
npm run test:coverage
```

**Target:** 80%+ coverage

---

## Performance Targets

| Metric | Target |
|--------|--------|
| API Latency (p99) | < 100ms |
| Search Latency (p99) | < 200ms |
| Export Latency (10K posts) | < 5s |
| WebSocket Latency | < 50ms |
| Cache Hit Rate | > 80% |

---

## Cache Strategy

### Cache Keys

- `posts:advanced:{page}:{limit}:{sort}:{order}:{search}` - TTL: 5 min
- `trending:posts:{period}` - TTL: 30 min
- `search:{type}:{query}:{page}` - TTL: 10 min
- `recommendations:{userId}:{type}:{limit}` - TTL: 1 hour
- `analytics:dashboard` - TTL: 1 hour

### Cache Invalidation

**POST/PUT/DELETE операции** автоматически invalidate соответствующие cache keys:

- Create/Update/Delete post → Invalidate `posts:*`, `trending:*`, `feed:*`
- Create comment → Invalidate `post:{postId}`
- Create like → Update counters

---

## Database Indexes

### Recommended Indexes

```sql
-- Full-text search index
CREATE INDEX idx_posts_fulltext ON posts USING GIN (to_tsvector('english', title || ' ' || content));

-- Trending posts
CREATE INDEX idx_posts_created_at ON posts (created_at DESC);
CREATE INDEX idx_post_likes_created_at ON post_likes (created_at DESC, post_id);
CREATE INDEX idx_post_comments_created_at ON post_comments (created_at DESC, post_id);

-- Search
CREATE INDEX idx_users_fulltext ON users USING GIN (to_tsvector('english', username || ' ' || COALESCE(display_name, '') || ' ' || COALESCE(bio, '')));
CREATE INDEX idx_post_tags_tag ON post_tags (tag);

-- Analytics
CREATE INDEX idx_users_created_at ON users (created_at);
CREATE INDEX idx_posts_author_created ON posts (author_id, created_at);
```

---

## Security

### Input Validation

- **Joi schemas** для всех endpoints
- **SQL injection protection** через parameterized queries
- **XSS prevention** через sanitization

### Authentication

- **JWT tokens** для WebSocket и API
- **Rate limiting** по user_id
- **Circuit breakers** для защиты от cascading failures

---

## Monitoring

### Prometheus Metrics

```
# HTTP metrics
http_request_duration_seconds
http_requests_total
http_request_size_bytes
http_response_size_bytes

# Database metrics
db_query_duration_seconds
db_queries_total
db_connection_pool_size

# Cache metrics
cache_hits_total
cache_misses_total

# WebSocket metrics
websocket_connections_active
websocket_messages_total
websocket_message_duration_seconds
```

### Grafana Dashboard

Import `grafana-dashboard.json` для визуализации метрик.

---

## Support

**Documentation:** [https://github.com/ussr-x/api-docs](https://github.com/ussr-x/api-docs)

**Issues:** [https://github.com/ussr-x/backend/issues](https://github.com/ussr-x/backend/issues)

---

**Version:** 2.1.0

**Last Updated:** 2025-10-31

