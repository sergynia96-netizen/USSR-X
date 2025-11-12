// USSR X - Script для генерации ActivityPub ключей существующим пользователям
// Запуск: node scripts/generate-activitypub-keys.js

import { pgPool } from '../src/config/database.js';
import { generateActorKeys } from '../src/activitypub/actor.js';
import { config } from '../src/config/environment.js';

const DOMAIN = config.DOMAIN || 'localhost:3000';

async function generateKeysForExistingUsers() {
  console.log('🔄 Генерация ActivityPub ключей для существующих пользователей...');

  try {
    // Получаем пользователей без ключей
    const result = await pgPool.query(
      `SELECT id, username FROM users 
       WHERE public_key_pem IS NULL OR actor_url IS NULL`
    );

    console.log(`📊 Найдено пользователей без ключей: ${result.rows.length}`);

    for (const user of result.rows) {
      try {
        // Генерируем ключи
        const { publicKey, privateKey } = await generateActorKeys();
        
        const actorUrl = `https://${DOMAIN}/users/${user.username.toLowerCase()}`;
        const inboxUrl = `${actorUrl}/inbox`;
        const outboxUrl = `${actorUrl}/outbox`;

        // Обновляем пользователя
        await pgPool.query(
          `UPDATE users 
           SET 
             public_key_pem = $1,
             private_key_pem = $2,
             actor_url = $3,
             inbox_url = $4,
             outbox_url = $5,
             updated_at = NOW()
           WHERE id = $6`,
          [publicKey, privateKey, actorUrl, inboxUrl, outboxUrl, user.id]
        );

        console.log(`✅ Ключи сгенерированы для: ${user.username}`);
      } catch (error) {
        console.error(`❌ Ошибка для пользователя ${user.username}:`, error.message);
      }
    }

    console.log('✅ Генерация ключей завершена');
  } catch (error) {
    console.error('❌ Критическая ошибка:', error);
    process.exit(1);
  } finally {
    await pgPool.end();
  }
}

generateKeysForExistingUsers();

