// USSR X - ActivityPub Outbox с пагинацией
// Полная реализация OrderedCollection для исходящих активностей

import { pgPool } from '../config/database.js';
import { config } from '../config/environment.js';

const DOMAIN = config.DOMAIN || 'localhost:3000';
const ITEMS_PER_PAGE = 20;

/**
 * Получение Outbox для пользователя с пагинацией
 * @param {string} username - Имя пользователя
 * @param {number} page - Номер страницы (начинается с 1)
 * @returns {Promise<Object>} OrderedCollection объект
 */
export async function getOutbox(username, page = 1) {
  // Получаем пользователя
  const userResult = await pgPool.query(
    'SELECT * FROM users WHERE username = $1',
    [username]
  );

  if (userResult.rows.length === 0) {
    throw new Error('User not found');
  }

  const user = userResult.rows[0];
  const actorUrl = `https://${DOMAIN}/users/${username}`;
  const outboxUrl = `${actorUrl}/outbox`;

  // Подсчитываем общее количество активностей
  const countResult = await pgPool.query(
    'SELECT COUNT(*) FROM outbox_activities WHERE user_id = $1',
    [user.id]
  );
  const totalItems = parseInt(countResult.rows[0].count);

  // Получаем активности для текущей страницы
  const offset = (page - 1) * ITEMS_PER_PAGE;
  const activitiesResult = await pgPool.query(
    `SELECT activity_data, created_at 
     FROM outbox_activities 
     WHERE user_id = $1 
     ORDER BY created_at DESC 
     LIMIT $2 OFFSET $3`,
    [user.id, ITEMS_PER_PAGE, offset]
  );

  const activities = activitiesResult.rows.map(row => JSON.parse(row.activity_data));

  // Формируем OrderedCollection
  const collection = {
    '@context': 'https://www.w3.org/ns/activitystreams',
    id: `${outboxUrl}?page=${page}`,
    type: 'OrderedCollectionPage',
    partOf: outboxUrl,
    totalItems: totalItems,
    orderedItems: activities,
    next: page * ITEMS_PER_PAGE < totalItems 
      ? `${outboxUrl}?page=${page + 1}` 
      : null,
    prev: page > 1 
      ? `${outboxUrl}?page=${page - 1}` 
      : null
  };

  return collection;
}

/**
 * Получение первой страницы Outbox (summary)
 * @param {string} username - Имя пользователя
 * @returns {Promise<Object>} OrderedCollection summary
 */
export async function getOutboxSummary(username) {
  const userResult = await pgPool.query(
    'SELECT * FROM users WHERE username = $1',
    [username]
  );

  if (userResult.rows.length === 0) {
    throw new Error('User not found');
  }

  const user = userResult.rows[0];
  const actorUrl = `https://${DOMAIN}/users/${username}`;
  const outboxUrl = `${actorUrl}/outbox`;

  // Подсчитываем общее количество
  const countResult = await pgPool.query(
    'SELECT COUNT(*) FROM outbox_activities WHERE user_id = $1',
    [user.id]
  );
  const totalItems = parseInt(countResult.rows[0].count);

  return {
    '@context': 'https://www.w3.org/ns/activitystreams',
    id: outboxUrl,
    type: 'OrderedCollection',
    totalItems: totalItems,
    first: totalItems > 0 ? `${outboxUrl}?page=1` : null
  };
}

/**
 * Добавление активности в Outbox
 * @param {string} userId - ID пользователя
 * @param {string} activityType - Тип активности
 * @param {Object} activityData - Данные активности
 * @param {string} targetActorUrl - URL целевого актора (опционально)
 * @returns {Promise<Object>} Сохраненная активность
 */
export async function addToOutbox(userId, activityType, activityData, targetActorUrl = null) {
  const result = await pgPool.query(
    `INSERT INTO outbox_activities (
      user_id, activity_type, activity_data, target_actor_url, delivered, created_at
    ) VALUES ($1, $2, $3, $4, FALSE, NOW())
    RETURNING *`,
    [userId, activityType, JSON.stringify(activityData), targetActorUrl]
  );

  return result.rows[0];
}

