// Русский: Analytics API - dashboard statistics и metrics
// Production-Ready: Real-time metrics, caching, aggregations

import express from 'express';
import { pgPool } from '../config/database.js';
import { withCircuitBreaker } from '../utils/circuitBreaker.js';
import { CacheKeys, CacheTTL } from '../utils/cache.js';

const router = express.Router();

/**
 * GET /api/analytics/dashboard
 * Русский: Получить dashboard аналитику
 * English: Get dashboard analytics
 * 
 * Response:
 * {
 *   success: true,
 *   data: {
 *     totals: { users, posts, comments, likes },
 *     daily_active_users: number,
 *     trending_topics: [...],
 *     top_authors: [...],
 *     engagement: { ... }
 *   }
 * }
 * 
 * Example: GET /api/analytics/dashboard
 */
router.get('/analytics/dashboard', async (req, res) => {
  try {
    // Русский: Проверяем cache
    const cache = req.app.locals.cache;
    const cacheKey = CacheKeys.analytics();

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

    // Русский: Параллельно выполняем все запросы
    const [
      totals,
      dailyActiveUsers,
      trendingTopics,
      topAuthors,
      engagement,
      growth,
    ] = await Promise.all([
      getTotals(),
      getDailyActiveUsers(),
      getTrendingTopics(),
      getTopAuthors(),
      getEngagement(),
      getGrowth(),
    ]);

    const response = {
      success: true,
      data: {
        totals,
        daily_active_users: dailyActiveUsers,
        trending_topics: trendingTopics,
        top_authors: topAuthors,
        engagement,
        growth,
      },
      timestamp: new Date().toISOString(),
    };

    // Русский: Сохраняем в cache (1 час)
    if (cache) {
      await cache.set(cacheKey, response, {
        redisTTL: CacheTTL.analytics,
        localTTL: CacheTTL.analytics * 1000,
      });
    }

    res.json(response);
  } catch (error) {
    console.error('[GET /analytics/dashboard] Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch analytics',
      message: error.message,
    });
  }
});

/**
 * Русский: Получить общие totals
 * English: Get total counts
 */
async function getTotals() {
  const query = `
    SELECT 
      (SELECT COUNT(*) FROM users) as total_users,
      (SELECT COUNT(*) FROM posts) as total_posts,
      (SELECT COUNT(*) FROM post_comments) as total_comments,
      (SELECT COUNT(*) FROM post_likes) as total_likes,
      (SELECT COUNT(*) FROM post_shares) as total_shares
  `;

  const result = await withCircuitBreaker('postgres', async () => {
    return pgPool.query(query);
  });

  return {
    users: parseInt(result.rows[0].total_users, 10),
    posts: parseInt(result.rows[0].total_posts, 10),
    comments: parseInt(result.rows[0].total_comments, 10),
    likes: parseInt(result.rows[0].total_likes, 10),
    shares: parseInt(result.rows[0].total_shares, 10),
  };
}

/**
 * Русский: Получить Daily Active Users (DAU)
 * English: Get Daily Active Users
 */
async function getDailyActiveUsers() {
  const query = `
    SELECT COUNT(DISTINCT user_id) as dau
    FROM (
      SELECT author_id as user_id FROM posts WHERE created_at > NOW() - INTERVAL '24 hours'
      UNION
      SELECT user_id FROM post_likes WHERE created_at > NOW() - INTERVAL '24 hours'
      UNION
      SELECT user_id FROM post_comments WHERE created_at > NOW() - INTERVAL '24 hours'
      UNION
      SELECT user_id FROM post_shares WHERE created_at > NOW() - INTERVAL '24 hours'
    ) active_users
  `;

  const result = await withCircuitBreaker('postgres', async () => {
    return pgPool.query(query);
  });

  return parseInt(result.rows[0].dau, 10);
}

/**
 * Русский: Получить trending topics (tags)
 * English: Get trending topics
 */
async function getTrendingTopics() {
  const query = `
    SELECT 
      t.tag,
      COUNT(*) as posts_count,
      COUNT(DISTINCT p.author_id) as authors_count
    FROM post_tags t
    INNER JOIN posts p ON t.post_id = p.id
    WHERE t.created_at > NOW() - INTERVAL '7 days'
    GROUP BY t.tag
    ORDER BY posts_count DESC
    LIMIT 10
  `;

  const result = await withCircuitBreaker('postgres', async () => {
    return pgPool.query(query);
  });

  return result.rows;
}

