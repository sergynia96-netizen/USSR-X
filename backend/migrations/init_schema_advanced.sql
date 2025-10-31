-- Русский: Production-Ready Database Schema для USSR X
-- Compatible с Advanced API endpoints

-- Русский: Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- For full-text search

-- ============ USERS ============

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    display_name VARCHAR(100),
    bio TEXT,
    avatar_url VARCHAR(500),
    is_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============ POSTS ============

CREATE TABLE IF NOT EXISTS posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(500),
    content TEXT NOT NULL,
    media_urls TEXT[],
    community_id UUID,
    is_pinned BOOLEAN DEFAULT FALSE,
    is_archived BOOLEAN DEFAULT FALSE,
    visibility VARCHAR(20) DEFAULT 'public',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============ COMMENTS ============

CREATE TABLE IF NOT EXISTS post_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    parent_id UUID REFERENCES post_comments(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============ LIKES ============

CREATE TABLE IF NOT EXISTS post_likes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(post_id, user_id)
);

-- ============ SHARES ============

CREATE TABLE IF NOT EXISTS post_shares (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============ TAGS ============

CREATE TABLE IF NOT EXISTS post_tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    tag VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(post_id, tag)
);

-- ============ FOLLOWS ============

CREATE TABLE IF NOT EXISTS user_follows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    follower_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    followed_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'accepted',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(follower_id, followed_id)
);

-- ============ COMMUNITIES ============

CREATE TABLE IF NOT EXISTS communities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) UNIQUE NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    description TEXT,
    avatar_url VARCHAR(500),
    banner_url VARCHAR(500),
    creator_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    member_count INTEGER DEFAULT 0,
    post_count INTEGER DEFAULT 0,
    is_private BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============ NOTIFICATIONS ============

CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    content TEXT,
    data JSONB,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============ INDEXES ============

-- Posts indexes
CREATE INDEX IF NOT EXISTS idx_posts_author_id ON posts(author_id);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_community_id ON posts(community_id) WHERE community_id IS NOT NULL;

-- Full-text search indexes (GIN)
CREATE INDEX IF NOT EXISTS idx_posts_fulltext ON posts USING GIN (to_tsvector('english', title || ' ' || content));
CREATE INDEX IF NOT EXISTS idx_users_fulltext ON users USING GIN (to_tsvector('english', username || ' ' || COALESCE(display_name, '') || ' ' || COALESCE(bio, '')));

-- Comments indexes
CREATE INDEX IF NOT EXISTS idx_post_comments_post_id ON post_comments(post_id);
CREATE INDEX IF NOT EXISTS idx_post_comments_user_id ON post_comments(user_id);
CREATE INDEX IF NOT EXISTS idx_post_comments_created_at ON post_comments(created_at DESC);

-- Likes indexes
CREATE INDEX IF NOT EXISTS idx_post_likes_post_id ON post_likes(post_id);
CREATE INDEX IF NOT EXISTS idx_post_likes_user_id ON post_likes(user_id);
CREATE INDEX IF NOT EXISTS idx_post_likes_created_at ON post_likes(created_at DESC);

-- Shares indexes
CREATE INDEX IF NOT EXISTS idx_post_shares_post_id ON post_shares(post_id);
CREATE INDEX IF NOT EXISTS idx_post_shares_created_at ON post_shares(created_at DESC);

-- Tags indexes
CREATE INDEX IF NOT EXISTS idx_post_tags_tag ON post_tags(tag);
CREATE INDEX IF NOT EXISTS idx_post_tags_post_id ON post_tags(post_id);
CREATE INDEX IF NOT EXISTS idx_post_tags_created_at ON post_tags(created_at DESC);

-- Follows indexes
CREATE INDEX IF NOT EXISTS idx_user_follows_follower_id ON user_follows(follower_id);
CREATE INDEX IF NOT EXISTS idx_user_follows_followed_id ON user_follows(followed_id);

-- Notifications indexes
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);

-- ============ VIEWS ============

-- Русский: View для постов со статистикой
CREATE OR REPLACE VIEW posts_with_stats AS
SELECT 
    p.*,
    COALESCE(l.likes_count, 0) as likes,
    COALESCE(c.comments_count, 0) as comments,
    COALESCE(s.shares_count, 0) as shares
FROM posts p
LEFT JOIN (
    SELECT post_id, COUNT(*) as likes_count 
    FROM post_likes 
    GROUP BY post_id
) l ON p.id = l.post_id
LEFT JOIN (
    SELECT post_id, COUNT(*) as comments_count 
    FROM post_comments 
    GROUP BY post_id
) c ON p.id = c.post_id
LEFT JOIN (
    SELECT post_id, COUNT(*) as shares_count 
    FROM post_shares 
    GROUP BY post_id
) s ON p.id = s.post_id;

