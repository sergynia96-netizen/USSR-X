// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              Media Upload Routes                                           ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import express from 'express';
import { authenticateJWT } from '../middleware/auth.js';
import { upload, processImage } from '../services/media.js';
import { processVideo, getVideoMetadata } from '../services/video.js';
import sharp from 'sharp';
import { pgPool } from '../config/database.js';
import multer from 'multer';

const router = express.Router();

/**
 * POST /api/media/upload
 * Upload изображений (до 4 штук)
 */
router.post('/upload', authenticateJWT, upload.array('files', 4), async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Не авторизован'
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Файлы не предоставлены'
      });
    }

    // Обрабатываем все файлы параллельно
    const uploadPromises = req.files.map(file =>
      processImage(file.buffer, file.originalname)
    );

    const results = await Promise.all(uploadPromises);

    res.json({
      success: true,
      message: `${results.length} файл(ов) загружено`,
      media: results.map(r => ({
        url: r.url,
        blurhash: r.blurhash,
        width: r.width,
        height: r.height
      }))
    });
  } catch (error) {
    console.error('❌ Ошибка upload:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Ошибка загрузки файлов'
    });
  }
});

/**
 * POST /api/media/avatar
 * Upload аватара
 */
router.post('/avatar', authenticateJWT, upload.single('avatar'), async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Не авторизован'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'Файл не предоставлен'
      });
    }

    // Обрабатываем как аватар (квадратное изображение)
    const processed = await sharp(req.file.buffer)
      .resize(400, 400, { fit: 'cover' })
      .jpeg({ quality: 90 })
      .toBuffer();

    const result = await processImage(processed, req.file.originalname);

    // Обновляем аватар пользователя в БД
    await pgPool.query(
      'UPDATE users SET avatar_url = $1, updated_at = NOW() WHERE id = $2',
      [result.url, req.user.userId || req.user.id]
    );

    res.json({
      success: true,
      message: 'Аватар обновлен',
      avatarUrl: result.url,
      blurhash: result.blurhash
    });
  } catch (error) {
    console.error('❌ Ошибка upload аватара:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Ошибка загрузки аватара'
    });
  }
});

// Multer для видео (больший лимит)
const videoUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB для видео
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['video/mp4', 'video/webm', 'video/quicktime'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Неподдерживаемый тип видео файла'));
    }
  }
});

/**
 * POST /api/media/upload-video
 * Upload видео (макс 100MB)
 */
router.post('/upload-video', authenticateJWT, videoUpload.single('video'), async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Не авторизован'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'Видео файл не предоставлен'
      });
    }

    // Проверяем размер (100MB)
    if (req.file.size > 100 * 1024 * 1024) {
      return res.status(400).json({
        success: false,
        error: 'Видео не может быть больше 100MB'
      });
    }

    // Получаем метаданные
    const metadata = await getVideoMetadata(req.file.buffer);

    // Проверяем длительность (макс 10 минут)
    if (metadata.duration > 600) {
      return res.status(400).json({
        success: false,
        error: 'Видео не может быть длиннее 10 минут'
      });
    }

    // Обрабатываем видео (асинхронно)
    const result = await processVideo(req.file.buffer, req.file.originalname);

    res.json({
      success: true,
      message: 'Видео обработано и готово к стримингу',
      video: {
        videoId: result.videoId,
        playlistUrl: result.playlistUrl,
        thumbnailUrl: result.thumbnailUrl,
        duration: metadata.duration,
        width: metadata.width,
        height: metadata.height
      }
    });
  } catch (error) {
    console.error('❌ Ошибка upload видео:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Ошибка обработки видео'
    });
  }
});

export default router;

