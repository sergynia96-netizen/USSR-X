-- USSR X - Database Query Optimization
-- Дополнительные индексы и оптимизации для тяжелых запросов

SET client_min_messages TO WARNING;

-- ================================================================
-- ОПТИМИЗАЦИЯ ЗАПРОСОВ ЛЕНТЫ НОВОСТЕЙ
-- ================================================================

-- Составной индекс для запросов ленты с фильтрацией по дате и популярности
CREATE INDEX IF NOT EXISTS idx_posts_engagement_score ON posts 
  ((likes_count + comments_count * 2 + reposts_count * 3) DESC) 
  WHERE visibility = 'public' AND created_at > NOW() - INTERVAL '7 days';

-- Индекс для запросов постов подписок (JOIN с subscriptions)
CREATE INDEX IF NOT EXISTS idx_subscriptions_follower_created ON subscriptions 
  (follower_id, created_at DESC);

-- Частичный индекс для активных пользователей (онлайн за последние 24 часа)
CREATE INDEX IF NOT EXISTS idx_users_recently_active ON users 
  (id, created_at DESC) 
  WHERE is_online = true OR last_seen > NOW() - INTERVAL '24 hours';

-- ================================================================
-- ОПТИМИЗАЦИЯ ЗАПРОСОВ КОММЕНТАРИЕВ
-- ================================================================

-- Индекс для получения комментариев с вложенностью
CREATE INDEX IF NOT EXISTS idx_comments_post_parent_created ON comments 
  (post_id, parent_comment_id NULLS FIRST, created_at DESC);

-- Индекс для подсчета комментариев поста
CREATE INDEX IF NOT EXISTS idx_comments_post_count ON comments 
  (post_id) WHERE parent_comment_id IS NULL;

-- ================================================================
-- ОПТИМИЗАЦИЯ ЗАПРОСОВ УВЕДОМЛЕНИЙ
-- ================================================================

-- Составной индекс для уведомлений с фильтрацией по типу
CREATE INDEX IF NOT EXISTS idx_notifications_user_type_created ON notifications 
  (user_id, type, created_at DESC) 
  WHERE is_read = false;

-- Индекс для группировки уведомлений по актору
CREATE INDEX IF NOT EXISTS idx_notifications_actor_type ON notifications 
  (actor_id, type) 
  WHERE actor_id IS NOT NULL;

-- ================================================================
-- ОПТИМИЗАЦИЯ ЗАПРОСОВ ПОДПИСОК
-- ================================================================

-- Индекс для взаимных подписок (для рекомендаций)
CREATE INDEX IF NOT EXISTS idx_subscriptions_mutual ON subscriptions 
  (follower_id, following_id, created_at DESC);

-- ================================================================
-- ОПТИМИЗАЦИЯ ПОИСКА
-- ================================================================

-- GIN индекс для полнотекстового поиска постов (если используется tsvector)
-- CREATE INDEX IF NOT EXISTS idx_posts_content_fts ON posts 
--   USING GIN(to_tsvector('russian', content));

-- Индекс для поиска пользователей по username и display_name
CREATE INDEX IF NOT EXISTS idx_users_search ON users 
  USING GIN(to_tsvector('russian', COALESCE(username, '') || ' ' || COALESCE(display_name, '')));

-- ================================================================
-- ОПТИМИЗАЦИЯ СТАТИСТИКИ
-- ================================================================

-- Материализованное представление для статистики пользователей (обновляется раз в час)
CREATE MATERIALIZED VIEW IF NOT EXISTS user_stats_cache AS
SELECT 
  u.id,
  u.username,
  COUNT(DISTINCT p.id) as posts_count,
  COUNT(DISTINCT l.id) as likes_received,
  COUNT(DISTINCT c.id) as comments_count,
  COUNT(DISTINCT s1.follower_id) as followers_count,
  COUNT(DISTINCT s2.following_id) as following_count
FROM users u
LEFT JOIN posts p ON p.user_id = u.id
LEFT JOIN likes l ON l.post_id IN (SELECT id FROM posts WHERE user_id = u.id)
LEFT JOIN comments c ON c.user_id = u.id
LEFT JOIN subscriptions s1 ON s1.following_id = u.id
LEFT JOIN subscriptions s2 ON s2.follower_id = u.id
GROUP BY u.id, u.username;

-- Индекс для материализованного представления
CREATE UNIQUE INDEX IF NOT EXISTS idx_user_stats_cache_id ON user_stats_cache (id);

-- Функция для обновления кэша статистики
CREATE OR REPLACE FUNCTION refresh_user_stats_cache() RETURNS void AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY user_stats_cache;
END;
$$ LANGUAGE plpgsql;

-- ================================================================
-- ОПТИМИЗАЦИЯ ЗАПРОСОВ ПОСТОВ ПО ХЕШТЕГАМ
-- ================================================================

-- GIN индекс для хештегов уже есть в schema-simple.sql
-- Добавляем дополнительный индекс для популярных хештегов
CREATE INDEX IF NOT EXISTS idx_posts_hashtags_engagement ON posts 
  USING GIN(hashtags) 
  WHERE array_length(hashtags, 1) > 0 
    AND likes_count + comments_count > 10;

-- ================================================================
-- АНАЛИЗ МЕДЛЕННЫХ ЗАПРОСОВ
-- ================================================================

-- Включение pg_stat_statements для анализа запросов
-- CREATE EXTENSION IF NOT EXISTS pg_stat_statements;

-- Функция для поиска медленных запросов
CREATE OR REPLACE FUNCTION find_slow_queries(threshold_ms INTEGER DEFAULT 100) 
RETURNS TABLE (
  query TEXT,
  calls BIGINT,
  total_time DOUBLE PRECISION,
  mean_time DOUBLE PRECISION
) AS $$
BEGIN
  -- Требует расширения pg_stat_statements
  RETURN QUERY
  SELECT 
    pg_stat_statements.query,
    pg_stat_statements.calls,
    pg_stat_statements.total_exec_time,
    pg_stat_statements.mean_exec_time
  FROM pg_stat_statements
  WHERE pg_stat_statements.mean_exec_time > threshold_ms
  ORDER BY pg_stat_statements.mean_exec_time DESC
  LIMIT 20;
END;
$$ LANGUAGE plpgsql;

-- ================================================================
-- КОММЕНТАРИИ
-- ================================================================

COMMENT ON INDEX idx_posts_engagement_score IS 
  'Индекс для ранжирования постов по engagement score за последние 7 дней';

COMMENT ON INDEX idx_subscriptions_follower_created IS 
  'Индекс для быстрого получения ленты подписок';

COMMENT ON MATERIALIZED VIEW user_stats_cache IS 
  'Кэш статистики пользователей, обновляется раз в час';

RESET client_min_messages;

