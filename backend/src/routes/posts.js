// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              Posts API Routes                                               ║
// ║              CRUD операции для постов                                      ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import express from 'express';
import { authenticateJWT, optionalAuth, requireAuth } from '../middleware/auth.js';
import { postSchema, commentSchema, validateRequest } from '../middleware/validation.js'; // 💎 Промпт 3.1, 3.2, 6.1
import {
  createPost,
  getPostById,
  deletePost,
  getFeed,
  getPostsByUsername // 💎 Промпт 4.4
} from '../services/posts.js';
import { getCommentsByPostId, createComment } from '../services/commentService.js'; // 💎 Промпт 5.4, 6.3
import { likePost, unlikePost } from '../services/likeService.js'; // 💎 Промпт 7.3
import { repostPost, unRepostPost } from '../services/repostService.js'; // 💎 Промпт 7.6
import { config } from '../config/environment.js';

const router = express.Router();

/**
 * 💎 Промпт 3.2: POST /api/posts
 * Создать новый пост
 * ‼️ ЗАЩИЩЕНО: 'authenticateJWT' гарантирует, что 'req.user.userId' существует
 */
router.post(
  '/', 
  authenticateJWT, // 👈 Убедись, что этот middleware существует
  requireAuth, // 💎 КРИТИЧНО: Требуем аутентификацию
  validateRequest(postSchema), // 💎 Промпт 3.1: Используем postSchema из validation.js
  async (req, res, next) => {
    try {
      // 1. Получаем ID пользователя из JWT-токена
      if (!req.user) {
        console.error('❌ [API /posts] req.user отсутствует после authenticateJWT и requireAuth');
        return res.status(401).json({ success: false, error: 'Требуется авторизация' });
      }
      
      const userId = req.user.userId || req.user.id; 
      
      // 2. Получаем данные из тела (прошли Joi-валидацию)
      const { content, mediaUrls } = req.body;

      console.log(`🚀 [API /posts] Пользователь ${userId} создает пост...`);

      // 3. Вызываем сервис для создания поста
      const newPost = await createPost({
        userId,
        content,
        mediaUrls
      });

      console.log(`✅ [API /posts] Пост ${newPost.id} успешно создан.`);

      // 4. Возвращаем созданный пост
      // ‼️ ВАЖНО: 'newPost' должен быть полным объектом Post, включая 'user'
      res.status(201).json({ success: true, post: newPost });

    } catch (error) {
      console.error('❌ [API /posts] Ошибка создания поста:', error.message);
      next(error);
    }
  }
);

/**
 * 💎 Промпт 5.1: GET /api/posts/:id
 * Получить пост по ID (UUID)
 * authenticateJWT нужен, чтобы определить is_liked / is_retweeted
 */
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const { id: postId } = req.params;
    const currentUserId = req.user?.userId || req.user?.id || null;

    console.log(`🚀 [API /posts] Запрос поста: ${postId}`);

    // 1. Вызываем сервис (Промпт 5.2)
    const post = await getPostById(postId, currentUserId);

    res.status(200).json({ success: true, post });

  } catch (error) {
    console.error(`❌ [API /posts] Ошибка получения поста:`, error.message);
    if (error.message === 'POST_NOT_FOUND') {
      return res.status(404).json({ success: false, message: 'Пост не найден' });
    }
    next(error);
  }
});

/**
 * DELETE /api/posts/:id
 * Удалить пост
 */
router.delete('/:id', authenticateJWT, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Не авторизован'
      });
    }

    const postId = parseInt(req.params.id);

    await deletePost(postId, req.user.userId || req.user.id);

    res.json({
      success: true,
      message: 'Пост удален'
    });
  } catch (error) {
    console.error('❌ Ошибка удаления поста:', error);
    res.status(error.message.includes('прав') ? 403 : 500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/posts
 * Получить ленту постов
 */
router.get('/', authenticateJWT, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Не авторизован'
      });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 50);

    const posts = await getFeed({
      userId: req.user.userId || req.user.id,
      page,
      limit
    });

    res.json({
      success: true,
      posts,
      pagination: {
        page,
        limit,
        hasMore: posts.length === limit
      }
    });
  } catch (error) {
    console.error('❌ Ошибка получения ленты:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка получения ленты'
    });
  }
});

/**
 * 💎 Промпт 4.3: GET /api/posts/user/:username
 * Получить посты пользователя по username (для ленты профиля)
 */
router.get('/user/:username', optionalAuth, async (req, res, next) => {
  try {
    const { username } = req.params;
    const page = parseInt(req.query.page || '1', 10);
    const limit = parseInt(req.query.limit || '20', 10);
    const currentUserId = req.user?.userId || null;

    console.log(`🚀 [API /posts] Запрос постов для: @${username} (Стр: ${page})`);

    // 1. Вызываем сервис (Промпт 4.4)
    const { posts, pagination } = await getPostsByUsername({ username, page, limit, currentUserId });

    res.status(200).json({ success: true, posts, pagination });

  } catch (error) {
    console.error(`❌ [API /posts] Ошибка получения постов пользователя:`, error.message);
    if (error.message === 'USER_NOT_FOUND') {
      return res.status(404).json({ success: false, message: 'Пользователь не найден' });
    }
    next(error);
  }
});

