-- USSR X - Complete Database Schema
SET client_min_messages TO WARNING;

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (sharded across 4 shards)
DO $$ 
BEGIN
    FOR shard_id IN 0..3 LOOP
        EXECUTE format('
            CREATE TABLE IF NOT EXISTS users_shard_%s (
                id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
                username VARCHAR(50) UNIQUE NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                display_name VARCHAR(100),
                avatar_url TEXT,
                cover_url TEXT,
                bio TEXT,
                party_rank VARCHAR(50) DEFAULT ''Рядовой'',
                party_number VARCHAR(50),
                points INTEGER DEFAULT 0,
                level INTEGER DEFAULT 1,
                badges TEXT[] DEFAULT ''{}'',
                tier VARCHAR(20) DEFAULT ''free'',
                is_verified BOOLEAN DEFAULT false,
                is_online BOOLEAN DEFAULT false,
                last_seen TIMESTAMP DEFAULT NOW(),
                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
            )
        ', shard_id);
        
        -- Create indexes for users
        EXECUTE format('
            CREATE INDEX IF NOT EXISTS idx_users_shard_%s_username 
            ON users_shard_%s (username)
        ', shard_id, shard_id);
        
        EXECUTE format('
            CREATE INDEX IF NOT EXISTS idx_users_shard_%s_email 
            ON users_shard_%s (email)
        ', shard_id, shard_id);
        
        EXECUTE format('
            CREATE INDEX IF NOT EXISTS idx_users_shard_%s_created_at 
            ON users_shard_%s (created_at DESC)
        ', shard_id, shard_id);
    END LOOP;
END $$;

-- Posts template for partitioning
CREATE TABLE IF NOT EXISTS posts_template (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    content TEXT NOT NULL,
    media_urls TEXT[] DEFAULT '{}',
    hashtags TEXT[] DEFAULT '{}',
    likes_count INTEGER DEFAULT 0,
    comments_count INTEGER DEFAULT 0,
    reposts_count INTEGER DEFAULT 0,
    views_count INTEGER DEFAULT 0,
    visibility VARCHAR(20) DEFAULT 'public',
    is_pinned BOOLEAN DEFAULT false,
    language VARCHAR(10) DEFAULT 'ru',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Create posts partitions for current month
DO $$ 
DECLARE
    current_year_month TEXT := to_char(CURRENT_DATE, 'YYYY_MM');
BEGIN
    FOR shard_id IN 0..3 LOOP
        EXECUTE format('
            CREATE TABLE IF NOT EXISTS posts_%s_shard_%s (
                LIKE posts_template INCLUDING ALL,
                CONSTRAINT posts_%s_shard_%s_pkey PRIMARY KEY (id)
            )
        ', current_year_month, shard_id, current_year_month, shard_id);
        
        -- Create posts indexes
        EXECUTE format('
            CREATE INDEX IF NOT EXISTS idx_posts_%s_shard_%s_user_id 
            ON posts_%s_shard_%s (user_id)
        ', current_year_month, shard_id, current_year_month, shard_id);
        
        EXECUTE format('
            CREATE INDEX IF NOT EXISTS idx_posts_%s_shard_%s_created_at 
            ON posts_%s_shard_%s (created_at DESC)
        ', current_year_month, shard_id, current_year_month, shard_id);
        
        EXECUTE format('
            CREATE INDEX IF NOT EXISTS idx_posts_%s_shard_%s_hashtags 
            ON posts_%s_shard_%s USING GIN(hashtags)
        ', current_year_month, shard_id, current_year_month, shard_id);
    END LOOP;
END $$;

-- Comments table (sharded)
DO $$ 
BEGIN
    FOR shard_id IN 0..3 LOOP
        EXECUTE format('
            CREATE TABLE IF NOT EXISTS comments_shard_%s (
                id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
                post_id UUID NOT NULL,
                user_id UUID NOT NULL,
                parent_comment_id UUID,
                content TEXT NOT NULL,
                likes_count INTEGER DEFAULT 0,
                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
            )
        ', shard_id);
        
        EXECUTE format('
            CREATE INDEX IF NOT EXISTS idx_comments_shard_%s_post_id 
            ON comments_shard_%s (post_id)
        ', shard_id, shard_id);
        
        EXECUTE format('
            CREATE INDEX IF NOT EXISTS idx_comments_shard_%s_user_id 
            ON comments_shard_%s (user_id)
        ', shard_id, shard_id);
    END LOOP;
END $$;

-- Messages table (sharded)
DO $$ 
BEGIN
    FOR shard_id IN 0..3 LOOP
        EXECUTE format('
            CREATE TABLE IF NOT EXISTS messages_shard_%s (
                id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
                chat_id UUID NOT NULL,
                sender_id UUID NOT NULL,
                receiver_id UUID NOT NULL,
                content TEXT NOT NULL,
                media_url TEXT,
                message_type VARCHAR(20) DEFAULT ''text'',
                is_read BOOLEAN DEFAULT false,
                created_at TIMESTAMP DEFAULT NOW()
            )
        ', shard_id);
        
        EXECUTE format('
            CREATE INDEX IF NOT EXISTS idx_messages_shard_%s_chat_id 
            ON messages_shard_%s (chat_id)
        ', shard_id, shard_id);
        
        EXECUTE format('
            CREATE INDEX IF NOT EXISTS idx_messages_shard_%s_sender_id 
            ON messages_shard_%s (sender_id)
        ', shard_id, shard_id);
    END LOOP;
END $$;

-- ================================================================
-- Communities table (global, not sharded)
-- ================================================================
DROP TABLE IF EXISTS communities CASCADE;

CREATE TABLE communities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    avatar_url TEXT,
    cover_url TEXT,
    community_type VARCHAR(20) NOT NULL DEFAULT 'public' CHECK (community_type IN ('public', 'private', 'closed')),
    community_category VARCHAR(50) DEFAULT 'general',
    creator_id UUID NOT NULL,
    members_count INTEGER DEFAULT 0,
    posts_count INTEGER DEFAULT 0,
    is_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Communities indexes (исправлены имена индексов)
CREATE INDEX IF NOT EXISTS idx_communities_slug ON communities (slug);
CREATE INDEX IF NOT EXISTS idx_communities_creator_id ON communities (creator_id);
CREATE INDEX IF NOT EXISTS idx_communities_community_type ON communities (community_type);
CREATE INDEX IF NOT EXISTS idx_communities_community_category ON communities (community_category);
CREATE INDEX IF NOT EXISTS idx_communities_created_at ON communities (created_at DESC);

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION update_communities_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS communities_updated_at_trigger ON communities;
CREATE TRIGGER communities_updated_at_trigger
  BEFORE UPDATE ON communities
  FOR EACH ROW
  EXECUTE FUNCTION update_communities_updated_at();

COMMENT ON TABLE communities IS 'Global communities table (not sharded)';
COMMENT ON COLUMN communities.community_type IS 'Type: public, private, or closed';
COMMENT ON COLUMN communities.community_category IS 'Category: general, gaming, tech, etc.';
COMMENT ON COLUMN communities.slug IS 'SEO-friendly URL slug';

-- Subscriptions table (sharded)
DO $$ 
BEGIN
    FOR shard_id IN 0..3 LOOP
        EXECUTE format('
            CREATE TABLE IF NOT EXISTS subscriptions_shard_%s (
                id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
                follower_id UUID NOT NULL,
                following_id UUID NOT NULL,
                created_at TIMESTAMP DEFAULT NOW(),
                UNIQUE(follower_id, following_id)
            )
        ', shard_id);
        
        EXECUTE format('
            CREATE INDEX IF NOT EXISTS idx_subscriptions_shard_%s_follower 
            ON subscriptions_shard_%s (follower_id)
        ', shard_id, shard_id);
        
        EXECUTE format('
            CREATE INDEX IF NOT EXISTS idx_subscriptions_shard_%s_following 
            ON subscriptions_shard_%s (following_id)
        ', shard_id, shard_id);
    END LOOP;
END $$;

-- Likes table (sharded)
DO $$ 
BEGIN
    FOR shard_id IN 0..3 LOOP
        EXECUTE format('
            CREATE TABLE IF NOT EXISTS likes_shard_%s (
                id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
                user_id UUID NOT NULL,
                post_id UUID NOT NULL,
                created_at TIMESTAMP DEFAULT NOW(),
                UNIQUE(user_id, post_id)
            )
        ', shard_id);
    END LOOP;
END $$;

-- Notifications table (sharded)
DO $$ 
BEGIN
    FOR shard_id IN 0..3 LOOP
        EXECUTE format('
            CREATE TABLE IF NOT EXISTS notifications_shard_%s (
                id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
                user_id UUID NOT NULL,
                type VARCHAR(50) NOT NULL,
                actor_id UUID,
                target_id UUID,
                message TEXT,
                is_read BOOLEAN DEFAULT false,
                created_at TIMESTAMP DEFAULT NOW()
            )
        ', shard_id);
        
        EXECUTE format('
            CREATE INDEX IF NOT EXISTS idx_notifications_shard_%s_user_id 
            ON notifications_shard_%s (user_id, created_at DESC)
        ', shard_id, shard_id);
    END LOOP;
END $$;

-- User badges table (sharded)
DO $$ 
BEGIN
    FOR shard_id IN 0..3 LOOP
        EXECUTE format('
            CREATE TABLE IF NOT EXISTS user_badges_shard_%s (
                id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
                user_id UUID NOT NULL,
                badge_name VARCHAR(100) NOT NULL,
                badge_type VARCHAR(50),
                awarded_at TIMESTAMP DEFAULT NOW(),
                UNIQUE(user_id, badge_name)
            )
        ', shard_id);
    END LOOP;
END $$;

-- Create utility functions
CREATE OR REPLACE FUNCTION get_user_shard(user_id UUID)
RETURNS INTEGER AS $$
BEGIN
    RETURN (abs(hashtext(user_id::text)) % 4);
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION archive_old_posts()
RETURNS void AS $$
BEGIN
    -- This function would move old posts to archive
    -- Implementation for later
    NULL;
END;
$$ LANGUAGE plpgsql;

-- Create some useful views
CREATE OR REPLACE VIEW active_users AS
SELECT u.*, 
       COUNT(DISTINCT p.id) as post_count,
       COUNT(DISTINCT s.id) as follower_count
FROM users_shard_0 u
LEFT JOIN posts_2025_11_shard_0 p ON p.user_id = u.id
LEFT JOIN subscriptions_shard_0 s ON s.following_id = u.id
GROUP BY u.id;

-- Insert initial test data
INSERT INTO users_shard_0 (username, email, password_hash, display_name, party_rank, is_verified) 
VALUES 
('comrade_ivan', 'ivan@ussrx.com', '$2b$10$examplehash', 'Иван Петров', 'Сержант', true),
('red_guard', 'guard@ussrx.com', '$2b$10$examplehash', 'Анна Сидорова', 'Лейтенант', true)
ON CONFLICT (username) DO NOTHING;

-- Reset client messages level
RESET client_min_messages;

