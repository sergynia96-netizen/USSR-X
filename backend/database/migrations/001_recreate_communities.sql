-- ================================================================
-- Migration: Recreate communities table with correct structure
-- Date: 2025-11-11
-- Author: USSR X Team
-- ================================================================

-- 1. Удаляем старую таблицу (если есть данные, они будут потеряны!)
DROP TABLE IF EXISTS communities CASCADE;

-- 2. Создаём таблицу с правильной структурой
CREATE TABLE communities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  avatar_url TEXT,
  cover_url TEXT,
  community_type VARCHAR(20) NOT NULL DEFAULT 'public'
    CHECK (community_type IN ('public', 'private', 'closed')),
  community_category VARCHAR(50) DEFAULT 'general',
  creator_id UUID NOT NULL,
  members_count INTEGER DEFAULT 0,
  posts_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 3. Создаём индексы
CREATE INDEX idx_communities_slug ON communities(slug);
CREATE INDEX idx_communities_creator_id ON communities(creator_id);
CREATE INDEX idx_communities_community_category ON communities(community_category);
CREATE INDEX idx_communities_community_type ON communities(community_type);
CREATE INDEX idx_communities_created_at ON communities(created_at DESC);

-- 4. Функция для автоматического обновления updated_at
CREATE OR REPLACE FUNCTION update_communities_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 5. Триггер для updated_at
CREATE TRIGGER communities_updated_at_trigger
  BEFORE UPDATE ON communities
  FOR EACH ROW
  EXECUTE FUNCTION update_communities_updated_at();

-- 6. Комментарии для документации
COMMENT ON TABLE communities IS 'Global communities table (not sharded)';
COMMENT ON COLUMN communities.community_type IS 'Type: public, private, or closed';
COMMENT ON COLUMN communities.community_category IS 'Category: general, gaming, tech, etc.';
COMMENT ON COLUMN communities.slug IS 'SEO-friendly URL slug';

-- 7. Создаём несколько тестовых сообществ (опционально)
INSERT INTO communities (name, slug, description, community_type, community_category, creator_id)
VALUES
  ('Главная площадь', 'main-square', 'Центральная площадь USSR X', 'public', 'general', gen_random_uuid()),
  ('Технологии и наука', 'tech-science', 'Обсуждение технологий и научных открытий', 'public', 'tech', gen_random_uuid()),
  ('Киберпанк культура', 'cyberpunk-culture', 'Эстетика и культура киберпанка', 'public', 'culture', gen_random_uuid());

-- Готово!
SELECT 'Communities table recreated successfully!' AS status;