/**
 * Русский: Получить топ авторов
 * English: Get top authors
 */
async function getTopAuthors() {
  const query = `
    SELECT 
      u.id,
      u.username,
      u.display_name,
      u.avatar_url,
      COUNT(DISTINCT p.id) as posts_count,
      COALESCE(SUM(l.likes_count), 0) as total_likes,
      COALESCE(SUM(c.comments_count), 0) as total_comments
    FROM users u
    INNER JOIN posts p ON u.id = p.author_id
    LEFT JOIN (
      SELECT post_id, COUNT(*) as likes_count 
      FROM post_likes 
      WHERE created_at > NOW() - INTERVAL '30 days'
      GROUP BY post_id
    ) l ON p.id = l.post_id
    LEFT JOIN (
      SELECT post_id, COUNT(*) as comments_count 
      FROM post_comments 
      WHERE created_at > NOW() - INTERVAL '30 days'
      GROUP BY post_id
    ) c ON p.id = c.post_id
    WHERE p.created_at > NOW() - INTERVAL '30 days'
    GROUP BY u.id, u.username, u.display_name, u.avatar_url
    ORDER BY total_likes DESC, posts_count DESC
    LIMIT 10
  `;

  const result = await withCircuitBreaker('postgres', async () => {
    return pgPool.query(query);
  });

  return result.rows;
}

/**
 * Русский: Получить engagement metrics
 * English: Get engagement metrics
 */
async function getEngagement() {
  const query = `
    SELECT 
      COUNT(DISTINCT p.id) as posts_with_engagement,
      AVG(COALESCE(l.likes_count, 0)) as avg_likes_per_post,
      AVG(COALESCE(c.comments_count, 0)) as avg_comments_per_post,
      AVG(COALESCE(s.shares_count, 0)) as avg_shares_per_post,
      PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY COALESCE(l.likes_count, 0)) as median_likes,
      PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY COALESCE(c.comments_count, 0)) as median_comments
    FROM posts p
    LEFT JOIN (
      SELECT post_id, COUNT(*) as likes_count 
      FROM post_likes 
      WHERE created_at > NOW() - INTERVAL '30 days'
      GROUP BY post_id
    ) l ON p.id = l.post_id
    LEFT JOIN (
      SELECT post_id, COUNT(*) as comments_count 
      FROM post_comments 
      WHERE created_at > NOW() - INTERVAL '30 days'
      GROUP BY post_id
    ) c ON p.id = c.post_id
    LEFT JOIN (
      SELECT post_id, COUNT(*) as shares_count 
      FROM post_shares 
      WHERE created_at > NOW() - INTERVAL '30 days'
      GROUP BY post_id
    ) s ON p.id = s.post_id
    WHERE p.created_at > NOW() - INTERVAL '30 days'
  `;

  const result = await withCircuitBreaker('postgres', async () => {
    return pgPool.query(query);
  });

  const row = result.rows[0];

  return {
    posts_with_engagement: parseInt(row.posts_with_engagement, 10),
    avg_likes_per_post: parseFloat(row.avg_likes_per_post || 0).toFixed(2),
    avg_comments_per_post: parseFloat(row.avg_comments_per_post || 0).toFixed(2),
    avg_shares_per_post: parseFloat(row.avg_shares_per_post || 0).toFixed(2),
    median_likes: parseInt(row.median_likes || 0, 10),
    median_comments: parseInt(row.median_comments || 0, 10),
  };
}

/**
 * Русский: Получить growth metrics
 * English: Get growth metrics
 */
