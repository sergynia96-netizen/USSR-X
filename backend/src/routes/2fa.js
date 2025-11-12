// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              2FA Routes                                                     ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import express from 'express';
import { authenticateJWT } from '../middleware/auth.js';
import {
  enable2FA,
  verify2FA,
  validate2FACode,
  disable2FA
} from '../services/2fa.js';

const router = express.Router();

/**
 * POST /api/2fa/enable
 * Включить 2FA для пользователя
 */
router.post('/enable', authenticateJWT, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Не авторизован'
      });
    }

    const result = await enable2FA(req.user.userId || req.user.id);

    res.json({
      success: true,
      secret: result.secret,
      qrCode: result.qrCode,
      backupCodes: result.backupCodes
    });
  } catch (error) {
    console.error('❌ Ошибка включения 2FA:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/2fa/verify
 * Подтвердить и активировать 2FA
 */
router.post('/verify', authenticateJWT, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Не авторизован'
      });
    }

    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        error: 'Токен не предоставлен'
      });
    }

    await verify2FA(req.user.userId || req.user.id, token);

    res.json({
      success: true,
      message: '2FA активирован'
    });
  } catch (error) {
    console.error('❌ Ошибка верификации 2FA:', error);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/2fa/validate
 * Проверить 2FA код (используется при логине)
 */
router.post('/validate', authenticateJWT, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Не авторизован'
      });
    }

    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        error: 'Токен не предоставлен'
      });
    }

    const isValid = await validate2FACode(req.user.userId || req.user.id, token);

    res.json({
      success: true,
      valid: isValid
    });
  } catch (error) {
    console.error('❌ Ошибка валидации 2FA:', error);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/2fa/disable
 * Отключить 2FA
 */
router.post('/disable', authenticateJWT, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Не авторизован'
      });
    }

    const { password } = req.body; // В production нужна проверка пароля

    await disable2FA(req.user.userId || req.user.id, password);

    res.json({
      success: true,
      message: '2FA отключен'
    });
  } catch (error) {
    console.error('❌ Ошибка отключения 2FA:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;

