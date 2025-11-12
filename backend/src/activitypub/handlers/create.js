// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              CREATE HANDLER                                                  ║
// ║              Обработка создания нового поста/комментария                  ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { pgPool } from '../../config/database.js';
import { fetchRemoteActor } from '../fetcher.js';

/**
 * Обработка создания нового поста/комментария
 * 
 * Пример активности:
 * {
 *   "@context": "https://www.w3.org/ns/activitystreams",
 *   "id": "https://mastodon.social/users/alice/statuses/123/activity",
 *   "type": "Create",
 *   "actor": "https://mastodon.social/users/alice",
 *   "object": {
 *     "id": "https://mastodon.social/users/alice/statuses/123",
 *     "type": "Note",
 *     "content": "<p>Привет, USSR X!</p>",
 *     "published": "2025-11-10T00:00:00Z",
 *     "inReplyTo": null,
 *     "to": ["https://www.w3.org/ns/activitystreams#Public"]
 *   }
 * }
 */
export async function handleCreate(activity, targetUser, app = null) {
  const object = activity.object;
  const actorUrl = typeof activity.actor === 'string' 
    ? activity.actor 
    : activity.actor.id;

  // Поддерживаем только Note (посты/комментарии)
  if (object.type !== 'Note') {
    console.log(`⚠️ Пропуск Create: неподдерживаемый тип ${object.type}`);
    return { imported: false, reason: 'unsupported_type' };
  }

  // Получаем актера
  const remoteActor = await fetchRemoteActor(actorUrl);
  if (!remoteActor) {
    throw new Error('Не удалось получить данные автора');
  }

  // Проверяем, не заблокирован ли автор
  const blockCheck = await pgPool.query(
    'SELECT 1 FROM blocks WHERE blocker_id = $1 AND blocked_actor_url = $2',
    [targetUser.id, actorUrl]
  );

  if (blockCheck.rows.length > 0) {
    console.log(`🚫 Пост проигнорирован: автор ${actorUrl} заблокирован`);
    return { imported: false, reason: 'blocked' };
  }

  const DOMAIN = process.env.DOMAIN || 'localhost:3000';
  const domainUrl = `https://${DOMAIN}`;

  // Проверяем, это ответ на наш пост или упоминание
  const isReply = object.inReplyTo && object.inReplyTo.includes(domainUrl);
  const mentions = object.tag?.filter(t => t.type === 'Mention') || [];
  const mentionsUs = mentions.some(m => m.href === targetUser.actor_url);

  if (!isReply && !mentionsUs) {
    console.log(`⚠️ Пост не относится к нам, пропускаем`);
    return { imported: false, reason: 'not_relevant' };
  }

  // Извлекаем медиа вложения
  const attachments = object.attachment || [];
  const mediaUrls = attachments
    .filter(a => a.type === 'Document' && a.mediaType?.startsWith('image/'))
    .map(a => a.url);

  // Определяем видимость
  const to = Array.isArray(object.to) ? object.to : [object.to];
  const isPublic = to.includes('https://www.w3.org/ns/activitystreams#Public');
  const visibility = isPublic ? 'public' : 'unlisted';

  // Находим родительский пост если это ответ
  let replyToId = null;
  if (isReply && object.inReplyTo) {
    const replyResult = await pgPool.query(
      'SELECT id FROM posts WHERE remote_post_url = $1 LIMIT 1',
      [object.inReplyTo]
    );
    replyToId = replyResult.rows[0]?.id || null;
  }

  // Сохраняем пост в БД
  const postResult = await pgPool.query(
    `INSERT INTO posts (
      content, author_id, remote_actor_url, remote_post_url, 
      reply_to_id, visibility, media_urls, created_at
    ) VALUES ($1, NULL, $2, $3, $4, $5, $6, $7)
    RETURNING id`,
    [
      object.content,
      actorUrl,
      object.id,
      replyToId,
      visibility,
      mediaUrls,
      object.published || new Date().toISOString()
    ]
  );

  const postId = postResult.rows[0].id;

  // Если это упоминание - создаем уведомление
  if (mentionsUs && app?.locals?.io) {
    app.locals.io.to(`user:${targetUser.id}`).emit('notification', {
      type: 'mention',
      actor: {
        username: remoteActor.preferredUsername,
        display_name: remoteActor.name,
        avatar: remoteActor.icon?.url,
        url: remoteActor.id
      },
      post: {
        id: postId,
        content: object.content,
        url: object.id
      }
    });
  }

  console.log(`✅ Импортирован пост ${object.id} -> ID ${postId}`);

  return {
    imported: true,
    postId,
    isReply,
    isMention: mentionsUs
  };
}

