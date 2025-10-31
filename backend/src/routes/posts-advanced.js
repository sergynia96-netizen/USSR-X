// Русский: Advanced Posts API - pagination, sorting, search, bulk operations, trending
// Production-Ready: Full-text search, caching, rate limiting, error handling

import express from 'express';
import { pgPool } from '../config/database.js';
import { withCircuitBreaker } from '../utils/circuitBreaker.js';
import { CacheKeys, CacheTTL } from '../utils/cache.js';
import * as RedisCache from '../services/redis-cache.js';
import * as TrendingService from '../services/redis-trending.js';
import { 
  validatePagination, 
  validateSorting, 
  validateBulkPosts,
  validateTrending,
  sanitizeString 
} from '../utils/validators.js';

const router = express.Router();

/**
 * GET /api/posts
 * Русский: Получить посты с pagination, sorting, и full-text search
 * English: Get posts with pagination, sorting, and full-text search
 * 
 * Query Parameters:
 * - page: number (default: 1)
 * - limit: number (default: 20, max: 100)
 * - sort: string (created_at|likes|comments|shares)
 * - order: string (asc|desc)
 * - search: string (optional, full-text search)
 * 
 * Example: GET /api/posts?page=1&limit=20&sort=created_at&order=desc&search=bitcoin
 */
