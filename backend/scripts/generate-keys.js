// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              ГЕНЕРАЦИЯ КЛЮЧЕЙ ДЛЯ ACTIVITYPUB                               ║
// ║              Скрипт для генерации RSA ключей для существующих пользователей║
// ╚════════════════════════════════════════════════════════════════════════════╝

import dotenv from 'dotenv';
import { generateActorKeys, getActorUrl } from '../src/activitypub/actor.js';
import { pgPool } from '../src/config/database.js';

dotenv.config();

const DOMAIN = process.env.DOMAIN || process.env.FRONTEND_URL?.replace('http://', '').replace('https://', '') || 'localhost:3000';

/**
 * Генерация ключей для всех пользователей без ключей
 */
async function generateKeysForUsers() {
  try {
    console.log('🔑 Начинаем генерацию ключей для пользователей...');
    console.log(`📍 Домен: ${DOMAIN}`);

    // Получаем всех пользователей без ключей
    const result = await pgPool.query(
      'SELECT id, username FROM users WHERE public_key_pem IS NULL'
    );

    if (result.rows.length === 0) {
      console.log('✅ Все пользователи уже имеют ключи');
      await pgPool.end();
      return;
    }

    console.log(`📊 Найдено пользователей без ключей: ${result.rows.length}`);

    for (const user of result.rows) {
      try {
        // Генерируем ключи
        const { publicKey, privateKey } = await generateActorKeys();

        // Формируем URLs
        const actorUrl = getActorUrl(user.username, DOMAIN);
        const inboxUrl = `${actorUrl}/inbox`;
        const outboxUrl = `${actorUrl}/outbox`;
        const followersUrl = `${actorUrl}/followers`;
        const followingUrl = `${actorUrl}/following`;

        // Сохраняем в БД
        await pgPool.query(
          `UPDATE users 
           SET public_key_pem = $1, 
               private_key_pem = $2,
               actor_url = $3,
               inbox_url = $4,
               outbox_url = $5,
               followers_url = $6,
               following_url = $7
           WHERE id = $8`,
          [
            publicKey,
            privateKey,
            actorUrl,
            inboxUrl,
            outboxUrl,
            followersUrl,
            followingUrl,
            user.id
          ]
        );

        console.log(`✅ Ключи сгенерированы для ${user.username}`);
      } catch (error) {
        console.error(`❌ Ошибка при генерации ключей для ${user.username}:`, error.message);
      }
    }

    console.log('✅ Генерация ключей завершена');
    await pgPool.end();
  } catch (error) {
    console.error('❌ Критическая ошибка:', error);
    await pgPool.end();
    process.exit(1);
  }
}

// Запуск скрипта
generateKeysForUsers();

