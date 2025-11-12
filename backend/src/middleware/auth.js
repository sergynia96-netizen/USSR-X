// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - JWT AUTHENTICATION MIDDLEWARE                        ║
// ║              Проверка мандатов (токенов) на входе в штаб                   ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import jwt from 'jsonwebtoken';
import { config } from '../config/environment.js';
import { verifyAccessToken } from '../services/auth.js';

// Публичные маршруты, куда пускаем без пропуска
const PUBLIC_ENDPOINTS = [
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/refresh',
  '/api/auth/status',
  '/health',
  '/metrics',
  '/'
];

/**
 * Middleware аутентификации по JWT
 */
export async function authenticateJWT(req, res, next) {
  // 1. Пропускаем публичные запросы и статику
  if (
    req.method === 'OPTIONS' ||
    PUBLIC_ENDPOINTS.some(endpoint => req.path.startsWith(endpoint)) ||
    req.path.startsWith('/static') ||
    req.path.startsWith('/uploads')
  ) {
    return next();
  }

  // 2. Ищем пропуск (токен) в заголовке Authorization
  const authHeader = req.headers.authorization;

  // --- DEV BYPASS (СЛУЖЕБНЫЙ ВХОД ДЛЯ РАЗРАБОТКИ) ---
  // Проверяем dev bypass ПЕРЕД проверкой токена (приоритет для разработки)
  // Если есть x-user-id и мы на localhost — используем его как приоритет
  if (req.headers['x-user-id'] && config.NODE_ENV === 'development') {
    const devUserId = req.headers['x-user-id'];
    console.log(`🔧 [Dev Bypass] Using x-user-id: ${devUserId}`);
    req.user = { id: devUserId, userId: devUserId };
    return next();
  }
  // --------------------------------------------------

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];

    try {
      // Проверяем подлинность пропуска
      const user = verifyAccessToken(token);
      req.user = user;
      if (process.env.NODE_ENV === 'development') {
        console.log(`✅ [Auth] Токен валиден для пользователя: ${user.userId || user.id}`);
      }
      next();
    } catch (err) {
      // Если пропуск просрочен или поддельный
      console.warn(`⚠️ [Auth] Токен невалиден: ${err.message}`);
      console.warn(`   [Auth] Endpoint: ${req.method} ${req.path}`);
      console.warn(`   [Auth] Token preview: ${token ? token.substring(0, 20) + '...' : 'null'}`);
      
      // Если есть dev bypass, даем второй шанс
      if (req.headers['x-user-id'] && config.NODE_ENV === 'development') {
         console.log(`🔧 [Dev Bypass] Token invalid, using x-user-id: ${req.headers['x-user-id']}`);
         req.user = { id: req.headers['x-user-id'], userId: req.headers['x-user-id'] };
         return next();
      }

      return res.status(401).json({ success: false, error: 'Требуется авторизация' });
    }
  } else {
    // Если пропуска совсем нет
    if (process.env.NODE_ENV === 'development') {
      console.warn(`⚠️ [Auth] Authorization header отсутствует для ${req.method} ${req.path}`);
      console.warn(`   [Auth] Headers:`, Object.keys(req.headers).filter(h => h.toLowerCase().includes('auth')));
    }
    req.user = null;
    next();
  }
}

/**
 * Строгий контроль: только с мандатом!
 */
export function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ success: false, error: 'Militia: Stop! Documents required! (401)' });
  }
  next();
}

/**
 * Мягкий контроль: если есть мандат — хорошо, нет — проходи так.
 * (Используется там, где authenticateJWT уже отработал)
 */
export function optionalAuth(req, res, next) {
  next();
}