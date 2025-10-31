// Русский: Likes API - Лайки постов и комментариев
// Production-Ready: Validation, caching, transaction safety, atomic updates
//
// Endpoints:
//   POST   /api/likes                    - Лайкнуть/анлайкнуть пост или комментарий
//   GET    /api/likes/posts/:postId      - Получить лайки поста
//   GET    /api/likes/users/:userId      - Получить лайки пользователя
//   GET    /api/likes/check               - Проверить лайкнул ли пользователь

import express from 'express';
import Joi from 'joi';
import { pgPool } from '../config/database.js';
import { withCircuitBreaker } from '../utils/circuitBreaker.js';
import { CacheKeys, CacheTTL } from '../utils/cache.js';
import {
  sendNotification,
  broadcastPostUpdate,
  createNotification,
  NotificationEvents,
} from '../websocket/notifications.js';

const router = express.Router();

/**
 * Русский: Валидация данных для лайка
 * English: Validate like/unlike request
 */
const validateLikeRequest = (req, res, next) => {
  const schema = Joi.object({
    target_id: Joi.string().uuid().required(),
    target_type: Joi.string().valid('post', 'comment', 'story').required(),
  });

  const { error, value } = schema.validate(req.body, {
    stripUnknown: true,
  });

  if (error) {
    return res.status(400).json({
      success: false,
      error: 'Invalid request parameters',
      details: error.details.map((d) => d.message),
    });
  }

  req.likeData = value;
  next();
};

/**
 * Русский: Валидация UUID параметра
 */
const validateUUID = (paramName) => (req, res, next) => {
  const schema = Joi.string().uuid().required();
  const { error } = schema.validate(req.params[paramName]);

  if (error) {
    return res.status(400).json({
      success: false,
      error: `Invalid ${paramName}`,
      details: error.details.map((d) => d.message),
    });
  }

  next();
};

/**
 * POST /api/likes
 * Русский: Лайкнуть или анлайкнуть пост/комментарий
 * English: Like or unlike a post/comment
 *
 * Body:
 *   {
 *     "target_id": "uuid",
 *     "target_type": "post" | "comment" | "story"
 *   }
 *
 * Response:
 *   {
 *     "success": true,
 *     "liked": true,
 *     "likes_count": 42
 *   }
 */
