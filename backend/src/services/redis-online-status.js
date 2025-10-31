// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - REDIS ONLINE STATUS TRACKING                          ║
// ║              Real-time user online status для 1M users                      ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { redis, redisPublisher } from './redis.js';

// ====== KEY FORMAT ======
const ONLINE_USERS_KEY = 'online_users'; // Sorted Set
const ONLINE_THRESHOLD = 5 * 60 * 1000; // 5 minutes in milliseconds

// ====== MARK USER ONLINE ======
/**
 * Mark user as online (updates timestamp in sorted set)
 * @param {string} userId
 */
export async function markUserOnline(userId) {
  try {
    const timestamp = Date.now();
    await redis.zAdd(ONLINE_USERS_KEY, {
      score: timestamp,
      value: userId,
    });

    // Publish event
    await redisPublisher.publish(
      'channel:user:online',
      JSON.stringify({ userId, timestamp })
    );

    return true;
  } catch (error) {
    console.error('❌ Mark user online error:', error);
    return false;
  }
}

// ====== MARK USER OFFLINE ======
/**
 * Mark user as offline (removes from sorted set)
 * @param {string} userId
 */
export async function markUserOffline(userId) {
  try {
    await redis.zRem(ONLINE_USERS_KEY, userId);

    // Publish event
    await redisPublisher.publish(
      'channel:user:offline',
      JSON.stringify({ userId, timestamp: Date.now() })
    );

    return true;
  } catch (error) {
    console.error('❌ Mark user offline error:', error);
    return false;
  }
}

// ====== CHECK IF USER IS ONLINE ======
/**
 * Check if user is currently online (seen in last 5 minutes)
 * @param {string} userId
 * @returns {Promise<boolean>}
 */
export async function isUserOnline(userId) {
  try {
    const score = await redis.zScore(ONLINE_USERS_KEY, userId);
    
    if (!score) return false;

    const fiveMinutesAgo = Date.now() - ONLINE_THRESHOLD;
    return score > fiveMinutesAgo;
  } catch (error) {
    console.error('❌ Check user online error:', error);
    return false;
  }
}

// ====== GET ONLINE USERS ======
/**
 * Get list of currently online users
 * @param {number} limit - Maximum number of users to return
 * @returns {Promise<string[]>} Array of user IDs
 */
export async function getOnlineUsers(limit = 100) {
  try {
    const fiveMinutesAgo = Date.now() - ONLINE_THRESHOLD;
    
    const users = await redis.zRangeByScore(
      ONLINE_USERS_KEY,
      fiveMinutesAgo,
      '+inf',
      {
        REV: true,
        LIMIT: {
          offset: 0,
          count: limit,
        },
      }
    );

    return users;
  } catch (error) {
    console.error('❌ Get online users error:', error);
    return [];
  }
}

// ====== GET ONLINE COUNT ======
/**
 * Get count of currently online users
 * @returns {Promise<number>}
 */
export async function getOnlineCount() {
  try {
    const fiveMinutesAgo = Date.now() - ONLINE_THRESHOLD;
    
    const count = await redis.zCount(
      ONLINE_USERS_KEY,
      fiveMinutesAgo,
      '+inf'
    );

    return count;
  } catch (error) {
    console.error('❌ Get online count error:', error);
    return 0;
  }
}

// ====== CLEANUP OLD ENTRIES ======
/**
 * Remove users who haven't been seen in last 5 minutes
 * @returns {Promise<number>} Number of users removed
 */
export async function cleanupOfflineUsers() {
  try {
    const fiveMinutesAgo = Date.now() - ONLINE_THRESHOLD;
    
    const removed = await redis.zRemRangeByScore(
      ONLINE_USERS_KEY,
      '-inf',
      fiveMinutesAgo
    );

    if (removed > 0) {
      console.log(`🧹 Cleaned up ${removed} offline users`);
    }

    return removed;
  } catch (error) {
    console.error('❌ Cleanup offline users error:', error);
    return 0;
  }
}

// ====== GET USER LAST SEEN ======
/**
 * Get user's last seen timestamp
 * @param {string} userId
 * @returns {Promise<number | null>} Timestamp or null if never seen
 */
export async function getUserLastSeen(userId) {
  try {
    const score = await redis.zScore(ONLINE_USERS_KEY, userId);
    return score ? Math.floor(score) : null;
  } catch (error) {
    console.error('❌ Get user last seen error:', error);
    return null;
  }
}

// ====== BATCH UPDATE (for performance) ======
/**
 * Batch update multiple users' online status
 * @param {string[]} userIds
 */
export async function batchMarkUsersOnline(userIds) {
  try {
    const timestamp = Date.now();
    const members = userIds.map(userId => ({
      score: timestamp,
      value: userId,
    }));

    await redis.zAdd(ONLINE_USERS_KEY, members);
    return true;
  } catch (error) {
    console.error('❌ Batch mark users online error:', error);
    return false;
  }
}

export default {
  markUserOnline,
  markUserOffline,
  isUserOnline,
  getOnlineUsers,
  getOnlineCount,
  cleanupOfflineUsers,
  getUserLastSeen,
  batchMarkUsersOnline,
};
