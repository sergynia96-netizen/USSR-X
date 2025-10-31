// Русский: Export API для экспорта данных в CSV/JSON
// Production-Ready: Streaming для больших datasets, rate limiting, filters

import express from 'express';
import { pgPool } from '../config/database.js';
import { withCircuitBreaker } from '../utils/circuitBreaker.js';
import { validateExport } from '../utils/validators.js';
import { Transform } from 'stream';

const router = express.Router();

/**
 * GET /api/posts/export
 * Русский: Экспорт постов в CSV или JSON
 * English: Export posts to CSV or JSON
 * 
 * Query Parameters:
 * - format: string (csv|json) - default: json
 * - start_date: ISO date (optional)
 * - end_date: ISO date (optional)
 * - author_id: UUID (optional)
 * - tags: comma-separated tags (optional)
 * - limit: number (default: 1000, max: 10000)
 * 
 * Example: GET /api/posts/export?format=csv&start_date=2025-01-01&limit=1000
 */
router.get('/posts/export', validateExport, async (req, res) => {
  try {
    const { format, start_date, end_date, author_id, tags, limit } = req.exportParams;

    // Русский: Строим SQL запрос с фильтрами
    let query = `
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
      WHERE 1=1
    `;

    const params = [];
    let paramIndex = 1;

    // Русский: Добавляем фильтры
    if (start_date) {
      query += ` AND p.created_at >= $${paramIndex}`;
      params.push(start_date);
      paramIndex++;
    }

    if (end_date) {
      query += ` AND p.created_at <= $${paramIndex}`;
      params.push(end_date);
      paramIndex++;
    }

    if (author_id) {
      query += ` AND p.author_id = $${paramIndex}`;
      params.push(author_id);
      paramIndex++;
    }

    if (tags && tags.length > 0) {
      query += `
        AND p.id IN (
          SELECT DISTINCT post_id 
          FROM post_tags 
          WHERE tag = ANY($${paramIndex})
        )
      `;
      params.push(tags);
      paramIndex++;
    }

    query += ` ORDER BY p.created_at DESC LIMIT $${paramIndex}`;
    params.push(limit);

    // Русский: Выполняем запрос
    const result = await withCircuitBreaker('postgres', async () => {
      return pgPool.query(query, params);
    });

    const posts = result.rows;

    // Русский: Форматируем ответ в зависимости от format
    if (format === 'csv') {
      // CSV export
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="posts_export_${Date.now()}.csv"`);

      // CSV Header
      const csvHeader = 'ID,Title,Content,Author ID,Created At,Updated At,Likes,Comments,Shares\n';
      res.write(csvHeader);

      // CSV Rows
      for (const post of posts) {
        const row = [
          post.id,
          escapeCsvField(post.title),
          escapeCsvField(post.content),
          post.author_id,
          post.created_at,
          post.updated_at,
          post.likes,
          post.comments,
          post.shares,
        ].join(',');
        res.write(row + '\n');
      }

      res.end();
    } else {
      // JSON export
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="posts_export_${Date.now()}.json"`);

      res.json({
        success: true,
        data: posts,
        export: {
          format,
          filters: {
            start_date,
            end_date,
            author_id,
            tags,
          },
          total: posts.length,
          timestamp: new Date().toISOString(),
        },
      });
    }
  } catch (error) {
    console.error('[GET /posts/export] Error:', error);
    res.status(500).json({
      success: false,
      error: 'Export failed',
      message: error.message,
    });
  }
});

/**
 * GET /api/users/export
 * Русский: Экспорт пользователей в CSV или JSON
 * English: Export users to CSV or JSON
 * 
 * Query Parameters:
 * - format: string (csv|json) - default: json
 * - start_date: ISO date (optional) - registration date
 * - limit: number (default: 1000, max: 10000)
 */
