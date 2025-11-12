// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              ACCEPT HANDLER                                                ║
// ║              Обработка Accept активностей (принятие подписки)              ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { pgPool } from '../../config/database.js';

/**
 * Обработка Accept активности (принятие подписки)
 * 
 * Пример активности:
 * {
 *   "@context": "https://www.w3.org/ns/activitystreams",
 *   "id": "https://ussrx.social/users/lenin/accepts/1",
 *   "type": "Accept",
 *   "actor": "https://ussrx.social/users/lenin",
 *   "object": {
 *     "id": "https://mastodon.social/users/alice/follows/1",
 *     "type": "Follow",
 *     "actor": "https://mastodon.social/users/alice",
 *     "object": "https://ussrx.social/users/lenin"
 *   }
 * }
 */
export async function handleAccept(activity, targetUser, app = null) {
  const actorUrl = typeof activity.actor === 'string' 
    ? activity.actor 
    : activity.actor.id;
  
  // Извлекаем ID Follow активности из object
  const followActivityId = typeof activity.object === 'string'
    ? activity.object
    : activity.object?.id;

  if (!followActivityId) {
    console.warn('⚠️ Accept: не найден ID Follow активности');
    return { accepted: false, error: 'Missing Follow activity ID' };
  }

  try {
    // Обновляем статус подписки на 'accepted'
    const result = await pgPool.query(
      `UPDATE follows
       SET state = 'accepted'
       WHERE activity_id = $1 AND following_id = $2
       RETURNING id`,
      [followActivityId, targetUser.id]
    );

    if (result.rows.length === 0) {
      console.warn(`⚠️ Accept: подписка с activity_id ${followActivityId} не найдена`);
      return { accepted: false, error: 'Follow not found' };
    }

    console.log(`✅ Подписка подтверждена: ${followActivityId}`);

    // Отправляем WebSocket уведомление
    if (app?.locals?.io) {
      app.locals.io.to(`user:${targetUser.id}`).emit('notification', {
        type: 'follow_accepted',
        followActivityId,
      });
    }

    return { accepted: true, followId: result.rows[0].id };
  } catch (error) {
    console.error('❌ Ошибка обработки Accept:', error);
    return { accepted: false, error: error.message };
  }
}

