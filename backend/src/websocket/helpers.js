// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - WebSocket Helper Functions                             ║
// ║              Вспомогательные функции для WebSocket сервера                  ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { getSocketIOServer } from './index.js';

/**
 * Broadcast notification to user
 */
export async function broadcastNotification(userId, notification) {
  const io = getSocketIOServer();
  io.of('/notifications')
    .to(`notifications:${userId}`)
    .emit('notification', notification);
}

/**
 * Broadcast new post to followers
 */
export async function broadcastNewPost(userId, post) {
  const io = getSocketIOServer();
  io.of('/feed')
    .to(`user:${userId}:posts`)
    .emit('new_post', {
      ...post,
      author: {
        id: userId,
        username: post.username
      }
    });
}

/**
 * Broadcast post update (like, comment)
 */
export async function broadcastPostUpdate(postId, updateType, data) {
  const io = getSocketIOServer();
  io.of('/feed')
    .to(`post:${postId}`)
    .emit('post_update', {
      postId,
      type: updateType,
      data,
      timestamp: Date.now()
    });
}

/**
 * Broadcast user status change
 */
export async function broadcastUserStatus(userId, isOnline) {
  const io = getSocketIOServer();
  io.to(`user:${userId}`).emit('user_status_changed', {
    userId,
    isOnline,
    timestamp: Date.now()
  });
}

