// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              ANNOUNCE HANDLER                                                ║
// ║              Обработка репостов (Announce = Boost в Mastodon)             ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { pgPool } from '../../config/database.js';
import { fetchRemoteObject } from '../fetcher.js';

/**
 * Обработка репоста (Announce = Boost в Mastodon)
 */
export async function handleAnnounce(activity, targetUser, app = null) {
  const actorUrl = typeof activity.actor === 'string' 
    ? activity.actor 
    : activity.actor.id;
  const objectUrl = typeof activity.object === 'string' 
    ? activity.object 
    : activity.object.id;

  // Находим оригинальный пост
  const postResult = await pgPool.query(
    'SELECT id FROM posts WHERE remote_post_url = $1',
    [objectUrl]
  );

  if (postResult.rows.length === 0) {
    // Пост еще не импортирован - пытаемся его получить
    console.log(`📥 Запрашиваем пост ${objectUrl} для репоста`);
    
    const remoteObject = await fetchRemoteObject(objectUrl);
    if (remoteObject && remoteObject.type === 'Note') {
      // TODO: Импортировать пост перед репостом
      console.log(`⚠️ Пост ${objectUrl} не найден, требуется импорт`);
      return { processed: false, reason: 'post_not_found' };
    }
    
    return { processed: false, reason: 'post_not_found' };
  }

  const originalPostId = postResult.rows[0].id;

  // Создаем репост
  await pgPool.query(
    `INSERT INTO reposts (
      post_id, user_id, remote_actor_url, announce_url, created_at
    ) VALUES ($1, NULL, $2, $3, NOW())
    ON CONFLICT (post_id, COALESCE(user_id::TEXT, remote_actor_url)) DO NOTHING`,
    [originalPostId, actorUrl, activity.id]
  );

  // Увеличиваем счетчик репостов
  await pgPool.query(
    'UPDATE posts SET reposts_count = COALESCE(reposts_count, 0) + 1 WHERE id = $1',
    [originalPostId]
  );

  console.log(`🔄 Репост от ${actorUrl} поста ${originalPostId}`);

  return { processed: true, postId: originalPostId };
}

