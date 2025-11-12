-- Migration: Fix communities table
-- Date: 2025-11-11
-- Description: Переименовывает type -> community_type, category -> community_category, добавляет slug

-- Проверяем существующую структуру таблицы
DO $$
BEGIN
  -- Добавляем slug если его нет
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'communities' AND column_name = 'slug'
  ) THEN
    ALTER TABLE communities ADD COLUMN slug VARCHAR(100);
  END IF;

  -- Переименовываем type -> community_type (если type существует)
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'communities' AND column_name = 'type'
  ) THEN
    ALTER TABLE communities RENAME COLUMN type TO community_type;
  ELSIF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'communities' AND column_name = 'community_type'
  ) THEN
    ALTER TABLE communities ADD COLUMN community_type VARCHAR(20) DEFAULT 'public' 
    CHECK (community_type IN ('public', 'private', 'closed'));
  END IF;

  -- Переименовываем category -> community_category (если category существует)
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'communities' AND column_name = 'category'
  ) THEN
    ALTER TABLE communities RENAME COLUMN category TO community_category;
  ELSIF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'communities' AND column_name = 'community_category'
  ) THEN
    ALTER TABLE communities ADD COLUMN community_category VARCHAR(50) DEFAULT 'general';
  END IF;

  -- Добавляем updated_at если его нет
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'communities' AND column_name = 'updated_at'
  ) THEN
    ALTER TABLE communities ADD COLUMN updated_at TIMESTAMP DEFAULT NOW();
  END IF;
END $$;

-- Генерируем slug для существующих записей (если slug пустой)
UPDATE communities
SET slug = LOWER(REGEXP_REPLACE(name, '[^a-zA-Z0-9]', '-', 'g'))
WHERE slug IS NULL OR slug = '';

-- Делаем slug NOT NULL и UNIQUE
ALTER TABLE communities ALTER COLUMN slug SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_communities_slug_unique ON communities(slug);

-- Удаляем старые индексы если они существуют
DROP INDEX IF EXISTS idx_communities_category;
DROP INDEX IF EXISTS idx_communities_type;

-- Создаем недостающие индексы
CREATE INDEX IF NOT EXISTS idx_communities_creator_id ON communities(creator_id);
CREATE INDEX IF NOT EXISTS idx_communities_community_category ON communities(community_category);
CREATE INDEX IF NOT EXISTS idx_communities_community_type ON communities(community_type);
CREATE INDEX IF NOT EXISTS idx_communities_created_at ON communities(created_at DESC);

-- Функция для автоматического обновления updated_at
CREATE OR REPLACE FUNCTION update_communities_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Триггер для updated_at
DROP TRIGGER IF EXISTS communities_updated_at_trigger ON communities;
CREATE TRIGGER communities_updated_at_trigger
  BEFORE UPDATE ON communities
  FOR EACH ROW
  EXECUTE FUNCTION update_communities_updated_at();

-- Комментарии для документации
COMMENT ON TABLE communities IS 'Global communities table (not sharded)';
COMMENT ON COLUMN communities.community_type IS 'public, private, or closed';
COMMENT ON COLUMN communities.community_category IS 'general, gaming, tech, etc.';

