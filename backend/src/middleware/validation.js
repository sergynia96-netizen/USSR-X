// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - REQUEST VALIDATION MIDDLEWARE                        ║
// ║              Строгий валидатор Joi для безопасных запросов                 ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import Joi from 'joi';

// 💎 СТРОГАЯ СХЕМА РЕГИСТРАЦИИ
export const registerSchema = Joi.object({
  username: Joi.string().alphanum().min(3).max(30).required()
    .messages({
      'any.required': 'Имя пользователя (Логин) обязательно',
      'string.alphanum': 'Имя пользователя должно содержать только буквы и цифры',
      'string.min': 'Имя пользователя (Логин) должно быть не менее 3 символов',
    }),
  email: Joi.string().email().required()
    .messages({
      'any.required': 'Email обязателен',
      'string.email': 'Введите корректный email'
    }),
  password: Joi.string().min(8).required() // ‼️ ГЛАВНОЕ ИЗМЕНЕНИЕ: СТРОКА и ОБЯЗАТЕЛЬНО
    .messages({
      'any.required': 'Пароль обязателен',
      'string.base': 'Пароль должен быть строкой',
      'string.min': 'Пароль должен быть не менее 8 символов'
    }),
  displayName: Joi.string().min(2).max(50).optional() // Отображаемое имя - опционально
    .messages({
      'string.min': 'Отображаемое имя должно быть не менее 2 символов',
    })
});

// 💎 СХЕМА ДЛЯ ЛОГИНА (Промпт 1.2)
export const loginSchema = Joi.object({
  email: Joi.string().email().required()
    .messages({
      'string.email': 'Введите корректный email',
      'any.required': 'Email обязателен'
    }),
  password: Joi.string().required()
    .messages({
      'any.required': 'Пароль обязателен'
    })
});

// 💎 Промпт 3.1: СХЕМА ДЛЯ СОЗДАНИЯ ПОСТА
export const postSchema = Joi.object({
  content: Joi.string()
    .trim() // 👈 Обрезаем пробелы
    .min(1) // 👈 Минимум 1 символ
    .max(5000) // 👈 Максимум 5000 символов (по документации)
    .required()
    .messages({
      'string.empty': 'Текст поста не может быть пустым',
      'string.min': 'Текст поста должен содержать хотя бы 1 символ',
      'string.max': 'Текст поста не может превышать 5000 символов',
      'any.required': 'Поле "content" обязательно'
    }),
  
  mediaUrls: Joi.array()
    .items(Joi.string().uri()) // 👈 Убеждаемся, что это массив URL
    .max(10) // 👈 Не более 10 медиафайлов
    .optional()
    .messages({
      'array.max': 'Нельзя прикрепить более 10 медиафайлов',
      'string.uri': 'Медиафайл должен быть корректным URL'
    })
});

// 💎 Промпт 6.1: СХЕМА ДЛЯ СОЗДАНИЯ КОММЕНТАРИЯ
export const commentSchema = Joi.object({
  content: Joi.string()
    .trim()
    .min(1) // 👈 Минимум 1 символ
    .max(2000) // 👈 Лимит для комментария
    .required()
    .messages({
      'string.empty': 'Комментарий не может быть пустым',
      'string.min': 'Комментарий должен содержать хотя бы 1 символ',
      'string.max': 'Комментарий не может превышать 2000 символов',
      'any.required': 'Поле "content" обязательно'
    }),
  
  // (Опционально, если будем поддерживать вложенность)
  // parentCommentId: Joi.string().uuid().optional() 
});

// Request validation schemas by route pattern
const VALIDATION_SCHEMAS = {
  // Posts endpoints
  '/api/posts': {
    query: Joi.object({
      page: Joi.number().integer().min(1).optional(),
      limit: Joi.number().integer().min(1).max(100).optional(),
      sortBy: Joi.string().valid('created_at', 'likes', 'comments').optional(),
      order: Joi.string().valid('asc', 'desc').optional(),
      search: Joi.string().max(200).optional(),
    }),
  },

  '/api/likes': {
    body: Joi.object({
      target_id: Joi.string().uuid().required(),
      target_type: Joi.string().valid('post', 'comment').required(),
    }),
  },

  // Add more validation schemas as needed
};

/**
 * Request validation middleware
 * 
 * Validates request body, query params, and route params
 * based on registered schemas
 */
export function validateRequestSchema(req, res, next) {
  // Find matching schema
  const routePath = req.path;
  const schema = VALIDATION_SCHEMAS[routePath] || VALIDATION_SCHEMAS[routePath.split('?')[0]];

  if (!schema) {
    // No validation schema - allow request
    return next();
  }

  const errors = [];

  // Validate query parameters
  if (schema.query) {
    const { error } = schema.query.validate(req.query, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      errors.push(...error.details.map(d => `Query: ${d.message}`));
    } else {
      // Apply validated query params (removes unknown fields)
      req.query = schema.query.validate(req.query, { stripUnknown: true }).value;
    }
  }

  // Validate body
  if (schema.body && req.method !== 'GET') {
    const { error } = schema.body.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      errors.push(...error.details.map(d => `Body: ${d.message}`));
    } else {
      // Apply validated body (removes unknown fields)
      req.body = schema.body.validate(req.body, { stripUnknown: true }).value;
    }
  }

  // Validate params
  if (schema.params) {
    const { error } = schema.params.validate(req.params, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      errors.push(...error.details.map(d => `Params: ${d.message}`));
    }
  }

  // If validation errors, return 400
  if (errors.length > 0) {
    res.status(400).json({
      error: 'Validation failed',
      details: errors,
      requestId: req.id,
    });
    return;
  }

  next();
}

/**
 * 💎 СТРОГИЙ ВАЛИДАТОР для регистрации
 * Отклонит любой запрос без password: string
 */
export const validateRequest = (schema) => (req, res, next) => {
  
  console.log('✅ [Validator] Получено тело запроса (req.body):', req.body);

  const { error } = schema.validate(req.body);
  
  if (error) {
    const validationErrorMessage = error.details[0].message;
    console.error('================================================================');
    console.error(`❌ [Validation Error] ЗАПРОС ОТКЛОНЕН: ${validationErrorMessage}`);
    console.error('   [Validation Error] Тело запроса (req.body):', req.body);
    console.error('================================================================');
    
    // ‼️ Важно: Отправляем JSON с ключом 'message'
    return res.status(400).json({ message: validationErrorMessage });
  }
  
  console.log('✅ [Validator] Валидация пройдена.');
  next();
};
