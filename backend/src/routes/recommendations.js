// Русский: Recommendations API - ML-based recommendations (mock implementation)
// Production-Ready: Collaborative filtering, content-based recommendations, caching

import express from 'express';
import { pgPool } from '../config/database.js';
import { withCircuitBreaker } from '../utils/circuitBreaker.js';
import { CacheKeys, CacheTTL } from '../utils/cache.js';
import { validateUUID } from '../utils/validators.js';

const router = express.Router();

/**
 * GET /api/users/:id/recommendations
 * Русский: Получить персонализированные рекомендации для пользователя
 * English: Get personalized recommendations for user
 * 
 * Parameters:
 * - id: User UUID
 * 
 * Query Parameters:
 * - type: string (users|posts) - default: posts
 * - limit: number (default: 10, max: 50)
 * 
 * Response:
 * {
 *   success: true,
 *   data: [...],
 *   recommendations: {
 *     type: "posts",
 *     algorithm: "collaborative_filtering",
 *     limit: 10
 *   }
 * }
 * 
 * Example: GET /api/users/123/recommendations?type=posts&limit=10
 */
router.get('/users/:id/recommendations', validateUUID('id'), async (req, res) => {
  try {
    const userId = req.params.id;
    const type = req.query.type || 'posts';
    const limit = parseInt(req.query.limit || '10', 10);

    // Русский: Валидация
    if (!['users', 'posts'].includes(type)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid type. Must be: users or posts',
      });
    }

    if (limit > 50) {
      return res.status(400).json({
        success: false,
        error: 'Limit exceeds maximum of 50',
      });
    }

    // Русский: Проверяем cache
    const cache = req.app.locals.cache;
    const cacheKey = `${CacheKeys.recommendations(userId)}:${type}:${limit}`;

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

    let recommendations;
    let algorithm;

    if (type === 'posts') {
      // Русский: Рекомендации постов
      ({ recommendations, algorithm } = await recommendPosts(userId, limit));
    } else {
      // Русский: Рекомендации пользователей
      ({ recommendations, algorithm } = await recommendUsers(userId, limit));
    }

    const response = {
      success: true,
      data: recommendations,
      recommendations: {
        type,
        algorithm,
        limit,
        count: recommendations.length,
      },
      timestamp: new Date().toISOString(),
    };

    // Русский: Сохраняем в cache (1 час)
    if (cache) {
      await cache.set(cacheKey, response, {
        redisTTL: CacheTTL.recommendations,
        localTTL: CacheTTL.recommendations * 1000,
      });
    }

    res.json(response);
  } catch (error) {
    console.error('[GET /users/:id/recommendations] Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch recommendations',
      message: error.message,
    });
  }
});

/**
 * Русский: Рекомендовать посты пользователю
 * English: Recommend posts to user
 * 
 * Algorithm:
 * 1. Collaborative Filtering: посты от пользователей, на которых подписан
 * 2. Content-Based: посты с похожими тегами
 * 3. Trending: популярные посты
 */
