// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              LIKE HANDLER                                                    ║
// ║              Обработка лайков от удаленных пользователей                   ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { pgPool } from '../../config/database.js';
import { redis } from '../../services/redis.js';

/**
 * Обработка лайка от удаленного пользователя
 */
export async function handleLike(activity, targetUser, app = null) {
  const actorUrl = typeof activity.actor === 'string' 
    ? activity.actor 
    : activity.actor.id;
  const objectUrl = typeof activity.object === 'string' 
    ? activity.object 
    : activity.object.id;

  // Находим пост по URL
  const postId = extractPostIdFromUrl(objectUrl);
  const postResult = await pgPool.query(
    'SELECT id, author_id FROM posts WHERE remote_post_url = $1 OR id = $2',
    [objectUrl, postId]
  );

  if (postResult.rows.length === 0) {
    console.log(`⚠️ Пост не найден: ${objectUrl}`);
    return { processed: false, reason: 'post_not_found' };
  }

  const post = postResult.rows[0];

  // Создаем лайк
  await pgPool.query(
    `INSERT INTO likes (post_id, user_id, remote_actor_url, created_at)
     VALUES ($1, NULL, $2, NOW())
     ON CONFLICT (post_id, COALESCE(user_id::TEXT, remote_actor_url)) DO NOTHING`,
    [post.id, actorUrl]
  );

  // Увеличиваем счетчик лайков
  await pgPool.query(
    'UPDATE posts SET likes_count = COALESCE(likes_count, 0) + 1 WHERE id = $1',
    [post.id]
  );

  // Инвалидируем кэш
  await redis.del(`post:${post.id}`);

  // Отправляем уведомление автору (если это локальный пользователь)
  if (post.author_id && app?.locals?.io) {
    app.locals.io.to(`user:${post.author_id}`).emit('notification', {
      type: 'like',
      postId: post.id,
      actorUrl
    });
  }

  console.log(`❤️ Лайк от ${actorUrl} на пост ${post.id}`);

  return { processed: true, postId: post.id };
}

/**
 * Извлечение ID поста из URL
 */
function extractPostIdFromUrl(url) {
  if (!url) return null;
  
  // Пытаемся найти ID в URL вида /posts/123
  const match = url.match(/\/posts\/(\d+)/);
  if (match) {
    return parseInt(match[1], 10);
  }
  
  return null;
}

