-- ╔════════════════════════════════════════════════════════════════════════════╗
-- ║               USSR X - ADD MISSING COLUMNS FOR BACKEND COMPATIBILITY         ║
-- ║                         Quick fix for remaining API issues                   ║
-- ╚════════════════════════════════════════════════════════════════════════════╝

-- Add missing columns to posts table
ALTER TABLE posts ADD COLUMN IF NOT EXISTS title VARCHAR(255);
ALTER TABLE posts ADD COLUMN IF NOT EXISTS author_id UUID;

-- Update author_id to match user_id
UPDATE posts SET author_id = user_id WHERE author_id IS NULL;

-- Create index for title searches
CREATE INDEX IF NOT EXISTS idx_posts_title ON posts(title) WHERE title IS NOT NULL;

-- Create GIN index for full-text search on title
CREATE INDEX IF NOT EXISTS idx_posts_title_content_fulltext ON posts 
USING GIN(to_tsvector('english', COALESCE(title, '') || ' ' || COALESCE(content, '')));

-- Add missing columns to other tables if needed
ALTER TABLE users ADD COLUMN IF NOT EXISTS name VARCHAR(255);
UPDATE users SET name = display_name WHERE name IS NULL;

-- Create view for posts with all expected columns
DROP VIEW IF EXISTS posts_legacy CASCADE;
CREATE OR REPLACE VIEW posts_legacy AS
SELECT 
    p.id,
    p.user_id,
    p.user_id as author_id,  -- Alias for compatibility
    p.title,
    p.content,
    p.media_urls,
    p.hashtags,
    p.likes_count,
    p.comments_count,
    p.shares_count,
    p.views_count,
    p.is_pinned,
    p.is_deleted,
    p.created_at,
    p.updated_at,
    u.username,
    u.display_name as author_name,
    u.avatar_url as author_avatar
FROM posts p
LEFT JOIN users u ON p.user_id = u.id;

-- Grant permissions
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'ussrx_admin') THEN
        GRANT ALL PRIVILEGES ON posts_legacy TO ussrx_admin;
    END IF;
END $$;

-- Update posts to have sample titles for existing content
UPDATE posts 
SET title = 
    CASE 
        WHEN content LIKE '%добро пожаловать%' THEN 'Добро пожаловать в СССР X!'
        WHEN content LIKE '%первый%' THEN 'Первый пост'
        WHEN LENGTH(content) > 50 THEN LEFT(content, 50) || '...'
        ELSE content
    END
WHERE title IS NULL;

-- Insert sample data if posts table is empty
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM posts LIMIT 1) THEN
        -- Insert sample posts
        INSERT INTO posts (
            user_id,
            author_id,
            title,
            content,
            hashtags,
            likes_count,
            comments_count
        ) VALUES 
        (
            'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'::uuid,
            'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'::uuid,
            'Добро пожаловать в СССР X!',
            'Товарищи! Рады приветствовать вас в новой социальной сети СССР X. Вместе мы построим цифровое будущее!',
            ARRAY['ссср', 'добропожаловать', 'старт'],
            42,
            7
        ),
        (
            'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'::uuid,
            'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'::uuid,
            'Первомайская демонстрация в цифровую эпоху',
            'Сегодня мы отмечаем Первомай в новом формате! Присоединяйтесь к виртуальной демонстрации солидарности трудящихся.',
            ARRAY['первомай', 'праздник', 'солидарность'],
            156,
            23
        ),
        (
            'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'::uuid,
            'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'::uuid,
            'Новые достижения советской кибернетики',
            'Наши программисты создали систему, способную обработать миллиард постов в день! Это победа советской науки!',
            ARRAY['наука', 'технологии', 'достижения'],
            89,
            15
        );
        
        RAISE NOTICE 'Sample posts inserted';
    END IF;
END $$;

-- Refresh materialized views
REFRESH MATERIALIZED VIEW CONCURRENTLY hot_posts;
REFRESH MATERIALIZED VIEW CONCURRENTLY trending_hashtags;

-- Display results
DO $$
DECLARE
    post_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO post_count FROM posts;
    
    RAISE NOTICE '════════════════════════════════════════';
    RAISE NOTICE ' MISSING COLUMNS ADDED SUCCESSFULLY!';
    RAISE NOTICE '════════════════════════════════════════';
    RAISE NOTICE ' ✓ Column "title" added to posts';
    RAISE NOTICE ' ✓ Column "author_id" added to posts';
    RAISE NOTICE ' ✓ Full-text search indexes created';
    RAISE NOTICE ' ✓ Posts in database: %', post_count;
    RAISE NOTICE '════════════════════════════════════════';
END $$;

-- Record migration
INSERT INTO migrations (version, name, executed_at) 
VALUES ('004', 'missing_columns', NOW())
ON CONFLICT (version) DO NOTHING;
