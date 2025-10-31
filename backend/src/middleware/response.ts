// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - RESPONSE FORMATTING & ERROR HANDLING                 ║
// ║              Unified response format для всех endpoints                     ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { Request, Response, NextFunction } from 'express';

/**
 * Response formatting middleware
 * 
 * Formats all responses with consistent structure:
 * {
 *   success: boolean,
 *   data: any,
 *   meta: {
 *     requestId: string,
 *     timestamp: string,
 *     duration?: number
 *   }
 * }
 */
export function formatResponse(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // Store original json method
  const originalJson = res.json;

  // Override json method to format response
  res.json = function(data: any) {
    const duration = req.startTime ? Date.now() - req.startTime : undefined;

    // Skip formatting for health and metrics endpoints
    if (req.path === '/health' || req.path === '/metrics') {
      return originalJson.call(this, data);
    }

    // Format response
    const formattedResponse = {
      success: res.statusCode < 400,
      data: data,
      meta: {
        requestId: req.id,
        timestamp: new Date().toISOString(),
        ...(duration !== undefined && { duration: `${duration}ms` }),
      },
    };

    // Add rate limit headers if available
    const rateLimitRemaining = res.getHeader('X-RateLimit-Remaining');
    if (rateLimitRemaining) {
      res.setHeader('X-RateLimit-Remaining', rateLimitRemaining);
    }

    return originalJson.call(this, formattedResponse);
  };

  next();
}

/**
 * Global error handler
 * 
 * MUST be the last middleware in the pipeline
 */
export function errorHandler(
  err: Error & { statusCode?: number; status?: number },
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // Log error
  console.error(`[ERROR] ${req.id || 'unknown'}:`, {
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    path: req.path,
    method: req.method,
  });

  // Determine status code
  const statusCode = err.statusCode || err.status || 500;

  // Format error response
  const errorResponse: any = {
    success: false,
    error: err.message || 'Internal Server Error',
    requestId: req.id,
    timestamp: new Date().toISOString(),
  };

  // Add stack trace in development
  if (process.env.NODE_ENV === 'development') {
    errorResponse.stack = err.stack;
  }

  // Add validation errors if present
  if (err.name === 'ValidationError' && (err as any).details) {
    errorResponse.details = (err as any).details;
  }

  res.status(statusCode).json(errorResponse);
}

/**
 * 404 Not Found handler
 */
export function notFoundHandler(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  res.status(404).json({
    success: false,
    error: 'Not Found',
    path: req.path,
    requestId: req.id,
    timestamp: new Date().toISOString(),
  });
}
