// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              Comments API Routes                                           ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import express from 'express';
import Joi from 'joi';
import { authenticateJWT, optionalAuth } from '../middleware/auth.js';
import {
  createComment,
  getPostComments,
  getCommentReplies
} from '../services/comments.js';

const router = express.Router();

const createCommentSchema = Joi.object({
  postId: Joi.number().integer().required(),
  content: Joi.string().min(1).max(1000).required(),
  parentCommentId: Joi.number().integer().optional()
});

/**
 * POST /api/comments
 * Создать комментарий
 */
router.post('/', authenticateJWT, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Не авторизован'
      });
    }

    const { error, value } = createCommentSchema.validate(req.body);

    if (error) {
      return res.status(400).json({
        success: false,
        error: error.details[0].message
      });
    }

    const comment = await createComment({
      postId: value.postId,
      authorId: req.user.userId || req.user.id,
      content: value.content,
      parentCommentId: value.parentCommentId
    });

    res.status(201).json({
      success: true,
      message: 'Комментарий добавлен',
      comment
    });
  } catch (error) {
    console.error('❌ Ошибка создания комментария:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/comments/:postId
 * Получить комментарии поста
 */
router.get('/:postId', optionalAuth, async (req, res) => {
  try {
    const postId = parseInt(req.params.postId);
    const page = parseInt(req.query.page) || 1;

    if (isNaN(postId)) {
      return res.status(400).json({
        success: false,
        error: 'Некорректный ID поста'
      });
    }

    const comments = await getPostComments(postId, page);

    res.json({
      success: true,
      comments,
      pagination: {
        page,
        hasMore: comments.length === 20
      }
    });
  } catch (error) {
    console.error('❌ Ошибка получения комментариев:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/comments/:commentId/replies
 * Получить replies на комментарий
 */
router.get('/:commentId/replies', optionalAuth, async (req, res) => {
  try {
    const commentId = parseInt(req.params.commentId);
    const limit = parseInt(req.query.limit) || 10;

    if (isNaN(commentId)) {
      return res.status(400).json({
        success: false,
        error: 'Некорректный ID комментария'
      });
    }

    const replies = await getCommentReplies(commentId, limit);

    res.json({
      success: true,
      replies
    });
  } catch (error) {
    console.error('❌ Ошибка получения replies:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;

