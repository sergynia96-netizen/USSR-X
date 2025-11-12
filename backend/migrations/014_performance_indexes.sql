-- ═══════════════════════════════════════════════════════════════════════════════
-- USSR X - Performance Optimization Indexes
-- Составные индексы для частых запросов
-- ═══════════════════════════════════════════════════════════════════════════════

-- Posts: составные индексы для частых запросов
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_posts_author_created
ON posts(author_id, created_at DESC)
WHERE deleted_at IS NULL;

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_posts_visibility_created
ON posts(visibility, created_at DESC)
WHERE deleted_at IS NULL;

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_posts_thread
ON posts(thread_root_id, created_at ASC)
WHERE thread_root_id IS NOT NULL;

-- Likes: covering index
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_likes_post_user
ON likes(post_id, user_id, created_at DESC);

-- Follows: взаимные подписки
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_follows_mutual
ON follows(follower_id, following_id, state);

-- Users: поиск и профили
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_username_lower
ON users(LOWER(username))
WHERE deleted_at IS NULL;

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_propaganda
ON users(propaganda_level DESC)
WHERE deleted_at IS NULL AND propaganda_level > 0;

-- Notifications: unread быстрый доступ
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_notifications_unread_recent
ON notifications(recipient_id, created_at DESC)
WHERE NOT is_read;

-- Статистика для query planner
ANALYZE posts;
ANALYZE users;
ANALYZE likes;
ANALYZE follows;
ANALYZE notifications;

