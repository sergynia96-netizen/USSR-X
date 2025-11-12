-- ═══════════════════════════════════════════════════════════════════════════════
-- USSR X - AI Moderation Tables
-- Таблицы для логирования AI модерации
-- ═══════════════════════════════════════════════════════════════════════════════

-- Таблица для логов AI модерации
CREATE TABLE IF NOT EXISTS moderation_checks (
    id SERIAL PRIMARY KEY,
    content_type VARCHAR(50) NOT NULL, -- post, comment, message
    content_hash VARCHAR(64) NOT NULL,
    is_safe BOOLEAN NOT NULL,
    violations TEXT[], -- массив нарушений
    flagged BOOLEAN NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_moderation_checks_hash ON moderation_checks(content_hash);
CREATE INDEX idx_moderation_checks_type ON moderation_checks(content_type, created_at DESC);
CREATE INDEX idx_moderation_checks_flagged ON moderation_checks(flagged) WHERE flagged = true;

-- Добавляем поля для AI анализа в posts (если еще нет)
ALTER TABLE posts ADD COLUMN IF NOT EXISTS ai_topics TEXT[];
ALTER TABLE posts ADD COLUMN IF NOT EXISTS ai_sentiment VARCHAR(20);
ALTER TABLE posts ADD COLUMN IF NOT EXISTS ai_category VARCHAR(50);

CREATE INDEX idx_posts_ai_category ON posts(ai_category) WHERE ai_category IS NOT NULL;
CREATE INDEX idx_posts_ai_sentiment ON posts(ai_sentiment) WHERE ai_sentiment IS NOT NULL;