async function getGrowth() {
  const query = `
    SELECT 
      -- Last 7 days
      (SELECT COUNT(*) FROM users WHERE created_at > NOW() - INTERVAL '7 days') as new_users_7d,
      (SELECT COUNT(*) FROM posts WHERE created_at > NOW() - INTERVAL '7 days') as new_posts_7d,
      
      -- Last 30 days
      (SELECT COUNT(*) FROM users WHERE created_at > NOW() - INTERVAL '30 days') as new_users_30d,
      (SELECT COUNT(*) FROM posts WHERE created_at > NOW() - INTERVAL '30 days') as new_posts_30d,
      
      -- Previous 7 days (for comparison)
      (SELECT COUNT(*) FROM users WHERE created_at BETWEEN NOW() - INTERVAL '14 days' AND NOW() - INTERVAL '7 days') as prev_users_7d,
      (SELECT COUNT(*) FROM posts WHERE created_at BETWEEN NOW() - INTERVAL '14 days' AND NOW() - INTERVAL '7 days') as prev_posts_7d
  `;

  const result = await withCircuitBreaker('postgres', async () => {
    return pgPool.query(query);
  });

  const row = result.rows[0];

  // Русский: Рассчитываем процент роста
  const usersGrowth = calculateGrowthPercentage(
    parseInt(row.new_users_7d, 10),
    parseInt(row.prev_users_7d, 10)
  );

  const postsGrowth = calculateGrowthPercentage(
    parseInt(row.new_posts_7d, 10),
    parseInt(row.prev_posts_7d, 10)
  );

  return {
    users: {
      last_7_days: parseInt(row.new_users_7d, 10),
      last_30_days: parseInt(row.new_users_30d, 10),
      growth_percentage: usersGrowth,
    },
    posts: {
      last_7_days: parseInt(row.new_posts_7d, 10),
      last_30_days: parseInt(row.new_posts_30d, 10),
      growth_percentage: postsGrowth,
    },
  };
}

/**
 * Русский: Рассчитать процент роста
 * English: Calculate growth percentage
 */
function calculateGrowthPercentage(current, previous) {
  if (previous === 0) {
    return current > 0 ? 100 : 0;
  }
  return parseFloat(((current - previous) / previous * 100).toFixed(2));
}

/**
 * GET /api/analytics/users
 * Русский: Получить user analytics
 * English: Get user analytics
 * 
 * Query Parameters:
 * - period: string (7d|30d|90d) - default: 30d
 */
router.get('/analytics/users', async (req, res) => {
  try {
    const period = req.query.period || '30d';

    // Русский: Определяем временной интервал
    const periodMap = {
      '7d': '7 days',
      '30d': '30 days',
      '90d': '90 days',
    };
    const interval = periodMap[period] || '30 days';

    const query = `
      SELECT 
        DATE_TRUNC('day', created_at) as date,
        COUNT(*) as new_users
      FROM users
      WHERE created_at > NOW() - INTERVAL '${interval}'
      GROUP BY date
      ORDER BY date
    `;

    const result = await withCircuitBreaker('postgres', async () => {
      return pgPool.query(query);
    });

    res.json({
      success: true,
      data: result.rows,
      period,
    });
  } catch (error) {
    console.error('[GET /analytics/users] Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch user analytics',
      message: error.message,
    });
  }
});

/**
 * GET /api/analytics/posts
 * Русский: Получить post analytics
 * English: Get post analytics
 * 
 * Query Parameters:
 * - period: string (7d|30d|90d) - default: 30d
 */
router.get('/analytics/posts', async (req, res) => {
  try {
    const period = req.query.period || '30d';

    const periodMap = {
      '7d': '7 days',
      '30d': '30 days',
      '90d': '90 days',
    };
    const interval = periodMap[period] || '30 days';

    const query = `
      SELECT 
        DATE_TRUNC('day', created_at) as date,
        COUNT(*) as new_posts,
        COUNT(DISTINCT author_id) as active_authors
      FROM posts
      WHERE created_at > NOW() - INTERVAL '${interval}'
      GROUP BY date
      ORDER BY date
    `;

    const result = await withCircuitBreaker('postgres', async () => {
      return pgPool.query(query);
    });

    res.json({
      success: true,
      data: result.rows,
      period,
    });
  } catch (error) {
    console.error('[GET /analytics/posts] Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch post analytics',
      message: error.message,
    });
  }
});

/**
 * GET /api/analytics/engagement
 * Русский: Получить engagement analytics
 * English: Get engagement analytics
 * 
 * Query Parameters:
 * - period: string (7d|30d|90d) - default: 30d
 */
