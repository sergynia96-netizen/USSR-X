// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR Spaces API Routes                                         ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import express from 'express';
import Joi from 'joi';
import { authenticateJWT, optionalAuth } from '../middleware/auth.js';
import {
  createSpace,
  generateSpaceToken,
  endSpace,
  getActiveSpaces
} from '../services/spaces.js';

const router = express.Router();

const createSpaceSchema = Joi.object({
  title: Joi.string().min(3).max(200).required(),
  description: Joi.string().max(500).optional(),
  isPublic: Joi.boolean().default(true),
  scheduledAt: Joi.date().iso().optional()
});

/**
 * POST /api/spaces
 * Создать новый Space
 */
router.post('/', authenticateJWT, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Не авторизован'
      });
    }

    const { error, value } = createSpaceSchema.validate(req.body);

    if (error) {
      return res.status(400).json({
        success: false,
        error: error.details[0].message
      });
    }

    const space = await createSpace({
      ...value,
      hostId: req.user.userId || req.user.id
    });

    res.status(201).json({
      success: true,
      message: 'USSR Space создан! 🎙️',
      space
    });
  } catch (error) {
    console.error('❌ Ошибка создания Space:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/spaces
 * Получить активные Spaces
 */
router.get('/', optionalAuth, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const spaces = await getActiveSpaces(limit);

    res.json({
      success: true,
      spaces
    });
  } catch (error) {
    console.error('❌ Ошибка получения Spaces:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/spaces/:id/join
 * Получить токен для подключения к Space
 */
router.post('/:id/join', authenticateJWT, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Не авторизован'
      });
    }

    const spaceId = parseInt(req.params.id);
    const role = req.body.role || 'listener'; // listener, speaker

    if (isNaN(spaceId)) {
      return res.status(400).json({
        success: false,
        error: 'Некорректный ID Space'
      });
    }

    const token = await generateSpaceToken(spaceId, req.user.userId || req.user.id, role);

    res.json({
      success: true,
      token: token.token,
      url: token.url,
      roomName: token.roomName
    });
  } catch (error) {
    console.error('❌ Ошибка генерации токена:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/spaces/:id/end
 * Завершить Space
 */
router.post('/:id/end', authenticateJWT, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Не авторизован'
      });
    }

    const spaceId = parseInt(req.params.id);

    if (isNaN(spaceId)) {
      return res.status(400).json({
        success: false,
        error: 'Некорректный ID Space'
      });
    }

    await endSpace(spaceId, req.user.userId || req.user.id);

    res.json({
      success: true,
      message: 'Space завершен'
    });
  } catch (error) {
    console.error('❌ Ошибка завершения Space:', error);
    res.status(error.message.includes('хост') ? 403 : 500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;