/**
 * 💎 Промпт 5.3: GET /api/posts/:id/comments
 * Получить комментарии к посту
 */
router.get('/:id/comments', async (req, res, next) => {
  try {
    const { id: postId } = req.params;
    const page = parseInt(req.query.page || '1', 10);
    const limit = parseInt(req.query.limit || '50', 10);

    console.log(`🚀 [API /posts] Запрос комментариев для: ${postId}`);

    // 1. Вызываем сервис (Промпт 5.4)
    const { comments, pagination } = await getCommentsByPostId({ postId, page, limit });

    res.status(200).json({ success: true, comments, pagination });

  } catch (error) {
    console.error(`❌ [API /posts] Ошибка получения комментариев:`, error.message);
    next(error);
  }
});

/**
 * 💎 Промпт 6.2: POST /api/posts/:id/comments
 * Создать комментарий к посту
 * ‼️ ЗАЩИЩЕНО: 'authenticateJWT' гарантирует, что 'req.user.userId' существует
 */
router.post(
  '/:id/comments',
  authenticateJWT, // 👈 Обязательно, комментировать могут только юзеры
  validateRequest(commentSchema), // 💎 Промпт 6.1: Используем commentSchema
  async (req, res, next) => {
    try {
      const { id: postId } = req.params;
      const userId = req.user.userId || req.user.id; // 👈 ID того, кто комментирует
      const { content } = req.body;

      console.log(`🚀 [API /posts] Пользователь ${userId} комментирует пост ${postId}`);

      // 3. Вызываем сервис (Промпт 6.3)
      const newComment = await createComment({
        postId,
        userId,
        content
      });

      console.log(`✅ [API /posts] Комментарий ${newComment.id} успешно создан.`);

      // 4. Возвращаем созданный комментарий (включая 'user')
      res.status(201).json({ success: true, comment: newComment });

    } catch (error) {
      console.error('❌ [API /posts] Ошибка создания комментария:', error.message);
      next(error);
    }
  }
);

/**
 * 💎 Промпт 7.1: POST /api/posts/:id/like
 * Лайкнуть пост
 */
router.post('/:id/like', authenticateJWT, async (req, res, next) => {
  try {
    const { id: postId } = req.params;
    const userId = req.user.userId || req.user.id; // ID того, кто лайкает

    console.log(`🚀 [API /posts] Пользователь ${userId} лайкает пост ${postId}`);
    // 1. Вызываем сервис (Промпт 7.3)
    await likePost(postId, userId);

    res.status(200).json({ success: true, message: 'Пост лайкнут' });
  } catch (error) {
    console.error(`❌ [API /posts] Ошибка like:`, error.message);
    next(error);
  }
});

/**
 * 💎 Промпт 7.1: DELETE /api/posts/:id/like
 * Снять лайк с поста
 */
router.delete('/:id/like', authenticateJWT, async (req, res, next) => {
  try {
    const { id: postId } = req.params;
    const userId = req.user.userId || req.user.id; // ID того, кто снимает лайк

    console.log(`🚀 [API /posts] Пользователь ${userId} снимает лайк с ${postId}`);
    // 1. Вызываем сервис (Промпт 7.3)
    await unlikePost(postId, userId);

    res.status(200).json({ success: true, message: 'Лайк снят' });
  } catch (error) {
    console.error(`❌ [API /posts] Ошибка unlike:`, error.message);
    next(error);
  }
});

/**
 * 💎 Промпт 7.5: POST /api/posts/:id/repost
 * Репостнуть пост
 */
router.post('/:id/repost', authenticateJWT, async (req, res, next) => {
  try {
    const { id: postId } = req.params;
    const userId = req.user.userId || req.user.id;

    console.log(`🚀 [API /posts] Пользователь ${userId} репостит пост ${postId}`);
    await repostPost(postId, userId);
    res.status(200).json({ success: true, message: 'Репост сделан' });
  } catch (error) {
    console.error(`❌ [API /posts] Ошибка repost:`, error.message);
    next(error);
  }
});

/**
 * 💎 Промпт 7.5: DELETE /api/posts/:id/repost
 * Отменить репост
 */
router.delete('/:id/repost', authenticateJWT, async (req, res, next) => {
  try {
    const { id: postId } = req.params;
    const userId = req.user.userId || req.user.id;

    console.log(`🚀 [API /posts] Пользователь ${userId} отменяет репост ${postId}`);
    await unRepostPost(postId, userId);
    res.status(200).json({ success: true, message: 'Репост отменен' });
  } catch (error) {
    console.error(`❌ [API /posts] Ошибка unrepost:`, error.message);
    next(error);
  }
});

export default router;

