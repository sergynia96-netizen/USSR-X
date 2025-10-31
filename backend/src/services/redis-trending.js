// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - REDIS TRENDING DATA                                  ║
// ║              Sorted Sets для trending hashtags, posts, users               ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { redis } from './redis.js';

// ====== KEY FORMATS ======
const TRENDING_HASHTAGS_KEY = 'trending:hashtags';
const TRENDING_POSTS_KEY = 'trending:posts';
const TRENDING_USERS_KEY = 'trending:users';

// ====== HASHTAGS ======
/**
 * Increment hashtag usage count
 * @param {string} hashtag
 */
export async function incrementHashtagCount(hashtag) {
  try {
    await redis.zIncrBy(TRENDING_HASHTAGS_KEY, 1, hashtag);
    return true;
  } catch (error) {
    console.error('❌ Increment hashtag count error:', error);
    return false;
  }
}

/**
 * Get trending hashtags
 * @param {number} limit - Number of hashtags to return
 * @returns {Promise<Array<{hashtag: string, count: number}>>}
 */
export async function getTrendingHashtags(limit = 20) {
  try {
    const results = await redis.zRevRangeWithScores(
      TRENDING_HASHTAGS_KEY,
      0,
      limit - 1
    );

    return results.map(item => ({
      hashtag: item.value,
      count: Math.floor(item.score),
    }));
  } catch (error) {
    console.error('❌ Get trending hashtags error:', error);
    return [];
  }
}

/**
 * Set hashtag count (for manual updates)
 * @param {string} hashtag
 * @param {number} count
 */
export async function setHashtagCount(hashtag, count) {
  try {
    await redis.zAdd(TRENDING_HASHTAGS_KEY, {
      score: count,
      value: hashtag,
    });
    return true;
  } catch (error) {
    console.error('❌ Set hashtag count error:', error);
    return false;
  }
}

// ====== POSTS ======
/**
 * Update post engagement score
 * @param {string} postId
 * @param {number} score - Engagement score (likes + comments * 2)
 */
export async function updatePostEngagementScore(postId, score) {
  try {
    await redis.zAdd(TRENDING_POSTS_KEY, {
      score: score,
      value: postId,
    });
    return true;
  } catch (error) {
    console.error('❌ Update post engagement score error:', error);
    return false;
  }
}

/**
 * Increment post engagement score
 * @param {string} postId
 * @param {number} increment
 */
export async function incrementPostEngagementScore(postId, increment = 1) {
  try {
    await redis.zIncrBy(TRENDING_POSTS_KEY, increment, postId);
    return true;
  } catch (error) {
    console.error('❌ Increment post engagement score error:', error);
    return false;
  }
}

/**
 * Get trending posts
 * @param {number} limit
 * @returns {Promise<Array<{postId: string, score: number}>>}
 */
export async function getTrendingPosts(limit = 50) {
  try {
    const results = await redis.zRevRangeWithScores(
      TRENDING_POSTS_KEY,
      0,
      limit - 1
    );

    return results.map(item => ({
      postId: item.value,
      score: Math.floor(item.score),
    }));
  } catch (error) {
    console.error('❌ Get trending posts error:', error);
    return [];
  }
}

/**
 * Remove post from trending
 * @param {string} postId
 */
export async function removeTrendingPost(postId) {
  try {
    await redis.zRem(TRENDING_POSTS_KEY, postId);
    return true;
  } catch (error) {
    console.error('❌ Remove trending post error:', error);
    return false;
  }
}

// ====== USERS ======
/**
 * Update user trending score (based on followers)
 * @param {string} userId
 * @param {number} followers - Follower count
 */
export async function updateUserTrendingScore(userId, followers) {
  try {
    await redis.zAdd(TRENDING_USERS_KEY, {
      score: followers,
      value: userId,
    });
    return true;
  } catch (error) {
    console.error('❌ Update user trending score error:', error);
    return false;
  }
}

/**
 * Get trending users
 * @param {number} limit
 * @returns {Promise<Array<{userId: string, followers: number}>>}
 */
export async function getTrendingUsers(limit = 30) {
  try {
    const results = await redis.zRevRangeWithScores(
      TRENDING_USERS_KEY,
      0,
      limit - 1
    );

    return results.map(item => ({
      userId: item.value,
      followers: Math.floor(item.score),
    }));
  } catch (error) {
    console.error('❌ Get trending users error:', error);
    return [];
  }
}

/**
 * Cleanup old trending data (remove scores below threshold)
 * @param {number} threshold
 */
export async function cleanupTrendingData(threshold = 0) {
  try {
    const hashtagsRemoved = await redis.zRemRangeByScore(
      TRENDING_HASHTAGS_KEY,
      '-inf',
      threshold
    );
    
    const postsRemoved = await redis.zRemRangeByScore(
      TRENDING_POSTS_KEY,
      '-inf',
      threshold
    );

    const usersRemoved = await redis.zRemRangeByScore(
      TRENDING_USERS_KEY,
      '-inf',
      threshold
    );

    return {
      hashtags: hashtagsRemoved,
      posts: postsRemoved,
      users: usersRemoved,
    };
  } catch (error) {
    console.error('❌ Cleanup trending data error:', error);
    return { hashtags: 0, posts: 0, users: 0 };
  }
}

export default {
  // Hashtags
  incrementHashtagCount,
  getTrendingHashtags,
  setHashtagCount,
  
  // Posts
  updatePostEngagementScore,
  incrementPostEngagementScore,
  getTrendingPosts,
  removeTrendingPost,
  
  // Users
  updateUserTrendingScore,
  getTrendingUsers,
  
  // Cleanup
  cleanupTrendingData,
};
