// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              User Profiles Routes                                           ║
// ║              Интегрирует OpenVK профили + Mastodon федерацию                ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import express from 'express';
import { pgPool } from '../config/database.js';
import { authenticateJWT, optionalAuth } from '../middleware/auth.js';
import { redis } from '../services/redis.js';

const router = express.Router();

/**
 * GET /api/profiles/:username
 * Получить профиль пользователя (локального или федеративного)
 */
router.get('/:username', optionalAuth, async (req, res) => {
  try {
    const { username } = req.params;
    const currentUserId = req.user?.userId || req.user?.id;

    // Проверяем формат: username или username@domain
    const [localUsername, domain] = username.split('@');

    if (!domain) {
      // Локальный пользователь
      const result = await pgPool.query(
        `SELECT
          u.id, u.username, u.email, u.display_name,
          u.avatar_url, u.header_url,
          u.bio, u.location, u.website,
          u.rank, u.propaganda_level, u.achievements,
          u.is_verified, u.is_private,
          u.created_at,
          -- Статистика
          (SELECT COUNT(*) FROM posts WHERE author_id = u.id AND deleted_at IS NULL) as posts_count,
          (SELECT COUNT(*) FROM follows WHERE follower_id = u.id AND state = 'accepted') as following_count,
          (SELECT COUNT(*) FROM follows WHERE following_id = u.id AND state = 'accepted') as followers_count,
          -- Отношения с текущим пользователем
          ${currentUserId ? `
            EXISTS(SELECT 1 FROM follows WHERE follower_id = $2 AND following_id = u.id AND state = 'accepted') as is_following,
            EXISTS(SELECT 1 FROM follows WHERE follower_id = u.id AND following_id = $2 AND state = 'accepted') as is_followed_by,
            EXISTS(SELECT 1 FROM blocks WHERE blocker_id = $2 AND blocked_user_id = u.id) as is_blocked
          ` : 'false as is_following, false as is_followed_by, false as is_blocked'}
        FROM users u
        WHERE u.username = $1 AND u.deleted_at IS NULL`,
        currentUserId ? [localUsername, currentUserId] : [localUsername]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Пользователь не найден'
        });
      }

      const user = result.rows[0];

      res.json({
        success: true,
        profile: {
          id: user.id,
          username: user.username,
          displayName: user.display_name,
          avatarUrl: user.avatar_url,
          headerUrl: user.header_url,
          bio: user.bio,
          location: user.location,
          website: user.website,
          // СССР X поля
          rank: user.rank,
          propagandaLevel: user.propaganda_level || 0,
          achievements: user.achievements || [],
          isVerified: user.is_verified,
          isPrivate: user.is_private,
          stats: {
            posts: parseInt(user.posts_count) || 0,
            following: parseInt(user.following_count) || 0,
            followers: parseInt(user.followers_count) || 0
          },
          relationship: {
            isFollowing: user.is_following,
            isFollowedBy: user.is_followed_by,
            isBlocked: user.is_blocked
          },
          createdAt: user.created_at,
          isRemote: false
        }
      });
    } else {
      // TODO: Федеративный пользователь (Промпт 3)
      return res.status(501).json({
        success: false,
        error: 'Федеративные профили будут в Промпте 3'
      });
    }
  } catch (error) {
    console.error('❌ Ошибка получения профиля:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка сервера'
    });
  }
});

/**
 * PATCH /api/profiles/me
 * Обновить свой профиль
 */
router.patch('/me', authenticateJWT, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Не авторизован'
      });
    }

    const userId = req.user.userId || req.user.id;
    const { displayName, bio, location, website, avatarUrl, headerUrl } = req.body;

    const result = await pgPool.query(
      `UPDATE users SET
        display_name = COALESCE($2, display_name),
        bio = COALESCE($3, bio),
        location = COALESCE($4, location),
        website = COALESCE($5, website),
        avatar_url = COALESCE($6, avatar_url),
        header_url = COALESCE($7, header_url),
        updated_at = NOW()
      WHERE id = $1
      RETURNING id, username, display_name, bio, location, website, avatar_url, header_url`,
      [userId, displayName, bio, location, website, avatarUrl, headerUrl]
    );

    const user = result.rows[0];

    // Инвалидируем кэш профиля
    await redis.del(`profile:${user.username}`);

    res.json({
      success: true,
      message: 'Профиль обновлен',
      user: {
        id: user.id,
        username: user.username,
        displayName: user.display_name,
        bio: user.bio,
        location: user.location,
        website: user.website,
        avatarUrl: user.avatar_url,
        headerUrl: user.header_url
      }
    });
  } catch (error) {
    console.error('❌ Ошибка обновления профиля:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка обновления профиля'
    });
  }
});

