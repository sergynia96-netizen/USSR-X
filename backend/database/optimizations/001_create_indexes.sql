-- ╔════════════════════════════════════════════════════════════════════════════╗
-- ║              USSR X - Database Indexes Optimization                        ║
-- ║              Все индексы создаются с CONCURRENTLY для избежания блокировок ║
-- ╚════════════════════════════════════════════════════════════════════════════╝

-- =================================================================
-- USERS TABLE INDEXES
-- =================================================================

-- Primary lookup by username (exact match)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_shard_0_username
ON users_shard_0 (username)
WHERE username IS NOT NULL;

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_shard_1_username
ON users_shard_1 (username)
WHERE username IS NOT NULL;

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_shard_2_username
ON users_shard_2 (username)
WHERE username IS NOT NULL;

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_shard_3_username
ON users_shard_3 (username)
WHERE username IS NOT NULL;

-- Email lookup (for login)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_shard_0_email
ON users_shard_0 (email)
WHERE email IS NOT NULL;

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_shard_1_email
ON users_shard_1 (email)
WHERE email IS NOT NULL;

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_shard_2_email
ON users_shard_2 (email)
WHERE email IS NOT NULL;

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_shard_3_email
ON users_shard_3 (email)
WHERE email IS NOT NULL;

-- Recent users (for admin dashboard)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_shard_0_created_at
ON users_shard_0 (created_at DESC);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_shard_1_created_at
ON users_shard_1 (created_at DESC);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_shard_2_created_at
ON users_shard_2 (created_at DESC);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_shard_3_created_at
ON users_shard_3 (created_at DESC);

-- Active users (for analytics)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_shard_0_is_online
ON users_shard_0 (is_online)
WHERE is_online = TRUE;

-- Tier-based queries (for targeting premium users)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_shard_0_tier
ON users_shard_0 (tier);

-- Leaderboard (points ranking)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_shard_0_points
ON users_shard_0 (points DESC);

-- Full-text search on display name
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_shard_0_display_name_fts
ON users_shard_0 USING gin(to_tsvector('english', COALESCE(display_name, '')));

-- =================================================================
-- POSTS TABLE INDEXES (для текущего месяца)
-- =================================================================

-- User's posts (timeline query)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_posts_user_id_created
ON posts (user_id, created_at DESC)
WHERE deleted_at IS NULL;

-- Recent posts (global feed)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_posts_created_at
ON posts (created_at DESC)
WHERE visibility = 'public' AND deleted_at IS NULL;

-- Popular posts (trending algorithm) - computed index
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_posts_engagement
ON posts ((likes_count + comments_count * 2 + retweets_count * 3) DESC, created_at DESC)
WHERE created_at > NOW() - INTERVAL '7 days' AND deleted_at IS NULL;

-- Hashtag search (GIN index for array)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_posts_hashtags
ON posts USING gin(hashtags)
WHERE hashtags IS NOT NULL AND array_length(hashtags, 1) > 0;

-- Media posts (for media gallery)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_posts_media
ON posts (user_id, created_at DESC)
WHERE media_urls IS NOT NULL AND array_length(media_urls, 1) > 0 AND deleted_at IS NULL;

-- Pinned posts
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_posts_pinned
ON posts (user_id, is_pinned, created_at DESC)
WHERE is_pinned = TRUE AND deleted_at IS NULL;

-- Full-text search on content
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_posts_content_fts
ON posts USING gin(to_tsvector('english', COALESCE(content, '')))
WHERE deleted_at IS NULL;

-- =================================================================
-- COMMENTS TABLE INDEXES
-- =================================================================

-- Post's comments
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_comments_post_id_created
ON comments (post_id, created_at DESC)
WHERE deleted_at IS NULL;

-- User's comments
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_comments_user_id_created
ON comments (user_id, created_at DESC)
WHERE deleted_at IS NULL;

-- Nested comments (thread replies)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_comments_parent_comment
ON comments (parent_comment_id, created_at ASC)
WHERE parent_comment_id IS NOT NULL AND deleted_at IS NULL;

-- Popular comments
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_comments_likes
ON comments (post_id, likes_count DESC)
WHERE deleted_at IS NULL;

-- =================================================================
-- SUBSCRIPTIONS TABLE INDEXES
-- =================================================================

-- Followers of user
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_subscriptions_following
ON subscriptions (following_id, created_at DESC)
WHERE state = 'accepted';

-- Following by user
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_subscriptions_follower
ON subscriptions (follower_id, created_at DESC)
WHERE state = 'accepted';

-- Check if A follows B (exact match) - unique index
CREATE UNIQUE INDEX CONCURRENTLY IF NOT EXISTS idx_subscriptions_unique
ON subscriptions (follower_id, following_id);

-- =================================================================
-- MESSAGES TABLE INDEXES
-- =================================================================

-- Chat messages
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_messages_chat_id_created
ON messages (chat_id, created_at DESC)
WHERE deleted_at IS NULL;

-- Sender's messages
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_messages_sender_id
ON messages (sender_id, created_at DESC)
WHERE deleted_at IS NULL;

-- Receiver's unread messages
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_messages_receiver_unread
ON messages (receiver_id, is_read, created_at DESC)
WHERE is_read = FALSE AND deleted_at IS NULL;

-- =================================================================
-- NOTIFICATIONS TABLE INDEXES
-- =================================================================

-- User's notifications
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_notifications_user_id_created
ON notifications (user_id, created_at DESC)
WHERE deleted_at IS NULL;

-- Unread notifications
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_notifications_user_unread
ON notifications (user_id, is_read, created_at DESC)
WHERE is_read = FALSE AND deleted_at IS NULL;

-- Notification by type
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_notifications_type
ON notifications (user_id, type, created_at DESC)
WHERE deleted_at IS NULL;

-- =================================================================
-- COMMENTS
-- =================================================================

COMMENT ON INDEX idx_users_shard_0_username IS 'For exact username lookup in login/profile';
COMMENT ON INDEX idx_posts_user_id_created IS 'For user timeline query';
COMMENT ON INDEX idx_posts_hashtags IS 'GIN index for hashtag search';
COMMENT ON INDEX idx_posts_engagement IS 'Computed index for trending algorithm';

