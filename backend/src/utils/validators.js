// Русский: Input Validation & Sanitization для безопасности и защиты от SQL injection
// Validation Rules: Production-grade input checking

import Joi from 'joi';

/**
 * Русский: Валидация параметров пагинации
 * English: Validate pagination parameters
 */
export const validatePagination = (req, res, next) => {
  const schema = Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
  });

  const { error, value } = schema.validate(
    { page: req.query.page, limit: req.query.limit },
    { stripUnknown: true }
  );

  if (error) {
    return res.status(400).json({
      success: false,
      error: 'Invalid pagination parameters',
      details: error.details.map(d => d.message),
    });
  }

  req.pagination = value;
  next();
};

/**
 * Русский: Валидация параметров сортировки
 * English: Validate sorting parameters
 */
export const validateSorting = (allowedFields = ['created_at']) => {
  return (req, res, next) => {
    const schema = Joi.object({
      sort: Joi.string().valid(...allowedFields).default('created_at'),
      order: Joi.string().valid('asc', 'desc').default('desc'),
    });

    const { error, value } = schema.validate(
      { sort: req.query.sort, order: req.query.order },
      { stripUnknown: true }
    );

    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Invalid sorting parameters',
        details: error.details.map(d => d.message),
      });
    }

    req.sorting = value;
    next();
  };
};

/**
 * Русский: Валидация поискового запроса
 * English: Validate search query
 */
export const validateSearch = (req, res, next) => {
  const schema = Joi.object({
    q: Joi.string().min(1).max(200).required(),
    type: Joi.string().valid('posts', 'users', 'tags').default('posts'),
  });

  const { error, value } = schema.validate(
    { q: req.query.q, type: req.query.type },
    { stripUnknown: true }
  );

  if (error) {
    return res.status(400).json({
      success: false,
      error: 'Invalid search parameters',
      details: error.details.map(d => d.message),
    });
  }

  // Sanitize search query (защита от SQL injection)
  value.q = sanitizeString(value.q);
  req.search = value;
  next();
};

/**
 * Русский: Валидация bulk операций
 * English: Validate bulk operations
 */
export const validateBulkPosts = (req, res, next) => {
  const postSchema = Joi.object({
    title: Joi.string().min(1).max(500).required(),
    content: Joi.string().min(1).max(10000).required(),
    author_id: Joi.string().uuid().required(),
    tags: Joi.array().items(Joi.string().max(50)).max(10).optional(),
    community_id: Joi.string().uuid().optional(),
  });

  const schema = Joi.object({
    posts: Joi.array().items(postSchema).min(1).max(1000).required(),
  });

  const { error, value } = schema.validate(req.body, { stripUnknown: true });

  if (error) {
    return res.status(400).json({
      success: false,
      error: 'Invalid bulk posts data',
      details: error.details.map(d => d.message),
    });
  }

  req.validatedData = value;
  next();
};

/**
 * Русский: Валидация параметров trending
 * English: Validate trending parameters
 */
export const validateTrending = (req, res, next) => {
  const schema = Joi.object({
    period: Joi.string().valid('24h', '7d', '30d').default('7d'),
    limit: Joi.number().integer().min(1).max(100).default(20),
  });

  const { error, value } = schema.validate(
    { period: req.query.period, limit: req.query.limit },
    { stripUnknown: true }
  );

  if (error) {
    return res.status(400).json({
      success: false,
      error: 'Invalid trending parameters',
      details: error.details.map(d => d.message),
    });
  }

  req.trending = value;
  next();
};

/**
 * Русский: Валидация параметров экспорта
 * English: Validate export parameters
 */
export const validateExport = (req, res, next) => {
  const schema = Joi.object({
    format: Joi.string().valid('csv', 'json').default('json'),
    start_date: Joi.date().iso().optional(),
    end_date: Joi.date().iso().min(Joi.ref('start_date')).optional(),
    author_id: Joi.string().uuid().optional(),
    tags: Joi.array().items(Joi.string()).max(10).optional(),
    limit: Joi.number().integer().min(1).max(10000).default(1000),
  });

  const { error, value } = schema.validate(
    {
      format: req.query.format,
      start_date: req.query.start_date,
      end_date: req.query.end_date,
      author_id: req.query.author_id,
      tags: req.query.tags ? req.query.tags.split(',') : undefined,
      limit: req.query.limit,
    },
    { stripUnknown: true }
  );

  if (error) {
    return res.status(400).json({
      success: false,
      error: 'Invalid export parameters',
      details: error.details.map(d => d.message),
    });
  }

  req.exportParams = value;
  next();
};

/**
 * Русский: Валидация UUID параметров
 * English: Validate UUID parameters
 */
export const validateUUID = (paramName) => {
  return (req, res, next) => {
    const schema = Joi.string().uuid().required();
    const { error } = schema.validate(req.params[paramName]);

    if (error) {
      return res.status(400).json({
        success: false,
        error: `Invalid ${paramName}`,
        details: error.details.map(d => d.message),
      });
    }

    next();
  };
};

/**
 * Русский: Sanitize строки (защита от XSS и SQL injection)
 * English: Sanitize strings to prevent XSS and SQL injection
 */
export function sanitizeString(str) {
  if (typeof str !== 'string') return str;

  return str
    .replace(/[<>]/g, '') // Remove < >
    .replace(/['";]/g, '') // Remove quotes and semicolons
    .replace(/--/g, '') // Remove SQL comments
    .replace(/\/\*/g, '') // Remove /* */
    .trim();
}

/**
 * Русский: Sanitize объект (рекурсивно)
 * English: Recursively sanitize object
 */
export function sanitizeObject(obj) {
  if (typeof obj !== 'object' || obj === null) {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeObject(item));
  }

  const sanitized = {};
  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === 'string') {
      sanitized[key] = sanitizeString(value);
    } else if (typeof value === 'object') {
      sanitized[key] = sanitizeObject(value);
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized;
}

/**
 * Русский: Проверка лимитов (rate limiting check)
 * English: Check if value is within limits
 */
export function isWithinLimit(value, min, max) {
  const num = parseInt(value, 10);
  return !isNaN(num) && num >= min && num <= max;
}

/**
 * Русский: Валидация date range
 * English: Validate date range
 */
export function validateDateRange(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return { valid: false, error: 'Invalid date format' };
  }

  if (start > end) {
    return { valid: false, error: 'Start date must be before end date' };
  }

  const maxRange = 365 * 24 * 60 * 60 * 1000; // 1 year
  if (end - start > maxRange) {
    return { valid: false, error: 'Date range exceeds maximum of 1 year' };
  }

  return { valid: true };
}

/**
 * Русский: Общая валидация body для POST/PUT запросов
 * English: Generic body validation for POST/PUT requests
 */
export const validateBody = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, { stripUnknown: true });

    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: error.details.map(d => ({
          field: d.path.join('.'),
          message: d.message,
        })),
      });
    }

    req.validatedBody = value;
    next();
  };
};

/**
 * Русский: Валидация query parameters
 * English: Validate query parameters
 */
export const validateQuery = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.query, { stripUnknown: true });

    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Invalid query parameters',
        details: error.details.map(d => ({
          field: d.path.join('.'),
          message: d.message,
        })),
      });
    }

    req.validatedQuery = value;
    next();
  };
};

export default {
  validatePagination,
  validateSorting,
  validateSearch,
  validateBulkPosts,
  validateTrending,
  validateExport,
  validateUUID,
  validateBody,
  validateQuery,
  sanitizeString,
  sanitizeObject,
  isWithinLimit,
  validateDateRange,
};