/**
 * GET /api/profiles/:username/posts
 * Получить посты пользователя
 */
router.get('/:username/posts', optionalAuth, async (req, res) => {
  try {
    const { username } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = 20;
    const offset = (page - 1) * limit;

    // Находим пользователя
    const userResult = await pgPool.query(
      'SELECT id, is_private FROM users WHERE username = $1',
      [username]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Пользователь не найден'
      });
    }

    const user = userResult.rows[0];

    // Проверка приватности
    if (user.is_private && req.user?.userId !== user.id) {
      // TODO: Проверить подписку (Промпт 3)
      return res.status(403).json({
        success: false,
        error: 'Приватный аккаунт'
      });
    }

    // Получаем посты
    const posts = await pgPool.query(
      `SELECT
        p.*,
        u.username as author_username,
        u.display_name as author_display_name,
        u.avatar_url as author_avatar_url,
        u.rank as author_rank
      FROM posts p
      JOIN users u ON u.id = p.author_id
      WHERE p.author_id = $1 AND p.deleted_at IS NULL
      ORDER BY p.created_at DESC
      LIMIT $2 OFFSET $3`,
      [user.id, limit, offset]
    );

    res.json({
      success: true,
      posts: posts.rows,
      pagination: {
        page,
        limit,
        hasMore: posts.rows.length === limit
      }
    });
  } catch (error) {
    console.error('❌ Ошибка получения постов:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка получения постов'
    });
  }
});

/**
 * POST /api/profiles/:username/follow
 * Подписаться на пользователя
 */
router.post('/:username/follow', authenticateJWT, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Не авторизован'
      });
    }

    const { username } = req.params;
    const followerId = req.user.userId || req.user.id;

    // Находим пользователя
    const targetResult = await pgPool.query(
      'SELECT id, is_private, username FROM users WHERE username = $1',
      [username]
    );

    if (targetResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Пользователь не найден'
      });
    }

    const target = targetResult.rows[0];

    // Нельзя подписаться на себя
    if (target.id === followerId) {
      return res.status(400).json({
        success: false,
        error: 'Нельзя подписаться на себя'
      });
    }

    // Создаем подписку
    await pgPool.query(
      `INSERT INTO follows (follower_id, following_id, state, created_at)
       VALUES ($1, $2, $3, NOW())
       ON CONFLICT (follower_id, following_id) DO NOTHING`,
      [followerId, target.id, target.is_private ? 'pending' : 'accepted']
    );

    // Инвалидируем кэши
    await redis.del(`followers:${target.id}`);
    await redis.del(`following:${followerId}`);

    // WebSocket уведомление
    if (req.app?.locals?.io) {
      req.app.locals.io.to(`user:${target.id}`).emit('notification', {
        type: 'follow',
        userId: followerId
      });
    }

    res.json({
      success: true,
      message: target.is_private ? 'Запрос на подписку отправлен' : 'Подписка оформлена',
      state: target.is_private ? 'pending' : 'accepted'
    });
  } catch (error) {
    console.error('❌ Ошибка подписки:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка подписки'
    });
  }
});

/**
 * DELETE /api/profiles/:username/follow
 * Отписаться от пользователя
 */
router.delete('/:username/follow', authenticateJWT, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Не авторизован'
      });
    }

    const { username } = req.params;
    const followerId = req.user.userId || req.user.id;

    // Находим пользователя
    const targetResult = await pgPool.query(
      'SELECT id FROM users WHERE username = $1',
      [username]
    );

    if (targetResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Пользователь не найден'
      });
    }

    const target = targetResult.rows[0];

    // Удаляем подписку
    await pgPool.query(
      'DELETE FROM follows WHERE follower_id = $1 AND following_id = $2',
      [followerId, target.id]
    );

    // Инвалидируем кэши
    await redis.del(`followers:${target.id}`);
    await redis.del(`following:${followerId}`);

    res.json({
      success: true,
      message: 'Вы отписались'
    });
  } catch (error) {
    console.error('❌ Ошибка отписки:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка отписки'
    });
  }
});

export default router;

