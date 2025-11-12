// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              ACTIVITYPUB ACTIVITIES                                         ║
// ║              Создание Activity объектов (Create, Follow, Like, Announce)    ║
// ╚════════════════════════════════════════════════════════════════════════════╝

/**
 * Создание Activity объекта типа Create (создание поста)
 * 
 * @param {Object} post - Пост из БД
 * @param {Object} actor - Actor объект автора
 * @param {string} domain - Домен инстанса
 * @returns {Object} Activity объект типа Create
 */
/**
 * Создание Activity объекта типа Create для поста (алиас для совместимости)
 */
export function createPostActivity(author, post) {
  const domain = process.env.DOMAIN || 'localhost:3000';
  return createCreateActivity(post, { id: author.actor_url, followers: author.followers_url }, domain);
}

export function createCreateActivity(post, actor, domain) {
  const activityId = `https://${domain}/activities/${post.id}`;
  const objectId = `https://${domain}/posts/${post.id}`;

  return {
    '@context': 'https://www.w3.org/ns/activitystreams',
    id: activityId,
    type: 'Create',
    actor: actor.id,
    published: new Date(post.created_at).toISOString(),
    to: ['https://www.w3.org/ns/activitystreams#Public'],
    cc: [actor.followers],
    object: {
      id: objectId,
      type: 'Note',
      attributedTo: actor.id,
      content: post.content,
      published: new Date(post.created_at).toISOString(),
      to: ['https://www.w3.org/ns/activitystreams#Public'],
      cc: [actor.followers],
      ...(post.media_urls && post.media_urls.length > 0 ? {
        attachment: post.media_urls.map(url => ({
          type: 'Document',
          mediaType: 'image/jpeg',
          url: url
        }))
      } : {})
    }
  };
}

/**
 * Создание Activity объекта типа Follow (подписка)
 * 
 * @param {Object} follower - Actor объект подписчика
 * @param {string} followingUrl - URL Actor объекта подписки
 * @param {string} domain - Домен инстанса
 * @returns {Object} Activity объект типа Follow
 */
export function createFollowActivity(follower, followingUrl, domain) {
  const activityId = `https://${domain}/activities/follow-${Date.now()}`;

  return {
    '@context': 'https://www.w3.org/ns/activitystreams',
    id: activityId,
    type: 'Follow',
    actor: follower.id,
    object: followingUrl
  };
}

/**
 * Создание Activity объекта типа Accept (принятие подписки)
 * 
 * @param {Object} actor - Actor объект принимающего
 * @param {Object} followActivity - Исходный Follow Activity
 * @param {string} domain - Домен инстанса
 * @returns {Object} Activity объект типа Accept
 */
export function createAcceptActivity(actor, followActivity, domain) {
  const activityId = `https://${domain}/activities/accept-${Date.now()}`;

  return {
    '@context': 'https://www.w3.org/ns/activitystreams',
    id: activityId,
    type: 'Accept',
    actor: actor.id,
    object: followActivity
  };
}

/**
 * Создание Activity объекта типа Like (лайк)
 * 
 * @param {Object} actor - Actor объект лайкнувшего
 * @param {string} objectUrl - URL объекта (поста)
 * @param {string} domain - Домен инстанса
 * @returns {Object} Activity объект типа Like
 */
export function createLikeActivity(actor, objectUrl, domain) {
  const activityId = `https://${domain}/activities/like-${Date.now()}`;

  return {
    '@context': 'https://www.w3.org/ns/activitystreams',
    id: activityId,
    type: 'Like',
    actor: actor.id,
    object: objectUrl
  };
}

/**
 * Создание Activity объекта типа Undo (отмена действия)
 * 
 * @param {Object} actor - Actor объект
 * @param {Object} activity - Activity объект для отмены
 * @param {string} domain - Домен инстанса
 * @returns {Object} Activity объект типа Undo
 */
export function createUndoActivity(actor, activity, domain) {
  const activityId = `https://${domain}/activities/undo-${Date.now()}`;

  return {
    '@context': 'https://www.w3.org/ns/activitystreams',
    id: activityId,
    type: 'Undo',
    actor: actor.id,
    object: activity
  };
}

/**
 * Создание Activity объекта типа Announce (ретвит/буст)
 * 
 * @param {Object} actor - Actor объект
 * @param {string} objectUrl - URL объекта для ретвита
 * @param {string} domain - Домен инстанса
 * @returns {Object} Activity объект типа Announce
 */
export function createAnnounceActivity(actor, objectUrl, domain) {
  const activityId = `https://${domain}/activities/announce-${Date.now()}`;

  return {
    '@context': 'https://www.w3.org/ns/activitystreams',
    id: activityId,
    type: 'Announce',
    actor: actor.id,
    object: objectUrl
  };
}

