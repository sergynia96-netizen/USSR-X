// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              Profile API Routes                                             ║
// ║              Роуты для работы с профилями пользователей                    ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { Router } from 'express';
import { authenticateJWT, optionalAuth } from '../middleware/auth.js';
import { getProfileByUsername } from '../services/profileService.js'; // 💎 Промпт 4.2
import { followUser, unfollowUser } from '../services/subscriptionService.js'; // 💎 Промпт 4.9

const router = Router();

/**
 * 💎 Промпт 4.1: GET /api/profiles/:username
 * Получить профиль пользователя по username
 * (authenticateJWT - опционален, но полезен, чтобы знать, подписан ли ТЕКУЩИЙ юзер на этого)
 */
router.get('/:username', optionalAuth, async (req, res, next) => {
  try {
    const { username } = req.params;
    // req.user.userId - это ID того, *кто смотрит* (из optionalAuth)
    const currentUserId = req.user?.userId || null;

    console.log(`🚀 [API /profiles] Запрос профиля: @${username}`);

    // 1. Вызываем сервис (Промпт 4.2)
    const profileData = await getProfileByUsername(username, currentUserId);

    res.status(200).json({ success: true, profile: profileData });

  } catch (error) {
    console.error(`❌ [API /profiles] Ошибка получения профиля:`, error.message);
    if (error.message === 'USER_NOT_FOUND') {
      return res.status(404).json({ success: false, message: 'Профиль не найден' });
    }
    next(error);
  }
});

/**
 * 💎 Промпт 4.8: POST /api/profiles/:username/follow
 * Подписаться на пользователя
 */
router.post('/:username/follow', authenticateJWT, async (req, res, next) => {
  try {
    const { username: targetUsername } = req.params;
    const currentUserId = req.user.userId; // Тот, кто подписывается

    await followUser(currentUserId, targetUsername);
    
    console.log(`✅ [API /profiles] ${currentUserId} подписался на ${targetUsername}`);
    res.status(200).json({ success: true, message: 'Подписка оформлена' });
  } catch (error) {
    console.error(`❌ [API /profiles] Ошибка подписки:`, error.message);
    next(error);
  }
});

/**
 * 💎 Промпт 4.8: DELETE /api/profiles/:username/follow
 * Отписаться от пользователя
 */
router.delete('/:username/follow', authenticateJWT, async (req, res, next) => {
  try {
    const { username: targetUsername } = req.params;
    const currentUserId = req.user.userId; // Тот, кто отписывается

    await unfollowUser(currentUserId, targetUsername);

    console.log(`✅ [API /profiles] ${currentUserId} отписался от ${targetUsername}`);
    res.status(200).json({ success: true, message: 'Подписка отменена' });
  } catch (error) {
    console.error(`❌ [API /profiles] Ошибка отписки:`, error.message);
    next(error);
  }
});

export default router;

