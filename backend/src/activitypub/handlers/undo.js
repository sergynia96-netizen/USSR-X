// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              UNDO HANDLER                                                    ║
// ║              Обработка отмены действий (Unlike, Unfollow)                  ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { pgPool } from '../../config/database.js';
import { redis } from '../../services/redis.js';

/**
 * Обработка Undo активности (отмена действия)
 */
export async function handleUndo(activity, targetUser, app = null) {
  const undoneActivity = activity.object;
  const actorUrl = typeof activity.actor === 'string' 
    ? activity.actor 
    : activity.actor.id;

  // Обрабатываем отмену Like
  if (undoneActivity.type === 'Like') {
    const objectUrl = typeof undoneActivity.object === 'string' 
      ? undoneActivity.object 
      : undoneActivity.object.id;

    const postId = extractPostIdFromUrl(objectUrl);
    const postResult = await pgPool.query(
      'SELECT id FROM posts WHERE remote_post_url = $1 OR id = $2',
      [objectUrl, postId]
    );

    if (postResult.rows.length > 0) {
      const post = postResult.rows[0];

      // Удаляем лайк
      await pgPool.query(
        'DELETE FROM likes WHERE post_id = $1 AND remote_actor_url = $2',
        [post.id, actorUrl]
      );

      // Уменьшаем счетчик
      await pgPool.query(
        'UPDATE posts SET likes_count = GREATEST(COALESCE(likes_count, 0) - 1, 0) WHERE id = $1',
        [post.id]
      );

      await redis.del(`post:${post.id}`);
      console.log(`💔 Отменен лайк от ${actorUrl} на пост ${post.id}`);
    }
  }

  // Обрабатываем отмену Follow
  if (undoneActivity.type === 'Follow') {
    const followObject = undoneActivity.object || undoneActivity;
    const followingUrl = typeof followObject === 'string' ? followObject : followObject.id;

    await pgPool.query(
      'DELETE FROM follows WHERE following_id = $1 AND remote_following_url = $2',
      [targetUser.id, followingUrl]
    );

    await redis.del(`followers:${targetUser.id}`);
    console.log(`👋 Отменена подписка от ${actorUrl}`);
  }

  return { processed: true };
}

function extractPostIdFromUrl(url) {
  if (!url) return null;
  const match = url.match(/\/posts\/(\d+)/);
  return match ? parseInt(match[1], 10) : null;
}

