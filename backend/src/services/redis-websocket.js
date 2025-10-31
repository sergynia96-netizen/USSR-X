// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - REDIS WEBSOCKET INTEGRATION                           ║
// ║              Socket.IO Redis adapter для horizontal scaling                  ║
// ╚════════════════════════════════════════════════════════════════════════════╝

// Optional Redis adapter for Socket.IO
let createAdapter;
try {
  createAdapter = (await import('@socket.io/redis-adapter')).createAdapter;
} catch (error) {
  console.warn('⚠️ @socket.io/redis-adapter not installed, WebSocket adapter disabled');
  createAdapter = null;
}

import { redis, redisPublisher, redisSubscriber } from './redis.js';
import { markUserOnline, markUserOffline } from './redis-online-status.js';
import { publishPostLiked } from './redis-pubsub.js';

/**
 * Setup WebSocket with Redis adapter for horizontal scaling
 * @param {Object} io - Socket.IO server instance
 */
export function setupWebSocketWithRedis(io) {
  try {
    if (!createAdapter) {
      console.warn('⚠️ Redis adapter not available, skipping WebSocket Redis setup');
      return false;
    }

    // Use Redis as adapter for horizontal scaling
    io.adapter(createAdapter(redisPublisher, redisSubscriber));
    console.log('✅ Socket.IO Redis adapter configured');

    // Setup connection handlers
    io.on('connection', async (socket) => {
      const userId = socket.handshake.auth?.userId;

      if (!userId) {
        socket.disconnect();
        return;
      }

      // Join user-specific room
      socket.join(`user:${userId}`);
      console.log(`👤 User ${userId} connected, joined room: user:${userId}`);

      // Mark user online
      await markUserOnline(userId);

      // Handle messages
      socket.on('send_message', async (data) => {
        try {
          // Persist to DB (you would implement this)
          // const message = await saveMessageToDB(data);

          // Emit to receiver via Socket.IO (works across multiple servers)
          io.to(`user:${data.receiverId}`).emit('new_message', data);

          // Publish to Redis (for other services to subscribe)
          await redisPublisher.publish(
            'channel:message:received',
            JSON.stringify(data)
          );
        } catch (error) {
          console.error('❌ Send message error:', error);
          socket.emit('error', { message: 'Failed to send message' });
        }
      });

      // Handle post like (integrate with Like API)
      socket.on('like_post', async (data) => {
        try {
          const { postId } = data;
          
          // Publish post liked event
          await publishPostLiked(postId, userId);
          
          // Broadcast to post subscribers
          io.to(`post:${postId}`).emit('post_liked', {
            postId,
            userId,
            timestamp: Date.now(),
          });
        } catch (error) {
          console.error('❌ Like post error:', error);
        }
      });

      // Subscribe to post updates
      socket.on('subscribe_post', (data) => {
        const { postId } = data;
        socket.join(`post:${postId}`);
        console.log(`📌 User ${userId} subscribed to post: ${postId}`);
      });

      socket.on('unsubscribe_post', (data) => {
        const { postId } = data;
        socket.leave(`post:${postId}`);
        console.log(`📌 User ${userId} unsubscribed from post: ${postId}`);
      });

      // Disconnect
      socket.on('disconnect', async () => {
        await markUserOffline(userId);
        console.log(`👤 User ${userId} disconnected`);
      });
    });

    console.log('✅ WebSocket with Redis adapter setup complete');
    return true;
  } catch (error) {
    console.error('❌ Setup WebSocket with Redis error:', error);
    throw error;
  }
}

export default {
  setupWebSocketWithRedis,
};
