// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - REDIS POST CACHE                                     ║
// ║              Hot posts cache для instant retrieval                          ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { redis } from './redis.js';

// ====== KEY FORMATS ======
const POST_KEY_PREFIX = 'post:';
const FEED_KEY_PREFIX = 'feed:';
const POST_TTL = 86400; // 24 hours
const FEED_TTL = 300; // 5 minutes

// ====== POST CACHE ======
/**
 * Cache post data
 * @param {Object} post - Post data
 * @param {string} post.id
 * @param {string} post.userId
 * @param {string} post.username
 * @param {string} post.avatar
 * @param {string} post.content
 * @param {string[]} post.mediaUrls
 * @param {number} post.likesCount
 * @param {number} post.commentsCount
 * @param {number} post.createdAt
 */
export async function cachePost(post) {
  try {
    const key = `${POST_KEY_PREFIX}${post.id}`;
    await redis.setEx(key, POST_TTL, JSON.stringify(post));
    return true;
  } catch (error) {
    console.error('❌ Cache post error:', error);
    return false;
  }
}

/**
 * Get cached post
 * @param {string} postId
 * @returns {Promise<Object | null>}
 */
export async function getCachedPost(postId) {
  try {
    const key = `${POST_KEY_PREFIX}${postId}`;
    const data = await redis.get(key);
    
    if (!data) return null;
    
    return JSON.parse(data);
  } catch (error) {
    console.error('❌ Get cached post error:', error);
    return null;
  }
}

/**
 * Invalidate post cache
 * @param {string} postId
 */
export async function invalidatePostCache(postId) {
  try {
    const key = `${POST_KEY_PREFIX}${postId}`;
    await redis.del(key);
    return true;
  } catch (error) {
    console.error('❌ Invalidate post cache error:', error);
    return false;
  }
}

// ====== FEED CACHE ======
/**
 * Cache user feed (personalized)
 * @param {string} userId
 * @param {number} page
 * @param {Object[]} posts
 */
export async function cacheFeed(userId, page, posts) {
  try {
    const key = `${FEED_KEY_PREFIX}${userId}:${page}`;
    await redis.setEx(key, FEED_TTL, JSON.stringify(posts));
    return true;
  } catch (error) {
    console.error('❌ Cache feed error:', error);
    return false;
  }
}

/**
 * Get cached feed
 * @param {string} userId
 * @param {number} page
 * @returns {Promise<Object[] | null>}
 */
export async function getCachedFeed(userId, page) {
  try {
    const key = `${FEED_KEY_PREFIX}${userId}:${page}`;
    const data = await redis.get(key);
    
    if (!data) return null;
    
    return JSON.parse(data);
  } catch (error) {
    console.error('❌ Get cached feed error:', error);
    return null;
  }
}

/**
 * Invalidate all feed pages for user
 * @param {string} userId
 */
export async function invalidateUserFeed(userId) {
  try {
    const pattern = `${FEED_KEY_PREFIX}${userId}:*`;
    const keys = await redis.keys(pattern);
    
    if (keys.length > 0) {
      await redis.del(keys);
    }
    
    return true;
  } catch (error) {
    console.error('❌ Invalidate user feed error:', error);
    return false;
  }
}

// ====== BATCH OPERATIONS ======
/**
 * Cache multiple posts at once
 * @param {Object[]} posts
 */
export async function batchCachePosts(posts) {
  try {
    const pipeline = redis.multi();
    
    posts.forEach(post => {
      const key = `${POST_KEY_PREFIX}${post.id}`;
      pipeline.setEx(key, POST_TTL, JSON.stringify(post));
    });
    
    await pipeline.exec();
    return true;
  } catch (error) {
    console.error('❌ Batch cache posts error:', error);
    return false;
  }
}

/**
 * Get multiple cached posts
 * @param {string[]} postIds
 * @returns {Promise<Object[]>}
 */
export async function batchGetCachedPosts(postIds) {
  try {
    const pipeline = redis.multi();
    const keys = postIds.map(id => `${POST_KEY_PREFIX}${id}`);
    
    keys.forEach(key => pipeline.get(key));
    
    const results = await pipeline.exec();
    
    return results
      .map(result => {
        if (result[1]) {
          try {
            return JSON.parse(result[1]);
          } catch {
            return null;
          }
        }
        return null;
      })
      .filter(post => post !== null);
  } catch (error) {
    console.error('❌ Batch get cached posts error:', error);
    return [];
  }
}

export default {
  cachePost,
  getCachedPost,
  invalidatePostCache,
  cacheFeed,
  getCachedFeed,
  invalidateUserFeed,
  batchCachePosts,
  batchGetCachedPosts,
};
