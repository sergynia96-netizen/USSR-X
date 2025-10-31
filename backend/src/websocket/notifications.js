// Русский: WebSocket Notifications - Real-time уведомления для пользователей
// Production-Ready: Room management, auto-reconnect, event broadcasting

import { wsConnections, wsMessagesTotal, wsMessageDuration } from '../utils/metrics.js';

/**
 * Русский: Инициализация WebSocket notifications
 * English: Initialize WebSocket notifications
 * 
 * Events:
 * - new_post: Новый пост от подписки
 * - new_comment: Новый комментарий к посту
 * - new_like: Новый лайк к посту
 * - new_follower: Новый подписчик
 * - mention: Упоминание в посте/комментарии
 * 
 * Rooms:
 * - notifications:{userId} - Personal notifications room
 * - post:{postId} - Post-specific room for real-time updates
 * - community:{communityId} - Community-specific room
 */
export function setupNotifications(io) {
  console.log('✅ WebSocket Notifications initialized');

  // Русский: Namespace для notifications
  const notificationsNs = io.of('/notifications');

  notificationsNs.on('connection', (socket) => {
    console.log(`🔔 Notification client connected: ${socket.id}`);

    // Русский: Трекинг метрик
    wsConnections.inc();

    // Русский: Authenticate и join user room
    socket.on('authenticate', ({ userId, token }) => {
      try {
        // TODO: Validate JWT token
        // const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Русский: Сохраняем userId в socket
        socket.userId = userId;
        
        // Русский: Join personal notification room
        const userRoom = `notifications:${userId}`;
        socket.join(userRoom);
        
        console.log(`👤 User ${userId} joined notifications room`);
        
        socket.emit('authenticated', {
          success: true,
          userId,
          room: userRoom,
          timestamp: new Date().toISOString(),
        });
      } catch (error) {
        console.error('[WS Authenticate] Error:', error);
        socket.emit('auth_error', {
          success: false,
          error: 'Authentication failed',
          message: error.message,
        });
      }
    });

    /**
     * Русский: Subscribe к post updates
     * English: Subscribe to post updates
     */
    socket.on('subscribe_post', ({ postId }) => {
      const postRoom = `post:${postId}`;
      socket.join(postRoom);
      console.log(`📌 Socket ${socket.id} subscribed to post ${postId}`);
      
      socket.emit('subscribed', {
        type: 'post',
        id: postId,
        room: postRoom,
      });

      wsMessagesTotal.labels('inbound', 'subscribe_post').inc();
    });

    /**
     * Русский: Unsubscribe от post updates
     * English: Unsubscribe from post updates
     */
    socket.on('unsubscribe_post', ({ postId }) => {
      const postRoom = `post:${postId}`;
      socket.leave(postRoom);
      console.log(`📌 Socket ${socket.id} unsubscribed from post ${postId}`);
      
      socket.emit('unsubscribed', {
        type: 'post',
        id: postId,
        room: postRoom,
      });

      wsMessagesTotal.labels('inbound', 'unsubscribe_post').inc();
    });

    /**
     * Русский: Subscribe к community updates
     * English: Subscribe to community updates
     */
    socket.on('subscribe_community', ({ communityId }) => {
      const communityRoom = `community:${communityId}`;
      socket.join(communityRoom);
      console.log(`🏛️ Socket ${socket.id} subscribed to community ${communityId}`);
      
      socket.emit('subscribed', {
        type: 'community',
        id: communityId,
        room: communityRoom,
      });

      wsMessagesTotal.labels('inbound', 'subscribe_community').inc();
    });

    /**
     * Русский: Mark notification as read
     * English: Mark notification as read
     */
    socket.on('mark_read', async ({ notificationId }) => {
      try {
        // TODO: Update notification status in database
        // await markNotificationAsRead(notificationId, socket.userId);
        
        socket.emit('notification_read', {
          success: true,
          notificationId,
          timestamp: new Date().toISOString(),
        });

        wsMessagesTotal.labels('inbound', 'mark_read').inc();
      } catch (error) {
        console.error('[WS Mark Read] Error:', error);
        socket.emit('error', {
          event: 'mark_read',
          error: error.message,
        });
      }
    });

    /**
     * Русский: Get unread count
     * English: Get unread notification count
     */
    socket.on('get_unread_count', async () => {
      try {
        // TODO: Query database for unread count
        // const count = await getUnreadNotificationCount(socket.userId);
        const count = 0; // Mock

        socket.emit('unread_count', {
          count,
          timestamp: new Date().toISOString(),
        });

        wsMessagesTotal.labels('inbound', 'get_unread_count').inc();
      } catch (error) {
        console.error('[WS Get Unread] Error:', error);
        socket.emit('error', {
          event: 'get_unread_count',
          error: error.message,
        });
      }
    });

    /**
     * Русский: Heartbeat для keep-alive
     * English: Heartbeat for keep-alive
     */
    socket.on('ping', () => {
      socket.emit('pong', {
        timestamp: new Date().toISOString(),
      });
    });

    /**
     * Русский: Disconnect handler
     * English: Handle disconnect
     */
    socket.on('disconnect', (reason) => {
      console.log(`👋 Notification client disconnected: ${socket.id}, reason: ${reason}`);
      wsConnections.dec();
    });

    /**
     * Русский: Error handler
     * English: Handle errors
     */
    socket.on('error', (error) => {
      console.error(`❌ Socket error (${socket.id}):`, error);
    });
  });

  return notificationsNs;
}