async function recommendPosts(userId, limit) {
  // Русский: Получаем интересы пользователя (теги из его постов и лайков)
  const userInterestsQuery = `
    SELECT DISTINCT t.tag, COUNT(*) as frequency
    FROM post_tags t
    WHERE t.post_id IN (
      -- Посты пользователя
      SELECT id FROM posts WHERE author_id = $1
      UNION
      -- Посты, которые пользователь лайкнул
      SELECT post_id FROM post_likes WHERE user_id = $1
    )
    GROUP BY t.tag
    ORDER BY frequency DESC
    LIMIT 10
  `;

  const userInterests = await withCircuitBreaker('postgres', async () => {
    return pgPool.query(userInterestsQuery, [userId]);
  });

  const tags = userInterests.rows.map(r => r.tag);

  // Русский: Рекомендуем посты на основе интересов
  let recommendationsQuery;
  let params;

  if (tags.length > 0) {
    // Content-based recommendations (по тегам)
    recommendationsQuery = `
      SELECT DISTINCT
        p.id,
        p.title,
        p.content,
        p.author_id,
        p.created_at,
        COALESCE(l.likes_count, 0) as likes,
        COALESCE(c.comments_count, 0) as comments,
        (
          COALESCE(l.likes_count, 0) * 1.0 +
          COALESCE(c.comments_count, 0) * 2.0
        ) as score,
        ARRAY_AGG(DISTINCT t.tag) as tags
      FROM posts p
      INNER JOIN post_tags t ON p.id = t.post_id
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
      WHERE 
        t.tag = ANY($1)
        AND p.author_id != $2
        AND p.id NOT IN (
          SELECT post_id FROM post_likes WHERE user_id = $2
        )
        AND p.created_at > NOW() - INTERVAL '30 days'
      GROUP BY p.id, p.title, p.content, p.author_id, p.created_at, l.likes_count, c.comments_count
      ORDER BY score DESC, p.created_at DESC
      LIMIT $3
    `;
    params = [tags, userId, limit];
  } else {
    // Collaborative filtering (от подписок) + Trending
    recommendationsQuery = `
      SELECT DISTINCT
        p.id,
        p.title,
        p.content,
        p.author_id,
        p.created_at,
        COALESCE(l.likes_count, 0) as likes,
        COALESCE(c.comments_count, 0) as comments,
        (
          COALESCE(l.likes_count, 0) * 1.0 +
          COALESCE(c.comments_count, 0) * 2.0
        ) as score,
        ARRAY_AGG(DISTINCT t.tag) FILTER (WHERE t.tag IS NOT NULL) as tags
      FROM posts p
      LEFT JOIN post_tags t ON p.id = t.post_id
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
      WHERE 
        (
          -- Посты от подписок
          p.author_id IN (
            SELECT followed_id FROM user_follows WHERE follower_id = $1
          )
          OR
          -- Trending посты
          (
            COALESCE(l.likes_count, 0) + COALESCE(c.comments_count, 0) > 10
            AND p.created_at > NOW() - INTERVAL '7 days'
          )
        )
        AND p.author_id != $1
        AND p.id NOT IN (
          SELECT post_id FROM post_likes WHERE user_id = $1
        )
      GROUP BY p.id, p.title, p.content, p.author_id, p.created_at, l.likes_count, c.comments_count
      ORDER BY score DESC, p.created_at DESC
      LIMIT $2
    `;
    params = [userId, limit];
  }

  const recommendations = await withCircuitBreaker('postgres', async () => {
    return pgPool.query(recommendationsQuery, params);
  });

  return {
    recommendations: recommendations.rows,
    algorithm: tags.length > 0 ? 'content_based' : 'collaborative_filtering',
  };
}

/**
 * Русский: Рекомендовать пользователей
 * English: Recommend users
 * 
 * Algorithm:
 * 1. Mutual interests: пользователи с похожими интересами
 * 2. Popular users: топ пользователей по фолловерам
 * 3. Similar followers: пользователи, на которых подписаны твои подписчики
 */
async function recommendUsers(userId, limit) {
  // Русский: Получаем интересы пользователя
  const userInterestsQuery = `
    SELECT DISTINCT t.tag
    FROM post_tags t
    WHERE t.post_id IN (
      SELECT id FROM posts WHERE author_id = $1
      UNION
      SELECT post_id FROM post_likes WHERE user_id = $1
    )
    LIMIT 20
  `;

  const userInterests = await withCircuitBreaker('postgres', async () => {
    return pgPool.query(userInterestsQuery, [userId]);
  });

  const tags = userInterests.rows.map(r => r.tag);

  let recommendationsQuery;
  let params;

  if (tags.length > 0) {
    // Mutual interests recommendations
    recommendationsQuery = `
      SELECT DISTINCT
        u.id,
        u.username,
        u.display_name,
        u.bio,
        u.avatar_url,
        u.created_at,
        COALESCE(f.followers_count, 0) as followers,
        COALESCE(p.posts_count, 0) as posts,
        COUNT(DISTINCT t.tag) as shared_interests
      FROM users u
      INNER JOIN posts p2 ON u.id = p2.author_id
      INNER JOIN post_tags t ON p2.id = t.post_id
      LEFT JOIN (
        SELECT followed_id, COUNT(*) as followers_count 
        FROM user_follows 
        GROUP BY followed_id
      ) f ON u.id = f.followed_id
      LEFT JOIN (
        SELECT author_id, COUNT(*) as posts_count 
        FROM posts 
        GROUP BY author_id
      ) p ON u.id = p.author_id
      WHERE 
        t.tag = ANY($1)
        AND u.id != $2
        AND u.id NOT IN (
          SELECT followed_id FROM user_follows WHERE follower_id = $2
        )
      GROUP BY u.id, u.username, u.display_name, u.bio, u.avatar_url, u.created_at, f.followers_count, p.posts_count
      ORDER BY shared_interests DESC, followers DESC
      LIMIT $3
    `;
    params = [tags, userId, limit];
  } else {
    // Popular users + Similar followers
    recommendationsQuery = `
      SELECT DISTINCT
        u.id,
        u.username,
        u.display_name,
        u.bio,
        u.avatar_url,
        u.created_at,
        COALESCE(f.followers_count, 0) as followers,
        COALESCE(p.posts_count, 0) as posts
      FROM users u
      LEFT JOIN (
        SELECT followed_id, COUNT(*) as followers_count 
        FROM user_follows 
        GROUP BY followed_id
      ) f ON u.id = f.followed_id
      LEFT JOIN (
        SELECT author_id, COUNT(*) as posts_count 
        FROM posts 
        GROUP BY author_id
      ) p ON u.id = p.author_id
      WHERE 
        u.id != $1
        AND u.id NOT IN (
          SELECT followed_id FROM user_follows WHERE follower_id = $1
        )
        AND (
          -- Popular users
          COALESCE(f.followers_count, 0) > 100
          OR
          -- Users followed by your followers
          u.id IN (
            SELECT uf2.followed_id
            FROM user_follows uf1
            INNER JOIN user_follows uf2 ON uf1.followed_id = uf2.follower_id
            WHERE uf1.follower_id = $1
            AND uf2.followed_id != $1
          )
        )
      ORDER BY followers DESC, posts DESC
      LIMIT $2
    `;
    params = [userId, limit];
  }

  const recommendations = await withCircuitBreaker('postgres', async () => {
    return pgPool.query(recommendationsQuery, params);
  });

  return {
    recommendations: recommendations.rows,
    algorithm: tags.length > 0 ? 'mutual_interests' : 'popular_similar',
  };
}

