// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              Media Routes                                                   ║
// ║              API роуты для загрузки медиафайлов                             ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { Router } from 'express';
import { authenticateJWT } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js'; // 👈 Multer (Промпт 9.4)
import { processAndUploadImage } from '../services/mediaService.js'; // 👈 Sharp (Промпт 9.3)
import { BUCKET_NAME_AVATARS } from '../config/minioClient.js';
import { updateUserAvatar } from '../services/userService.js'; // (Промпт 9.10)

const router = Router();

// 💎 Промпт 9.5: НОВЫЙ РОУТ: POST /api/media/upload
router.post(
  '/upload',
  authenticateJWT, // 👈 1. Защищаем (только юзеры могут грузить)
  upload.single('media'), // 👈 2. Multer (ожидаем 1 файл в поле 'media')
  async (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, message: 'Файл не загружен' });
      }

      const userId = req.user?.id || req.user?.userId; // 👈 ID юзера из JWT
      const fileBuffer = req.file.buffer; // 👈 Файл из RAM (Multer)

      // 3. Вызываем сервис (Промпт 9.3)
      const fileUrl = await processAndUploadImage(fileBuffer, userId);

      // 4. Возвращаем URL
      res.status(201).json({ success: true, url: fileUrl });

    } catch (error) {
      console.error('❌ [API /media] Ошибка загрузки:', error.message);
      if (error.message.includes('Неверный тип файла')) {
        return res.status(400).json({ success: false, message: error.message });
      }
      next(error);
    }
  }
);

// 💎 Промпт 9.9: НОВЫЙ РОУТ: POST /api/media/avatar
router.post(
  '/avatar',
  authenticateJWT,
  upload.single('avatar'), // 👈 Ожидаем поле 'avatar'
  async (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, message: 'Файл аватара не загружен' });
      }

      const userId = req.user?.id || req.user?.userId;
      const fileBuffer = req.file.buffer;

      // 1. 💎 Загружаем в бакет 'avatars' (Промпт 9.3)
      const fileUrl = await processAndUploadImage(
        fileBuffer,
        userId,
        BUCKET_NAME_AVATARS
      );

      // 2. 💎 Обновляем 'users_shard_N' (Промпт 9.10)
      await updateUserAvatar(userId, fileUrl);

      console.log(`✅ [API /media] Аватар обновлен для ${userId}`);
      res.status(200).json({ success: true, url: fileUrl });

    } catch (error) {
      console.error('❌ [API /media] Ошибка загрузки аватара:', error.message);
      next(error);
    }
  }
);

export default router;

