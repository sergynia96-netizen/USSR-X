// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              ACTIVITYPUB INBOX                                              ║
// ║              Обработка входящих активностей                                 ║
// ╚════════════════════════════════════════════════════════════════════════════╝

/**
 * Обработка входящих активностей в inbox
 * 
 * Этот файл будет расширен в следующем промпте для полной реализации
 * обработки Follow, Like, Create, Announce и других активностей
 */

/**
 * Сохранение входящей активности в БД
 * 
 * @param {Object} pool - PostgreSQL connection pool
 * @param {number} actorId - ID пользователя-получателя
 * @param {string} activityType - Тип активности (Follow, Like, etc.)
 * @param {Object} activityData - Данные активности
 * @param {string} remoteActorUrl - URL удаленного актора
 * @returns {Promise<Object>} Сохраненная активность
 */
export async function saveInboxActivity(pool, actorId, activityType, activityData, remoteActorUrl) {
  const result = await pool.query(
    `INSERT INTO inbox_activities 
     (actor_id, activity_type, activity_data, remote_actor_url, processed)
     VALUES ($1, $2, $3, $4, FALSE)
     RETURNING *`,
    [actorId, activityType, JSON.stringify(activityData), remoteActorUrl]
  );

  return result.rows[0];
}

/**
 * Получение необработанных активностей для пользователя
 * 
 * @param {Object} pool - PostgreSQL connection pool
 * @param {number} actorId - ID пользователя
 * @param {number} limit - Лимит записей
 * @returns {Promise<Array>} Массив активностей
 */
export async function getUnprocessedActivities(pool, actorId, limit = 100) {
  const result = await pool.query(
    `SELECT * FROM inbox_activities 
     WHERE actor_id = $1 AND processed = FALSE 
     ORDER BY created_at ASC 
     LIMIT $2`,
    [actorId, limit]
  );

  return result.rows;
}

/**
 * Отметка активности как обработанной
 * 
 * @param {Object} pool - PostgreSQL connection pool
 * @param {number} activityId - ID активности
 * @returns {Promise<void>}
 */
export async function markActivityAsProcessed(pool, activityId) {
  await pool.query(
    'UPDATE inbox_activities SET processed = TRUE WHERE id = $1',
    [activityId]
  );
}

