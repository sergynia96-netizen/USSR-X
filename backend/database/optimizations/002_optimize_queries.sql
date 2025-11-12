-- ╔════════════════════════════════════════════════════════════════════════════╗
-- ║              USSR X - Query Optimization Examples                          ║
-- ║              Best practices для оптимизации запросов                       ║
-- ╚════════════════════════════════════════════════════════════════════════════╝

-- =================================================================
-- QUERY 1: User Feed (posts from followed users)
-- =================================================================

-- BAD: Causes sequential scan on posts table
-- SELECT p.*
-- FROM posts p
-- WHERE p.user_id IN (
--   SELECT following_id
--   FROM subscriptions
--   WHERE follower_id = 'user-123'
-- )
-- ORDER BY p.created_at DESC
-- LIMIT 20;

-- GOOD: Use JOIN with proper indexes
-- SELECT p.*
-- FROM posts p
-- INNER JOIN subscriptions s ON p.user_id = s.following_id
-- WHERE s.follower_id = 'user-123'
--   AND s.state = 'accepted'
--   AND p.deleted_at IS NULL
-- ORDER BY p.created_at DESC
-- LIMIT 20;

-- =================================================================
-- QUERY 2: Popular Posts (Trending Algorithm)
-- =================================================================

-- GOOD: Use computed index
-- SELECT *,
--   (likes_count * 3 + comments_count * 2 + retweets_count * 5) as score
-- FROM posts
-- WHERE created_at > NOW() - INTERVAL '24 hours'
--   AND deleted_at IS NULL
-- ORDER BY (likes_count * 3 + comments_count * 2 + retweets_count * 5) DESC, created_at DESC
-- LIMIT 50;

-- Index scan will be used: idx_posts_engagement

-- =================================================================
-- QUERY 3: Hashtag Search
-- =================================================================

-- BAD: Won't use GIN index efficiently
-- SELECT *
-- FROM posts
-- WHERE '#ukraine' = ANY(hashtags)
-- ORDER BY created_at DESC
-- LIMIT 20;

-- GOOD: Use @> operator for GIN index
-- SELECT *
-- FROM posts
-- WHERE hashtags @> ARRAY['ukraine']
--   AND deleted_at IS NULL
-- ORDER BY created_at DESC
-- LIMIT 20;

-- EXPLAIN ANALYZE output:
-- Bitmap Heap Scan on posts
-- -> Bitmap Index Scan on idx_posts_hashtags

-- =================================================================
-- QUERY 4: Full-text Search
-- =================================================================

-- BAD: Case-insensitive LIKE
-- SELECT *
-- FROM posts
-- WHERE LOWER(content) LIKE '%ukraine%'
-- LIMIT 20;

-- GOOD: Use tsvector index
-- SELECT *,
--   ts_rank(to_tsvector('english', content), plainto_tsquery('english', 'ukraine')) as rank
-- FROM posts
-- WHERE to_tsvector('english', content) @@ plainto_tsquery('english', 'ukraine')
--   AND deleted_at IS NULL
-- ORDER BY rank DESC
-- LIMIT 20;

-- Index scan will be used: idx_posts_content_fts

-- =================================================================
-- QUERY 5: Count Optimization (avoid COUNT(*))
-- =================================================================

-- BAD: Full table scan
-- SELECT COUNT(*)
-- FROM posts
-- WHERE user_id = 'user-123';

-- GOOD: Use cached count in users table
-- UPDATE users
-- SET posts_count = posts_count + 1
-- WHERE id = 'user-123';

-- =================================================================
-- QUERY 6: Pagination (avoid OFFSET)
-- =================================================================

-- BAD: Large OFFSET is slow
-- SELECT *
-- FROM posts
-- ORDER BY created_at DESC
-- LIMIT 20 OFFSET 10000;

-- GOOD: Use cursor-based pagination (seek method)
-- SELECT *
-- FROM posts
-- WHERE created_at < '2025-11-10 12:00:00'
--   AND deleted_at IS NULL
-- ORDER BY created_at DESC
-- LIMIT 20;

-- =================================================================
-- QUERY 7: Batch Insert Optimization
-- =================================================================

-- BAD: Individual INSERTs
-- INSERT INTO posts (id, user_id, content) VALUES ('1', 'user1', 'content1');
-- INSERT INTO posts (id, user_id, content) VALUES ('2', 'user2', 'content2');

-- GOOD: Batch INSERT
-- INSERT INTO posts (id, user_id, content) VALUES
-- ('1', 'user1', 'content1'),
-- ('2', 'user2', 'content2'),
-- ('3', 'user3', 'content3');

-- Or use COPY for bulk import
-- COPY posts (id, user_id, content)
-- FROM '/tmp/posts.csv' WITH CSV;