/**
 * GET /api/recommendations/trending
 * Русский: Получить trending рекомендации (не персонализированные)
 * English: Get trending recommendations (non-personalized)
 * 
 * Query Parameters:
 * - type: string (users|posts|tags) - default: posts
 * - limit: number (default: 20, max: 100)
 * - period: string (24h|7d|30d) - default: 7d
 */
router.get('/recommendations/trending', async (req, res) => {
  try {
    const type = req.query.type || 'posts';
    const limit = parseInt(req.query.limit || '20', 10);
    const period = req.query.period || '7d';

    if (!['users', 'posts', 'tags'].includes(type)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid type. Must be: users, posts, or tags',
      });
    }

    // Русский: Определяем временной интервал
    const periodMap = {
      '24h': '1 day',
      '7d': '7 days',
      '30d': '30 days',
    };
    const interval = periodMap[period] || '7 days';

    let query;
    let params = [limit];

    if (type === 'posts') {
      query = `
        SELECT 
          p.id,
          p.title,
          p.content,
          p.author_id,
          p.created_at,
          COALESCE(l.likes_count, 0) as likes,
          COALESCE(c.comments_count, 0) as comments,
          (
            COALESCE(l.likes_count, 0) * 1.0 +
            COALESCE(c.comments_count, 0) * 2.0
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
        WHERE p.created_at > NOW() - INTERVAL '${interval}'
        ORDER BY score DESC, p.created_at DESC
        LIMIT $1
      `;
    } else if (type === 'users') {
      query = `
        SELECT 
          u.id,
          u.username,
          u.display_name,
          u.bio,
          u.avatar_url,
          COALESCE(f.new_followers, 0) as new_followers,
          COALESCE(p.new_posts, 0) as new_posts
        FROM users u
        LEFT JOIN (
          SELECT followed_id, COUNT(*) as new_followers 
          FROM user_follows 
          WHERE created_at > NOW() - INTERVAL '${interval}'
          GROUP BY followed_id
        ) f ON u.id = f.followed_id
        LEFT JOIN (
          SELECT author_id, COUNT(*) as new_posts 
          FROM posts 
          WHERE created_at > NOW() - INTERVAL '${interval}'
          GROUP BY author_id
        ) p ON u.id = p.author_id
        WHERE COALESCE(f.new_followers, 0) > 0 OR COALESCE(p.new_posts, 0) > 0
        ORDER BY new_followers DESC, new_posts DESC
        LIMIT $1
      `;
    } else {
      query = `
        SELECT 
          t.tag,
          COUNT(*) as posts_count,
          MAX(t.created_at) as last_used
        FROM post_tags t
        WHERE t.created_at > NOW() - INTERVAL '${interval}'
        GROUP BY t.tag
        ORDER BY posts_count DESC
        LIMIT $1
      `;
    }

    const result = await withCircuitBreaker('postgres', async () => {
      return pgPool.query(query, params);
    });

    res.json({
      success: true,
      data: result.rows,
      recommendations: {
        type,
        period,
        algorithm: 'trending',
        limit,
      },
    });
  } catch (error) {
    console.error('[GET /recommendations/trending] Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch trending recommendations',
      message: error.message,
    });
  }
});

export default router;

