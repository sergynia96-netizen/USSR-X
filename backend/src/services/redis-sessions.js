// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - REDIS SESSION MANAGEMENT                             ║
// ║              Session storage with TTL для 1M users                          ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { redis } from './redis.js';

// ====== SESSION DATA INTERFACE ======
/**
 * @typedef {Object} SessionData
 * @property {string} userId
 * @property {string} username
 * @property {string} email
 * @property {'free' | 'premium' | 'enterprise'} tier
 * @property {string[]} permissions
 * @property {number} createdAt
 * @property {number} expiresAt
 */

// ====== KEY FORMAT ======
const SESSION_KEY_PREFIX = 'session:';
const SESSION_TTL = 86400; // 24 hours in seconds

// ====== CREATE SESSION ======
/**
 * Create a new session in Redis
 * @param {string} sessionId
 * @param {SessionData} sessionData
 */
export async function createSession(sessionId, sessionData) {
  try {
    const key = `${SESSION_KEY_PREFIX}${sessionId}`;
    const sessionDataWithExpiry = {
      ...sessionData,
      createdAt: Date.now(),
      expiresAt: Date.now() + (24 * 60 * 60 * 1000), // 24 hours
    };

    await redis.setEx(key, SESSION_TTL, JSON.stringify(sessionDataWithExpiry));
    
    return true;
  } catch (error) {
    console.error('❌ Create session error:', error);
    throw error;
  }
}

// ====== GET SESSION ======
/**
 * Get session data from Redis
 * @param {string} sessionId
 * @returns {Promise<SessionData | null>}
 */
export async function getSession(sessionId) {
  try {
    const key = `${SESSION_KEY_PREFIX}${sessionId}`;
    const data = await redis.get(key);
    
    if (!data) return null;
    
    return JSON.parse(data);
  } catch (error) {
    console.error('❌ Get session error:', error);
    return null;
  }
}

// ====== REFRESH SESSION ======
/**
 * Refresh session TTL (extends expiration)
 * @param {string} sessionId
 */
export async function refreshSession(sessionId) {
  try {
    const key = `${SESSION_KEY_PREFIX}${sessionId}`;
    const exists = await redis.exists(key);
    
    if (exists) {
      await redis.expire(key, SESSION_TTL);
      return true;
    }
    
    return false;
  } catch (error) {
    console.error('❌ Refresh session error:', error);
    return false;
  }
}

// ====== DELETE SESSION ======
/**
 * Delete session from Redis
 * @param {string} sessionId
 */
export async function deleteSession(sessionId) {
  try {
    const key = `${SESSION_KEY_PREFIX}${sessionId}`;
    await redis.del(key);
    return true;
  } catch (error) {
    console.error('❌ Delete session error:', error);
    return false;
  }
}

// ====== UPDATE SESSION DATA ======
/**
 * Update session data (keeps TTL)
 * @param {string} sessionId
 * @param {Partial<SessionData>} updates
 */
export async function updateSession(sessionId, updates) {
  try {
    const existing = await getSession(sessionId);
    if (!existing) return false;

    const updated = { ...existing, ...updates };
    const key = `${SESSION_KEY_PREFIX}${sessionId}`;
    
    // Get current TTL
    const ttl = await redis.ttl(key);
    const remainingTTL = ttl > 0 ? ttl : SESSION_TTL;

    await redis.setEx(key, remainingTTL, JSON.stringify(updated));
    return true;
  } catch (error) {
    console.error('❌ Update session error:', error);
    return false;
  }
}

// ====== GET ALL SESSIONS FOR USER ======
/**
 * Get all active sessions for a user
 * @param {string} userId
 * @returns {Promise<string[]>} Array of session IDs
 */
export async function getUserSessions(userId) {
  try {
    const pattern = `${SESSION_KEY_PREFIX}*`;
    const keys = await redis.keys(pattern);
    const sessions = [];

    for (const key of keys) {
      const data = await redis.get(key);
      if (data) {
        const session = JSON.parse(data);
        if (session.userId === userId) {
          sessions.push(key.replace(SESSION_KEY_PREFIX, ''));
        }
      }
    }

    return sessions;
  } catch (error) {
    console.error('❌ Get user sessions error:', error);
    return [];
  }
}

// ====== CLEANUP EXPIRED SESSIONS ======
/**
 * Cleanup expired sessions (called periodically)
 */
export async function cleanupExpiredSessions() {
  try {
    const pattern = `${SESSION_KEY_PREFIX}*`;
    const keys = await redis.keys(pattern);
    let cleaned = 0;

    for (const key of keys) {
      const ttl = await redis.ttl(key);
      if (ttl < 0) {
        await redis.del(key);
        cleaned++;
      }
    }

    console.log(`🧹 Cleaned up ${cleaned} expired sessions`);
    return cleaned;
  } catch (error) {
    console.error('❌ Cleanup sessions error:', error);
    return 0;
  }
}

// ====== SESSION STATS ======
/**
 * Get session statistics
 */
export async function getSessionStats() {
  try {
    const pattern = `${SESSION_KEY_PREFIX}*`;
    const keys = await redis.keys(pattern);
    
    return {
      total: keys.length,
      pattern: pattern,
    };
  } catch (error) {
    console.error('❌ Session stats error:', error);
    return { total: 0, pattern: SESSION_KEY_PREFIX };
  }
}

export default {
  createSession,
  getSession,
  refreshSession,
  deleteSession,
  updateSession,
  getUserSessions,
  cleanupExpiredSessions,
  getSessionStats,
};
