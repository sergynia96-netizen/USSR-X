// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - Enhanced Security Auth (A01)                        ║
// ║              JWT with blacklist, RBAC, Ownership checks                    ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import jwt from 'jsonwebtoken';
import { redis } from '../services/redis.js';
import { pgPool } from '../config/database.js';
import { config } from '../config/environment.js';
import { getShardForUser } from '../utils/sharding.js';

const JWT_SECRET = config.security.jwtSecret;
const JWT_ACCESS_TTL = '15m'; // 15 минут
const JWT_REFRESH_TTL = '7d'; // 7 дней

/**
 * JWT Authentication Middleware with blacklist check
 */
export async function authenticateJWT(req, res, next) {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'No token provided',
        code: 'TOKEN_MISSING'
      });
    }

    const token = authHeader.substring(7);

    // Check if token is blacklisted (logout)
    if (redis && redis.isReady) {
      const isBlacklisted = await redis.get(`blacklist:${token}`);
      if (isBlacklisted) {
        return res.status(401).json({
          success: false,
          error: 'Token has been revoked',
          code: 'TOKEN_REVOKED'
        });
      }
    }

    // Verify JWT signature and expiration
    const decoded = jwt.verify(token, JWT_SECRET);

    if (decoded.type !== 'access') {
      return res.status(401).json({
        success: false,
        error: 'Invalid token type',
        code: 'TOKEN_INVALID_TYPE'
      });
    }

    // Check if user still exists and is active
    const shard = getShardForUser(decoded.userId);
    const userResult = await pgPool.query(
      `SELECT id, username, email, tier, role, is_banned, deleted_at 
       FROM users_shard_${shard} 
       WHERE id = $1`,
      [decoded.userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({
        success: false,
        error: 'User not found',
        code: 'USER_NOT_FOUND'
      });
    }

    const user = userResult.rows[0];

    if (user.is_banned) {
      return res.status(403).json({
        success: false,
        error: 'User is banned',
        code: 'USER_BANNED'
      });
    }

    if (user.deleted_at) {
      return res.status(401).json({
        success: false,
        error: 'User account deleted',
        code: 'USER_DELETED'
      });
    }

    // Attach user to request
    req.user = {
      id: user.id,
      userId: user.id,
      username: user.username,
      email: user.email,
      tier: user.tier || 'free',
      role: user.role || 'user'
    };

    // Record last activity
    if (redis && redis.isReady) {
      await redis.setEx(`activity:${user.id}`, 3600, Date.now().toString());
    }

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: 'Token expired',
        code: 'TOKEN_EXPIRED'
      });
    }

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        error: 'Invalid token',
        code: 'TOKEN_INVALID'
      });
    }

    console.error('[AUTH ERROR]', error);
    return res.status(500).json({
      success: false,
      error: 'Authentication failed',
      code: 'AUTH_ERROR'
    });
  }
}

/**
 * Role-Based Access Control (RBAC)
 */
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
        code: 'AUTH_REQUIRED'
      });
    }

    const userRole = req.user.role || 'user';

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        error: 'Insufficient permissions',
        code: 'INSUFFICIENT_PERMISSIONS',
        required: allowedRoles,
        current: userRole
      });
    }

    next();
  };
}

/**
 * Resource Ownership Check
 */
export function requireOwnership(getResourceOwnerId) {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Authentication required',
          code: 'AUTH_REQUIRED'
        });
      }

      const ownerId = await getResourceOwnerId(req);

      if (req.user.id !== ownerId && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'You do not own this resource',
          code: 'NOT_OWNER'
        });
      }

      next();
    } catch (error) {
      console.error('[OWNERSHIP CHECK ERROR]', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to verify ownership',
        code: 'OWNERSHIP_CHECK_FAILED'
      });
    }
  };
}

/**
 * Generate JWT tokens
 */
export function generateTokens(user) {
  const accessToken = jwt.sign(
    {
      userId: user.id,
      username: user.username,
      tier: user.tier || 'free',
      type: 'access'
    },
    JWT_SECRET,
    { expiresIn: JWT_ACCESS_TTL }
  );

  const refreshToken = jwt.sign(
    {
      userId: user.id,
      type: 'refresh'
    },
    JWT_SECRET,
    { expiresIn: JWT_REFRESH_TTL }
  );

  return { accessToken, refreshToken };
}

/**
 * Refresh access token
 */
export async function refreshAccessToken(refreshToken) {
  try {
    // Verify refresh token
    const decoded = jwt.verify(refreshToken, JWT_SECRET);

    if (decoded.type !== 'refresh') {
      throw new Error('Invalid token type');
    }

    // Check if refresh token is blacklisted
    if (redis && redis.isReady) {
      const isBlacklisted = await redis.get(`blacklist:${refreshToken}`);
      if (isBlacklisted) {
        throw new Error('Refresh token has been revoked');
      }
    }

    // Get user
    const shard = getShardForUser(decoded.userId);
    const userResult = await pgPool.query(
      `SELECT id, username, email, tier, role, is_banned, deleted_at 
       FROM users_shard_${shard} 
       WHERE id = $1`,
      [decoded.userId]
    );

    if (userResult.rows.length === 0 || userResult.rows[0].is_banned || userResult.rows[0].deleted_at) {
      throw new Error('User not found or banned');
    }

    const user = userResult.rows[0];

    // Generate new access token
    const accessToken = jwt.sign(
      {
        userId: user.id,
        username: user.username,
        tier: user.tier || 'free',
        type: 'access'
      },
      JWT_SECRET,
      { expiresIn: JWT_ACCESS_TTL }
    );

    return { accessToken };
  } catch (error) {
    throw error;
  }
}

/**
 * Logout (blacklist tokens)
 */
export async function logout(accessToken, refreshToken) {
  try {
    if (!redis || !redis.isReady) {
      console.warn('[LOGOUT] Redis not available, cannot blacklist tokens');
      return;
    }

    const decodedAccess = jwt.decode(accessToken);
    const decodedRefresh = jwt.decode(refreshToken);

    // Blacklist both tokens until expiration
    if (decodedAccess && decodedAccess.exp) {
      const ttl = decodedAccess.exp - Math.floor(Date.now() / 1000);
      if (ttl > 0) {
        await redis.setEx(`blacklist:${accessToken}`, ttl, '1');
      }
    }

    if (decodedRefresh && decodedRefresh.exp) {
      const ttl = decodedRefresh.exp - Math.floor(Date.now() / 1000);
      if (ttl > 0) {
        await redis.setEx(`blacklist:${refreshToken}`, ttl, '1');
      }
    }
  } catch (error) {
    console.error('[LOGOUT ERROR]', error);
    throw error;
  }
}

