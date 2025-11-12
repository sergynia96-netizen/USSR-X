// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              Mobile API Routes                                              ║
// ║              Оптимизированные endpoints для мобильных приложений           ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import express from 'express';
import { authenticateJWT } from '../middleware/auth.js';
import { pgPool } from '../config/database.js';

const router = express.Router();

/**
 * GET /api/mobile/feed
 * Оптимизированная лента для мобильных (меньше данных)
 */
router.get('/feed', authenticateJWT, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Не авторизован'
      });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = 10; // Меньше постов для мобильных
    const offset = (page - 1) * limit;

    const result = await pgPool.query(
      `SELECT
        p.id,
        p.content,
        p.created_at,
        p.likes_count,
        p.reposts_count,
        p.replies_count,
        -- Минимальные данные автора
        u.id as author_id,
        u.username as author_username,
        u.display_name as author_display_name,
        u.avatar_url as author_avatar_url,
        u.rank as author_rank,
        -- Только первое изображение для preview
        (SELECT url FROM unnest(p.media_urls) url LIMIT 1) as preview_image,
        -- Проверка лайка
        EXISTS(SELECT 1 FROM likes WHERE post_id = p.id AND user_id = $1) as is_liked
      FROM posts p
      JOIN users u ON u.id = p.author_id
      WHERE
        p.deleted_at IS NULL
        AND p.visibility = 'public'
        AND (
          p.author_id = $1
          OR p.author_id IN (
            SELECT following_id
            FROM follows
            WHERE follower_id = $1 AND state = 'accepted'
          )
        )
      ORDER BY p.created_at DESC
      LIMIT $2 OFFSET $3`,
      [req.user.userId || req.user.id, limit, offset]
    );

    res.json({
      success: true,
      posts: result.rows,
      pagination: {
        page,
        limit,
        hasMore: result.rows.length === limit
      }
    });
  } catch (error) {
    console.error('❌ Ошибка mobile feed:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/mobile/notifications/summary
 * Краткая сводка уведомлений
 */
router.get('/notifications/summary', authenticateJWT, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Не авторизован'
      });
    }

    const result = await pgPool.query(
      `SELECT
        COUNT(*) FILTER (WHERE NOT is_read) as unread_count,
        COUNT(*) FILTER (WHERE type = 'like' AND NOT is_read) as unread_likes,
        COUNT(*) FILTER (WHERE type = 'comment' AND NOT is_read) as unread_comments,
        COUNT(*) FILTER (WHERE type = 'follow' AND NOT is_read) as unread_follows
      FROM notifications
      WHERE recipient_id = $1
        AND created_at > NOW() - INTERVAL '7 days'`,
      [req.user.userId || req.user.id]
    );

    res.json({
      success: true,
      summary: result.rows[0]
    });
  } catch (error) {
    console.error('❌ Ошибка mobile notifications summary:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;