router.get('/posts',
  validatePagination,
  validateSorting(['created_at', 'likes', 'comments', 'shares', 'title']),
  async (req, res) => {
    try {
      const { page, limit } = req.pagination;
      const { sort, order } = req.sorting;
      const search = req.query.search ? sanitizeString(req.query.search) : null;
      const offset = (page - 1) * limit;

      // Русский: Проверяем cache (multi-layer: local + Redis)
      const cache = req.app.locals.cache;
      const cacheKey = CacheKeys.postsAdvanced(page, limit, sort, order, search);

      // Check local cache first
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

      // Русский: Строим SQL запрос с full-text search
      let countQuery = 'SELECT COUNT(*) FROM posts';
      let dataQuery = `
        SELECT 
          p.id,
          p.title,
          p.content,
          p.author_id,
          p.created_at,
          p.updated_at,
          COALESCE(l.likes_count, 0) as likes,
          COALESCE(c.comments_count, 0) as comments,
          COALESCE(s.shares_count, 0) as shares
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
        LEFT JOIN (
          SELECT post_id, COUNT(*) as shares_count 
          FROM post_shares 
          GROUP BY post_id
        ) s ON p.id = s.post_id
      `;

      const params = [];
      let paramIndex = 1;

      // Русский: Добавляем full-text search если указан
      if (search) {
        const searchCondition = `
          WHERE (
            to_tsvector('english', p.title || ' ' || p.content) @@ plainto_tsquery('english', $${paramIndex})
            OR p.title ILIKE $${paramIndex + 1}
            OR p.content ILIKE $${paramIndex + 1}
          )
        `;
        countQuery += searchCondition;
        dataQuery += searchCondition;
        params.push(search, `%${search}%`);
        paramIndex += 2;
      }

      // Русский: Добавляем сортировку
      const sortField = sort === 'likes' || sort === 'comments' || sort === 'shares' 
        ? sort 
        : `p.${sort}`;
      dataQuery += ` ORDER BY ${sortField} ${order.toUpperCase()}`;

      // Русский: Добавляем пагинацию
      dataQuery += ` LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
      params.push(limit, offset);

      // Русский: Выполняем запросы через circuit breaker
      const [countResult, dataResult] = await withCircuitBreaker('postgres', async () => {
        return Promise.all([
          pgPool.query(countQuery, search ? [search, `%${search}%`] : []),
          pgPool.query(dataQuery, params),
        ]);
      });

      const total = parseInt(countResult.rows[0].count, 10);
      const totalPages = Math.ceil(total / limit);

      const response = {
        success: true,
        data: dataResult.rows,
        pagination: {
          page,
          limit,
          total,
          pages: totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1,
        },
        sorting: {
          sort,
          order,
        },
      };

      // Русский: Сохраняем в cache
      if (cache) {
        await cache.set(cacheKey, response, {
          redisTTL: CacheTTL.postsAdvanced,
          localTTL: CacheTTL.postsAdvanced * 1000,
        });
      }

      res.json(response);
    } catch (error) {
      console.error('[GET /posts] Error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch posts',
        message: error.message,
      });
    }
  }
);

/**
 * POST /api/posts/bulk
 * Русский: Массовое создание постов (до 1000 за раз)
 * English: Bulk insert posts (up to 1000 at once)
 * 
 * Body:
 * {
 *   posts: [
 *     { title, content, author_id, tags?, community_id? },
 *     ...
 *   ]
 * }
 * 
 * Response:
 * {
 *   success: true,
 *   inserted: number,
 *   failed: number,
 *   errors: array
 * }
 */
router.post('/posts/bulk', validateBulkPosts, async (req, res) => {
  const client = await pgPool.connect();
  
  try {
    const { posts } = req.validatedData;
    const results = {
      inserted: 0,
      failed: 0,
      errors: [],
    };

    // Русский: Начинаем транзакцию
    await client.query('BEGIN');

    for (let i = 0; i < posts.length; i++) {
      const post = posts[i];
      
      try {
        // Русский: Проверяем существование автора
        const authorCheck = await client.query(
          'SELECT id FROM users WHERE id = $1',
          [post.author_id]
        );

        if (authorCheck.rows.length === 0) {
          throw new Error(`Author ${post.author_id} not found`);
        }

        // Русский: Вставляем пост
        const insertResult = await client.query(
          `INSERT INTO posts (id, title, content, author_id, community_id, created_at, updated_at)
           VALUES (gen_random_uuid(), $1, $2, $3, $4, NOW(), NOW())
           RETURNING id`,
          [post.title, post.content, post.author_id, post.community_id || null]
        );

        const postId = insertResult.rows[0].id;

        // Русский: Добавляем теги если указаны
        if (post.tags && post.tags.length > 0) {
          for (const tag of post.tags) {
            await client.query(
              `INSERT INTO post_tags (post_id, tag, created_at)
               VALUES ($1, $2, NOW())
               ON CONFLICT (post_id, tag) DO NOTHING`,
              [postId, tag]
            );
          }
        }

        results.inserted++;
      } catch (error) {
        results.failed++;
        results.errors.push({
          index: i,
          post: { title: post.title },
          error: error.message,
        });
      }
    }

    // Русский: Коммитим транзакцию
    await client.query('COMMIT');

    // Русский: Инвалидируем cache
    const cache = req.app.locals.cache;
    if (cache) {
      await cache.deletePattern('posts:advanced:*');
      await cache.deletePattern('trending:posts:*');
    }

    res.status(201).json({
      success: true,
      inserted: results.inserted,
      failed: results.failed,
      errors: results.errors,
    });

  } catch (error) {
    // Русский: Откатываем транзакцию при ошибке
    await client.query('ROLLBACK');
    console.error('[POST /posts/bulk] Error:', error);
    
    res.status(500).json({
      success: false,
      error: 'Bulk insert failed',
      message: error.message,
    });
  } finally {
    client.release();
  }
});

/**
 * GET /api/posts/trending
 * Русский: Получить trending посты по периоду
 * English: Get trending posts by period
 * 
 * Query Parameters:
 * - period: string (24h|7d|30d) - default: 7d
 * - limit: number (default: 20, max: 100)
 * 
 * Ranking Formula: (likes * 1.0) + (comments * 2.0) + (shares * 5.0)
 * 
 * Example: GET /api/posts/trending?period=7d&limit=20
 */
router.get('/posts/trending', validateTrending, async (req, res) => {
  try {
    const { period, limit } = req.trending;

    // Русский: Проверяем cache
    const cache = req.app.locals.cache;
    const cacheKey = CacheKeys.trending(period);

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

    // Русский: Определяем временной интервал
    const periodMap = {
      '24h': '1 day',
      '7d': '7 days',
      '30d': '30 days',
    };
    const interval = periodMap[period];

    // Русский: SQL запрос для trending постов
    const query = `
      SELECT 
        p.id,
        p.title,
        p.content,
        p.author_id,
        p.created_at,
        COALESCE(l.likes_count, 0) as likes,
        COALESCE(c.comments_count, 0) as comments,
        COALESCE(s.shares_count, 0) as shares,
        (
          COALESCE(l.likes_count, 0) * 1.0 +
          COALESCE(c.comments_count, 0) * 2.0 +
          COALESCE(s.shares_count, 0) * 5.0
        ) as score
      FROM posts p
      LEFT JOIN (
        SELECT post_id, COUNT(*) as likes_count 
        FROM post_likes 
        WHERE created_at > NOW() - INTERVAL '${interval}'
        GROUP BY post_id
      ) l ON p.id = l.post_id
      LEFT JOIN (
        SELECT post_id, COUNT(*) as comments_count 
        FROM post_comments 
        WHERE created_at > NOW() - INTERVAL '${interval}'
        GROUP BY post_id
      ) c ON p.id = c.post_id
      LEFT JOIN (
        SELECT post_id, COUNT(*) as shares_count 
        FROM post_shares 
        WHERE created_at > NOW() - INTERVAL '${interval}'
        GROUP BY post_id
      ) s ON p.id = s.post_id
      WHERE p.created_at > NOW() - INTERVAL '${interval}'
      ORDER BY score DESC, p.created_at DESC
      LIMIT $1
    `;

    // Русский: Выполняем запрос через circuit breaker
    const result = await withCircuitBreaker('postgres', async () => {
      return pgPool.query(query, [limit]);
    });

    const response = {
      success: true,
      data: result.rows,
      period,
      limit,
      timestamp: new Date().toISOString(),
    };

    // Русский: Сохраняем в cache (30 минут)
    if (cache) {
      await cache.set(cacheKey, response, {
        redisTTL: CacheTTL.trending,
        localTTL: CacheTTL.trending * 1000,
      });
    }

    res.json(response);
  } catch (error) {
    console.error('[GET /posts/trending] Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch trending posts',
      message: error.message,
    });
  }
});

/**
 * POST /api/posts
 * Русский: Создать новый пост
 * English: Create new post
 */
router.post('/posts', async (req, res) => {
  try {
    const { title, content, author_id, community_id, tags } = req.body;

    // Русский: Валидация
    if (!title || !content || !author_id) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: title, content, author_id',
      });
    }

    // Русский: Создаем пост
    const result = await withCircuitBreaker('postgres', async () => {
      return pgPool.query(
        `INSERT INTO posts (id, title, content, author_id, community_id, created_at, updated_at)
         VALUES (gen_random_uuid(), $1, $2, $3, $4, NOW(), NOW())
         RETURNING *`,
        [title, content, author_id, community_id || null]
      );
    });

    const post = result.rows[0];

    // Русский: Добавляем теги если указаны
    if (tags && tags.length > 0) {
      for (const tag of tags) {
        await pgPool.query(
          `INSERT INTO post_tags (post_id, tag, created_at)
           VALUES ($1, $2, NOW())`,
          [post.id, tag]
        );
      }
    }

    // Русский: Инвалидируем cache
    const cache = req.app.locals.cache;
    if (cache) {
      await cache.deletePattern('posts:advanced:*');
      await cache.deletePattern('feed:*');
    }

    res.status(201).json({
      success: true,
      data: post,
    });
  } catch (error) {
    console.error('[POST /posts] Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create post',
      message: error.message,
    });
  }
});

/**
 * GET /api/posts/:id
 * Русский: Получить пост по ID
 * English: Get post by ID
 */
router.get('/posts/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Русский: Проверяем cache
    const cache = req.app.locals.cache;
    const cacheKey = CacheKeys.post(id);

    if (cache) {
      const cached = await cache.get(cacheKey);
      if (cached) {
        return res.json({
          success: true,
          data: cached,
          cached: true,
        });
      }
    }

    // Русский: Получаем пост с статистикой
    const query = `
      SELECT 
        p.*,
        COALESCE(l.likes_count, 0) as likes,
        COALESCE(c.comments_count, 0) as comments,
        COALESCE(s.shares_count, 0) as shares
      FROM posts p
      LEFT JOIN (SELECT post_id, COUNT(*) as likes_count FROM post_likes GROUP BY post_id) l ON p.id = l.post_id
      LEFT JOIN (SELECT post_id, COUNT(*) as comments_count FROM post_comments GROUP BY post_id) c ON p.id = c.post_id
      LEFT JOIN (SELECT post_id, COUNT(*) as shares_count FROM post_shares GROUP BY post_id) s ON p.id = s.post_id
      WHERE p.id = $1
    `;

    const result = await withCircuitBreaker('postgres', async () => {
      return pgPool.query(query, [id]);
    });

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Post not found',
      });
    }

    const post = result.rows[0];

    // Русский: Сохраняем в cache
    if (cache) {
      await cache.set(cacheKey, post, {
        redisTTL: CacheTTL.post,
        localTTL: CacheTTL.post * 1000,
      });
    }

    res.json({
      success: true,
      data: post,
    });
  } catch (error) {
    console.error('[GET /posts/:id] Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch post',
      message: error.message,
    });
  }
});

export default router;

