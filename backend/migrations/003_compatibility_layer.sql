-- ╔════════════════════════════════════════════════════════════════════════════╗
-- ║               USSR X - COMPATIBILITY LAYER FOR LEGACY BACKEND                ║
-- ║                    Bridges old backend with billion-scale DB                 ║
-- ╚════════════════════════════════════════════════════════════════════════════╝
--
-- This migration creates compatibility views and tables to allow the existing
-- backend code to work with the new billion-scale database schema.
--
-- AUTHOR: USSR X Engineering Team
-- VERSION: 1.0.0
-- DATE: November 2025

-- ═══════════════════════════════════════════════════════════════════════════════
-- CHECK IF BILLION-SCALE SCHEMA EXISTS
-- ═══════════════════════════════════════════════════════════════════════════════

DO $$
BEGIN
    -- Check if new schema tables exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'users') THEN
        RAISE EXCEPTION 'Billion-scale schema not found. Please run 001_billion_scale_schema.sql first';
    END IF;
END $$;

-- ═══════════════════════════════════════════════════════════════════════════════
-- COMPATIBILITY VIEWS - Map old table names to new schema
-- ═══════════════════════════════════════════════════════════════════════════════

-- Drop existing views if they exist
DROP VIEW IF EXISTS post_likes CASCADE;
DROP VIEW IF EXISTS post_comments CASCADE;
DROP VIEW IF EXISTS user_follows CASCADE;
DROP VIEW IF EXISTS post_shares CASCADE;
DROP VIEW IF EXISTS user_profiles CASCADE;

-- ═══════════════════════════════════════════════════════════════════════════════
-- POST_LIKES VIEW (maps to new 'likes' table)
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE OR REPLACE VIEW post_likes AS
SELECT 
    -- Generate consistent UUID from composite key for backward compatibility
    uuid_generate_v5(
        'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'::uuid, 
        user_id::text || ':' || target_id::text
    ) as id,
    target_id as post_id,
    user_id,
    created_at
FROM likes
WHERE target_type = 'post';

-- Create INSTEAD OF triggers for INSERT/DELETE operations
CREATE OR REPLACE FUNCTION post_likes_insert_trigger()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO likes (user_id, target_id, target_type, created_at)
    VALUES (NEW.user_id, NEW.post_id, 'post', COALESCE(NEW.created_at, NOW()))
    ON CONFLICT (user_id, target_id, target_type) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER post_likes_insert
    INSTEAD OF INSERT ON post_likes
    FOR EACH ROW
    EXECUTE FUNCTION post_likes_insert_trigger();

CREATE OR REPLACE FUNCTION post_likes_delete_trigger()
RETURNS TRIGGER AS $$
BEGIN
    DELETE FROM likes 
    WHERE user_id = OLD.user_id 
    AND target_id = OLD.post_id 
    AND target_type = 'post';
    RETURN OLD;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER post_likes_delete
    INSTEAD OF DELETE ON post_likes
    FOR EACH ROW
    EXECUTE FUNCTION post_likes_delete_trigger();

-- ═══════════════════════════════════════════════════════════════════════════════
-- POST_COMMENTS VIEW (maps to new 'comments' table)
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE OR REPLACE VIEW post_comments AS
SELECT 
    id,
    post_id,
    user_id,
    parent_comment_id as parent_id,
    content,
    is_deleted,
    created_at,
    updated_at
FROM comments;

