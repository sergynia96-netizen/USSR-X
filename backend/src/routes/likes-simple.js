// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              Likes API Routes (Simple для постов)                           ║
// ║              Упрощенная версия для работы с постами                          ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import express from 'express';
import { authenticateJWT, optionalAuth } from '../middleware/auth.js';
import { likePost, unlikePost, getPostLikes } from '../services/likes.js';

const router = express.Router();

/**
 * POST /api/likes
 * Поставить лайк посту
 */
router.post('/', authenticateJWT, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Не авторизован'
      });
    }

    const { postId } = req.body;

    if (!postId) {
      return res.status(400).json({
        success: false,
        error: 'postId обязателен'
      });
    }

    await likePost(postId, req.user.userId || req.user.id);

    res.json({
      success: true,
      message: 'Лайк поставлен! ❤️'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * DELETE /api/likes/:postId
 * Убрать лайк с поста
 */
router.delete('/:postId', authenticateJWT, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Не авторизован'
      });
    }

    const postId = parseInt(req.params.postId);

    if (isNaN(postId)) {
      return res.status(400).json({
        success: false,
        error: 'Некорректный ID поста'
      });
    }

    await unlikePost(postId, req.user.userId || req.user.id);

    res.json({
      success: true,
      message: 'Лайк убран'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/likes/:postId
 * Получить список пользователей, лайкнувших пост
 */
router.get('/:postId', optionalAuth, async (req, res) => {
  try {
    const postId = parseInt(req.params.postId);

    if (isNaN(postId)) {
      return res.status(400).json({
        success: false,
        error: 'Некорректный ID поста'
      });
    }

    const page = parseInt(req.query.page) || 1;
    const likes = await getPostLikes(postId, page);

    res.json({
      success: true,
      likes,
      pagination: {
        page,
        hasMore: likes.length === 20
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;

