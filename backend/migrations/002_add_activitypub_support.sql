-- ╔════════════════════════════════════════════════════════════════════════════╗
-- ║              ACTIVITYPUB SUPPORT - Database Migration                       ║
-- ║              Расширение схемы БД для федерации через ActivityPub           ║
-- ╚════════════════════════════════════════════════════════════════════════════╝

-- Добавляем поля для ActivityPub в таблицу users
ALTER TABLE users ADD COLUMN IF NOT EXISTS public_key_pem TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS private_key_pem TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS actor_url TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS inbox_url TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS outbox_url TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS followers_url TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS following_url TEXT;

-- Индексы для быстрого поиска
CREATE INDEX IF NOT EXISTS idx_users_actor_url ON users(actor_url);

-- Таблица для хранения удаленных пользователей (из других инстансов)
CREATE TABLE IF NOT EXISTS remote_actors (
  id SERIAL PRIMARY KEY,
  actor_url TEXT UNIQUE NOT NULL,
  username TEXT NOT NULL,
  domain TEXT NOT NULL,
  display_name TEXT,
  bio TEXT,
  avatar_url TEXT,
  public_key_pem TEXT NOT NULL,
  inbox_url TEXT NOT NULL,
  outbox_url TEXT,
  followers_url TEXT,
  following_url TEXT,
  last_fetched_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_remote_actors_domain ON remote_actors(domain);
CREATE INDEX idx_remote_actors_username_domain ON remote_actors(username, domain);

-- Таблица для входящих активностей (inbox)
CREATE TABLE IF NOT EXISTS inbox_activities (
  id SERIAL PRIMARY KEY,
  actor_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL, -- Follow, Like, Create, Announce
  activity_data JSONB NOT NULL,
  remote_actor_url TEXT NOT NULL,
  processed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_inbox_activities_actor_id ON inbox_activities(actor_id);
CREATE INDEX idx_inbox_activities_processed ON inbox_activities(processed) WHERE NOT processed;

-- Таблица для исходящих активностей (outbox)
CREATE TABLE IF NOT EXISTS outbox_activities (
  id SERIAL PRIMARY KEY,
  actor_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL,
  activity_data JSONB NOT NULL,
  target_inbox_url TEXT NOT NULL,
  delivery_status TEXT DEFAULT 'pending', -- pending, delivered, failed
  attempts INTEGER DEFAULT 0,
  last_attempt_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_outbox_activities_actor_id ON outbox_activities(actor_id);
CREATE INDEX idx_outbox_activities_status ON outbox_activities(delivery_status) WHERE delivery_status = 'pending';

-- Таблица для подписок (follows)
CREATE TABLE IF NOT EXISTS follows (
  id SERIAL PRIMARY KEY,
  follower_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  following_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  remote_following_url TEXT, -- Если подписка на удаленного пользователя
  state TEXT DEFAULT 'pending', -- pending, accepted, rejected
  activity_id TEXT UNIQUE, -- ID Activity объекта Follow
  created_at TIMESTAMPTZ DEFAULT NOW(),

  CONSTRAINT unique_follow UNIQUE(follower_id, following_id)
);

CREATE INDEX idx_follows_follower ON follows(follower_id);
CREATE INDEX idx_follows_following ON follows(following_id);
CREATE INDEX idx_follows_state ON follows(state);

-- Комментарии для документации
COMMENT ON TABLE remote_actors IS 'Удаленные пользователи из других инстансов Fediverse';
COMMENT ON TABLE inbox_activities IS 'Входящие ActivityPub активности';
COMMENT ON TABLE outbox_activities IS 'Исходящие ActivityPub активности для доставки';
COMMENT ON TABLE follows IS 'Подписки между пользователями (локальными и удаленными)';

