-- Русский: USSR X Database Schema с Sharding Support
-- Поддержка масштабирования до 1B+ users

-- ============================================
-- PHASE 1: INITIAL (4 SHARDS, до 50K users)
-- ============================================

-- Русский: Users table (sharded by user_id % 4)

CREATE TABLE IF NOT EXISTS users_shard_0 (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  display_name VARCHAR(100),
  avatar_url TEXT,
  cover_url TEXT,
  bio TEXT,
  
  -- USSR theme fields
  party_rank VARCHAR(50) DEFAULT 'Рядовой',
  party_number VARCHAR(20),
  points INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  badges TEXT[], -- Array of badge IDs
  
  -- Subscription tier
  tier VARCHAR(20) DEFAULT 'free', -- 'free', 'premium', 'enterprise'
  subscription_expires_at TIMESTAMP,
  
  -- Status
  is_verified BOOLEAN DEFAULT FALSE,
  is_online BOOLEAN DEFAULT FALSE,
  last_seen TIMESTAMP,
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  -- Indexes
  CONSTRAINT users_shard_0_username_key UNIQUE (username),
  CONSTRAINT users_shard_0_email_key UNIQUE (email)
);

-- Repeat for shards 1, 2, 3
CREATE TABLE IF NOT EXISTS users_shard_1 (LIKE users_shard_0 INCLUDING ALL);
CREATE TABLE IF NOT EXISTS users_shard_2 (LIKE users_shard_0 INCLUDING ALL);
CREATE TABLE IF NOT EXISTS users_shard_3 (LIKE users_shard_0 INCLUDING ALL);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_shard_0_created_at ON users_shard_0(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_users_shard_0_tier ON users_shard_0(tier);
CREATE INDEX IF NOT EXISTS idx_users_shard_1_created_at ON users_shard_1(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_users_shard_1_tier ON users_shard_1(tier);
CREATE INDEX IF NOT EXISTS idx_users_shard_2_created_at ON users_shard_2(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_users_shard_2_tier ON users_shard_2(tier);
CREATE INDEX IF NOT EXISTS idx_users_shard_3_created_at ON users_shard_3(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_users_shard_3_tier ON users_shard_3(tier);

-- ============================================
-- POSTS TABLE (Sharded + Date Partitioned)
-- ============================================

-- Русский: Posts table structure (template)
CREATE TABLE IF NOT EXISTS posts_template (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  content TEXT NOT NULL,
  media_urls TEXT[],
  hashtags TEXT[],
  
  -- Engagement metrics
  likes_count INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  retweets_count INTEGER DEFAULT 0,
  views_count INTEGER DEFAULT 0,
  
  -- Community/visibility
  community_id UUID,
  visibility VARCHAR(20) DEFAULT 'public', -- 'public', 'followers', 'private'
  is_pinned BOOLEAN DEFAULT FALSE,
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Русский: Create sharded + partitioned posts tables
-- Format: posts_YYYY_MM_shard_N

-- Example for October 2025, Shard 0
CREATE TABLE IF NOT EXISTS posts_2025_10_shard_0 (LIKE posts_template INCLUDING ALL);
CREATE INDEX IF NOT EXISTS idx_posts_2025_10_shard_0_user_id ON posts_2025_10_shard_0(user_id);
CREATE INDEX IF NOT EXISTS idx_posts_2025_10_shard_0_created_at ON posts_2025_10_shard_0(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_2025_10_shard_0_hashtags ON posts_2025_10_shard_0 USING GIN(hashtags);

-- Repeat for shards 1, 2, 3
CREATE TABLE IF NOT EXISTS posts_2025_10_shard_1 (LIKE posts_template INCLUDING ALL);
CREATE TABLE IF NOT EXISTS posts_2025_10_shard_2 (LIKE posts_template INCLUDING ALL);
CREATE TABLE IF NOT EXISTS posts_2025_10_shard_3 (LIKE posts_template INCLUDING ALL);

CREATE INDEX IF NOT EXISTS idx_posts_2025_10_shard_1_user_id ON posts_2025_10_shard_1(user_id);
CREATE INDEX IF NOT EXISTS idx_posts_2025_10_shard_2_user_id ON posts_2025_10_shard_2(user_id);
CREATE INDEX IF NOT EXISTS idx_posts_2025_10_shard_3_user_id ON posts_2025_10_shard_3(user_id);

-- ============================================
-- COMMENTS TABLE (Sharded)
-- ============================================

CREATE TABLE IF NOT EXISTS comments_shard_0 (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL,
  user_id UUID NOT NULL,
  parent_comment_id UUID, -- For nested comments
  content TEXT NOT NULL,
  likes_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS comments_shard_1 (LIKE comments_shard_0 INCLUDING ALL);
CREATE TABLE IF NOT EXISTS comments_shard_2 (LIKE comments_shard_0 INCLUDING ALL);
CREATE TABLE IF NOT EXISTS comments_shard_3 (LIKE comments_shard_0 INCLUDING ALL);

CREATE INDEX IF NOT EXISTS idx_comments_shard_0_post_id ON comments_shard_0(post_id);
CREATE INDEX IF NOT EXISTS idx_comments_shard_1_post_id ON comments_shard_1(post_id);
CREATE INDEX IF NOT EXISTS idx_comments_shard_2_post_id ON comments_shard_2(post_id);
CREATE INDEX IF NOT EXISTS idx_comments_shard_3_post_id ON comments_shard_3(post_id);

-- ============================================
-- MESSAGES TABLE (Sharded by sender_id)
-- ============================================

CREATE TABLE IF NOT EXISTS messages_shard_0 (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_id UUID NOT NULL,
  sender_id UUID NOT NULL,
  receiver_id UUID NOT NULL,
  content TEXT NOT NULL,
  media_url TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS messages_shard_1 (LIKE messages_shard_0 INCLUDING ALL);
CREATE TABLE IF NOT EXISTS messages_shard_2 (LIKE messages_shard_0 INCLUDING ALL);
CREATE TABLE IF NOT EXISTS messages_shard_3 (LIKE messages_shard_0 INCLUDING ALL);

CREATE INDEX IF NOT EXISTS idx_messages_shard_0_chat_id ON messages_shard_0(chat_id);
CREATE INDEX IF NOT EXISTS idx_messages_shard_1_chat_id ON messages_shard_1(chat_id);
CREATE INDEX IF NOT EXISTS idx_messages_shard_2_chat_id ON messages_shard_2(chat_id);
CREATE INDEX IF NOT EXISTS idx_messages_shard_3_chat_id ON messages_shard_3(chat_id);

-- ============================================
-- NON-SHARDED TABLES (Global data)
-- ============================================

-- Communities (не требует sharding, относительно мало записей)
CREATE TABLE IF NOT EXISTS communities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  avatar_url TEXT,
  cover_url TEXT,
  type VARCHAR(20) CHECK (type IN ('public', 'private', 'closed')),
  category VARCHAR(50),
  creator_id UUID NOT NULL,
  members_count INTEGER DEFAULT 0,
  posts_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_communities_category ON communities(category);
CREATE INDEX IF NOT EXISTS idx_communities_type ON communities(type);

-- User Badges (sharded по user_id)
CREATE TABLE IF NOT EXISTS user_badges_shard_0 (
  user_id UUID NOT NULL,
  badge_id VARCHAR(50) NOT NULL,
  earned_at TIMESTAMP DEFAULT NOW(),
  PRIMARY KEY (user_id, badge_id)
);

CREATE TABLE IF NOT EXISTS user_badges_shard_1 (LIKE user_badges_shard_0 INCLUDING ALL);
CREATE TABLE IF NOT EXISTS user_badges_shard_2 (LIKE user_badges_shard_0 INCLUDING ALL);
CREATE TABLE IF NOT EXISTS user_badges_shard_3 (LIKE user_badges_shard_0 INCLUDING ALL);

-- Subscriptions (sharded по user_id)
CREATE TABLE IF NOT EXISTS subscriptions_shard_0 (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  plan_id VARCHAR(50) NOT NULL,
  status VARCHAR(20) CHECK (status IN ('active', 'cancelled', 'expired')),
  billing_cycle VARCHAR(20) CHECK (billing_cycle IN ('monthly', 'yearly')),
  started_at TIMESTAMP NOT NULL,
  current_period_start TIMESTAMP NOT NULL,
  current_period_end TIMESTAMP NOT NULL,
  cancelled_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS subscriptions_shard_1 (LIKE subscriptions_shard_0 INCLUDING ALL);
CREATE TABLE IF NOT EXISTS subscriptions_shard_2 (LIKE subscriptions_shard_0 INCLUDING ALL);
CREATE TABLE IF NOT EXISTS subscriptions_shard_3 (LIKE subscriptions_shard_0 INCLUDING ALL);

-- ============================================
-- HOT/WARM/COLD DATA STRATEGY
-- ============================================

-- Русский: Partitioning strategy для архивации старых данных
-- Hot data: Last 30 days (in main tables)
-- Warm data: 30-90 days (in separate partitions)
-- Cold data: 90+ days (move to S3/Glacier)

-- Example: Create archive table for old posts
CREATE TABLE IF NOT EXISTS posts_archive (
  LIKE posts_template INCLUDING ALL
);

-- Function to archive old posts (run monthly)
CREATE OR REPLACE FUNCTION archive_old_posts()
RETURNS void AS $$
BEGIN
  -- Move posts older than 90 days to archive
  INSERT INTO posts_archive
  SELECT * FROM posts_2025_10_shard_0
  WHERE created_at < NOW() - INTERVAL '90 days';
  
  DELETE FROM posts_2025_10_shard_0
  WHERE created_at < NOW() - INTERVAL '90 days';
  
  -- Repeat for other shards...
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- UTILITY FUNCTIONS
-- ============================================

-- Function to get shard ID from user_id
CREATE OR REPLACE FUNCTION get_user_shard(p_user_id UUID, p_total_shards INTEGER DEFAULT 4)
RETURNS INTEGER AS $$
DECLARE
  hash BIGINT;
BEGIN
  -- Simple hash function (can be improved)
  hash := abs(('x' || substr(md5(p_user_id::TEXT), 1, 16))::bit(64)::BIGINT);
  RETURN hash % p_total_shards;
END;
$$ LANGUAGE plpgsql;

-- Example usage:
-- SELECT get_user_shard('550e8400-e29b-41d4-a716-446655440000'::UUID); -- Returns 0-3

-- ============================================
-- CONNECTION POOL MONITORING
-- ============================================

-- View for connection pool stats
CREATE OR REPLACE VIEW connection_pool_stats AS
SELECT
  datname AS database,
  count(*) AS total_connections,
  count(*) FILTER (WHERE state = 'active') AS active_connections,
  count(*) FILTER (WHERE state = 'idle') AS idle_connections,
  count(*) FILTER (WHERE wait_event IS NOT NULL) AS waiting_connections
FROM pg_stat_activity
WHERE datname IS NOT NULL
GROUP BY datname;

-- Query to check slow queries
CREATE OR REPLACE VIEW slow_queries AS
SELECT
  pid,
  now() - pg_stat_activity.query_start AS duration,
  query,
  state
FROM pg_stat_activity
WHERE (now() - pg_stat_activity.query_start) > interval '1 second'
  AND state = 'active'
ORDER BY duration DESC;

-- ============================================
-- PERFORMANCE NOTES
-- ============================================

/*
1. Sharding Strategy:
   - Initial: 4 shards (до 50K users)
   - Growth: 16 shards (50K - 500K users)
   - Scale: 64 shards (500K+ users)

2. Index Strategy:
   - Primary key on id (UUID)
   - Index on user_id for fast user queries
   - Index on created_at for time-based queries
   - GIN index on arrays (hashtags, badges)

3. Hot Data Strategy:
   - Keep last 30 days in main tables
   - Archive 30-90 days to warm storage
   - Move 90+ days to cold storage (S3)

4. Query Optimization:
   - Use prepared statements
   - Use connection pooling (max 20 connections)
   - Use read replicas for read-heavy queries
   - Use Redis for caching hot data

5. Monitoring:
   - Track query duration (target <50ms p99)
   - Monitor connection pool utilization (<80%)
   - Alert on slow queries (>1s)
*/