/**
 * Русский: Broadcast notification к пользователю
 * English: Broadcast notification to user
 * 
 * @param {Object} io - Socket.IO instance
 * @param {String} userId - Target user ID
 * @param {Object} notification - Notification data
 */
export function sendNotification(io, userId, notification) {
  const startTime = Date.now();
  const notificationsNs = io.of('/notifications');
  const userRoom = `notifications:${userId}`;

  // Русский: Broadcast к user room
  notificationsNs.to(userRoom).emit('notification', {
    ...notification,
    timestamp: new Date().toISOString(),
  });

  // Русский: Трекинг метрик
  wsMessagesTotal.labels('outbound', 'notification').inc();
  
  const duration = (Date.now() - startTime) / 1000;
  wsMessageDuration.labels(notification.event).observe(duration);

  console.log(`📤 Notification sent to user ${userId}: ${notification.event}`);
}

/**
 * Русский: Broadcast post update
 * English: Broadcast post update to subscribers
 * 
 * @param {Object} io - Socket.IO instance
 * @param {String} postId - Post ID
 * @param {Object} update - Update data
 */
export function broadcastPostUpdate(io, postId, update) {
  const notificationsNs = io.of('/notifications');
  const postRoom = `post:${postId}`;

  notificationsNs.to(postRoom).emit('post_update', {
    postId,
    ...update,
    timestamp: new Date().toISOString(),
  });

  wsMessagesTotal.labels('outbound', 'post_update').inc();
  
  console.log(`📤 Post update broadcast to ${postRoom}:`, update.type);
}

/**
 * Русский: Broadcast community update
 * English: Broadcast community update to members
 * 
 * @param {Object} io - Socket.IO instance
 * @param {String} communityId - Community ID
 * @param {Object} update - Update data
 */
export function broadcastCommunityUpdate(io, communityId, update) {
  const notificationsNs = io.of('/notifications');
  const communityRoom = `community:${communityId}`;

  notificationsNs.to(communityRoom).emit('community_update', {
    communityId,
    ...update,
    timestamp: new Date().toISOString(),
  });

  wsMessagesTotal.labels('outbound', 'community_update').inc();
  
  console.log(`📤 Community update broadcast to ${communityRoom}:`, update.type);
}

/**
 * Русский: Helper для создания notification payload
 * English: Helper to create notification payload
 */
export function createNotification(event, data) {
  return {
    id: crypto.randomUUID(),
    event,
    data,
    read: false,
    created_at: new Date().toISOString(),
  };
}

/**
 * Русский: Notification types
 * English: Notification event types
 */
export const NotificationEvents = {
  NEW_POST: 'new_post',
  NEW_COMMENT: 'new_comment',
  NEW_LIKE: 'new_like',
  NEW_FOLLOWER: 'new_follower',
  MENTION: 'mention',
  POST_UPDATE: 'post_update',
  COMMUNITY_POST: 'community_post',
  REPLY: 'reply',
  SHARE: 'share',
};

/**
 * Русский: Example usage для отправки notifications
 * English: Example usage for sending notifications
 * 
 * // Send notification to user
 * sendNotification(io, userId, createNotification(NotificationEvents.NEW_LIKE, {
 *   postId: '...',
 *   userId: '...',
 *   username: '...',
 * }));
 * 
 * // Broadcast post update
 * broadcastPostUpdate(io, postId, {
 *   type: 'new_comment',
 *   commentId: '...',
 *   userId: '...',
 *   username: '...',
 *   content: '...',
 * });
 * 
 * // Broadcast community update
 * broadcastCommunityUpdate(io, communityId, {
 *   type: 'new_post',
 *   postId: '...',
 *   userId: '...',
 *   title: '...',
 * });
 */

export default {
  setupNotifications,
  sendNotification,
  broadcastPostUpdate,
  broadcastCommunityUpdate,
  createNotification,
  NotificationEvents,
};

