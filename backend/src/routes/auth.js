// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              Authentication Routes                                          ║
// ║              POST /api/auth/register - Регистрация                         ║
// ║              POST /api/auth/login - Вход                                   ║
// ║              POST /api/auth/logout - Выход                                 ║
// ║              POST /api/auth/refresh - Обновление токена                   ║
// ║              GET /api/auth/me - Текущий пользователь                      ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import express from 'express';
import Joi from 'joi';
import jwt from 'jsonwebtoken';
import {
  registerUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  refreshUserToken,
  verifyAccessToken
} from '../services/auth.js';
import { authenticateJWT } from '../middleware/auth.js';
import { pgPool } from '../config/database.js';
import { registerSchema, loginSchema } from '../middleware/validation.js';

const router = express.Router();

// Joi схемы валидации (registerSchema и loginSchema импортируются из validation.js)

/**
 * POST /api/auth/register
 * Регистрация нового пользователя
 */
router.post('/register', async (req, res) => {
  try {
    // 💎 ДЕТАЛЬНОЕ ЛОГИРОВАНИЕ: Логируем входящий запрос
    console.log('📥 [Auth Register] Входящий запрос:', {
      path: req.path,
      method: req.method,
      body: {
        username: req.body?.username ? '***' : undefined,
        email: req.body?.email ? '***' : undefined,
        password: req.body?.password ? '***' : undefined,
        displayName: req.body?.displayName
      },
      headers: {
        'content-type': req.headers['content-type'],
        'content-length': req.headers['content-length']
      }
    });

    // 💎 ИСПОЛЬЗУЕМ СТРОГИЙ ВАЛИДАТОР из validation.js
    // Валидация будет выполнена через middleware validateRequest
    // Но для совместимости оставляем прямую валидацию здесь тоже
    const { error, value } = registerSchema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });
    
    if (error) {
      const validationErrorMessage = error.details[0].message;
      const allErrors = error.details.map(d => d.message);
      
      console.error('================================================================');
      console.error(`❌ [Auth Register] ЗАПРОС ОТКЛОНЕН: ${validationErrorMessage}`);
      console.error('   [Validation Error] Тело запроса (req.body):', req.body);
      console.error(`   [Validation Error] Все ошибки (${allErrors.length}):`, allErrors);
      console.error('================================================================');
      
      return res.status(400).json({
        success: false,
        message: validationErrorMessage, // Используем 'message' для совместимости с auth-client.ts
        details: allErrors,
        received: {
          username: req.body?.username,
          email: req.body?.email,
          hasPassword: !!req.body?.password,
          passwordType: typeof req.body?.password,
          displayName: req.body?.displayName
        }
      });
    }
    
    console.log('✅ [Auth Register] Валидация пройдена:', {
      username: value.username,
      email: value.email,
      hasPassword: !!value.password,
      passwordType: typeof value.password,
      hasDisplayName: !!value.displayName
    });

    // Регистрация
    console.log('🚀 [Auth Register] Начинаем регистрацию пользователя...');
    const result = await registerUser(value);
    console.log('✅ [Auth Register] Пользователь успешно создан:', {
      userId: result.user.id,
      username: result.user.username,
      shard: 'определен в registerUser'
    });

    // Устанавливаем токены в httpOnly cookies
    res.cookie('accessToken', result.tokens.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 3600000 // 1 час
    });

    res.cookie('refreshToken', result.tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/api/auth/refresh',
      maxAge: 7 * 24 * 3600000 // 7 дней
    });

    console.log(`✅ [Auth] Пользователь ${result.user.username} успешно зарегистрирован`);

    res.status(201).json({
      success: true,
      message: 'Регистрация успешна! Добро пожаловать, товарищ! 🚩',
      user: result.user,
      tokens: result.tokens // Также отправляем в body для frontend (если cookies не поддерживаются)
    });
  } catch (error) {
    // 💎 ДЕТАЛЬНОЕ ЛОГИРОВАНИЕ: Логируем все ошибки
    console.error('❌ [Auth Register Error] Произошла ошибка:');
    console.error(`   [Error] Сообщение: ${error.message}`);
    console.error(`   [Error] Stack:`, error.stack);
    console.error(`   [Error] Тип ошибки: ${error.constructor.name}`);
    
    // Обработка специфичных ошибок
    if (error.message === 'USER_EXISTS') {
      console.error('   [Error] Причина: Пользователь с таким username уже существует');
      return res.status(409).json({
        success: false,
        error: 'Пользователь с таким именем уже существует',
        code: 'USER_EXISTS'
      });
    }
    
    if (error.message === 'EMAIL_EXISTS') {
      console.error('   [Error] Причина: Пользователь с таким email уже существует');
      return res.status(409).json({
        success: false,
        error: 'Пользователь с таким email уже существует',
        code: 'EMAIL_EXISTS'
      });
    }

    // Обработка ошибок базы данных
    if (error.code === '23505') { // PostgreSQL unique violation
      console.error('   [Error] Причина: Нарушение уникальности в БД');
      return res.status(409).json({
        success: false,
        error: 'Пользователь с такими данными уже существует',
        code: 'DB_UNIQUE_VIOLATION'
      });
    }

    // Общие ошибки
    console.error('   [Error] Необработанная ошибка, возвращаем 400');
    res.status(400).json({
      success: false,
      error: error.message || 'Ошибка при регистрации',
      code: 'UNKNOWN_ERROR',
      // В development режиме отправляем больше информации
      ...(process.env.NODE_ENV === 'development' && {
        stack: error.stack,
        details: error.toString()
      })
    });
  }
});

/**
 * POST /api/auth/login
 * Вход пользователя (Промпт 1.1)
 */
