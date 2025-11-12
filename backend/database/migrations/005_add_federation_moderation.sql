-- USSR X - Federation Moderation Tables
-- Таблицы для блокировки и одобрения доменов

SET client_min_messages TO WARNING;

-- Заблокированные домены
CREATE TABLE IF NOT EXISTS blocked_domains (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    domain VARCHAR(255) UNIQUE NOT NULL,
    reason TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Одобренные домены (белый список)
CREATE TABLE IF NOT EXISTS allowed_domains (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    domain VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Remote posts (для связи локальных постов с удаленными)
CREATE TABLE IF NOT EXISTS remote_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    local_post_id UUID NOT NULL,
    remote_post_url TEXT UNIQUE NOT NULL,
    remote_actor_url TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    CONSTRAINT fk_remote_posts_local FOREIGN KEY (local_post_id) REFERENCES posts(id) ON DELETE CASCADE
);

-- Remote likes (лайки от удаленных пользователей)
CREATE TABLE IF NOT EXISTS remote_likes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID NOT NULL,
    remote_actor_url TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    CONSTRAINT fk_remote_likes_post FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
    UNIQUE(post_id, remote_actor_url)
);

-- Remote reposts (репосты от удаленных пользователей)
CREATE TABLE IF NOT EXISTS remote_reposts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID NOT NULL,
    remote_actor_url TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    CONSTRAINT fk_remote_reposts_post FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
    UNIQUE(post_id, remote_actor_url)
);

-- Индексы
CREATE INDEX IF NOT EXISTS idx_blocked_domains_domain ON blocked_domains (domain);
CREATE INDEX IF NOT EXISTS idx_allowed_domains_domain ON allowed_domains (domain);
CREATE INDEX IF NOT EXISTS idx_remote_posts_local_post ON remote_posts (local_post_id);
CREATE INDEX IF NOT EXISTS idx_remote_posts_remote_url ON remote_posts (remote_post_url);
CREATE INDEX IF NOT EXISTS idx_remote_likes_post ON remote_likes (post_id);
CREATE INDEX IF NOT EXISTS idx_remote_reposts_post ON remote_reposts (post_id);

-- Комментарии
COMMENT ON TABLE blocked_domains IS 'Заблокированные домены для федерации';
COMMENT ON TABLE allowed_domains IS 'Одобренные домены (белый список)';
COMMENT ON TABLE remote_posts IS 'Связь локальных постов с удаленными';
COMMENT ON TABLE remote_likes IS 'Лайки от удаленных пользователей';
COMMENT ON TABLE remote_reposts IS 'Репосты от удаленных пользователей';

RESET client_min_messages;

