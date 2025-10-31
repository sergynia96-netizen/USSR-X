// Русский: Унифицированная настройка middleware
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { config } from '../config/environment.js';

// Русский: Rate limiter
export const rateLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  message: 'Слишком много запросов, попробуйте позже',
  standardHeaders: true,
  legacyHeaders: false,
});

// Русский: Настройка всех middleware
export function setupMiddleware(app) {
  // Logging
  if (config.NODE_ENV === 'development') {
    app.use(morgan('dev'));
  } else {
    app.use(morgan('combined'));
  }

  // Rate limiting для API
  app.use('/api/', rateLimiter);

  // Request ID для трейсинга
  app.use((req, res, next) => {
    req.id = `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    next();
  });

  // CORS headers (дополнительно к cors middleware)
  app.use((req, res, next) => {
    res.header('X-Powered-By', 'USSR X');
    next();
  });
}

