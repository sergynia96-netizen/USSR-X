// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              DELETE HANDLER                                                  ║
// ║              Обработка удаления объектов                                   ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { pgPool } from '../../config/database.js';
import { redis } from '../../services/redis.js';

/**
 * Обработка Delete активности
 */
export async function handleDelete(activity, targetUser, app = null) {
  const objectUrl = typeof activity.object === 'string' 
    ? activity.object 
    : activity.object.id;

  // Помечаем пост как удаленный
  const result = await pgPool.query(
    `UPDATE posts 
     SET deleted_at = NOW(), content = '[Удалено]'
     WHERE remote_post_url = $1 AND deleted_at IS NULL
     RETURNING id`,
    [objectUrl]
  );

  if (result.rows.length > 0) {
    const postId = result.rows[0].id;
    await redis.del(`post:${postId}`);
    console.log(`🗑️ Пост удален: ${objectUrl} -> ID ${postId}`);
  }

  return { processed: true };
}

