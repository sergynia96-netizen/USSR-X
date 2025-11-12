// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              Elasticsearch Client Configuration                              ║
// ║              Конфигурация клиента Elasticsearch для поиска                  ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { Client } from '@elastic/elasticsearch';

// ‼️ ВАЖНО: 'elasticsearch' - имя сервиса в docker-compose.
// Если 'npm run dev' локально, используй 'localhost'.
const ES_NODE = process.env.NODE_ENV === 'docker_dev' 
  ? 'http://elasticsearch:9200' 
  : (process.env.ELASTICSEARCH_URL || 'http://localhost:9200');

export const esClient = new Client({
  node: ES_NODE,
  // (Здесь будет auth, если ES защищен)
});

// 3. Имена индексов
export const INDEX_USERS = 'ussrx_users';
export const INDEX_POSTS = 'ussrx_posts';

// 4. Функция для проверки подключения и создания индексов при старте
export const initElasticsearch = async () => {
  console.log(`🔄 [Elastic] Проверка подключения к: ${ES_NODE}`);
  try {
    // 1. Проверка подключения
    const health = await esClient.cluster.health();
    console.log(`✅ [Elastic] Подключение успешно. Статус кластера: ${health.status}`);

    // 2. Проверка и создание индекса 'users'
    const userIndexExists = await esClient.indices.exists({ index: INDEX_USERS });
    if (!userIndexExists) {
      await esClient.indices.create({
        index: INDEX_USERS,
        body: {
          mappings: {
            properties: {
              username: { type: 'text' },
              displayName: { type: 'text' },
              bio: { type: 'text' }
            }
          }
        }
      });
      console.log(`✅ [Elastic] Индекс '${INDEX_USERS}' создан.`);
    } else {
      console.log(`✅ [Elastic] Индекс '${INDEX_USERS}' уже существует.`);
    }

    // 3. Проверка и создание индекса 'posts'
    const postIndexExists = await esClient.indices.exists({ index: INDEX_POSTS });
    if (!postIndexExists) {
      await esClient.indices.create({
        index: INDEX_POSTS,
        body: {
          mappings: {
            properties: {
              content: { type: 'text' }, // 👈 Основное поле для поиска
              hashtags: { type: 'keyword' } // 👈 Поиск по хештегам
            }
          }
        }
      });
      console.log(`✅ [Elastic] Индекс '${INDEX_POSTS}' создан.`);
    } else {
      console.log(`✅ [Elastic] Индекс '${INDEX_POSTS}' уже существует.`);
    }

  } catch (error) {
    console.error('❌ [Elastic] КРИТИЧЕСКАЯ ОШИБКА: Не удалось подключиться к Elasticsearch:', error.message);
    // В development режиме не останавливаем сервер, только предупреждаем
    if (process.env.NODE_ENV === 'production') {
      throw error; // Остановить запуск сервера в production
    } else {
      console.warn('⚠️ [Elastic] Продолжаем работу без Elasticsearch (development режим)');
    }
  }
};

