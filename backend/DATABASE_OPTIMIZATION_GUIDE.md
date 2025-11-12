# 🚩 USSR X - Database Optimization Guide

**Версия**: 1.0.0  
**Дата**: 11 ноября 2025

## 📋 Обзор

Реализована оптимизация базы данных PostgreSQL с:
- **Индексами** для всех частых запросов
- **Query Optimizer** для автоматического анализа медленных запросов
- **Мониторингом** производительности через pg_stat_statements

## 🗂️ Индексы

### Создание индексов

```bash
# Создать все индексы (CONCURRENTLY для избежания блокировок)
psql -U ussrx_admin -d ussrx_db -f backend/database/optimizations/001_create_indexes.sql
```

### Основные индексы

- **Users**: username, email, created_at, points, display_name (FTS)
- **Posts**: user_id+created_at, engagement score, hashtags (GIN), content (FTS)
- **Comments**: post_id+created_at, user_id+created_at, parent_comment_id
- **Subscriptions**: follower_id, following_id, unique (follower_id, following_id)
- **Messages**: chat_id+created_at, receiver_id+is_read
- **Notifications**: user_id+created_at, user_id+is_read

## 🔍 Query Optimization

### Query Optimizer Service

```javascript
import queryOptimizer from './services/query-optimizer.js';

// Автоматически логирует медленные запросы (>100ms)
const result = await queryOptimizer.query(
  'SELECT * FROM posts WHERE user_id = $1',
  [userId]
);

// Получить статистику запросов
const stats = await queryOptimizer.getQueryStats();
```

### Best Practices

#### 1. Используйте JOIN вместо IN

```sql
-- BAD
SELECT * FROM posts WHERE user_id IN (SELECT following_id FROM subscriptions WHERE follower_id = $1);

-- GOOD
SELECT p.* FROM posts p
INNER JOIN subscriptions s ON p.user_id = s.following_id
WHERE s.follower_id = $1;
```

#### 2. Используйте GIN индекс для массивов

```sql
-- BAD
WHERE '#ukraine' = ANY(hashtags)

-- GOOD
WHERE hashtags @> ARRAY['ukraine']
```

#### 3. Используйте FTS для поиска

```sql
-- BAD
WHERE LOWER(content) LIKE '%ukraine%'

-- GOOD
WHERE to_tsvector('english', content) @@ plainto_tsquery('english', 'ukraine')
```

#### 4. Избегайте больших OFFSET

```sql
-- BAD
LIMIT 20 OFFSET 10000

-- GOOD (cursor-based pagination)
WHERE created_at < '2025-11-10 12:00:00'
ORDER BY created_at DESC
LIMIT 20
```

## 📊 Мониторинг

### Slow Queries

```bash
# Просмотр медленных запросов
psql -U ussrx_admin -d ussrx_db -f backend/database/monitoring/slow_queries.sql
```

### Admin Endpoint

```bash
# Query performance statistics
GET /admin/queries/stats
```

### pg_stat_statements

```sql
-- Включить расширение
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;

-- Топ 20 медленных запросов
SELECT query, calls, mean_exec_time, cache_hit_ratio
FROM pg_stat_statements
ORDER BY mean_exec_time DESC
LIMIT 20;
```

## 🔧 Maintenance

### Vacuum Schedule

```bash
# Еженедельный VACUUM ANALYZE
# Добавить в crontab: 0 2 * * 0
psql -U ussrx_admin -d ussrx_db -f backend/database/maintenance/vacuum_schedule.sql
```

### Reindex Schedule

```bash
# Ежемесячный REINDEX
# Добавить в crontab: 0 3 1 * *
# REINDEX TABLE CONCURRENTLY posts;
```

### Autovacuum Tuning

Настроено для high-write таблиц:
- `autovacuum_vacuum_scale_factor = 0.05` (5% изменений)
- `autovacuum_analyze_scale_factor = 0.02` (2% изменений)

## 📈 Performance Metrics

### Cache Hit Ratio

Цель: >95% для всех запросов

```sql
SELECT 
  100.0 * shared_blks_hit / NULLIF(shared_blks_hit + shared_blks_read, 0) AS cache_hit_ratio
FROM pg_stat_statements;
```

### Index Usage

```sql
-- Неиспользуемые индексы (кандидаты на удаление)
SELECT indexname, idx_scan
FROM pg_stat_user_indexes
WHERE idx_scan = 0;
```

### Table Bloat

```sql
-- Оценка bloat
SELECT 
  tablename,
  n_dead_tup,
  ROUND(100.0 * n_dead_tup / NULLIF(n_live_tup + n_dead_tup, 0), 2) as dead_ratio
FROM pg_stat_user_tables
WHERE n_dead_tup > 1000
ORDER BY dead_ratio DESC;
```

## 🚀 Connection Pooling

### PgBouncer Configuration

```ini
# /etc/pgbouncer/pgbouncer.ini
pool_mode = transaction
max_client_conn = 10000
default_pool_size = 25
```

### Node.js Pool Settings

```javascript
// backend/src/config/database.js
max: 20, // Connection pool size
idleTimeoutMillis: 30000,
connectionTimeoutMillis: 10000
```

## 📝 Примеры оптимизированных запросов

См. `backend/database/optimizations/002_optimize_queries.sql` для примеров оптимизированных запросов.

---

**Статус**: ✅ Production Ready

