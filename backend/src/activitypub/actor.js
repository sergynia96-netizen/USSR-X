// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              ACTIVITYPUB ACTOR MODEL                                       ║
// ║              Конвертация пользователей USSR X в ActivityPub Actors          ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import crypto from 'crypto';

/**
 * Конвертация пользователя USSR X в ActivityPub Actor
 * 
 * @param {Object} user - Пользователь из БД
 * @param {string} domain - Домен инстанса (например, ussrx.social)
 * @returns {Object} ActivityPub Actor объект
 */
export function userToActor(user, domain) {
  const actorUrl = `https://${domain}/users/${user.username}`;

  return {
    '@context': [
      'https://www.w3.org/ns/activitystreams',
      'https://w3id.org/security/v1'
    ],
    id: actorUrl,
    type: 'Person',
    preferredUsername: user.username,
    name: user.display_name || user.username,
    summary: user.bio || '',

    // ActivityPub endpoints
    inbox: `${actorUrl}/inbox`,
    outbox: `${actorUrl}/outbox`,
    followers: `${actorUrl}/followers`,
    following: `${actorUrl}/following`,

    // Публичный ключ для проверки подписей
    publicKey: {
      id: `${actorUrl}#main-key`,
      owner: actorUrl,
      publicKeyPem: user.public_key_pem
    },

    // Метаданные
    icon: user.avatar_url ? {
      type: 'Image',
      mediaType: 'image/jpeg',
      url: user.avatar_url
    } : undefined,

    image: user.header_url ? {
      type: 'Image',
      mediaType: 'image/jpeg',
      url: user.header_url
    } : undefined,

    // USSR X специфичные расширения
    'ussrx:rank': user.rank,
    'ussrx:achievements': user.achievements
  };
}

/**
 * Создание RSA ключей для нового пользователя
 * 
 * @returns {Promise<{publicKey: string, privateKey: string}>}
 */
export async function generateActorKeys() {
  return new Promise((resolve, reject) => {
    crypto.generateKeyPair(
      'rsa',
      {
        modulusLength: 2048,
        publicKeyEncoding: { type: 'spki', format: 'pem' },
        privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
      },
      (err, publicKey, privateKey) => {
        if (err) reject(err);
        else resolve({ publicKey, privateKey });
      }
    );
  });
}

/**
 * Получение Actor URL для пользователя
 * 
 * @param {string} username - Имя пользователя
 * @param {string} domain - Домен инстанса
 * @returns {string} Actor URL
 */
export function getActorUrl(username, domain) {
  return `https://${domain}/users/${username}`;
}

/**
 * Получение ключа для подписи запросов
 * 
 * @param {string} actorUrl - URL Actor
 * @returns {string} Key ID для HTTP Signature
 */
export function getKeyId(actorUrl) {
  return `${actorUrl}#main-key`;
}

