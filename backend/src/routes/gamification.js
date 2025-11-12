// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              Gamification Routes                                            ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import express from 'express';
import { authenticateJWT, optionalAuth } from '../middleware/auth.js';
import { checkAchievements, getLeaderboard } from '../services/gamification.js';

const router = express.Router();

/**
 * GET /api/gamification/leaderboard
 * Получить leaderboard по propaganda level
 */
router.get('/leaderboard', optionalAuth, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const leaderboard = await getLeaderboard(limit);

    res.json({
      success: true,
      leaderboard
    });
  } catch (error) {
    console.error('❌ Ошибка получения leaderboard:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/gamification/check-achievements
 * Проверить достижения пользователя (обычно вызывается автоматически)
 */
router.post('/check-achievements', authenticateJWT, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Не авторизован'
      });
    }

    const result = await checkAchievements(req.user.userId || req.user.id);

    res.json({
      success: true,
      result
    });
  } catch (error) {
    console.error('❌ Ошибка проверки достижений:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;