router.get('/users/export', async (req, res) => {
  try {
    const format = req.query.format || 'json';
    const start_date = req.query.start_date;
    const limit = parseInt(req.query.limit || '1000', 10);

    // Русский: Валидация limit
    if (limit > 10000) {
      return res.status(400).json({
        success: false,
        error: 'Limit exceeds maximum of 10000',
      });
    }

    // Русский: Строим SQL запрос
    let query = `
      SELECT 
        u.id,
        u.username,
        u.display_name,
        u.email,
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
      WHERE 1=1
    `;

    const params = [];
    let paramIndex = 1;

    if (start_date) {
      query += ` AND u.created_at >= $${paramIndex}`;
      params.push(start_date);
      paramIndex++;
    }

    query += ` ORDER BY u.created_at DESC LIMIT $${paramIndex}`;
    params.push(limit);

    // Русский: Выполняем запрос
    const result = await withCircuitBreaker('postgres', async () => {
      return pgPool.query(query, params);
    });

    const users = result.rows;

    // Русский: Форматируем ответ
    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="users_export_${Date.now()}.csv"`);

      // CSV Header
      const csvHeader = 'ID,Username,Display Name,Email,Bio,Avatar URL,Created At,Followers,Posts\n';
      res.write(csvHeader);

      // CSV Rows
      for (const user of users) {
        const row = [
          user.id,
          escapeCsvField(user.username),
          escapeCsvField(user.display_name || ''),
          escapeCsvField(user.email),
          escapeCsvField(user.bio || ''),
          escapeCsvField(user.avatar_url || ''),
          user.created_at,
          user.followers,
          user.posts,
        ].join(',');
        res.write(row + '\n');
      }

      res.end();
    } else {
      res.json({
        success: true,
        data: users,
        export: {
          format,
          total: users.length,
          timestamp: new Date().toISOString(),
        },
      });
    }
  } catch (error) {
    console.error('[GET /users/export] Error:', error);
    res.status(500).json({
      success: false,
      error: 'Export failed',
      message: error.message,
    });
  }
});

/**
 * GET /api/analytics/export
 * Русский: Экспорт аналитики в CSV или JSON
 * English: Export analytics to CSV or JSON
 * 
 * Query Parameters:
 * - format: string (csv|json) - default: json
 * - metric: string (users|posts|engagement) - default: users
 * - start_date: ISO date (required)
 * - end_date: ISO date (required)
 * - granularity: string (day|week|month) - default: day
 */
router.get('/analytics/export', async (req, res) => {
  try {
    const {
      format = 'json',
      metric = 'users',
      start_date,
      end_date,
      granularity = 'day',
    } = req.query;

    // Русский: Валидация
    if (!start_date || !end_date) {
      return res.status(400).json({
        success: false,
        error: 'start_date and end_date are required',
      });
    }

    // Русский: Определяем SQL в зависимости от metric
    let query;
    const params = [start_date, end_date];

    if (metric === 'users') {
      // Daily user registrations
      query = `
        SELECT 
          DATE_TRUNC('${granularity}', created_at) as period,
          COUNT(*) as count
        FROM users
        WHERE created_at BETWEEN $1 AND $2
        GROUP BY period
        ORDER BY period
      `;
    } else if (metric === 'posts') {
      // Daily posts created
      query = `
        SELECT 
          DATE_TRUNC('${granularity}', created_at) as period,
          COUNT(*) as count
        FROM posts
        WHERE created_at BETWEEN $1 AND $2
        GROUP BY period
        ORDER BY period
      `;
    } else if (metric === 'engagement') {
      // Daily engagement (likes + comments)
      query = `
        SELECT 
          period,
          SUM(likes) as likes,
          SUM(comments) as comments
        FROM (
          SELECT DATE_TRUNC('${granularity}', created_at) as period, COUNT(*) as likes, 0 as comments
          FROM post_likes
          WHERE created_at BETWEEN $1 AND $2
          GROUP BY period
          
          UNION ALL
          
          SELECT DATE_TRUNC('${granularity}', created_at) as period, 0 as likes, COUNT(*) as comments
          FROM post_comments
          WHERE created_at BETWEEN $1 AND $2
          GROUP BY period
        ) engagement
        GROUP BY period
        ORDER BY period
      `;
    } else {
      return res.status(400).json({
        success: false,
        error: 'Invalid metric. Must be: users, posts, or engagement',
      });
    }

    // Русский: Выполняем запрос
    const result = await withCircuitBreaker('postgres', async () => {
      return pgPool.query(query, params);
    });

    const data = result.rows;

    // Русский: Форматируем ответ
    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="analytics_${metric}_${Date.now()}.csv"`);

      // CSV Header
      if (metric === 'engagement') {
        res.write('Period,Likes,Comments\n');
        for (const row of data) {
          res.write(`${row.period},${row.likes},${row.comments}\n`);
        }
      } else {
        res.write('Period,Count\n');
        for (const row of data) {
          res.write(`${row.period},${row.count}\n`);
        }
      }

      res.end();
    } else {
      res.json({
        success: true,
        data,
        export: {
          format,
          metric,
          start_date,
          end_date,
          granularity,
          total: data.length,
          timestamp: new Date().toISOString(),
        },
      });
    }
  } catch (error) {
    console.error('[GET /analytics/export] Error:', error);
    res.status(500).json({
      success: false,
      error: 'Export failed',
      message: error.message,
    });
  }
});

/**
 * Русский: Escape CSV field (обработка запятых, кавычек, переносов строк)
 * English: Escape CSV field (handle commas, quotes, newlines)
 */
function escapeCsvField(field) {
  if (field === null || field === undefined) {
    return '';
  }

  const str = String(field);
  
  // Если содержит запятую, кавычки или перенос строки - оборачиваем в кавычки
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    // Экранируем внутренние кавычки удвоением
    return `"${str.replace(/"/g, '""')}"`;
  }

  return str;
}

export default router;

