// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              ACTIVITYPUB FETCHER                                             ║
// ║              Получение удаленных объектов из Fediverse                      ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import fetch from 'node-fetch';
import { LRUCache } from 'lru-cache';

// Кэш для удаленных акторов (1000 записей, TTL 1 час)
const actorCache = new LRUCache({
  max: 1000,
  ttl: 1000 * 60 * 60
});

/**
 * Получение удаленного Actor объекта
 * 
 * @param {string} actorUrl - URL Actor
 * @returns {Promise<Object|null>} Actor объект или null
 */
export async function fetchRemoteActor(actorUrl) {
  // Проверяем кэш
  if (actorCache.has(actorUrl)) {
    return actorCache.get(actorUrl);
  }

  try {
    const response = await fetch(actorUrl, {
      headers: {
        'Accept': 'application/activity+json, application/ld+json',
        'User-Agent': 'USSR-X/2.1.0 (https://ussrx.social)'
      },
      timeout: 5000
    });

    if (!response.ok) {
      console.error(`❌ Ошибка получения актера ${actorUrl}: ${response.status}`);
      return null;
    }

    const actor = await response.json();

    // Валидация
    if (!actor.id || !actor.inbox || !actor.publicKey) {
      console.error(`❌ Невалидный актер ${actorUrl}`);
      return null;
    }

    // Сохраняем в кэш
    actorCache.set(actorUrl, actor);

    return actor;
  } catch (error) {
    console.error(`❌ Ошибка fetching актера ${actorUrl}:`, error.message);
    return null;
  }
}

/**
 * Получение удаленного объекта (пост, активность)
 * 
 * @param {string} objectUrl - URL объекта
 * @returns {Promise<Object|null>} Объект или null
 */
export async function fetchRemoteObject(objectUrl) {
  try {
    const response = await fetch(objectUrl, {
      headers: {
        'Accept': 'application/activity+json, application/ld+json',
        'User-Agent': 'USSR-X/2.1.0'
      },
      timeout: 5000
    });

    if (!response.ok) {
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error(`❌ Ошибка fetching объекта ${objectUrl}:`, error.message);
    return null;
  }
}

