// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - RESPONSE FORMATTING & ERROR HANDLING                 ║
// ║              Unified response format для всех endpoints                     ║
// ╚════════════════════════════════════════════════════════════════════════════╝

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
export function formatResponse(req, res, next) {
  // Store original json method
  const originalJson = res.json;

  // Override json method to format response
  res.json = function(data) {
    // Skip formatting for health and metrics endpoints (they have custom formats)
    if (req.path === '/health' || req.path === '/metrics') {
      return originalJson.call(this, data);
    }

    // Skip if already formatted (check for 'success' field and 'meta')
    if (data && typeof data === 'object' && 'success' in data && 'meta' in data) {
      // Just ensure Request ID is in meta if missing
      if (!data.meta.requestId && req.id) {
        data.meta.requestId = req.id;
      }
      return originalJson.call(this, data);
    }

    // Format response with unified structure
    const duration = req.startTime ? Date.now() - req.startTime : undefined;
    const formattedResponse = {
      success: res.statusCode < 400,
      data: data,
      meta: {
        requestId: req.id || 'unknown',
        timestamp: new Date().toISOString(),
        ...(duration !== undefined && { duration: `${duration}ms` }),
      },
    };

    return originalJson.call(this, formattedResponse);
  };

  next();
}

/**
 * Global error handler
 * 
 * MUST be the last middleware in the pipeline
 */
export function errorHandler(err, req, res, next) {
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
  const errorResponse = {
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
  if (err.name === 'ValidationError' && err.details) {
    errorResponse.details = err.details;
  }

  res.status(statusCode).json(errorResponse);
}

/**
 * 404 Not Found handler
 */
export function notFoundHandler(req, res, next) {
  res.status(404).json({
    success: false,
    error: 'Not Found',
    path: req.path,
    requestId: req.id,
    timestamp: new Date().toISOString(),
  });
}

