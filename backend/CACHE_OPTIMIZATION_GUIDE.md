# 🚩 USSR X - Advanced Caching Strategies Guide

**Версия**: 1.0.0  
**Дата**: 11 ноября 2025

## 📋 Обзор

Реализована многоуровневая система кэширования с поддержкой:
- **L1 Cache**: In-memory LRU cache (NodeCache) - самый быстрый
- **L2 Cache**: Redis - распределенный кэш между серверами
- **L3 Cache**: Database - источник данных

## 🏗️ Архитектура

### Multi-Level Cache

```javascript
import cache from './services/multi-level-cache.js';

// Cache-Aside pattern
const user = await cache.getOrFetch(
  'user:username',
  async () => {
    // Fetch from database
    return await db.query('SELECT * FROM users WHERE username = $1', [username]);
  },
  300 // TTL 5 minutes
);

// Direct get/set
await cache.set('key', value, 300);
const value = await cache.get('key');
await cache.delete('key');
```

### Cache Patterns

#### 1. Cache-Aside (Read-Heavy)

```javascript
import userCacheService from './services/user-cache-service.js';

// Автоматически использует кэш
const user = await userCacheService.getUserByUsername('username');
```

#### 2. Write-Through (Write-Heavy)

```javascript
import postCacheService from './services/post-cache-service.js';

// Автоматически пишет в кэш и БД
const post = await postCacheService.createPost(userId, postData);
```

#### 3. Refresh-Ahead (Trending Content)

```javascript
import trendingCacheService from './services/trending-cache-service.js';

// Автоматически обновляется каждые 5 минут
const trending = await trendingCacheService.getTrendingPosts();
```

## 📊 Статистика кэша

```javascript
import cache from './services/multi-level-cache.js';

const stats = cache.getStats();
// {
//   l1: { hits: 1000, misses: 100, hitRate: '90.91%', keys: 500 },
//   l2: { hits: 500, misses: 50, hitRate: '90.91%', connected: true },
//   db: { hits: 50 }
// }
```

## 🔧 Использование в Routes

### Cache Middleware

```javascript
import { cacheMiddleware } from '../middleware/cache-middleware.js';

// Кэшировать ответ на 10 минут
router.get('/posts/:id', cacheMiddleware(600), async (req, res) => {
  const post = await postCacheService.getPostById(req.params.id);
  res.json(post);
});
```

### Пример использования в posts.js

```javascript
import { cacheMiddleware } from '../middleware/cache-middleware.js';
import postCacheService from '../services/post-cache-service.js';
import trendingCacheService from '../services/trending-cache-service.js';

// Get post by ID (cached for 10 minutes)
router.get('/:id', cacheMiddleware(600), async (req, res) => {
  const post = await postCacheService.getPostById(req.params.id);
  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }
  res.json(post);
});

// Get user feed (cached for 1 minute)
router.get('/feed', cacheMiddleware(60), async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const userId = req.user.id;
  const posts = await postCacheService.getUserFeed(userId, page, limit);
  res.json({ posts, page, limit });
});

// Get trending posts (cached for 5 minutes)
router.get('/trending', cacheMiddleware(300), async (req, res) => {
  const posts = await trendingCacheService.getTrendingPosts();
  res.json({ posts });
});
```

## 🎯 Cache Invalidation

### При обновлении данных

```javascript
import userCacheService from './services/user-cache-service.js';

// Автоматически инвалидирует кэш
await userCacheService.updateUserProfile(username, updates);
```

### Ручная инвалидация

```javascript
import cache from './services/multi-level-cache.js';

// Удалить по паттерну
await cache.invalidatePattern('user:123:*');

// Удалить конкретный ключ
await cache.delete('user:123');
```

## 📈 Мониторинг

### Admin Endpoints

```bash
# Cache stats
GET /admin/cache/stats

# Clear cache
POST /admin/cache/clear
Body: { "pattern": "user:*" }  # или без pattern для очистки всего

# Query performance stats
GET /admin/queries/stats
```

## 🔥 Cache Warming

Cache warming запускается автоматически при старте сервера:

1. **Popular Users** - топ 100 пользователей
2. **Recent Posts** - последние 1000 постов
3. **Trending Content** - трендовые посты и хештеги

## ⚙️ Конфигурация

### TTL по умолчанию

- **User profiles**: 300 секунд (5 минут)
- **Posts**: 600 секунд (10 минут)
- **Feed**: 60 секунд (1 минута)
- **Trending**: 300 секунд (5 минут)

### L1 Cache Settings

- **Max Keys**: 10,000
- **TTL**: 60 секунд
- **Check Period**: 10 секунд

### L2 Cache Settings

- **TTL**: Настраивается для каждого ключа
- **Connection**: Redis с автоматическим переподключением

## 🚀 Best Practices

1. **Используйте Cache-Aside для read-heavy операций**
2. **Используйте Write-Through для write-heavy операций**
3. **Инвалидируйте кэш при обновлении данных**
4. **Используйте batch операции (mget) для множественных запросов**
5. **Мониторьте hit rate через `/admin/cache/stats`**

## 📝 Примеры

### Batch Get Users

```javascript
import userCacheService from './services/user-cache-service.js';

// Эффективно получает пользователей с использованием кэша
const users = await userCacheService.getUsersByUsernames([
  'user1', 'user2', 'user3'
]);
```

### Custom Cache Key

```javascript
import cache from './services/multi-level-cache.js';

// Генерация ключа из объекта
const key = { userId: '123', page: 1, limit: 20 };
const feed = await cache.getOrFetch(
  key, // Автоматически хешируется
  async () => fetchFeed(key),
  60
);
```

---

**Статус**: ✅ Production Ready

