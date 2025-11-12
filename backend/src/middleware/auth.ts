// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - JWT AUTHENTICATION MIDDLEWARE                        ║
// ║              Fast JWT validation <10ms                                     ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/environment.js';

// Public endpoints that don't require authentication
const PUBLIC_ENDPOINTS = [
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/status',
  '/api/posts', // Allow public access to posts
  '/api/users', // Allow public user listing
];

/**
 * JWT Authentication Middleware
 * 
 * Validates JWT token from Authorization header
 * Sets req.user if token is valid
 * Allows unauthenticated requests for public endpoints
 * 
 * @target <10ms validation time
 */
export async function authenticateJWT(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  // Skip authentication for public endpoints
  if (PUBLIC_ENDPOINTS.some(endpoint => req.path.startsWith(endpoint))) {
    req.user = undefined;
    return next();
  }

  // Allow x-user-id header as fallback (for development/testing)
  const userIdHeader = req.headers['x-user-id'] as string;
  if (userIdHeader && process.env.NODE_ENV !== 'production') {
    req.user = {
      id: userIdHeader,
      username: `user-${userIdHeader}`,
    };
    return next();
  }

  // Extract token from Authorization header
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    req.user = undefined;
    // Don't block unauthenticated requests, let route handle it
    return next();
  }

  try {
    const token = authHeader.split(' ')[1];
    
    if (!token) {
      req.user = undefined;
      return next();
    }

    // Verify JWT token
    const decoded = jwt.verify(token, config.security.jwtSecret) as {
      userId: string;
      username?: string;
      email?: string;
      iat?: number;
      exp?: number;
    };

    // Set user in request
    req.user = {
      id: decoded.userId || decoded.id,
      username: decoded.username || `user-${decoded.userId}`,
      email: decoded.email,
    };

    next();
  } catch (err) {
    // Token invalid or expired
    if (err instanceof jwt.JsonWebTokenError) {
      // Invalid token - return 401
      res.status(401).json({
        error: 'Invalid token',
        requestId: req.id,
      });
      return;
    }

    if (err instanceof jwt.TokenExpiredError) {
      // Expired token
      res.status(401).json({
        error: 'Token expired',
        requestId: req.id,
      });
      return;
    }

    // Other errors - continue without authentication
    req.user = undefined;
    next();
  }
}

/**
 * Require authentication middleware
 * 
 * Use this for protected routes that MUST have authentication
 */
export function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    res.status(401).json({
      error: 'Authentication required',
      requestId: req.id,
    });
    return;
  }
  next();
}

/**
 * Optional authentication - set user if token present
 */
export function optionalAuth(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // Just pass through - authenticateJWT already handles this
  next();
}