router.get('/analytics/engagement', async (req, res) => {
  try {
    const period = req.query.period || '30d';

    const periodMap = {
      '7d': '7 days',
      '30d': '30 days',
      '90d': '90 days',
    };
    const interval = periodMap[period] || '30 days';

    const query = `
      SELECT 
        date,
        SUM(likes) as total_likes,
        SUM(comments) as total_comments,
        SUM(shares) as total_shares
      FROM (
        SELECT DATE_TRUNC('day', created_at) as date, COUNT(*) as likes, 0 as comments, 0 as shares
        FROM post_likes
        WHERE created_at > NOW() - INTERVAL '${interval}'
        GROUP BY date
        
        UNION ALL
        
        SELECT DATE_TRUNC('day', created_at) as date, 0 as likes, COUNT(*) as comments, 0 as shares
        FROM post_comments
        WHERE created_at > NOW() - INTERVAL '${interval}'
        GROUP BY date
        
        UNION ALL
        
        SELECT DATE_TRUNC('day', created_at) as date, 0 as likes, 0 as comments, COUNT(*) as shares
        FROM post_shares
        WHERE created_at > NOW() - INTERVAL '${interval}'
        GROUP BY date
      ) engagement
      GROUP BY date
      ORDER BY date
    `;

    const result = await withCircuitBreaker('postgres', async () => {
      return pgPool.query(query);
    });

    res.json({
      success: true,
      data: result.rows,
      period,
    });
  } catch (error) {
    console.error('[GET /analytics/engagement] Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch engagement analytics',
      message: error.message,
    });
  }
});

/**
 * GET /api/analytics/retention
 * Русский: Получить user retention metrics
 * English: Get user retention metrics
 */
router.get('/analytics/retention', async (req, res) => {
  try {
    // Русский: Cohort retention analysis (упрощенная версия)
    const query = `
      WITH user_cohorts AS (
        SELECT 
          id,
          DATE_TRUNC('week', created_at) as cohort_week
        FROM users
        WHERE created_at > NOW() - INTERVAL '12 weeks'
      ),
      user_activity AS (
        SELECT DISTINCT
          author_id as user_id,
          DATE_TRUNC('week', created_at) as activity_week
        FROM posts
        WHERE created_at > NOW() - INTERVAL '12 weeks'
      )
      SELECT 
        uc.cohort_week,
        COUNT(DISTINCT uc.id) as cohort_size,
        COUNT(DISTINCT CASE WHEN ua.activity_week = uc.cohort_week THEN uc.id END) as week_0,
        COUNT(DISTINCT CASE WHEN ua.activity_week = uc.cohort_week + INTERVAL '1 week' THEN uc.id END) as week_1,
        COUNT(DISTINCT CASE WHEN ua.activity_week = uc.cohort_week + INTERVAL '2 weeks' THEN uc.id END) as week_2,
        COUNT(DISTINCT CASE WHEN ua.activity_week = uc.cohort_week + INTERVAL '3 weeks' THEN uc.id END) as week_3,
        COUNT(DISTINCT CASE WHEN ua.activity_week = uc.cohort_week + INTERVAL '4 weeks' THEN uc.id END) as week_4
      FROM user_cohorts uc
      LEFT JOIN user_activity ua ON uc.id = ua.user_id
      GROUP BY uc.cohort_week
      ORDER BY uc.cohort_week DESC
      LIMIT 8
    `;

    const result = await withCircuitBreaker('postgres', async () => {
      return pgPool.query(query);
    });

    // Русский: Рассчитываем проценты retention
    const cohorts = result.rows.map(row => {
      const cohortSize = parseInt(row.cohort_size, 10);
      return {
        cohort_week: row.cohort_week,
        cohort_size: cohortSize,
        retention: {
          week_0: cohortSize > 0 ? ((parseInt(row.week_0, 10) / cohortSize) * 100).toFixed(2) : 0,
          week_1: cohortSize > 0 ? ((parseInt(row.week_1, 10) / cohortSize) * 100).toFixed(2) : 0,
          week_2: cohortSize > 0 ? ((parseInt(row.week_2, 10) / cohortSize) * 100).toFixed(2) : 0,
          week_3: cohortSize > 0 ? ((parseInt(row.week_3, 10) / cohortSize) * 100).toFixed(2) : 0,
          week_4: cohortSize > 0 ? ((parseInt(row.week_4, 10) / cohortSize) * 100).toFixed(2) : 0,
        },
      };
    });

    res.json({
      success: true,
      data: cohorts,
    });
  } catch (error) {
    console.error('[GET /analytics/retention] Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch retention analytics',
      message: error.message,
    });
  }
});

export default router;