router.post(
  '/likes',
  validateLikeRequest,
  async (req, res) => {
    try {
      // TODO: Get from JWT token in production
      const userId = req.headers['x-user-id'] || 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
      const { target_id, target_type } = req.likeData;

      // Русский: Проверяем существование target
      const targetExists = await withCircuitBreaker('postgres', async () => {
        if (target_type === 'post') {
          const result = await pgPool.query(
            'SELECT id FROM posts WHERE id = $1 AND is_deleted = FALSE',
            [target_id]
          );
          return result.rows.length > 0;
        } else if (target_type === 'comment') {
          const result = await pgPool.query(
            'SELECT id FROM comments WHERE id = $1 AND is_deleted = FALSE',
            [target_id]
          );
          return result.rows.length > 0;
        }
        return true; // story support later
      });

      if (!targetExists) {
        return res.status(404).json({
          success: false,
          error: `${target_type} not found`,
        });
      }

      // Русский: Используем транзакцию для атомарной операции
      const client = await pgPool.connect();
      
      try {
        await client.query('BEGIN');

        // Проверяем существует ли уже лайк
        const existingLike = await client.query(
          'SELECT * FROM likes WHERE user_id = $1 AND target_id = $2 AND target_type = $3',
          [userId, target_id, target_type]
        );

        let liked = false;
        let likesCount = 0;

        if (existingLike.rows.length > 0) {
          // Анлайк - удаляем лайк
          await client.query(
            'DELETE FROM likes WHERE user_id = $1 AND target_id = $2 AND target_type = $3',
            [userId, target_id, target_type]
          );

          // Уменьшаем счетчик
          if (target_type === 'post') {
            await client.query(
              'UPDATE posts SET likes_count = GREATEST(0, likes_count - 1) WHERE id = $1',
              [target_id]
            );
            const postResult = await client.query(
              'SELECT likes_count FROM posts WHERE id = $1',
              [target_id]
            );
            likesCount = postResult.rows[0]?.likes_count || 0;
          } else if (target_type === 'comment') {
            await client.query(
              'UPDATE comments SET likes_count = GREATEST(0, likes_count - 1) WHERE id = $1',
              [target_id]
            );
            const commentResult = await client.query(
              'SELECT likes_count FROM comments WHERE id = $1',
              [target_id]
            );
            likesCount = commentResult.rows[0]?.likes_count || 0;
          }

          // Обновляем engagement_score для постов
          if (target_type === 'post') {
            await client.query(
              `UPDATE posts 
               SET engagement_score = 
                 (likes_count * 1.0 + comments_count * 2.0 + shares_count * 3.0 + views_count * 0.01)
               WHERE id = $1`,
              [target_id]
            );
          }

          liked = false;
        } else {
          // Лайк - добавляем лайк
          await client.query(
            'INSERT INTO likes (user_id, target_id, target_type, created_at) VALUES ($1, $2, $3, NOW())',
            [userId, target_id, target_type]
          );

          // Увеличиваем счетчик
          if (target_type === 'post') {
            await client.query(
              'UPDATE posts SET likes_count = likes_count + 1 WHERE id = $1',
              [target_id]
            );
            const postResult = await client.query(
              'SELECT likes_count FROM posts WHERE id = $1',
              [target_id]
            );
            likesCount = postResult.rows[0]?.likes_count || 0;
          } else if (target_type === 'comment') {
            await client.query(
              'UPDATE comments SET likes_count = likes_count + 1 WHERE id = $1',
              [target_id]
            );
            const commentResult = await client.query(
              'SELECT likes_count FROM comments WHERE id = $1',
              [target_id]
            );
            likesCount = commentResult.rows[0]?.likes_count || 0;
          }

          // Обновляем engagement_score для постов
          if (target_type === 'post') {
            await client.query(
              `UPDATE posts 
               SET engagement_score = 
                 (likes_count * 1.0 + comments_count * 2.0 + shares_count * 3.0 + views_count * 0.01)
               WHERE id = $1`,
              [target_id]
            );
          }

          liked = true;
        }

        await client.query('COMMIT');

        // Русский: WebSocket уведомления + Redis Pub/Sub (только при лайке, не при анлайке)
        if (liked) {
          try {
            const io = req.app.locals.io;
            
            // Publish to Redis Pub/Sub for cross-server communication
            try {
              const { publishPostLiked } = await import('../services/redis-pubsub.js');
              await publishPostLiked(target_id, userId);
            } catch (pubsubError) {
              console.warn('⚠️ Pub/Sub publish error:', pubsubError.message);
            }
            
            // Получаем информацию о владельце контента
            let ownerId = null;
            let ownerInfo = null;
            let contentInfo = null;

            if (target_type === 'post') {
              const postInfo = await client.query(
                `SELECT p.user_id, p.title, p.content,
                 u.username, u.display_name, u.avatar_url
                 FROM posts p
                 INNER JOIN users u ON p.user_id = u.id
                 WHERE p.id = $1`,
                [target_id]
              );
              
              if (postInfo.rows.length > 0) {
                ownerId = postInfo.rows[0].user_id;
                contentInfo = {
                  post_id: target_id,
                  title: postInfo.rows[0].title,
                  content_preview: postInfo.rows[0].content?.substring(0, 100),
                };
              }
            } else if (target_type === 'comment') {
              const commentInfo = await client.query(
                `SELECT c.user_id, c.content, c.post_id,
                 u.username, u.display_name, u.avatar_url,
                 p.title as post_title
                 FROM comments c
                 INNER JOIN users u ON c.user_id = u.id
                 LEFT JOIN posts p ON c.post_id = p.id
                 WHERE c.id = $1`,
                [target_id]
              );
              
              if (commentInfo.rows.length > 0) {
                ownerId = commentInfo.rows[0].user_id;
                contentInfo = {
                  comment_id: target_id,
                  post_id: commentInfo.rows[0].post_id,
                  content_preview: commentInfo.rows[0].content?.substring(0, 100),
                };
              }
            }

            // Получаем информацию о пользователе который лайкнул
            const likerInfo = await client.query(
              'SELECT id, username, display_name, avatar_url FROM users WHERE id = $1',
              [userId]
            );

            const liker = likerInfo.rows[0];

            // Отправляем уведомление владельцу (если это не он сам)
            if (ownerId && ownerId !== userId && io) {
              const notification = createNotification(NotificationEvents.NEW_LIKE, {
                target_id,
                target_type,
                liker_id: userId,
                liker_username: liker?.username,
                liker_display_name: liker?.display_name,
                liker_avatar_url: liker?.avatar_url,
                ...contentInfo,
              });

              // Сохраняем уведомление в БД
              try {
                await pgPool.query(
                  `INSERT INTO notifications (user_id, type, actor_id, target_id, target_type, title, body, data, created_at)
                   VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())`,
                  [
                    ownerId,
                    'like',
                    userId,
                    target_id,
                    target_type,
                    `${liker?.display_name || liker?.username} поставил(а) лайк`,
                    target_type === 'post' 
                      ? `Лайк на ваш пост: "${contentInfo?.title || 'Без названия'}"`
                      : `Лайк на ваш комментарий`,
                    JSON.stringify(notification.data),
                  ]
                );
              } catch (dbError) {
                console.warn('Failed to save notification to DB:', dbError.message);
              }

              // Отправляем через WebSocket
              sendNotification(io, ownerId, notification);
            }

            // Broadcast обновление для подписчиков поста
            if (target_type === 'post' && io) {
              broadcastPostUpdate(io, target_id, {
                type: 'like',
                likes_count: likesCount,
                user_id: userId,
                username: liker?.username,
                liked: true,
              });
            }
          } catch (wsError) {
            // Логируем ошибку, но не прерываем выполнение
            console.error('WebSocket notification error:', wsError);
          }
        }

        // Инвалидируем кеш (multi-layer)
        const cache = req.app.locals.cache;
        if (cache) {
          await cache.delete(CacheKeys.postsAdvanced(1, 20, 'created_at', 'desc'));
          await cache.delete(`post:${target_id}`);
        }
        
        // Инвалидируем Redis post cache
        try {
          const { invalidatePostCache } = await import('../services/redis-cache.js');
          await invalidatePostCache(target_id);
        } catch (cacheError) {
          console.warn('⚠️ Redis cache invalidation error:', cacheError.message);
        }
        
        // Обновляем trending score при лайке поста
        if (target_type === 'post' && liked) {
          try {
            const { incrementPostEngagementScore } = await import('../services/redis-trending.js');
            await incrementPostEngagementScore(target_id, 1);
          } catch (trendingError) {
            console.warn('⚠️ Trending update error:', trendingError.message);
          }
        }

        res.json({
          success: true,
          liked,
          likes_count: likesCount,
          target_id,
          target_type,
        });
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    } catch (error) {
      console.error('Error toggling like:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to toggle like',
        message: error.message,
      });
    }
  }
);

