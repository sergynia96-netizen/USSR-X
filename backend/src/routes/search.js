// Русский: Full-Text Search API для posts, users, tags
// Production-Ready: PostgreSQL full-text search, caching, pagination

import express from 'express';
import { pgPool } from '../config/database.js';
import { withCircuitBreaker } from '../utils/circuitBreaker.js';
import { CacheKeys, CacheTTL } from '../utils/cache.js';
import { validateSearch, validatePagination } from '../utils/validators.js';

const router = express.Router();

/**
 * GET /api/search/posts
 * Русский: Full-text search по posts, users, tags
 * English: Full-text search across posts, users, tags
 * 
 * Query Parameters:
 * - q: string (required) - search query
 * - type: string (posts|users|tags) - default: posts
 * - page: number (default: 1)
 * - limit: number (default: 20, max: 100)
 * 
 * Example: GET /api/search/posts?q=bitcoin&type=posts&page=1&limit=20
 */
router.get('/search/posts', validateSearch, validatePagination, async (req, res) => {
  try {
    const { q, type } = req.search;
    const { page, limit } = req.pagination;
    const offset = (page - 1) * limit;

    // Русский: Проверяем cache
    const cache = req.app.locals.cache;
    const cacheKey = CacheKeys.search(q, type, page);

    if (cache) {
      const cached = await cache.get(cacheKey);
      if (cached) {
        return res.json({
          success: true,
          ...cached,
          cached: true,
        });
      }
    }

    let result;
    let total;

    switch (type) {
      case 'posts':
        ({ result, total } = await searchPosts(q, limit, offset));
        break;
      case 'users':
        ({ result, total } = await searchUsers(q, limit, offset));
        break;
      case 'tags':
        ({ result, total } = await searchTags(q, limit, offset));
        break;
      default:
        return res.status(400).json({
          success: false,
          error: 'Invalid search type',
        });
    }

    const totalPages = Math.ceil(total / limit);

    const response = {
      success: true,
      data: result,
      search: {
        query: q,
        type,
      },
      pagination: {
        page,
        limit,
        total,
        pages: totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };

    // Русский: Сохраняем в cache (10 минут)
    if (cache) {
      await cache.set(cacheKey, response, {
        redisTTL: CacheTTL.search,
        localTTL: CacheTTL.search * 1000,
      });
    }

    res.json(response);
  } catch (error) {
    console.error('[GET /search/posts] Error:', error);
    res.status(500).json({
      success: false,
      error: 'Search failed',
      message: error.message,
    });
  }
});

/**
 * Русский: Поиск постов по title и content
 * English: Search posts by title and content
 */
async function searchPosts(query, limit, offset) {
  // Русский: Используем PostgreSQL full-text search с ranking
  const searchQuery = `
    SELECT 
      p.id,
      p.title,
      p.content,
      p.author_id,
      p.created_at,
      p.updated_at,
      COALESCE(l.likes_count, 0) as likes,
      COALESCE(c.comments_count, 0) as comments,
      ts_rank(
        to_tsvector('english', p.title || ' ' || p.content),
        plainto_tsquery('english', $1)
      ) as rank
    FROM posts p
    LEFT JOIN (
      SELECT post_id, COUNT(*) as likes_count 
      FROM post_likes 
      GROUP BY post_id
    ) l ON p.id = l.post_id
    LEFT JOIN (
      SELECT post_id, COUNT(*) as comments_count 
      FROM post_comments 
      GROUP BY post_id
    ) c ON p.id = c.post_id
    WHERE (
      to_tsvector('english', p.title || ' ' || p.content) @@ plainto_tsquery('english', $1)
      OR p.title ILIKE $2
      OR p.content ILIKE $2
    )
    ORDER BY rank DESC, p.created_at DESC
    LIMIT $3 OFFSET $4
  `;

  const countQuery = `
    SELECT COUNT(*) as total
    FROM posts p
    WHERE (
      to_tsvector('english', p.title || ' ' || p.content) @@ plainto_tsquery('english', $1)
      OR p.title ILIKE $2
      OR p.content ILIKE $2
    )
  `;

  const [searchResult, countResult] = await withCircuitBreaker('postgres', async () => {
    return Promise.all([
      pgPool.query(searchQuery, [query, `%${query}%`, limit, offset]),
      pgPool.query(countQuery, [query, `%${query}%`]),
    ]);
  });

  return {
    result: searchResult.rows,
    total: parseInt(countResult.rows[0].total, 10),
  };
}

/**
 * Русский: Поиск пользователей по name и bio
 * English: Search users by name and bio
 */
async function searchUsers(query, limit, offset) {
  const searchQuery = `
    SELECT 
      u.id,
      u.username,
      u.display_name,
      u.bio,
      u.avatar_url,
      u.created_at,
      COALESCE(f.followers_count, 0) as followers,
      ts_rank(
        to_tsvector('english', u.username || ' ' || COALESCE(u.display_name, '') || ' ' || COALESCE(u.bio, '')),
        plainto_tsquery('english', $1)
      ) as rank
    FROM users u
    LEFT JOIN (
      SELECT followed_id, COUNT(*) as followers_count 
      FROM user_follows 
      GROUP BY followed_id
    ) f ON u.id = f.followed_id
    WHERE (
      to_tsvector('english', u.username || ' ' || COALESCE(u.display_name, '') || ' ' || COALESCE(u.bio, '')) 
        @@ plainto_tsquery('english', $1)
      OR u.username ILIKE $2
      OR u.display_name ILIKE $2
      OR u.bio ILIKE $2
    )
    ORDER BY rank DESC, u.created_at DESC
    LIMIT $3 OFFSET $4
  `;

  const countQuery = `
    SELECT COUNT(*) as total
    FROM users u
    WHERE (
      to_tsvector('english', u.username || ' ' || COALESCE(u.display_name, '') || ' ' || COALESCE(u.bio, '')) 
        @@ plainto_tsquery('english', $1)
      OR u.username ILIKE $2
      OR u.display_name ILIKE $2
      OR u.bio ILIKE $2
    )
  `;

  const [searchResult, countResult] = await withCircuitBreaker('postgres', async () => {
    return Promise.all([
      pgPool.query(searchQuery, [query, `%${query}%`, limit, offset]),
      pgPool.query(countQuery, [query, `%${query}%`]),
    ]);
  });

  return {
    result: searchResult.rows,
    total: parseInt(countResult.rows[0].total, 10),
  };
}

/**
 * Русский: Поиск тегов
 * English: Search tags
 */
async function searchTags(query, limit, offset) {
  const searchQuery = `
    SELECT 
      t.tag,
      COUNT(DISTINCT t.post_id) as posts_count,
      MAX(t.created_at) as last_used
    FROM post_tags t
    WHERE t.tag ILIKE $1
    GROUP BY t.tag
    ORDER BY posts_count DESC, last_used DESC
    LIMIT $2 OFFSET $3
  `;

  const countQuery = `
    SELECT COUNT(DISTINCT tag) as total
    FROM post_tags
    WHERE tag ILIKE $1
  `;

  const [searchResult, countResult] = await withCircuitBreaker('postgres', async () => {
    return Promise.all([
      pgPool.query(searchQuery, [`%${query}%`, limit, offset]),
      pgPool.query(countQuery, [`%${query}%`]),
    ]);
  });

  return {
    result: searchResult.rows,
    total: parseInt(countResult.rows[0].total, 10),
  };
}

/**
 * GET /api/search/suggestions
 * Русский: Получить поисковые подсказки (autocomplete)
 * English: Get search suggestions (autocomplete)
 * 
 * Query Parameters:
 * - q: string (required, min: 2 chars)
 * - limit: number (default: 10, max: 20)
 * 
 * Example: GET /api/search/suggestions?q=bit&limit=10
 */
router.get('/search/suggestions', async (req, res) => {
  try {
    const { q, limit = 10 } = req.query;

    if (!q || q.length < 2) {
      return res.status(400).json({
        success: false,
        error: 'Query must be at least 2 characters',
      });
    }

    // Русский: Получаем suggestions из разных источников
    const suggestionsQuery = `
      SELECT DISTINCT suggestion, type, count FROM (
        -- Posts titles
        SELECT DISTINCT 
          title as suggestion,
          'post' as type,
          COUNT(*) OVER (PARTITION BY title) as count
        FROM posts
        WHERE title ILIKE $1
        LIMIT 5
        
        UNION ALL
        
        -- Tags
        SELECT DISTINCT 
          tag as suggestion,
          'tag' as type,
          COUNT(*) OVER (PARTITION BY tag) as count
        FROM post_tags
        WHERE tag ILIKE $1
        LIMIT 5
        
        UNION ALL
        
        -- Users
        SELECT DISTINCT 
          username as suggestion,
          'user' as type,
          1 as count
        FROM users
        WHERE username ILIKE $1
        LIMIT 5
      ) suggestions
      ORDER BY count DESC, suggestion
      LIMIT $2
    `;

    const result = await withCircuitBreaker('postgres', async () => {
      return pgPool.query(suggestionsQuery, [`%${q}%`, limit]);
    });

    res.json({
      success: true,
      data: result.rows,
      query: q,
    });
  } catch (error) {
    console.error('[GET /search/suggestions] Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch suggestions',
      message: error.message,
    });
  }
});

/**
 * GET /api/search/trending
 * Русский: Получить trending поисковые запросы
 * English: Get trending search queries
 * 
 * Query Parameters:
 * - period: string (24h|7d|30d) - default: 7d
 * - limit: number (default: 20)
 */
router.get('/search/trending', async (req, res) => {
  try {
    const { period = '7d', limit = 20 } = req.query;

    // Русский: Определяем временной интервал
    const periodMap = {
      '24h': '1 day',
      '7d': '7 days',
      '30d': '30 days',
    };
    const interval = periodMap[period] || '7 days';

    // Русский: Получаем trending tags
    const query = `
      SELECT 
        t.tag,
        COUNT(*) as posts_count,
        MAX(t.created_at) as last_used
      FROM post_tags t
      WHERE t.created_at > NOW() - INTERVAL '${interval}'
      GROUP BY t.tag
      ORDER BY posts_count DESC, last_used DESC
      LIMIT $1
    `;

    const result = await withCircuitBreaker('postgres', async () => {
      return pgPool.query(query, [limit]);
    });

    res.json({
      success: true,
      data: result.rows,
      period,
    });
  } catch (error) {
    console.error('[GET /search/trending] Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch trending searches',
      message: error.message,
    });
  }
});

export default router;