router.post('/login', async (req, res, next) => {
  try {
    // Валидация
    const { error, value } = loginSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message
      });
    }

    const { email, password } = value;

    // Логин через authService
    const { user, accessToken, refreshToken } = await loginUser({ email, password });

    // 💎 Устанавливаем токены в httpOnly cookies (Промпт 1.1)
    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 3600000 // 1 час (как в документации)
    });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/api/auth/refresh', // ‼️ Важно: доступен только для эндпоинта /refresh
      maxAge: 7 * 24 * 3600000 // 7 дней
    });
    
    console.log(`✅ [Auth] Пользователь ${user.username} успешно вошел в систему.`);
    res.status(200).json({ 
      success: true,
      user 
    });

  } catch (error) {
    console.error('❌ [Auth Login Error]', error.message);
    if (error.message === 'USER_NOT_FOUND' || error.message === 'INVALID_PASSWORD' || error.message === 'Invalid email or password') {
      return res.status(401).json({ 
        success: false,
        message: 'Неверный email или пароль' 
      });
    }
    next(error); // В глобальный обработчик
  }
});

/**
 * POST /api/auth/logout
 * Выход пользователя (Промпт 1.4)
 */
router.post('/logout', (req, res) => {
  try {
    // 💎 Очищаем httpOnly cookies (Промпт 1.4)
    // 1. Очищаем accessToken
    res.cookie('accessToken', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      expires: new Date(0) // Устанавливаем дату в прошлое
    });

    // 2. Очищаем refreshToken
    res.cookie('refreshToken', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/api/auth/refresh',
      expires: new Date(0)
    });

    // Опционально: Очищаем токены в Redis (если userId доступен из токена)
    // Это можно сделать через authenticateJWT middleware, но для упрощения оставляем без него

    console.log('✅ [Auth] Пользователь успешно вышел (cookies очищены).');
    res.status(200).json({ 
      success: true,
      message: 'Logout successful' 
    });

  } catch (error) {
    console.error('❌ [Auth Logout Error]', error.message);
    res.status(500).json({ 
      success: false,
      message: 'Ошибка при выходе из системы' 
    });
  }
});

/**
 * POST /api/auth/refresh
 * Обновление access token через refresh token (Промпт 1.6)
 */
router.post('/refresh', async (req, res) => {
  // 💎 Получаем refreshToken ИЗ COOKIE (Промпт 1.6)
  const refreshToken = req.cookies.refreshToken;
  
  if (!refreshToken) {
    console.warn('[Auth Refresh] Отказано: нет refreshToken');
    return res.status(401).json({ 
      success: false,
      message: 'Refresh token not found' 
    });
  }

  try {
    // 💎 1. Определяем секрет с fallback
    const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'super_secret_key_for_refresh_tokens_67890';
    if (!JWT_REFRESH_SECRET) {
      throw new Error('JWT_REFRESH_SECRET не настроен');
    }

    // 2. Валидируем refreshToken
    const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET); // 👈 Используем локальную const
    
    // (Опционально, но рекомендуется) Проверить токен в Redis (если он там хранится)
    // Это уже делается в refreshAccessToken функции

    // Генерируем новый accessToken
    const { newAccessToken } = await refreshUserToken(decoded.userId);

    // 💎 Устанавливаем НОВЫЙ accessToken в cookie
    res.cookie('accessToken', newAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 3600000 // 1 час
    });

    console.log('✅ [Auth Refresh] Токен успешно обновлен.');
    // 💎 КРИТИЧНО: Возвращаем новый accessToken в JSON для обновления в store
    res.status(200).json({ 
      success: true,
      accessToken: newAccessToken, // 👈 Возвращаем токен в JSON
      message: 'Token refreshed' 
    });

  } catch (error) {
    console.error('❌ [Auth Refresh Error] Невалидный refreshToken:', error.message);
    // Очищаем старые, невалидные куки
    res.cookie('accessToken', '', { expires: new Date(0) });
    res.cookie('refreshToken', '', { path: '/api/auth/refresh', expires: new Date(0) });
    return res.status(403).json({ 
      success: false,
      message: 'Invalid refresh token' 
    });
  }
});

/**
 * GET /api/auth/me
 * Получить информацию о текущем пользователе
 */
router.get('/me', authenticateJWT, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Не авторизован'
      });
    }

    const userId = req.user.id || req.user.userId;

    const result = await pgPool.query(
      `SELECT 
        id, username, email, display_name, avatar_url, header_url,
        bio, location, website,
        rank, propaganda_level, achievements,
        is_verified, is_private,
        created_at, last_active_at,
        (SELECT COUNT(*) FROM posts WHERE author_id = users.id AND deleted_at IS NULL) as posts_count,
        (SELECT COUNT(*) FROM follows WHERE follower_id = users.id AND state = 'accepted') as following_count,
        (SELECT COUNT(*) FROM follows WHERE following_id = users.id AND state = 'accepted') as followers_count
      FROM users
      WHERE id = $1 AND deleted_at IS NULL`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Пользователь не найден'
      });
    }

    const user = result.rows[0];

    res.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        displayName: user.display_name,
        avatarUrl: user.avatar_url,
        headerUrl: user.header_url,
        bio: user.bio,
        location: user.location,
        website: user.website,
        rank: user.rank,
        propagandaLevel: user.propaganda_level || 0,
        achievements: user.achievements || [],
        isVerified: user.is_verified,
        isPrivate: user.is_private,
        stats: {
          posts: parseInt(user.posts_count) || 0,
          following: parseInt(user.following_count) || 0,
          followers: parseInt(user.followers_count) || 0
        },
        createdAt: user.created_at,
        lastActiveAt: user.last_active_at
      }
    });
  } catch (error) {
    console.error('❌ Ошибка получения профиля:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка получения профиля'
    });
  }
});

export default router;