/**
 * GET /api/likes/posts/:postId
 * Русский: Получить список пользователей лайкнувших пост
 * English: Get users who liked a post
 *
 * Query Parameters:
 *   - page: number (default: 1)
 *   - limit: number (default: 20, max: 100)
 *
 * Response:
 *   {
 *     "success": true,
 *     "data": [
 *       {
 *         "user_id": "uuid",
 *         "username": "string",
 *         "avatar_url": "string",
 *         "liked_at": "timestamp"
 *       }
 *     ],
 *     "pagination": { ... },
 *     "total_likes": 42
 *   }
 */
router.get(
  '/likes/posts/:postId',
  validateUUID('postId'),
  async (req, res) => {
    try {
      const { postId } = req.params;
      const page = parseInt(req.query.page) || 1;
      const limit = Math.min(parseInt(req.query.limit) || 20, 100);
      const offset = (page - 1) * limit;

      // Проверяем существование поста
      const postResult = await withCircuitBreaker('postgres', async () => {
        return pgPool.query(
          'SELECT id, likes_count FROM posts WHERE id = $1 AND is_deleted = FALSE',
          [postId]
        );
      });

      if (postResult.rows.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Post not found',
        });
      }

      const totalLikes = postResult.rows[0].likes_count || 0;

      // Получаем лайки с информацией о пользователях
      const likesResult = await withCircuitBreaker('postgres', async () => {
        return pgPool.query(
          `SELECT 
            l.user_id,
            l.created_at as liked_at,
            u.username,
            u.display_name,
            u.avatar_url,
            u.is_verified,
            u.party_rank
          FROM likes l
          INNER JOIN users u ON l.user_id = u.id
          WHERE l.target_id = $1 
            AND l.target_type = 'post'
            AND u.deleted_at IS NULL
          ORDER BY l.created_at DESC
          LIMIT $2 OFFSET $3`,
          [postId, limit, offset]
        );
      });

      res.json({
        success: true,
        data: likesResult.rows,
        pagination: {
          page,
          limit,
          total: totalLikes,
          pages: Math.ceil(totalLikes / limit),
          hasNext: offset + limit < totalLikes,
          hasPrev: page > 1,
        },
        total_likes: totalLikes,
      });
    } catch (error) {
      console.error('Error fetching post likes:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch post likes',
        message: error.message,
      });
    }
  }
);