-- Русский: View для пользователей со статистикой
CREATE OR REPLACE VIEW users_with_stats AS
SELECT 
    u.*,
    COALESCE(f.followers_count, 0) as followers,
    COALESCE(p.posts_count, 0) as posts
FROM users u
LEFT JOIN (
    SELECT followed_id, COUNT(*) as followers_count 
    FROM user_follows 
    GROUP BY followed_id
) f ON u.id = f.followed_id
LEFT JOIN (
    SELECT author_id, COUNT(*) as posts_count 
    FROM posts 
    GROUP BY author_id
) p ON u.id = p.author_id;

-- ============ TRIGGERS ============

-- Русский: Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_posts_updated_at BEFORE UPDATE ON posts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_post_comments_updated_at BEFORE UPDATE ON post_comments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============ FUNCTIONS ============

-- Русский: Function для получения trending score
CREATE OR REPLACE FUNCTION get_trending_score(
    likes_count INTEGER,
    comments_count INTEGER,
    shares_count INTEGER
) RETURNS NUMERIC AS $$
BEGIN
    RETURN (
        COALESCE(likes_count, 0) * 1.0 +
        COALESCE(comments_count, 0) * 2.0 +
        COALESCE(shares_count, 0) * 5.0
    );
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- ============ TEST DATA ============

-- Тестовые пользователи
INSERT INTO users (username, email, password_hash, display_name, bio) VALUES
('admin', 'admin@ussr.com', '$2b$12$dummy', 'Администратор', 'System administrator'),
('user1', 'user1@ussr.com', '$2b$12$dummy', 'Товарищ Иванов', 'Активный участник советской сети'),
('user2', 'user2@ussr.com', '$2b$12$dummy', 'Товарищ Петров', 'Любитель политических дискуссий'),
('user3', 'user3@ussr.com', '$2b$12$dummy', 'Товарищ Сидоров', 'Фанат советской истории')
ON CONFLICT (username) DO NOTHING;

-- Тестовые посты
INSERT INTO posts (author_id, title, content) 
SELECT 
    u.id,
    'Добро пожаловать в СССР X!',
    'Социальная сеть нового поколения с советской эстетикой. Присоединяйтесь!'
FROM users u WHERE u.username = 'admin'
ON CONFLICT DO NOTHING;

INSERT INTO posts (author_id, title, content) 
SELECT 
    u.id,
    'Тестовый пост для проверки',
    'Это тестовый пост для проверки функционала сети. #test #ussr'
FROM users u WHERE u.username = 'user1'
ON CONFLICT DO NOTHING;

-- Тестовые теги
INSERT INTO post_tags (post_id, tag)
SELECT p.id, 'ussr'
FROM posts p
WHERE p.title LIKE '%СССР X%'
ON CONFLICT DO NOTHING;

INSERT INTO post_tags (post_id, tag)
SELECT p.id, 'test'
FROM posts p
WHERE p.title LIKE '%Тестовый%'
ON CONFLICT DO NOTHING;

-- Тестовые подписки
INSERT INTO user_follows (follower_id, followed_id)
SELECT u1.id, u2.id
FROM users u1, users u2
WHERE u1.username = 'user1' AND u2.username = 'admin'
ON CONFLICT DO NOTHING;

-- ============ CLEANUP ============

-- Русский: Function для cleanup старых уведомлений (>30 дней)
CREATE OR REPLACE FUNCTION cleanup_old_notifications() RETURNS void AS $$
BEGIN
    DELETE FROM notifications 
    WHERE created_at < NOW() - INTERVAL '30 days' 
    AND is_read = TRUE;
END;
$$ LANGUAGE plpgsql;

-- ============ ANALYTICS TABLES (Optional) ============

-- Русский: Таблица для кэширования аналитики (optional для очень больших нагрузок)
CREATE TABLE IF NOT EXISTS analytics_cache (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cache_key VARCHAR(255) UNIQUE NOT NULL,
    cache_data JSONB NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_analytics_cache_key ON analytics_cache(cache_key);
CREATE INDEX IF NOT EXISTS idx_analytics_cache_expires ON analytics_cache(expires_at);

-- ============ SCHEMA INFO ============

COMMENT ON TABLE users IS 'Пользователи системы';
COMMENT ON TABLE posts IS 'Посты пользователей';
COMMENT ON TABLE post_comments IS 'Комментарии к постам';
COMMENT ON TABLE post_likes IS 'Лайки постов';
COMMENT ON TABLE post_shares IS 'Репосты';
COMMENT ON TABLE post_tags IS 'Теги постов для поиска';
COMMENT ON TABLE user_follows IS 'Подписки пользователей';
COMMENT ON TABLE notifications IS 'Уведомления пользователей';

-- ============ END ============

-- Русский: Schema version
CREATE TABLE IF NOT EXISTS schema_version (
    version VARCHAR(20) PRIMARY KEY,
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO schema_version (version) VALUES ('2.1.0-advanced')
ON CONFLICT (version) DO NOTHING;