-- Create INSTEAD OF triggers for INSERT/UPDATE/DELETE
CREATE OR REPLACE FUNCTION post_comments_insert_trigger()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO comments (
        id,
        post_id,
        user_id,
        parent_comment_id,
        content,
        is_deleted,
        created_at,
        updated_at
    ) VALUES (
        COALESCE(NEW.id, uuid_generate_v4()),
        NEW.post_id,
        NEW.user_id,
        NEW.parent_id,
        NEW.content,
        COALESCE(NEW.is_deleted, FALSE),
        COALESCE(NEW.created_at, NOW()),
        COALESCE(NEW.updated_at, NOW())
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER post_comments_insert
    INSTEAD OF INSERT ON post_comments
    FOR EACH ROW
    EXECUTE FUNCTION post_comments_insert_trigger();

CREATE OR REPLACE FUNCTION post_comments_update_trigger()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE comments SET
        content = NEW.content,
        is_deleted = NEW.is_deleted,
        updated_at = NOW()
    WHERE id = OLD.id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER post_comments_update
    INSTEAD OF UPDATE ON post_comments
    FOR EACH ROW
    EXECUTE FUNCTION post_comments_update_trigger();

CREATE OR REPLACE FUNCTION post_comments_delete_trigger()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE comments SET
        is_deleted = TRUE,
        deleted_at = NOW()
    WHERE id = OLD.id;
    RETURN OLD;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER post_comments_delete
    INSTEAD OF DELETE ON post_comments
    FOR EACH ROW
    EXECUTE FUNCTION post_comments_delete_trigger();

-- ═══════════════════════════════════════════════════════════════════════════════
-- USER_FOLLOWS VIEW (maps to new 'follows' table)
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE OR REPLACE VIEW user_follows AS
SELECT 
    -- Generate consistent UUID from composite key
    uuid_generate_v5(
        'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'::uuid,
        follower_id::text || ':' || following_id::text
    ) as id,
    follower_id,
    following_id as followed_id,
    CASE 
        WHEN is_blocked THEN 'blocked'
        WHEN is_muted THEN 'muted'
        ELSE 'accepted'
    END as status,
    created_at
FROM follows;

-- Create INSTEAD OF triggers
CREATE OR REPLACE FUNCTION user_follows_insert_trigger()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO follows (follower_id, following_id, created_at)
    VALUES (NEW.follower_id, NEW.followed_id, COALESCE(NEW.created_at, NOW()))
    ON CONFLICT (follower_id, following_id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER user_follows_insert
    INSTEAD OF INSERT ON user_follows
    FOR EACH ROW
    EXECUTE FUNCTION user_follows_insert_trigger();

CREATE OR REPLACE FUNCTION user_follows_delete_trigger()
RETURNS TRIGGER AS $$
BEGIN
    DELETE FROM follows
    WHERE follower_id = OLD.follower_id 
    AND following_id = OLD.followed_id;
    RETURN OLD;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER user_follows_delete
    INSTEAD OF DELETE ON user_follows
    FOR EACH ROW
    EXECUTE FUNCTION user_follows_delete_trigger();

-- ═══════════════════════════════════════════════════════════════════════════════
-- POST_SHARES VIEW (create actual table as it doesn't exist in billion-scale)
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS post_shares (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID NOT NULL,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    share_type VARCHAR(20) DEFAULT 'repost',
    comment TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(post_id, user_id)
);

-- Add foreign key after ensuring posts table exists
DO $$
BEGIN
    -- Only add foreign key if posts table has id column
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'posts' AND column_name = 'id') THEN
        ALTER TABLE post_shares 
            DROP CONSTRAINT IF EXISTS post_shares_post_id_fkey;
        ALTER TABLE post_shares 
            ADD CONSTRAINT post_shares_post_id_fkey 
            FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE;
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_post_shares_user ON post_shares(user_id);
CREATE INDEX IF NOT EXISTS idx_post_shares_post ON post_shares(post_id);
CREATE INDEX IF NOT EXISTS idx_post_shares_created ON post_shares(created_at DESC);

-- ═══════════════════════════════════════════════════════════════════════════════
-- USER_PROFILES VIEW (maps to users table with additional fields)
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE OR REPLACE VIEW user_profiles AS
SELECT 
    u.id as user_id,
    u.display_name,
    u.avatar_url,
    u.cover_url,
    u.bio,
    u.location_city as location,
    u.website_url as website,
    u.party_rank,
    u.points,
    u.followers_count,
    u.following_count,
    u.posts_count,
    u.created_at,
    u.updated_at
FROM users u;

-- ═══════════════════════════════════════════════════════════════════════════════
-- ADDITIONAL COMPATIBILITY TABLES
-- ═══════════════════════════════════════════════════════════════════════════════

-- Create user_settings table if backend needs it
CREATE TABLE IF NOT EXISTS user_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    email_notifications BOOLEAN DEFAULT TRUE,
    push_notifications BOOLEAN DEFAULT TRUE,
    privacy_level VARCHAR(20) DEFAULT 'public',
    language VARCHAR(5) DEFAULT 'ru',
    theme VARCHAR(20) DEFAULT 'light',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_settings_user ON user_settings(user_id);

-- Create notifications table if not exists (some backends expect different structure)
CREATE TABLE IF NOT EXISTS notifications_legacy (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255),
    message TEXT,
    data JSONB,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_legacy_user ON notifications_legacy(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_legacy_created ON notifications_legacy(created_at DESC);

-- ═══════════════════════════════════════════════════════════════════════════════
-- HELPER FUNCTIONS FOR BACKEND COMPATIBILITY
-- ═══════════════════════════════════════════════════════════════════════════════

-- Function to get post stats (used by backend)
CREATE OR REPLACE FUNCTION get_post_stats(post_uuid UUID)
RETURNS TABLE(
    likes_count BIGINT,
    comments_count BIGINT,
    shares_count BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        (SELECT COUNT(*) FROM post_likes WHERE post_id = post_uuid) as likes_count,
        (SELECT COUNT(*) FROM post_comments WHERE post_id = post_uuid AND is_deleted = FALSE) as comments_count,
        (SELECT COUNT(*) FROM post_shares WHERE post_id = post_uuid) as shares_count;
END;
$$ LANGUAGE plpgsql;

-- Function to get user stats (used by backend)
CREATE OR REPLACE FUNCTION get_user_stats(user_uuid UUID)
RETURNS TABLE(
    posts_count BIGINT,
    followers_count BIGINT,
    following_count BIGINT,
    likes_received BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        (SELECT COUNT(*) FROM posts WHERE user_id = user_uuid AND is_deleted = FALSE) as posts_count,
        (SELECT COUNT(*) FROM user_follows WHERE followed_id = user_uuid) as followers_count,
        (SELECT COUNT(*) FROM user_follows WHERE follower_id = user_uuid) as following_count,
        (SELECT COUNT(*) FROM post_likes pl 
         JOIN posts p ON pl.post_id = p.id 
         WHERE p.user_id = user_uuid) as likes_received;
END;
$$ LANGUAGE plpgsql;

-- ═══════════════════════════════════════════════════════════════════════════════
-- INDEX OPTIMIZATION FOR COMPATIBILITY QUERIES
-- ═══════════════════════════════════════════════════════════════════════════════

-- Ensure all necessary indexes exist on base tables
CREATE INDEX IF NOT EXISTS idx_likes_target_type ON likes(target_type, target_id);
CREATE INDEX IF NOT EXISTS idx_comments_post_user ON comments(post_id, user_id);
CREATE INDEX IF NOT EXISTS idx_follows_follower_following ON follows(follower_id, following_id);

-- ═══════════════════════════════════════════════════════════════════════════════
-- DATA MIGRATION (if switching from old schema)
-- ═══════════════════════════════════════════════════════════════════════════════

-- Migrate old post_likes data if table exists
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables 
               WHERE table_name = 'post_likes_old') THEN
        INSERT INTO likes (user_id, target_id, target_type, created_at)
        SELECT user_id, post_id, 'post', created_at
        FROM post_likes_old
        ON CONFLICT (user_id, target_id, target_type) DO NOTHING;
        
        RAISE NOTICE 'Migrated old post_likes data';
    END IF;
END $$;

-- ═══════════════════════════════════════════════════════════════════════════════
-- GRANT PERMISSIONS
-- ═══════════════════════════════════════════════════════════════════════════════

-- Grant permissions on views and new tables
DO $$
BEGIN
    -- Grant permissions to application user
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'ussrx_app') THEN
        GRANT SELECT, INSERT, UPDATE, DELETE ON post_likes TO ussrx_app;
        GRANT SELECT, INSERT, UPDATE, DELETE ON post_comments TO ussrx_app;
        GRANT SELECT, INSERT, UPDATE, DELETE ON user_follows TO ussrx_app;
        GRANT SELECT, INSERT, UPDATE, DELETE ON post_shares TO ussrx_app;
        GRANT SELECT ON user_profiles TO ussrx_app;
        GRANT SELECT, INSERT, UPDATE, DELETE ON user_settings TO ussrx_app;
        GRANT SELECT, INSERT, UPDATE, DELETE ON notifications_legacy TO ussrx_app;
        GRANT EXECUTE ON FUNCTION get_post_stats TO ussrx_app;
        GRANT EXECUTE ON FUNCTION get_user_stats TO ussrx_app;
    END IF;
    
    -- Also grant to default user
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'ussrx_admin') THEN
        GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO ussrx_admin;
        GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO ussrx_admin;
        GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO ussrx_admin;
    END IF;
END $$;

-- ═══════════════════════════════════════════════════════════════════════════════
-- VERIFICATION
-- ═══════════════════════════════════════════════════════════════════════════════

DO $$
DECLARE
    view_count INTEGER;
    table_count INTEGER;
BEGIN
    -- Count created views
    SELECT COUNT(*) INTO view_count
    FROM information_schema.views 
    WHERE table_schema = 'public' 
    AND table_name IN ('post_likes', 'post_comments', 'user_follows', 'user_profiles');
    
    -- Count compatibility tables
    SELECT COUNT(*) INTO table_count
    FROM information_schema.tables
    WHERE table_schema = 'public'
    AND table_name IN ('post_shares', 'user_settings', 'notifications_legacy');
    
    RAISE NOTICE '════════════════════════════════════════════════';
    RAISE NOTICE ' COMPATIBILITY LAYER INSTALLED SUCCESSFULLY!';
    RAISE NOTICE '════════════════════════════════════════════════';
    RAISE NOTICE ' ✓ Views created: %', view_count;
    RAISE NOTICE ' ✓ Tables created: %', table_count;
    RAISE NOTICE ' ✓ Backend compatibility: READY';
    RAISE NOTICE '════════════════════════════════════════════════';
END $$;

-- Record migration
INSERT INTO migrations (version, name, executed_at) 
VALUES ('003', 'compatibility_layer', NOW())
ON CONFLICT (version) DO NOTHING;