/**
 * GET /api/likes/users/:userId
 * Русский: Получить все лайки пользователя
 * English: Get all likes by a user
 *
 * Query Parameters:
 *   - page: number (default: 1)
 *   - limit: number (default: 20, max: 100)
 *   - target_type: "post" | "comment" | "story" (optional filter)
 *
 * Response:
 *   {
 *     "success": true,
 *     "data": [
 *       {
 *         "target_id": "uuid",
 *         "target_type": "post",
 *         "liked_at": "timestamp",
 *         "post": { ... } // если target_type = "post"
 *       }
 *     ],
 *     "pagination": { ... }
 *   }
 */
router.get(
  '/likes/users/:userId',
  validateUUID('userId'),
  async (req, res) => {
    try {
      const { userId } = req.params;
      const page = parseInt(req.query.page) || 1;
      const limit = Math.min(parseInt(req.query.limit) || 20, 100);
      const targetType = req.query.target_type; // optional filter
      const offset = (page - 1) * limit;

      // Проверяем существование пользователя
      const userResult = await withCircuitBreaker('postgres', async () => {
        return pgPool.query(
          'SELECT id FROM users WHERE id = $1 AND deleted_at IS NULL',
          [userId]
        );
      });

      if (userResult.rows.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'User not found',
        });
      }

      // Строим запрос с фильтром по типу
      let countQuery = `
        SELECT COUNT(*) as total
        FROM likes
        WHERE user_id = $1
      `;
      let dataQuery = `
        SELECT 
          l.target_id,
          l.target_type,
          l.created_at as liked_at
        FROM likes l
        WHERE l.user_id = $1
      `;

      const params = [userId];
      let paramIndex = 2;

      if (targetType) {
        countQuery += ` AND target_type = $${paramIndex}`;
        dataQuery += ` AND l.target_type = $${paramIndex}`;
        params.push(targetType);
        paramIndex++;
      }

      dataQuery += ` ORDER BY l.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
      params.push(limit, offset);

      // Получаем общее количество
      const countResult = await withCircuitBreaker('postgres', async () => {
        return pgPool.query(countQuery, params.slice(0, paramIndex - 2));
      });

      const total = parseInt(countResult.rows[0].total);

      // Получаем лайки
      const likesResult = await withCircuitBreaker('postgres', async () => {
        return pgPool.query(dataQuery, params);
      });

      // Если запрашиваются посты, получаем дополнительную информацию
      const enrichedData = await Promise.all(
        likesResult.rows.map(async (like) => {
          if (like.target_type === 'post') {
            const postResult = await pgPool.query(
              `SELECT 
                p.id,
                p.title,
                p.content,
                p.likes_count,
                p.comments_count,
                p.created_at,
                u.username as author_username,
                u.display_name as author_display_name
              FROM posts p
              LEFT JOIN users u ON p.user_id = u.id
              WHERE p.id = $1 AND p.is_deleted = FALSE`,
              [like.target_id]
            );

            if (postResult.rows.length > 0) {
              return {
                ...like,
                post: postResult.rows[0],
              };
            }
          }
          return like;
        })
      );

      res.json({
        success: true,
        data: enrichedData,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
          hasNext: offset + limit < total,
          hasPrev: page > 1,
        },
      });
    } catch (error) {
      console.error('Error fetching user likes:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch user likes',
        message: error.message,
      });
    }
  }
);

/**
 * GET /api/likes/check
 * Русский: Проверить лайкнул ли пользователь указанные объекты
 * English: Check if user liked specified targets
 *
 * Query Parameters:
 *   - target_ids: comma-separated UUIDs (required)
 *   - target_type: "post" | "comment" | "story" (required)
 *   - user_id: UUID (optional, defaults to current user from header)
 *
 * Response:
 *   {
 *     "success": true,
 *     "results": {
 *       "uuid1": true,
 *       "uuid2": false,
 *       ...
 *     }
 *   }
 */
router.get('/likes/check', async (req, res) => {
  try {
    const targetIds = req.query.target_ids;
    const targetType = req.query.target_type;
    const userId = req.query.user_id || req.headers['x-user-id'] || 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';

    if (!targetIds || !targetType) {
      return res.status(400).json({
        success: false,
        error: 'target_ids and target_type are required',
      });
    }

    const validTargetTypes = ['post', 'comment', 'story'];
    if (!validTargetTypes.includes(targetType)) {
      return res.status(400).json({
        success: false,
        error: `target_type must be one of: ${validTargetTypes.join(', ')}`,
      });
    }

    // Парсим список UUID
    const targetIdArray = targetIds.split(',').map((id) => id.trim()).filter(Boolean);

    if (targetIdArray.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'At least one target_id is required',
      });
    }

    // Проверяем валидность UUID
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const invalidIds = targetIdArray.filter((id) => !uuidRegex.test(id));
    if (invalidIds.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid UUIDs found',
        invalid_ids: invalidIds,
      });
    }

    // Получаем лайки пользователя для указанных объектов
    const result = await withCircuitBreaker('postgres', async () => {
      return pgPool.query(
        `SELECT target_id 
         FROM likes 
         WHERE user_id = $1 
           AND target_id = ANY($2::uuid[]) 
           AND target_type = $3`,
        [userId, targetIdArray, targetType]
      );
    });

    const likedIds = new Set(result.rows.map((row) => row.target_id));

    // Формируем результат
    const results = {};
    targetIdArray.forEach((id) => {
      results[id] = likedIds.has(id);
    });

    res.json({
      success: true,
      results,
      user_id: userId,
      target_type: targetType,
    });
  } catch (error) {
    console.error('Error checking likes:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to check likes',
      message: error.message,
    });
  }
});

/**
 * GET /api/likes/stats/:targetId
 * Русский: Получить статистику лайков для объекта
 * English: Get like statistics for a target
 *
 * Response:
 *   {
 *     "success": true,
 *     "target_id": "uuid",
 *     "target_type": "post",
 *     "total_likes": 42,
 *     "recent_likes_count": 10, // за последние 24 часа
 *     "top_likers": [
 *       { "user_id": "uuid", "username": "string", "likes_given": 5 }
 *     ]
 *   }
 */
router.get('/likes/stats/:targetId', validateUUID('targetId'), async (req, res) => {
  try {
    const { targetId } = req.params;
    const targetType = req.query.target_type || 'post';

    // Получаем общее количество лайков
    const totalResult = await withCircuitBreaker('postgres', async () => {
      return pgPool.query(
        'SELECT COUNT(*) as count FROM likes WHERE target_id = $1 AND target_type = $2',
        [targetId, targetType]
      );
    });

    const totalLikes = parseInt(totalResult.rows[0].count);

    // Лайки за последние 24 часа
    const recentResult = await withCircuitBreaker('postgres', async () => {
      return pgPool.query(
        `SELECT COUNT(*) as count 
         FROM likes 
         WHERE target_id = $1 
           AND target_type = $2 
           AND created_at > NOW() - INTERVAL '24 hours'`,
        [targetId, targetType]
      );
    });

    const recentLikes = parseInt(recentResult.rows[0].count);

    // Топ-лайкеры для этого типа контента
    const topLikersResult = await withCircuitBreaker('postgres', async () => {
      return pgPool.query(
        `SELECT 
          l.user_id,
          u.username,
          u.display_name,
          COUNT(*) as likes_given
        FROM likes l
        INNER JOIN users u ON l.user_id = u.id
        WHERE l.target_type = $1
          AND u.deleted_at IS NULL
        GROUP BY l.user_id, u.username, u.display_name
        ORDER BY likes_given DESC
        LIMIT 10`,
        [targetType]
      );
    });

    res.json({
      success: true,
      target_id: targetId,
      target_type: targetType,
      total_likes: totalLikes,
      recent_likes_count: recentLikes,
      top_likers: topLikersResult.rows,
    });
  } catch (error) {
    console.error('Error fetching like stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch like statistics',
      message: error.message,
    });
  }
});

export default router;
