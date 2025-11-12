-- USSR X - Database Optimization Indexes
-- Дополнительные индексы для оптимизации производительности

-- Оптимизация запросов постов с фильтрацией по дате и популярности
CREATE INDEX IF NOT EXISTS idx_posts_visibility_created_at ON posts (visibility, created_at DESC) WHERE visibility = 'public';
CREATE INDEX IF NOT EXISTS idx_posts_engagement_score ON posts ((likes_count + comments_count * 2 + reposts_count * 3) DESC) WHERE visibility = 'public';

-- Оптимизация запросов комментариев
CREATE INDEX IF NOT EXISTS idx_comments_post_created_at ON comments (post_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_comments_parent_created_at ON comments (parent_comment_id, created_at DESC) WHERE parent_comment_id IS NOT NULL;

-- Оптимизация запросов уведомлений
CREATE INDEX IF NOT EXISTS idx_notifications_user_read_created ON notifications (user_id, is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_actor_type ON notifications (actor_id, type) WHERE actor_id IS NOT NULL;

-- Оптимизация запросов подписок для ленты
CREATE INDEX IF NOT EXISTS idx_subscriptions_follower_following ON subscriptions (follower_id, following_id, created_at DESC);

-- Оптимизация поиска пользователей
CREATE INDEX IF NOT EXISTS idx_users_display_name_lower ON users (LOWER(display_name));
CREATE INDEX IF NOT EXISTS idx_users_bio_lower ON users (LOWER(bio)) WHERE bio IS NOT NULL;

-- Оптимизация поиска постов по хештегам (GIN индекс уже есть, но добавим для полноты)
-- idx_posts_hashtags уже создан в schema-simple.sql

-- Оптимизация запросов лайков
CREATE INDEX IF NOT EXISTS idx_likes_post_created_at ON likes (post_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_likes_user_created_at ON likes (user_id, created_at DESC);

-- Комментарий: Эти индексы улучшат производительность:
-- 1. Запросов ленты с фильтрацией по дате и популярности
-- 2. Запросов комментариев с вложенностью
-- 3. Запросов уведомлений с фильтрацией по прочитанности
-- 4. Запросов подписок для построения ленты
-- 5. Поиска пользователей по имени и биографии
-- 6. Запросов лайков для отображения списка пользователей

