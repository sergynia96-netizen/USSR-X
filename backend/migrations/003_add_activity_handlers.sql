-- ╔════════════════════════════════════════════════════════════════════════════╗
-- ║              ACTIVITYPUB HANDLERS - Database Migration                     ║
-- ║              Расширение схемы для обработки активностей                    ║
-- ╚════════════════════════════════════════════════════════════════════════════╝

-- Таблица для блокировок
CREATE TABLE IF NOT EXISTS blocks (
  id SERIAL PRIMARY KEY,
  blocker_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  blocked_actor_url TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),

  CONSTRAINT unique_block UNIQUE(blocker_id, blocked_actor_url)
);

CREATE INDEX idx_blocks_blocker ON blocks(blocker_id);

-- Таблица для репостов
CREATE TABLE IF NOT EXISTS reposts (
  id SERIAL PRIMARY KEY,
  post_id INTEGER REFERENCES posts(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  remote_actor_url TEXT,
  announce_url TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),

  CONSTRAINT unique_repost UNIQUE(post_id, COALESCE(user_id::TEXT, remote_actor_url))
);

CREATE INDEX idx_reposts_post ON reposts(post_id);
CREATE INDEX idx_reposts_user ON reposts(user_id);

-- Добавляем счетчики в posts (если их еще нет)
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name = 'posts' AND column_name = 'likes_count') THEN
    ALTER TABLE posts ADD COLUMN likes_count INTEGER DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name = 'posts' AND column_name = 'reposts_count') THEN
    ALTER TABLE posts ADD COLUMN reposts_count INTEGER DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name = 'posts' AND column_name = 'replies_count') THEN
    ALTER TABLE posts ADD COLUMN replies_count INTEGER DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name = 'posts' AND column_name = 'remote_actor_url') THEN
    ALTER TABLE posts ADD COLUMN remote_actor_url TEXT;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name = 'posts' AND column_name = 'remote_post_url') THEN
    ALTER TABLE posts ADD COLUMN remote_post_url TEXT UNIQUE;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name = 'posts' AND column_name = 'deleted_at') THEN
    ALTER TABLE posts ADD COLUMN deleted_at TIMESTAMPTZ;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_posts_remote_url ON posts(remote_post_url);

-- Обновляем likes для поддержки удаленных акторов
DO $$
BEGIN
  -- Добавляем колонку remote_actor_url если ее нет
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name = 'likes' AND column_name = 'remote_actor_url') THEN
    ALTER TABLE likes ADD COLUMN remote_actor_url TEXT;
  END IF;
  
  -- Удаляем старый constraint если существует
  IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'unique_like') THEN
    ALTER TABLE likes DROP CONSTRAINT unique_like;
  END IF;
END $$;

-- Создаем новый constraint для likes
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'unique_like_user_or_remote'
  ) THEN
    ALTER TABLE likes 
    ADD CONSTRAINT unique_like_user_or_remote
    UNIQUE(post_id, COALESCE(user_id::TEXT, remote_actor_url));
  END IF;
END $$;

-- Комментарии для документации
COMMENT ON TABLE blocks IS 'Блокировки пользователей (локальных и удаленных)';
COMMENT ON TABLE reposts IS 'Репосты постов (Announce активности)';
COMMENT ON COLUMN posts.remote_actor_url IS 'URL удаленного автора поста';
COMMENT ON COLUMN posts.remote_post_url IS 'URL удаленного поста в исходном инстансе';

