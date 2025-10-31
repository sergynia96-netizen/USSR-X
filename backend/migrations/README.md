# Database Migrations - USSR X

## 📦 Available Schemas

### 1. `init_schema.sql` (Basic)
- **Description:** Базовая схема с SERIAL ID
- **Use Case:** Простые проекты, минимальная структура
- **ID Type:** INTEGER (SERIAL)
- **Tables:** 6 основных таблиц

### 2. `init_schema_advanced.sql` (Recommended) ✅
- **Description:** Production-ready схема с UUID и advanced features
- **Use Case:** Production deployment, совместима с Advanced API
- **ID Type:** UUID
- **Tables:** 10+ таблиц с индексами, views, triggers
- **Features:**
  - ✅ UUID primary keys
  - ✅ Full-text search (GIN indexes)
  - ✅ Views со статистикой
  - ✅ Auto-update triggers
  - ✅ Analytics functions
  - ✅ Test data included

---

## 🚀 Quick Start

### Step 1: Create Database

```bash
# Создайте PostgreSQL database
createdb ussr_x

# Или через psql
psql -U postgres
CREATE DATABASE ussr_x;
\q
```

### Step 2: Apply Schema

**Option A: Advanced Schema (Recommended)**
```bash
psql -U postgres -d ussr_x -f backend/migrations/init_schema_advanced.sql
```

**Option B: Basic Schema**
```bash
psql -U postgres -d ussr_x -f backend/migrations/init_schema.sql
```

### Step 3: Verify

```bash
psql -U postgres -d ussr_x -c "\dt"
# Should show all tables

psql -U postgres -d ussr_x -c "SELECT * FROM users;"
# Should show test users
```

---

## 📊 Schema Comparison

| Feature | Basic Schema | Advanced Schema |
|---------|-------------|-----------------|
| ID Type | INTEGER (SERIAL) | UUID |
| Full-Text Search | ❌ | ✅ GIN Indexes |
| Views | ❌ | ✅ posts_with_stats, users_with_stats |
| Triggers | ❌ | ✅ Auto-update timestamps |
| Tags Support | ❌ | ✅ post_tags table |
| Shares Support | ❌ | ✅ post_shares table |
| Communities | ❌ | ✅ communities table |
| Analytics Cache | ❌ | ✅ analytics_cache table |
| Functions | ❌ | ✅ get_trending_score() |
| Test Data | 2 users, 2 posts | 4 users, 2 posts, tags, follows |
| API Compatible | Partial | ✅ 100% |

---

## 🗂️ Advanced Schema Structure

### Core Tables

1. **users** - Пользователи (UUID, full-text search ready)
2. **posts** - Посты с title и content (UUID)
3. **post_comments** - Комментарии с threading
4. **post_likes** - Лайки
5. **post_shares** - Репосты
6. **post_tags** - Теги для поиска
7. **user_follows** - Подписки
8. **communities** - Сообщества (optional)
9. **notifications** - Уведомления
10. **analytics_cache** - Кэш аналитики (optional)

### Views

- **posts_with_stats** - Посты с likes/comments/shares counts
- **users_with_stats** - Пользователи с followers/posts counts

### Indexes

**Full-Text Search (GIN):**
- `idx_posts_fulltext` - Search в posts (title + content)
- `idx_users_fulltext` - Search в users (username + display_name + bio)

**Performance Indexes:**
- `idx_posts_created_at` - Fast sorting by date
- `idx_post_likes_created_at` - Trending posts
- `idx_post_tags_tag` - Tag-based search
- `idx_notifications_is_read` - Unread notifications

### Functions

- **update_updated_at_column()** - Auto-update timestamps
- **get_trending_score()** - Calculate trending score
- **cleanup_old_notifications()** - Remove old read notifications

---

## 🔄 Migration Process

### 1. Fresh Install

```bash
# Drop existing database (careful!)
dropdb ussr_x

# Create new database
createdb ussr_x

# Apply advanced schema
psql -U postgres -d ussr_x -f backend/migrations/init_schema_advanced.sql
```

### 2. Upgrade from Basic to Advanced

```bash
# Backup first!
pg_dump -U postgres ussr_x > backup_$(date +%Y%m%d).sql

# Apply upgrade script (create this file)
psql -U postgres -d ussr_x -f backend/migrations/upgrade_to_advanced.sql
```

### 3. Reset Database (Development Only)

```bash
# WARNING: This deletes all data!
psql -U postgres -d ussr_x -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"
psql -U postgres -d ussr_x -f backend/migrations/init_schema_advanced.sql
```

---

## 🧪 Test Data

Advanced schema включает тестовые данные:

**Users:**
- `admin` - Администратор
- `user1` - Товарищ Иванов
- `user2` - Товарищ Петров  
- `user3` - Товарищ Сидоров

**Posts:**
- Welcome post от admin
- Test post от user1

**Tags:**
- `#ussr`, `#test`

**Follows:**
- user1 follows admin

---

## 📝 Environment Variables

Update your `.env` file:

```env
# PostgreSQL
DATABASE_URL=postgresql://postgres:password@localhost:5432/ussr_x
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=ussr_x
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_password

# Connection Pool
POSTGRES_POOL_SIZE=20
POSTGRES_POOL_IDLE_TIMEOUT=30000
```

---

## 🔍 Useful Queries

### Check Schema Version

```sql
SELECT * FROM schema_version;
```

### View Statistics

```sql
-- Posts with stats
SELECT * FROM posts_with_stats ORDER BY likes DESC LIMIT 10;

-- Users with stats
SELECT * FROM users_with_stats ORDER BY followers DESC LIMIT 10;
```

### Full-Text Search Test

```sql
-- Search posts
SELECT id, title, content 
FROM posts 
WHERE to_tsvector('english', title || ' ' || content) @@ plainto_tsquery('english', 'test');

-- Search users
SELECT username, display_name 
FROM users 
WHERE to_tsvector('english', username || ' ' || COALESCE(display_name, '')) @@ plainto_tsquery('english', 'admin');
```

### Trending Posts

```sql
SELECT 
    p.*,
    get_trending_score(
        (SELECT COUNT(*) FROM post_likes WHERE post_id = p.id),
        (SELECT COUNT(*) FROM post_comments WHERE post_id = p.id),
        (SELECT COUNT(*) FROM post_shares WHERE post_id = p.id)
    ) as score
FROM posts p
ORDER BY score DESC
LIMIT 10;
```

---

## 🛠️ Maintenance

### Cleanup Old Notifications

```sql
SELECT cleanup_old_notifications();
```

### Vacuum Database

```bash
psql -U postgres -d ussr_x -c "VACUUM ANALYZE;"
```

### Reindex

```bash
psql -U postgres -d ussr_x -c "REINDEX DATABASE ussr_x;"
```

---

## 🚨 Troubleshooting

### Error: "uuid-ossp extension not found"

```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
```

### Error: "pg_trgm extension not found"

```sql
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
```

### Error: "permission denied to create extension"

Login as superuser:
```bash
psql -U postgres -d ussr_x
CREATE EXTENSION "uuid-ossp";
CREATE EXTENSION "pg_trgm";
```

---

## 📚 References

- [PostgreSQL Full-Text Search](https://www.postgresql.org/docs/current/textsearch.html)
- [PostgreSQL UUID Type](https://www.postgresql.org/docs/current/datatype-uuid.html)
- [PostgreSQL GIN Indexes](https://www.postgresql.org/docs/current/gin.html)
- [USSR X API Documentation](../README-API-ADVANCED.md)

---

**Version:** 2.1.0
**Last Updated:** 2025-10-31

