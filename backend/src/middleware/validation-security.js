// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - Enhanced Security Validation (A03)                    ║
// ║              SQL Injection, XSS, Command Injection Protection             ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import validator from 'validator';

/**
 * Validate and sanitize input
 */
export function validateInput(validations) {
  return async (req, res, next) => {
    // Run all validations
    await Promise.all(validations.map(validation => validation.run(req)));

    // Check for errors
    const errors = require('express-validator').validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: errors.array()
      });
    }

    next();
  };
}

/**
 * Common validation rules
 */
export const validators = {
  // Username: alphanumeric, 3-30 chars
  username: (field = 'username') => {
    const { body } = require('express-validator');
    return body(field)
      .trim()
      .isLength({ min: 3, max: 30 })
      .withMessage('Username must be 3-30 characters')
      .matches(/^[a-zA-Z0-9_]+$/)
      .withMessage('Username can only contain letters, numbers, and underscores')
      .escape();
  },

  // Email: valid email format
  email: (field = 'email') => {
    const { body } = require('express-validator');
    return body(field)
      .trim()
      .isEmail()
      .withMessage('Invalid email format')
      .normalizeEmail()
      .escape();
  },

  // Password: min 8 chars, at least 1 uppercase, 1 lowercase, 1 number
  password: (field = 'password') => {
    const { body } = require('express-validator');
    return body(field)
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .withMessage('Password must contain uppercase, lowercase, and number');
  },

  // Post content: 1-5000 chars, sanitize HTML
  postContent: (field = 'content') => {
    const { body } = require('express-validator');
    return body(field)
      .trim()
      .isLength({ min: 1, max: 5000 })
      .withMessage('Content must be 1-5000 characters')
      .customSanitizer(value => {
        // Remove HTML tags except allowed ones
        return validator.escape(value);
      });
  },

  // UUID parameter
  uuid: (field = 'id') => {
    const { param } = require('express-validator');
    return param(field)
      .isUUID()
      .withMessage('Invalid ID format');
  },

  // Pagination parameters
  page: () => {
    const { query } = require('express-validator');
    return query('page')
      .optional()
      .isInt({ min: 1, max: 10000 })
      .withMessage('Page must be between 1 and 10000')
      .toInt();
  },

  limit: () => {
    const { query } = require('express-validator');
    return query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100')
      .toInt();
  },

  // Search query: sanitize XSS
  searchQuery: () => {
    const { query } = require('express-validator');
    return query('q')
      .trim()
      .isLength({ min: 1, max: 100 })
      .withMessage('Search query must be 1-100 characters')
      .escape();
  },

  // URL: validate URL format
  url: (field = 'url') => {
    const { body } = require('express-validator');
    return body(field)
      .optional()
      .isURL({ protocols: ['http', 'https'] })
      .withMessage('Invalid URL format');
  },

  // Array of strings
  stringArray: (field = 'tags') => {
    const { body } = require('express-validator');
    return body(field)
      .optional()
      .isArray({ max: 30 })
      .withMessage('Tags must be an array with max 30 items')
      .custom(value => {
        return value.every(tag =>
          typeof tag === 'string' &&
          tag.length <= 50 &&
          /^[a-zA-Z0-9_]+$/.test(tag)
        );
      })
      .withMessage('Invalid tags format');
  }
};

/**
 * Prevent SQL Injection - always use parameterized queries
 */
export class SafeQuery {
  constructor(pool) {
    this.pool = pool;
  }

  /**
   * Execute query with parameters (SQL injection safe)
   */
  async query(sql, params = []) {
    // Never use string concatenation for SQL queries!
    // BAD: SELECT * FROM users WHERE username = '${username}'
    // GOOD: Use parameterized queries

    try {
      const result = await this.pool.query(sql, params);
      return result;
    } catch (error) {
      console.error('[SQL ERROR]', error);
      throw error;
    }
  }

  /**
   * Build WHERE clause safely
   */
  buildWhere(conditions) {
    const clauses = [];
    const params = [];
    let paramIndex = 1;

    // Whitelist allowed columns
    const allowedColumns = ['id', 'username', 'email', 'created_at', 'tier'];

    for (const [key, value] of Object.entries(conditions)) {
      if (!allowedColumns.includes(key)) {
        throw new Error(`Column ${key} is not allowed in WHERE clause`);
      }

      clauses.push(`${key} = $${paramIndex}`);
      params.push(value);
      paramIndex++;
    }

    return {
      where: clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '',
      params
    };
  }
}

/**
 * Prevent Command Injection
 */
export function sanitizeFilename(filename) {
  // Remove path traversal attempts
  return filename
    .replace(/\.\./g, '')
    .replace(/\//g, '')
    .replace(/\\/g, '')
    .replace(/[^a-zA-Z0-9.-]/g, '');
}

/**
 * Sanitize HTML content
 */
export function sanitizeHTML(html) {
  return validator.escape(html);
}

/**
 * Validate and sanitize file upload
 */
export function validateFileUpload(file, options = {}) {
  const {
    maxSize = 10 * 1024 * 1024, // 10MB
    allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp']
  } = options;

  // Check size
  if (file.size > maxSize) {
    throw new Error(`File size exceeds ${maxSize / 1024 / 1024}MB limit`);
  }

  // Check MIME type
  if (!allowedTypes.includes(file.mimetype)) {
    throw new Error(`File type ${file.mimetype} is not allowed`);
  }

  // Check extension
  const ext = require('path').extname(file.originalname).toLowerCase();
  if (!allowedExtensions.includes(ext)) {
    throw new Error(`File extension ${ext} is not allowed`);
  }

  // Sanitize filename
  file.originalname = sanitizeFilename(file.originalname);

  return true;
}

