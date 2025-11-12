// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              ACTIVITYPUB DELIVERY                                           ║
// ║              Доставка активностей на другие серверы                        ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { signRequest } from './http-signature.js';
import { getKeyId } from './actor.js';
import { config } from '../config/environment.js';
import fetch from 'node-fetch';

/**
 * Создать Create активность для поста
 */
export function createPostActivity(author, post) {
  return {
    '@context': 'https://www.w3.org/ns/activitystreams',
    id: `https://${config.DOMAIN}/activities/${post.id}/create`,
    type: 'Create',
    actor: `https://${config.DOMAIN}/users/${author.username}`,
    published: post.created_at,
    to: ['https://www.w3.org/ns/activitystreams#Public'],
    cc: [`https://${config.DOMAIN}/users/${author.username}/followers`],
    object: {
      id: `https://${config.DOMAIN}/posts/${post.id}`,
      type: 'Note',
      published: post.created_at,
      attributedTo: `https://${config.DOMAIN}/users/${author.username}`,
      content: post.content_html || post.content,
      to: ['https://www.w3.org/ns/activitystreams#Public'],
      cc: [`https://${config.DOMAIN}/users/${author.username}/followers`],
      sensitive: post.is_sensitive || false,
      attachment: post.media_urls ? post.media_urls.map(url => ({
        type: 'Image',
        mediaType: 'image/jpeg',
        url
      })) : []
    }
  };
}

/**
 * Доставка активности на удаленный сервер
 * 
 * @param {string} inboxUrl - URL inbox получателя
 * @param {Object} activity - Activity объект для отправки
 * @param {string} privateKeyPem - Приватный ключ отправителя
 * @param {string} actorUrl - URL Actor отправителя
 * @returns {Promise<boolean>} true если доставка успешна
 */
export async function deliverActivity(inboxUrl, activity, privateKeyPem, actorUrl) {
  try {
    const keyId = getKeyId(actorUrl);
    const headers = signRequest(inboxUrl, 'POST', activity, privateKeyPem, keyId);
    
    headers['Content-Type'] = 'application/activity+json';
    headers['User-Agent'] = 'USSR-X/2.1.0 ActivityPub';

    const response = await fetch(inboxUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(activity)
    });

    if (response.ok || response.status === 202) {
      return true;
    }

    console.error(`[ActivityPub] Delivery failed: ${response.status} ${response.statusText}`);
    return false;
  } catch (error) {
    console.error(`[ActivityPub] Delivery error:`, error);
    return false;
  }
}

/**
 * Получение inbox URL из Actor объекта
 * 
 * @param {string} actorUrl - URL Actor
 * @returns {Promise<string|null>} URL inbox или null
 */
export async function fetchActorInbox(actorUrl) {
  try {
    const response = await fetch(actorUrl, {
      headers: {
        'Accept': 'application/activity+json'
      }
    });

    if (!response.ok) {
      return null;
    }

    const actor = await response.json();
    return actor.inbox || null;
  } catch (error) {
    console.error(`[ActivityPub] Failed to fetch actor:`, error);
    return null;
  }
}

/**
 * Доставка активности всем подписчикам пользователя
 * 
 * @param {Object} activity - Activity объект для отправки
 * @param {Object} author - Пользователь-автор
 * @returns {Promise<void>}
 */
export async function deliverToFollowers(activity, author) {
  try {
    const { pgPool } = await import('../config/database.js');
    
    // Получаем список подписчиков
    const followersResult = await pgPool.query(
      `SELECT DISTINCT 
        COALESCE(ra.inbox_url, u.inbox_url) as inbox_url,
        COALESCE(ra.shared_inbox_url, NULL) as shared_inbox_url
      FROM follows f
      LEFT JOIN users u ON f.follower_id = u.id
      LEFT JOIN remote_actors ra ON f.remote_following_url = ra.actor_url
      WHERE f.following_id = $1 AND f.state = 'accepted'
      AND (u.inbox_url IS NOT NULL OR ra.inbox_url IS NOT NULL)`,
      [author.id]
    );

    const followers = followersResult.rows;
    
    // Группируем по shared_inbox для оптимизации
    const sharedInboxes = new Set();
    const individualInboxes = [];

    followers.forEach(follower => {
      if (follower.shared_inbox_url) {
        sharedInboxes.add(follower.shared_inbox_url);
      } else if (follower.inbox_url) {
        individualInboxes.push(follower.inbox_url);
      }
    });

    // Доставляем в shared inbox (один запрос на сервер)
    const deliveryPromises = [];
    
    for (const sharedInbox of sharedInboxes) {
      deliveryPromises.push(
        deliverActivity(sharedInbox, activity, author.private_key_pem, author.actor_url)
          .catch(err => console.error(`[ActivityPub] Shared inbox delivery failed: ${sharedInbox}`, err))
      );
    }

    // Доставляем в индивидуальные inbox
    for (const inbox of individualInboxes) {
      deliveryPromises.push(
        deliverActivity(inbox, activity, author.private_key_pem, author.actor_url)
          .catch(err => console.error(`[ActivityPub] Individual inbox delivery failed: ${inbox}`, err))
      );
    }

    await Promise.allSettled(deliveryPromises);
    
    console.log(`✅ ActivityPub: Доставлено ${followers.length} подписчикам`);
  } catch (error) {
    console.error('❌ Ошибка доставки ActivityPub:', error);
  }
}

