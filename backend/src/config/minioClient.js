// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              MinIO Client Configuration                                      ║
// ║              Конфигурация S3-совместимого хранилища                          ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { Client } from 'minio';

// 1. Получаем 'minio' из .env (из docker-compose.yml)
// ‼️ ВАЖНО: 'MINIO_ENDPOINT' для Node.js (внутри Docker) должен быть 'minio',
// но если ты запускаешь 'npm run dev' ЛОКАЛЬНО (не в Docker), он должен быть 'localhost'.
// Мы будем использовать 'localhost' для 'npm run dev'
const MINIO_ENDPOINT = process.env.NODE_ENV === 'docker_dev' ? 'minio' : (process.env.MINIO_ENDPOINT || 'localhost');

export const minioClient = new Client({
  endPoint: MINIO_ENDPOINT,
  port: parseInt(process.env.MINIO_PORT || '9000', 10),
  useSSL: false, // 👈 'false' для localhost
  
  // 💎 УБЕДИСЬ, ЧТО FALLBACKS СОВПАДАЮТ С docker-compose.yml
  // Используем только MINIO_ACCESS_KEY и MINIO_SECRET_KEY (не MINIO_ROOT_USER/ROOT_PASSWORD)
  accessKey: process.env.MINIO_ACCESS_KEY || 'ussrx_access_key',
  secretKey: process.env.MINIO_SECRET_KEY || 'ussrx_secret_key_strong'
});

// 2. Определяем бакеты
export const BUCKET_NAME_POSTS = 'posts';
export const BUCKET_NAME_AVATARS = 'avatars';
export const BUCKET_NAME_COVERS = 'covers';

// 3. Функция для проверки и создания бакетов при старте
export const initMinIO = async () => {
  console.log(`🔄 [MinIO] Проверка подключения к: ${MINIO_ENDPOINT}:${process.env.MINIO_PORT || '9000'}`);
  try {
    const buckets = [BUCKET_NAME_POSTS, BUCKET_NAME_AVATARS, BUCKET_NAME_COVERS];

    for (const bucket of buckets) {
      const exists = await minioClient.bucketExists(bucket);
      if (!exists) {
        await minioClient.makeBucket(bucket);
        console.log(`✅ [MinIO] Бакет '${bucket}' успешно создан.`);

        // (Опционально) Установить публичную политику (для чтения)
        // const policy = ...
        // await minioClient.setBucketPolicy(bucket, JSON.stringify(policy));
      } else {
        console.log(`✅ [MinIO] Бакет '${bucket}' уже существует.`);
      }
    }
    console.log('✅ [MinIO] Клиент MinIO успешно инициализирован.');
  } catch (error) {
    console.error('❌ [MinIO] КРИТИЧЕСКАЯ ОШИБКА: Не удалось подключиться или создать бакеты:', error.message);
    // (Это должно остановить запуск сервера)
    throw error;
  }
};

