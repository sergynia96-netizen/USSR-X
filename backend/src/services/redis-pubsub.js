// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - REDIS PUB/SUB                                        ║
// ║              Real-time event broadcasting для 1M users                      ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { redisPublisher, redisSubscriber } from './redis.js';
import { redisPubSubMessages } from '../utils/metrics.js';

// ====== CHANNELS ======
export const CHANNELS = {
  // Notifications
  NOTIFICATIONS: 'channel:notifications',
  
  // User activity
  USER_ONLINE: 'channel:user:online',
  USER_OFFLINE: 'channel:user:offline',
  
  // Post engagement
  POST_LIKED: 'channel:post:liked',
  POST_COMMENTED: 'channel:post:commented',
  POST_CREATED: 'channel:post:created',
  
  // Messages
  MESSAGE_RECEIVED: 'channel:message:received',
  
  // Community
  COMMUNITY_POSTS: (communityId) => `channel:community:${communityId}`,
};

// ====== PUBLISHERS ======
/**
 * Publish notification event
 * @param {string} userId
 * @param {Object} notification
 */
export async function publishNotification(userId, notification) {
  try {
    const channel = `${CHANNELS.NOTIFICATIONS}:${userId}`;
    await redisPublisher.publish(channel, JSON.stringify(notification));
    
    // Track metrics
    try {
      redisPubSubMessages.inc({ channel: 'notifications' });
    } catch (metricError) {
      // Ignore metric errors
    }
    
    return true;
  } catch (error) {
    console.error('❌ Publish notification error:', error);
    return false;
  }
}

/**
 * Publish post liked event
 * @param {string} postId
 * @param {string} userId
 */
export async function publishPostLiked(postId, userId) {
  try {
    const event = {
      postId,
      userId,
      timestamp: Date.now(),
    };
    
    await redisPublisher.publish(CHANNELS.POST_LIKED, JSON.stringify(event));
    
    // Track metrics
    try {
      redisPubSubMessages.inc({ channel: 'post:liked' });
    } catch (metricError) {
      // Ignore metric errors
    }
    
    return true;
  } catch (error) {
    console.error('❌ Publish post liked error:', error);
    return false;
  }
}

/**
 * Publish post commented event
 * @param {string} postId
 * @param {string} userId
 * @param {string} commentId
 */
export async function publishPostCommented(postId, userId, commentId) {
  try {
    const event = {
      postId,
      userId,
      commentId,
      timestamp: Date.now(),
    };
    
    await redisPublisher.publish(CHANNELS.POST_COMMENTED, JSON.stringify(event));
    return true;
  } catch (error) {
    console.error('❌ Publish post commented error:', error);
    return false;
  }
}

/**
 * Publish post created event
 * @param {string} postId
 * @param {string} userId
 */
export async function publishPostCreated(postId, userId) {
  try {
    const event = {
      postId,
      userId,
      timestamp: Date.now(),
    };
    
    await redisPublisher.publish(CHANNELS.POST_CREATED, JSON.stringify(event));
    return true;
  } catch (error) {
    console.error('❌ Publish post created error:', error);
    return false;
  }
}

/**
 * Publish message received event
 * @param {Object} message
 */
export async function publishMessageReceived(message) {
  try {
    await redisPublisher.publish(
      CHANNELS.MESSAGE_RECEIVED,
      JSON.stringify(message)
    );
    return true;
  } catch (error) {
    console.error('❌ Publish message received error:', error);
    return false;
  }
}

/**
 * Publish community post event
 * @param {string} communityId
 * @param {Object} post
 */
export async function publishCommunityPost(communityId, post) {
  try {
    const channel = CHANNELS.COMMUNITY_POSTS(communityId);
    await redisPublisher.publish(channel, JSON.stringify(post));
    return true;
  } catch (error) {
    console.error('❌ Publish community post error:', error);
    return false;
  }
}

// ====== SUBSCRIBERS ======
/**
 * Setup Redis subscribers for real-time events
 * @param {Object} handlers - Event handlers
 */
export async function setupRedisSubscribers(handlers = {}) {
  try {
    // Default handlers
    const defaultHandlers = {
      [CHANNELS.POST_LIKED]: (event) => {
        console.log('📌 Post liked:', event);
      },
      [CHANNELS.POST_COMMENTED]: (event) => {
        console.log('💬 Post commented:', event);
      },
      [CHANNELS.MESSAGE_RECEIVED]: (event) => {
        console.log('📨 Message received:', event);
      },
      [CHANNELS.USER_ONLINE]: (event) => {
        console.log('🟢 User online:', event);
      },
      [CHANNELS.USER_OFFLINE]: (event) => {
        console.log('🔴 User offline:', event);
      },
    };

    const mergedHandlers = { ...defaultHandlers, ...handlers };

    // Subscribe to channels
    redisSubscriber.on('message', (channel, message) => {
      try {
        const event = JSON.parse(message);
        const handler = mergedHandlers[channel];
        
        if (handler) {
          handler(event);
        } else {
          console.log(`⚠️ No handler for channel: ${channel}`);
        }
      } catch (error) {
        console.error('❌ Error handling message:', error);
      }
    });

    // Subscribe to all channels
    const channelsToSubscribe = [
      CHANNELS.POST_LIKED,
      CHANNELS.POST_COMMENTED,
      CHANNELS.POST_CREATED,
      CHANNELS.MESSAGE_RECEIVED,
      CHANNELS.USER_ONLINE,
      CHANNELS.USER_OFFLINE,
    ];

    for (const channel of channelsToSubscribe) {
      await redisSubscriber.subscribe(channel);
      console.log(`✅ Subscribed to: ${channel}`);
    }

    console.log('✅ Redis subscribers setup complete');
    return true;
  } catch (error) {
    console.error('❌ Setup subscribers error:', error);
    return false;
  }
}

/**
 * Subscribe to user-specific notification channel
 * @param {string} userId
 * @param {Function} handler
 */
export async function subscribeToUserNotifications(userId, handler) {
  try {
    const channel = `${CHANNELS.NOTIFICATIONS}:${userId}`;
    
    redisSubscriber.on('message', (receivedChannel, message) => {
      if (receivedChannel === channel) {
        try {
          const notification = JSON.parse(message);
          handler(notification);
        } catch (error) {
          console.error('❌ Error handling user notification:', error);
        }
      }
    });
    
    await redisSubscriber.subscribe(channel);
    console.log(`✅ Subscribed to notifications for user: ${userId}`);
    return true;
  } catch (error) {
    console.error('❌ Subscribe to user notifications error:', error);
    return false;
  }
}

export default {
  CHANNELS,
  publishNotification,
  publishPostLiked,
  publishPostCommented,
  publishPostCreated,
  publishMessageReceived,
  publishCommunityPost,
  setupRedisSubscribers,
  subscribeToUserNotifications,
};
