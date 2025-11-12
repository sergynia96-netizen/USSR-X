-- ═══════════════════════════════════════════════════════════════════════════════
-- USSR X - Gamification System
-- Ранги, достижения, propaganda level
-- ═══════════════════════════════════════════════════════════════════════════════

-- Добавляем поля для gamification в users (если еще нет)
ALTER TABLE users ADD COLUMN IF NOT EXISTS propaganda_level INTEGER DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS achievements TEXT[] DEFAULT ARRAY[]::TEXT[];
ALTER TABLE users ADD COLUMN IF NOT EXISTS rank VARCHAR(50) DEFAULT 'Товарищ';

-- Индексы для leaderboard
CREATE INDEX IF NOT EXISTS idx_users_propaganda ON users(propaganda_level DESC) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_users_rank ON users(rank) WHERE deleted_at IS NULL;

-- Таблица для истории достижений (опционально)
CREATE TABLE IF NOT EXISTS achievement_history (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    achievement_key VARCHAR(100) NOT NULL,
    propaganda_gained INTEGER NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_achievement_history_user ON achievement_history(user_id, created_at DESC);

