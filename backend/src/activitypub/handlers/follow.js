// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              FOLLOW HANDLER                                                 ║
// ║              Обработка запросов на подписку от удаленных пользователей     ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { pgPool } from '../../config/database.js';
import { createAcceptActivity } from '../activities.js';
import { deliverActivity } from '../delivery.js';
import { fetchRemoteActor } from '../fetcher.js';
import { getKeyId } from '../actor.js';
import { redis } from '../../services/redis.js';

/**
 * Обработка запроса на подписку от удаленного пользователя
 * 
 * Пример активности:
 * {
 *   "@context": "https://www.w3.org/ns/activitystreams",
 *   "id": "https://mastodon.social/users/alice/statuses/123/activity",
 *   "type": "Follow",
 *   "actor": "https://mastodon.social/users/alice",
 *   "object": "https://ussrx.social/users/lenin"
 * }
 */
export async function handleFollow(activity, targetUser, app = null) {
  const followerActorUrl = typeof activity.actor === 'string' 
    ? activity.actor 
    : activity.actor.id;
  const activityId = activity.id;

  // Получаем информацию о подписчике
  const remoteActor = await fetchRemoteActor(followerActorUrl);
  if (!remoteActor) {
    throw new Error('Не удалось получить данные удаленного актера');
  }

  // Сохраняем удаленного актера в БД (если еще нет)
  await pgPool.query(
    `INSERT INTO remote_actors (
      actor_url, username, domain, display_name, bio, avatar_url, 
      public_key_pem, inbox_url
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    ON CONFLICT (actor_url) DO UPDATE SET
      display_name = EXCLUDED.display_name,
      bio = EXCLUDED.bio,
      avatar_url = EXCLUDED.avatar_url,
      last_fetched_at = NOW()`,
    [
      remoteActor.id,
      remoteActor.preferredUsername,
      new URL(remoteActor.id).hostname,
      remoteActor.name,
      remoteActor.summary,
      remoteActor.icon?.url,
      remoteActor.publicKey?.publicKeyPem,
      remoteActor.inbox
    ]
  );

  // Проверяем, не заблокирован ли пользователь
  const blockCheck = await pgPool.query(
    'SELECT 1 FROM blocks WHERE blocker_id = $1 AND blocked_actor_url = $2',
    [targetUser.id, followerActorUrl]
  );

  if (blockCheck.rows.length > 0) {
    console.log(`🚫 Подписка отклонена: ${followerActorUrl} заблокирован`);
    return { accepted: false, reason: 'blocked' };
  }

  // Получаем ID удаленного актера
  const remoteActorResult = await pgPool.query(
    'SELECT id FROM remote_actors WHERE actor_url = $1',
    [followerActorUrl]
  );
  const remoteActorId = remoteActorResult.rows[0]?.id;

  // Создаем запись подписки
  // Для удаленных актеров используем remote_following_url вместо follower_id
  const isPublic = !targetUser.is_private;
  
  let followResult;
  if (remoteActorId) {
    // Локальный актер (если был импортирован ранее)
    followResult = await pgPool.query(
      `INSERT INTO follows (
        follower_id, following_id, remote_following_url, state, activity_id
      ) VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (follower_id, following_id) DO UPDATE SET
        state = EXCLUDED.state,
        activity_id = EXCLUDED.activity_id
      RETURNING id, state`,
      [
        remoteActorId,
        targetUser.id,
        followerActorUrl,
        isPublic ? 'accepted' : 'pending',
        activityId
      ]
    );
  } else {
    // Удаленный актер - используем только remote_following_url
    // Проверяем существующую подписку
    const existingFollow = await pgPool.query(
      `SELECT id, state FROM follows 
       WHERE following_id = $1 AND remote_following_url = $2`,
      [targetUser.id, followerActorUrl]
    );
    
    if (existingFollow.rows.length > 0) {
      // Обновляем существующую
      followResult = await pgPool.query(
        `UPDATE follows 
         SET state = $1, activity_id = $2
         WHERE id = $3
         RETURNING id, state`,
        [isPublic ? 'accepted' : 'pending', activityId, existingFollow.rows[0].id]
      );
    } else {
      // Создаем новую (follower_id будет NULL для удаленных)
      followResult = await pgPool.query(
        `INSERT INTO follows (
          follower_id, following_id, remote_following_url, state, activity_id
        ) VALUES (NULL, $1, $2, $3, $4)
        RETURNING id, state`,
        [
          targetUser.id,
          followerActorUrl,
          isPublic ? 'accepted' : 'pending',
          activityId
        ]
      );
    }
  }

  const follow = followResult.rows[0];

  // Если аккаунт публичный - автоматически принимаем подписку
  if (isPublic) {
    // Создаем Accept активность
    const acceptActivity = createAcceptActivity(
      { id: targetUser.actor_url },
      activity,
      process.env.DOMAIN || 'localhost:3000'
    );

    // Отправляем Accept
    await deliverActivity(
      remoteActor.inbox,
      acceptActivity,
      targetUser.private_key_pem,
      targetUser.actor_url
    );

    // Инвалидируем кэш подписчиков
    await redis.del(`followers:${targetUser.id}`);

    // Отправляем WebSocket уведомление
    if (app?.locals?.io) {
      app.locals.io.to(`user:${targetUser.id}`).emit('notification', {
        type: 'follow',
        actor: {
          username: remoteActor.preferredUsername,
          display_name: remoteActor.name,
          avatar: remoteActor.icon?.url,
          url: remoteActor.id
        }
      });
    }

    console.log(`✅ Подписка автоматически принята: ${followerActorUrl}`);
  } else {
    // Для приватных аккаунтов отправляем уведомление о запросе
    if (app?.locals?.io) {
      app.locals.io.to(`user:${targetUser.id}`).emit('notification', {
        type: 'follow_request',
        actor: {
          username: remoteActor.preferredUsername,
          display_name: remoteActor.name,
          avatar: remoteActor.icon?.url,
          url: remoteActor.id
        },
        followId: follow.id
      });
    }

    console.log(`📬 Запрос на подписку ожидает подтверждения: ${followerActorUrl}`);
  }

  return {
    accepted: isPublic,
    followId: follow.id
  };
}

