// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              FYP ALGORITHM - REAL-TIME FEED UPDATES                       ║
// ║              Обновления ленты в реальном времени                          ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import type { Server as SocketIOServer } from 'socket.io';

/**
 * Setup feed update pub/sub system
 * Uses existing redis-pubsub infrastructure
 */
export async function setupFeedUpdatesPubSub(
  io: SocketIOServer,
  redis: any
): Promise<void> {
  try {
    // Use existing redis subscriber if available, otherwise duplicate
    const { redisSubscriber } = await import('../redis-pubsub.js');
    const subscriber = redisSubscriber || redis.duplicate();

    await subscriber.subscribe('feed:updates');
    await subscriber.subscribe('trending:updates');
    
    console.log('✅ [FeedUpdates] Subscribed to feed update channels');

    subscriber.on('message', (channel: string, message: string) => {
    try {
      const event = JSON.parse(message);

      if (channel === 'feed:updates') {
        // New post created → broadcast to followers
        const { postId, authorId, followers } = event;

        if (followers && Array.isArray(followers)) {
          followers.forEach((followerId: string) => {
            io.to(`user:${followerId}`).emit('feed:new_post', {
              postId,
              authorId,
              timestamp: new Date().toISOString(),
            });
          });
        }
      }

      if (channel === 'trending:updates') {
        // Trending post changed → broadcast to all users
        const { postId, trendingRank } = event;

        io.emit('feed:trending_update', {
          postId,
          trendingRank,
          timestamp: new Date().toISOString(),
        });
      }
    } catch (error) {
      console.error('[FeedUpdates] Error processing message:', error);
    }
    });
  } catch (error) {
    console.error('[FeedUpdates] Setup error:', error);
    // Fallback implementation if redis-pubsub fails
  }
}

/**
 * Publish feed update when post is created/liked
 */
export async function publishFeedUpdate(
  post: { id: string; userId: string },
  followers: string[],
  redis: any
): Promise<void> {
  try {
    await redis.publish(
      'feed:updates',
      JSON.stringify({
        postId: post.id,
        authorId: post.userId,
        followers,
      })
    );
  } catch (error) {
    console.error('[FeedUpdates] Failed to publish update:', error);
  }
}

/**
 * Publish trending update
 */
export async function publishTrendingUpdate(
  postId: string,
  trendingRank: number,
  redis: any
): Promise<void> {
  try {
    await redis.publish(
      'trending:updates',
      JSON.stringify({
        postId,
        trendingRank,
      })
    );
  } catch (error) {
    console.error('[FeedUpdates] Failed to publish trending update:', error);
  }
}

