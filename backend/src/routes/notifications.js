// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              Notifications Routes                                           ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import express from 'express';
import { authenticateJWT } from '../middleware/auth.js';
import {
  getUserNotifications,
  markNotificationsRead,
  getUnreadCount
} from '../services/notifications.js';

const router = express.Router();

/**
 * GET /api/notifications
 * Получить уведомления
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
    const notifications = await getUserNotifications(req.user.userId || req.user.id, page);

    res.json({
      success: true,
      notifications,
      pagination: {
        page,
        hasMore: notifications.length === 20
      }
    });
  } catch (error) {
    console.error('❌ Ошибка получения уведомлений:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/notifications/unread
 * Получить счетчик непрочитанных
 */
router.get('/unread', authenticateJWT, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Не авторизован'
      });
    }

    const count = await getUnreadCount(req.user.userId || req.user.id);

    res.json({
      success: true,
      count
    });
  } catch (error) {
    console.error('❌ Ошибка получения счетчика:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/notifications/read
 * Отметить как прочитанное
 */
router.post('/read', authenticateJWT, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Не авторизован'
      });
    }

    const { notificationIds } = req.body;
    await markNotificationsRead(req.user.userId || req.user.id, notificationIds);

    res.json({
      success: true,
      message: 'Уведомления прочитаны'
    });
  } catch (error) {
    console.error('❌ Ошибка отметки уведомлений:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;

