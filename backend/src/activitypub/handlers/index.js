// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              ACTIVITYPUB HANDLERS - Централизованный обработчик            ║
// ║              Обработка всех типов ActivityPub активностей                  ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { handleFollow } from './follow.js';
import { handleAccept } from './accept.js';
import { handleCreate } from './create.js';
import { handleLike } from './like.js';
import { handleAnnounce } from './announce.js';
import { handleUndo } from './undo.js';
import { handleDelete } from './delete.js';

export const activityHandlers = {
  'Follow': handleFollow,
  'Accept': handleAccept,
  'Create': handleCreate,
  'Like': handleLike,
  'Announce': handleAnnounce,
  'Undo': handleUndo,
  'Delete': handleDelete
};

/**
 * Главная функция обработки входящей активности
 * 
 * @param {Object} activity - Activity объект
 * @param {Object} targetUser - Пользователь-получатель
 * @param {Object} app - Express app для доступа к io
 * @returns {Promise<Object>} Результат обработки
 */
export async function processInboxActivity(activity, targetUser, app = null) {
  const activityType = activity.type;
  const handler = activityHandlers[activityType];

  if (!handler) {
    console.warn(`⚠️ Неизвестный тип активности: ${activityType}`);
    return { success: false, error: 'Unknown activity type' };
  }

  try {
    console.log(`📨 Обработка ${activityType} для пользователя ${targetUser.username}`);
    const result = await handler(activity, targetUser, app);
    return { success: true, result };
  } catch (error) {
    console.error(`❌ Ошибка обработки ${activityType}:`, error);
    return { success: false, error: error.message };
  }
}

