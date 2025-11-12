// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              Authentication Routes (Simplified)                            ║
// ║              Работает с простой схемой БД (без sharding)                  ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import express from 'express';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { pgPool } from '../config/database.js';
import { registerSchema } from '../middleware/validation.js';
import Joi from 'joi';

const router = express.Router();

// Joi схема для логина
const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

/**
 * POST /api/auth/register
 * Регистрация нового пользователя
 */
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, displayName } = req.body;
    
    console.log('📥 [Auth Register] Входящий запрос:', { username, email });
    
    // Валидация через Joi
    const { error, value } = registerSchema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });
    
    if (error) {
      const validationErrorMessage = error.details[0].message;
      console.error('❌ [Auth Register] Ошибка валидации:', validationErrorMessage);
      
      return res.status(400).json({
        success: false,
        message: validationErrorMessage
      });
    }
    
    // Проверка существования пользователя
    const existingUser = await pgPool.query(
      'SELECT id FROM users WHERE email = $1 OR username = $2',
      [value.email.toLowerCase(), value.username.toLowerCase()]
    );
    
    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Пользователь с таким email или username уже существует'
      });
    }
    
    // Хеширование пароля
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(value.password, saltRounds);
    
    // Создание пользователя в БД
    const result = await pgPool.query(
      `INSERT INTO users (
        id, username, email, password_hash, display_name,
        party_rank, points, level, tier, is_verified, is_online
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING id, username, email, display_name, party_rank, points, level, tier, is_verified, created_at`,
      [
        uuidv4(),
        value.username.toLowerCase(),
        value.email.toLowerCase(),
        passwordHash,
        value.displayName || value.username,
        'Рядовой',
        0,
        1,
        'free',
        false,
        true
      ]
    );
    
    const newUser = result.rows[0];
    
    console.log('✅ [Auth Register] Пользователь успешно зарегистрирован:', newUser.username);
    
    res.status(201).json({
      success: true,
      message: 'Пользователь успешно зарегистрирован',
      user: {
        id: newUser.id,
        username: newUser.username,
        displayName: newUser.display_name,
        email: newUser.email,
        partyRank: newUser.party_rank,
        points: newUser.points,
        level: newUser.level,
        tier: newUser.tier,
        isVerified: newUser.is_verified
      }
    });
    
  } catch (error) {
    console.error('❌ [Auth Register] Ошибка:', error);
    
    // Обработка ошибок БД
    if (error.code === '23505') { // Unique violation
      return res.status(409).json({
        success: false,
        message: 'Пользователь с такими данными уже существует'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Внутренняя ошибка сервера'
    });
  }
});

/**
 * POST /api/auth/login
 * Вход пользователя
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    console.log('📥 [Auth Login] Входящий запрос:', { email });
    
    // Валидация
    const { error, value } = loginSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message
      });
    }
    
    // Поиск пользователя в БД
    const result = await pgPool.query(
      'SELECT * FROM users WHERE email = $1',
      [value.email.toLowerCase()]
    );
    
    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Неверный email или пароль'
      });
    }
    
    const user = result.rows[0];
    
    // Проверка пароля
    const isPasswordValid = await bcrypt.compare(value.password, user.password_hash);
    
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Неверный email или пароль'
      });
    }
    
    // Обновляем онлайн статус
    await pgPool.query(
      'UPDATE users SET is_online = true, last_seen = NOW() WHERE id = $1',
      [user.id]
    );
    
    console.log('✅ [Auth Login] Пользователь успешно вошел:', user.username);
    
    res.json({
      success: true,
      message: 'Вход выполнен успешно',
      user: {
        id: user.id,
        username: user.username,
        displayName: user.display_name,
        email: user.email,
        partyRank: user.party_rank,
        points: user.points,
        level: user.level,
        tier: user.tier,
        isVerified: user.is_verified,
        isOnline: true
      }
    });
    
  } catch (error) {
    console.error('❌ [Auth Login] Ошибка:', error);
    res.status(500).json({
      success: false,
      message: 'Внутренняя ошибка сервера'
    });
  }
});

/**
 * GET /api/auth/me
 * Получить текущего пользователя
 */
router.get('/me', async (req, res) => {
  try {
    // TODO: Реализовать через JWT токен
    // Пока возвращаем первого пользователя для тестирования
    
    const result = await pgPool.query(
      'SELECT id, username, email, display_name, party_rank, points, level, tier, is_verified FROM users LIMIT 1'
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Пользователь не найден'
      });
    }
    
    const user = result.rows[0];
    
    res.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        displayName: user.display_name,
        email: user.email,
        partyRank: user.party_rank,
        points: user.points,
        level: user.level,
        tier: user.tier,
        isVerified: user.is_verified
      }
    });
    
  } catch (error) {
    console.error('❌ [Auth Me] Ошибка:', error);
    res.status(500).json({
      success: false,
      message: 'Внутренняя ошибка сервера'
    });
  }
});

export default router;

