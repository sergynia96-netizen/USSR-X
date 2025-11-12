-- USSR X - ActivityPub Database Tables Migration
-- Таблицы для поддержки ActivityPub федерации

SET client_min_messages TO WARNING;

-- Remote Actors (удаленные пользователи из других серверов)
CREATE TABLE IF NOT EXISTS remote_actors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    actor_url TEXT UNIQUE NOT NULL,
    username TEXT,
    display_name TEXT,
    avatar_url TEXT,
    public_key_pem TEXT,
    inbox_url TEXT,
    outbox_url TEXT,
    followers_url TEXT,
    following_url TEXT,
    server_domain TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Inbox Activities (входящие активности от других серверов)
CREATE TABLE IF NOT EXISTS inbox_activities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    actor_id UUID,
    remote_actor_url TEXT NOT NULL,
    activity_type VARCHAR(50) NOT NULL,
    activity_data JSONB NOT NULL,
    target_user_id UUID,
    processed BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW(),
    CONSTRAINT fk_inbox_actor FOREIGN KEY (actor_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_inbox_target_user FOREIGN KEY (target_user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Outbox Activities (исходящие активности для других серверов)
CREATE TABLE IF NOT EXISTS outbox_activities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    activity_type VARCHAR(50) NOT NULL,
    activity_data JSONB NOT NULL,
    target_actor_url TEXT,
    delivered BOOLEAN DEFAULT false,
    delivery_attempts INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    CONSTRAINT fk_outbox_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Follows (подписки, включая удаленные)
CREATE TABLE IF NOT EXISTS follows (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    follower_id UUID,
    follower_actor_url TEXT,
    following_id UUID,
    following_actor_url TEXT,
    status VARCHAR(20) DEFAULT 'pending', -- pending, accepted, rejected
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    CONSTRAINT fk_follows_follower FOREIGN KEY (follower_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_follows_following FOREIGN KEY (following_id) REFERENCES users(id) ON DELETE CASCADE,
    CHECK (
        (follower_id IS NOT NULL AND follower_actor_url IS NULL) OR
        (follower_id IS NULL AND follower_actor_url IS NOT NULL)
    ),
    CHECK (
        (following_id IS NOT NULL AND following_actor_url IS NULL) OR
        (following_id IS NULL AND following_actor_url IS NOT NULL)
    )
);

-- Добавляем поля ActivityPub в таблицу users (если их еще нет)
DO $$ 
BEGIN
    -- Public Key PEM для ActivityPub
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'users' AND column_name = 'public_key_pem'
    ) THEN
        ALTER TABLE users ADD COLUMN public_key_pem TEXT;
    END IF;
    
    -- Private Key PEM для ActivityPub (зашифрован)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'users' AND column_name = 'private_key_pem'
    ) THEN
        ALTER TABLE users ADD COLUMN private_key_pem TEXT;
    END IF;
    
    -- Actor URL для ActivityPub
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'users' AND column_name = 'actor_url'
    ) THEN
        ALTER TABLE users ADD COLUMN actor_url TEXT;
    END IF;
    
    -- Inbox URL
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'users' AND column_name = 'inbox_url'
    ) THEN
        ALTER TABLE users ADD COLUMN inbox_url TEXT;
    END IF;
    
    -- Outbox URL
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'users' AND column_name = 'outbox_url'
    ) THEN
        ALTER TABLE users ADD COLUMN outbox_url TEXT;
    END IF;
END $$;

-- Индексы для ActivityPub таблиц
CREATE INDEX IF NOT EXISTS idx_remote_actors_actor_url ON remote_actors (actor_url);
CREATE INDEX IF NOT EXISTS idx_remote_actors_server_domain ON remote_actors (server_domain);

CREATE INDEX IF NOT EXISTS idx_inbox_activities_target_user ON inbox_activities (target_user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_inbox_activities_remote_actor ON inbox_activities (remote_actor_url);
CREATE INDEX IF NOT EXISTS idx_inbox_activities_processed ON inbox_activities (processed) WHERE processed = false;
CREATE INDEX IF NOT EXISTS idx_inbox_activities_type ON inbox_activities (activity_type);

CREATE INDEX IF NOT EXISTS idx_outbox_activities_user ON outbox_activities (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_outbox_activities_delivered ON outbox_activities (delivered) WHERE delivered = false;
CREATE INDEX IF NOT EXISTS idx_outbox_activities_type ON outbox_activities (activity_type);

CREATE INDEX IF NOT EXISTS idx_follows_follower ON follows (follower_id, follower_actor_url);
CREATE INDEX IF NOT EXISTS idx_follows_following ON follows (following_id, following_actor_url);
CREATE INDEX IF NOT EXISTS idx_follows_status ON follows (status);

CREATE INDEX IF NOT EXISTS idx_users_actor_url ON users (actor_url) WHERE actor_url IS NOT NULL;

-- Комментарии для документации
COMMENT ON TABLE remote_actors IS 'Удаленные пользователи из других ActivityPub серверов';
COMMENT ON TABLE inbox_activities IS 'Входящие активности от других серверов';
COMMENT ON TABLE outbox_activities IS 'Исходящие активности для доставки на другие серверы';
COMMENT ON TABLE follows IS 'Подписки (локальные и удаленные)';

RESET client_min_messages;

