// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - REQUEST VALIDATION MIDDLEWARE                        ║
// ║              Schema validation для безопасных запросов                     ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';

// Request validation schemas by route pattern
const VALIDATION_SCHEMAS: Record<string, {
  query?: Joi.ObjectSchema;
  body?: Joi.ObjectSchema;
  params?: Joi.ObjectSchema;
}> = {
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
export function validateRequestSchema(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // Find matching schema
  const routePath = req.path;
  const schema = VALIDATION_SCHEMAS[routePath] || VALIDATION_SCHEMAS[routePath.split('?')[0]];

  if (!schema) {
    // No validation schema - allow request
    return next();
  }

  const errors: string[] = [];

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
      req.query = schema.query.validate(req.query, { stripUnknown: true }).value as any;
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
