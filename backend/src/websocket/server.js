// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - Production-Ready WebSocket Server                     ║
// ║              Socket.IO + Redis Pub/Sub для Real-time Features               ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { Server } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import jwt from 'jsonwebtoken';
import { redis, redisPublisher, redisSubscriber } from '../services/redis.js';
import { pgPool } from '../config/database.js';
import { config } from '../config/environment.js';
import { getShardForUser } from '../utils/sharding.js';

const JWT_SECRET = config.security.jwtSecret;

class WebSocketServer {
  constructor(httpServer) {
    // Socket.IO server
    this.io = new Server(httpServer, {
      // CORS configuration
      cors: {
        origin: config.FRONTEND_URL || 'http://localhost:5173',
        methods: ['GET', 'POST'],
        credentials: true
      },

      // Transports (prefer WebSocket over polling)
      transports: ['websocket', 'polling'],

      // Connection timeout
      pingTimeout: 60000,
      pingInterval: 25000,

      // Max HTTP buffer size
      maxHttpBufferSize: 1e6, // 1 MB

      // Connection state recovery
      connectionStateRecovery: {
        maxDisconnectionDuration: 2 * 60 * 1000, // 2 minutes
        skipMiddlewares: true
      },

      // Performance
      perMessageDeflate: false, // Disable compression (CPU intensive)
    });

    // Setup Redis adapter для multi-server setup
    this.setupRedisAdapter();

    this.setupMiddleware();
    this.setupNamespaces();
    this.setupMonitoring();
    this.setupShutdown();
  }

  /**
   * Setup Redis adapter для синхронизации между серверами
   */
  setupRedisAdapter() {
    if (redis && redisPublisher && redisSubscriber) {
      try {
        this.io.adapter(createAdapter(redisPublisher, redisSubscriber));
        console.log('✅ [WS] Redis adapter configured for multi-server setup');
      } catch (error) {
        console.error('❌ [WS] Redis adapter setup failed:', error);
        console.warn('⚠️ [WS] Running in single-server mode');
      }
    } else {
      console.warn('⚠️ [WS] Redis not available, running in single-server mode');
    }
  }

  /**
   * Authentication middleware
   */
  setupMiddleware() {
    this.io.use(async (socket, next) => {
      try {
        // 1. Extract token from handshake
        const token = socket.handshake.auth?.token ||
          socket.handshake.headers?.authorization?.split(' ')[1];

        if (!token) {
          return next(new Error('Authentication required'));
        }

        // 2. Verify JWT
        const decoded = jwt.verify(token, JWT_SECRET);

        if (decoded.type !== 'access') {
          return next(new Error('Invalid token type'));
        }

        // 3. Check if token is blacklisted
        if (redis && redis.isReady) {
          const isBlacklisted = await redis.get(`blacklist:${token}`);
          if (isBlacklisted) {
            return next(new Error('Token has been revoked'));
          }
        }

        // 4. Get user from database
        const shard = getShardForUser(decoded.userId);
        const userResult = await pgPool.query(
          `SELECT id, username, email, tier, role, is_banned, deleted_at 
           FROM users_shard_${shard} 
           WHERE id = $1`,
          [decoded.userId]
        );

        if (userResult.rows.length === 0 || userResult.rows[0].is_banned || userResult.rows[0].deleted_at) {
          return next(new Error('User not found or banned'));
        }

        const user = userResult.rows[0];

        // 5. Attach user to socket
        socket.userId = user.id;
        socket.username = user.username;
        socket.tier = user.tier || 'free';
        socket.role = user.role || 'user';

        // 6. Rate limiting по tier
        const rateLimits = {
          free: 100, // 100 messages per minute
          premium: 500, // 500 messages per minute
          enterprise: 2000 // 2000 messages per minute
        };

        socket.rateLimit = rateLimits[socket.tier] || 100;
        socket.messageCount = 0;

        console.log(`[WS] User ${socket.username} connected (${socket.id})`);

        next();
      } catch (error) {
        console.error('[WS AUTH ERROR]', error);
        next(new Error('Authentication failed'));
      }
    });

    // Rate limiting middleware
    this.io.use((socket, next) => {
      const originalEmit = socket.emit.bind(socket);

      socket.emit = function(...args) {
        socket.messageCount = (socket.messageCount || 0) + 1;

        // Reset counter every minute
        if (!socket.rateLimitReset) {
          socket.rateLimitReset = setInterval(() => {
            socket.messageCount = 0;
          }, 60000);
        }

        // Check rate limit
        if (socket.messageCount > socket.rateLimit) {
          socket.emit('error', {
            code: 'RATE_LIMIT_EXCEEDED',
            message: `Rate limit exceeded: ${socket.rateLimit} messages/min`
          });
          return;
        }

        return originalEmit(...args);
      };

      next();
    });
  }

  /**
   * Setup namespaces для разных функций
   */
  setupNamespaces() {
    // 1. Main namespace (default /)
    this.setupMainNamespace();

    // 2. Notifications namespace
    this.setupNotificationsNamespace();

    // 3. Chat namespace
    this.setupChatNamespace();

    // 4. Feed namespace (real-time updates)
    this.setupFeedNamespace();

    // 5. Admin namespace
    this.setupAdminNamespace();
  }

  /**
   * Main namespace - общие события
   */
  setupMainNamespace() {
    this.io.on('connection', (socket) => {
      // User online status
      this.setUserOnline(socket.userId, socket.id);

      // Join user's personal room
      socket.join(`user:${socket.userId}`);

      // Broadcast online status to followers
      this.broadcastOnlineStatus(socket.userId, true);

      // Handle typing indicator
      socket.on('typing_start', async (data) => {
        const { chatId } = data;
        socket.to(`chat:${chatId}`).emit('user_typing', {
          userId: socket.userId,
          username: socket.username,
          chatId
        });
      });

      socket.on('typing_stop', async (data) => {
        const { chatId } = data;
        socket.to(`chat:${chatId}`).emit('user_stopped_typing', {
          userId: socket.userId,
          chatId
        });
      });

      // Handle disconnect
      socket.on('disconnect', (reason) => {
        console.log(`[WS] User ${socket.username} disconnected: ${reason}`);

        // Clear rate limit timer
        if (socket.rateLimitReset) {
          clearInterval(socket.rateLimitReset);
        }

        // User offline status (after 5 seconds delay)
        setTimeout(() => {
          this.setUserOffline(socket.userId, socket.id);
          this.broadcastOnlineStatus(socket.userId, false);
        }, 5000);
      });

      // Error handling
      socket.on('error', (error) => {
        console.error('[WS ERROR]', error);
      });
    });
  }

  /**
   * Notifications namespace
   */
  setupNotificationsNamespace() {
    const notificationsNs = this.io.of('/notifications');

    // Reuse auth middleware
    notificationsNs.use((socket, next) => {
      // Use same auth as main namespace
      const mainNs = this.io._nsps.get('/');
      if (mainNs && mainNs.middlewares) {
        mainNs.middlewares[0](socket, next);
      } else {
        next();
      }
    });

    notificationsNs.on('connection', (socket) => {
      console.log(`[WS NOTIFICATIONS] User ${socket.username} connected`);

      // Join user's notification room
      socket.join(`notifications:${socket.userId}`);

      // Mark notification as read
      socket.on('mark_as_read', async (data) => {
        const { notificationId } = data;

        try {
          const shard = getShardForUser(socket.userId);
          await pgPool.query(
            `UPDATE notifications_shard_${shard} SET is_read = true WHERE id = $1 AND user_id = $2`,
            [notificationId, socket.userId]
          );

          socket.emit('notification_read', { notificationId });
        } catch (error) {
          console.error('[NOTIFICATION MARK READ ERROR]', error);
        }
      });

      // Get unread count
      socket.on('get_unread_count', async () => {
        try {
          const shard = getShardForUser(socket.userId);
          const result = await pgPool.query(
            `SELECT COUNT(*) as count FROM notifications_shard_${shard} WHERE user_id = $1 AND is_read = false`,
            [socket.userId]
          );

          socket.emit('unread_count', { count: parseInt(result.rows[0].count) });
        } catch (error) {
          console.error('[NOTIFICATION COUNT ERROR]', error);
        }
      });
    });
  }

  /**
   * Chat namespace - личные сообщения
   */
  setupChatNamespace() {
    const chatNs = this.io.of('/chat');

    // Reuse auth middleware
    chatNs.use((socket, next) => {
      const mainNs = this.io._nsps.get('/');
      if (mainNs && mainNs.middlewares) {
        mainNs.middlewares[0](socket, next);
      } else {
        next();
      }
    });

    chatNs.on('connection', (socket) => {
      console.log(`[WS CHAT] User ${socket.username} connected`);

      // Join user's chats
      socket.on('join_chats', async (data) => {
        const { chatIds } = data;

        if (!Array.isArray(chatIds)) return;

        // Verify user is member of these chats
        for (const chatId of chatIds) {
          const isMember = await this.verifyChatMembership(socket.userId, chatId);

          if (isMember) {
            socket.join(`chat:${chatId}`);
          }
        }

        socket.emit('chats_joined', { chatIds });
      });

      // Send message
      socket.on('send_message', async (data) => {
        const { chatId, content, mediaUrl } = data;

        try {
          // 1. Verify membership
          const isMember = await this.verifyChatMembership(socket.userId, chatId);

          if (!isMember) {
            return socket.emit('error', { code: 'NOT_CHAT_MEMBER' });
          }

          // 2. Save message to database
          const shard = getShardForUser(socket.userId);
          const result = await pgPool.query(
            `INSERT INTO messages_shard_${shard} (id, chat_id, sender_id, content, media_url, created_at)
             VALUES (gen_random_uuid(), $1, $2, $3, $4, NOW())
             RETURNING *`,
            [chatId, socket.userId, content, mediaUrl]
          );

          const message = result.rows[0];

          // 3. Broadcast to chat room
          chatNs.to(`chat:${chatId}`).emit('new_message', {
            ...message,
            sender: {
              id: socket.userId,
              username: socket.username
            }
          });

          // 4. Send push notification to offline users
          await this.sendPushNotification(chatId, socket.userId, content);

        } catch (error) {
          console.error('[CHAT SEND MESSAGE ERROR]', error);
          socket.emit('error', { code: 'MESSAGE_SEND_FAILED' });
        }
      });

      // Mark messages as read
      socket.on('mark_messages_read', async (data) => {
        const { chatId, messageIds } = data;

        try {
          const shard = getShardForUser(socket.userId);
          await pgPool.query(
            `UPDATE messages_shard_${shard} 
             SET is_read = true 
             WHERE id = ANY($1) AND chat_id = $2`,
            [messageIds, chatId]
          );

          // Notify sender
          chatNs.to(`chat:${chatId}`).emit('messages_read', {
            chatId,
            messageIds,
            readBy: socket.userId
          });
        } catch (error) {
          console.error('[MARK READ ERROR]', error);
        }
      });
    });
  }

  /**
   * Feed namespace - real-time feed updates
   */
  setupFeedNamespace() {
    const feedNs = this.io.of('/feed');

    // Reuse auth middleware
    feedNs.use((socket, next) => {
      const mainNs = this.io._nsps.get('/');
      if (mainNs && mainNs.middlewares) {
        mainNs.middlewares[0](socket, next);
      } else {
        next();
      }
    });

    feedNs.on('connection', (socket) => {
      console.log(`[WS FEED] User ${socket.username} connected`);

      // Join user's feed room
      socket.join(`feed:${socket.userId}`);

      // Subscribe to followed users' posts
      socket.on('subscribe_to_feeds', async () => {
        try {
          const shard = getShardForUser(socket.userId);
          // Get followed users
          const result = await pgPool.query(
            `SELECT following_id FROM subscriptions_shard_${shard} WHERE follower_id = $1`,
            [socket.userId]
          );

          // Join rooms for each followed user
          for (const row of result.rows) {
            socket.join(`user:${row.following_id}:posts`);
          }

          socket.emit('feeds_subscribed', { count: result.rows.length });
        } catch (error) {
          console.error('[FEED SUBSCRIBE ERROR]', error);
        }
      });

      // Real-time post updates (likes, comments)
      socket.on('subscribe_to_post', (data) => {
        const { postId } = data;
        socket.join(`post:${postId}`);
      });

      socket.on('unsubscribe_from_post', (data) => {
        const { postId } = data;
        socket.leave(`post:${postId}`);
      });
    });
  }

  /**
   * Admin namespace - только для администраторов
   */
  setupAdminNamespace() {
    const adminNs = this.io.of('/admin');

    adminNs.use(async (socket, next) => {
      try {
        const token = socket.handshake.auth?.token ||
          socket.handshake.headers?.authorization?.split(' ')[1];

        if (!token) {
          return next(new Error('Authentication required'));
        }

        const decoded = jwt.verify(token, JWT_SECRET);

        // Check if user is admin
        const shard = getShardForUser(decoded.userId);
        const userResult = await pgPool.query(
          `SELECT role FROM users_shard_${shard} WHERE id = $1`,
          [decoded.userId]
        );

        if (userResult.rows.length === 0 || userResult.rows[0].role !== 'admin') {
          return next(new Error('Admin access required'));
        }

        socket.userId = decoded.userId;
        socket.username = decoded.username;

        next();
      } catch (error) {
        next(new Error('Authentication failed'));
      }
    });

    adminNs.on('connection', (socket) => {
      console.log(`[WS ADMIN] Admin ${socket.username} connected`);

      socket.join('admin-room');

      // Real-time metrics
      socket.on('subscribe_metrics', () => {
        const interval = setInterval(async () => {
          const metrics = await this.getRealtimeMetrics();
          socket.emit('metrics_update', metrics);
        }, 5000); // Every 5 seconds

        socket.on('disconnect', () => {
          clearInterval(interval);
        });
      });

      // Broadcast message to all users
      socket.on('broadcast_announcement', (data) => {
        const { message, type } = data;

        this.io.emit('announcement', {
          message,
          type,
          timestamp: Date.now()
        });

        console.log(`[ADMIN] Broadcast sent: ${message}`);
      });
    });
  }

  /**
   * User online/offline status management
   */
  async setUserOnline(userId, socketId) {
    if (!redis || !redis.isReady) return;

    const key = `online:${userId}`;

    try {
      // Add socket to set (user can have multiple connections)
      await redis.sAdd(key, socketId);
      await redis.expire(key, 3600); // 1 hour expiration

      // Set global online status
      await redis.setEx(`user:${userId}:online`, 3600, '1');
    } catch (error) {
      console.error('[SET USER ONLINE ERROR]', error);
    }
  }

  async setUserOffline(userId, socketId) {
    if (!redis || !redis.isReady) return;

    const key = `online:${userId}`;

    try {
      // Remove socket from set
      await redis.sRem(key, socketId);

      // Check if user still has other connections
      const connections = await redis.sCard(key);

      if (connections === 0) {
        // User is completely offline
        await redis.del(`user:${userId}:online`);
        await redis.setEx(`user:${userId}:last_seen`, 86400, Date.now().toString()); // 24 hours
      }
    } catch (error) {
      console.error('[SET USER OFFLINE ERROR]', error);
    }
  }

  async isUserOnline(userId) {
    if (!redis || !redis.isReady) return false;

    try {
      const online = await redis.get(`user:${userId}:online`);
      return online === '1';
    } catch (error) {
      console.error('[IS USER ONLINE ERROR]', error);
      return false;
    }
  }

  /**
   * Broadcast online status to followers
   */
  async broadcastOnlineStatus(userId, isOnline) {
    try {
      const shard = getShardForUser(userId);
      // Get followers
      const result = await pgPool.query(
        `SELECT follower_id FROM subscriptions_shard_${shard} WHERE following_id = $1`,
        [userId]
      );

      // Notify each follower
      for (const row of result.rows) {
        this.io.to(`user:${row.follower_id}`).emit('user_status_changed', {
          userId,
          isOnline,
          timestamp: Date.now()
        });
      }
    } catch (error) {
      console.error('[BROADCAST ONLINE STATUS ERROR]', error);
    }
  }

  /**
   * Send notification to user
   */
  async sendNotification(userId, notification) {
    // Check if user is online
    const isOnline = await this.isUserOnline(userId);

    if (isOnline) {
      // Send via WebSocket
      this.io.of('/notifications')
        .to(`notifications:${userId}`)
        .emit('notification', notification);
    } else {
      // Queue for push notification
      await this.queuePushNotification(userId, notification);
    }
  }

  /**
   * Broadcast new post to followers
   */
  async broadcastNewPost(userId, post) {
    this.io.of('/feed')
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
  async broadcastPostUpdate(postId, updateType, data) {
    this.io.of('/feed')
      .to(`post:${postId}`)
      .emit('post_update', {
        postId,
        type: updateType,
        data,
        timestamp: Date.now()
      });
  }

  /**
   * Verify chat membership
   */
  async verifyChatMembership(userId, chatId) {
    try {
      const shard = getShardForUser(userId);
      const result = await pgPool.query(
        `SELECT 1 FROM messages_shard_${shard} WHERE chat_id = $1 AND (sender_id = $2 OR receiver_id = $2) LIMIT 1`,
        [chatId, userId]
      );

      return result.rows.length > 0;
    } catch (error) {
      console.error('[VERIFY CHAT MEMBERSHIP ERROR]', error);
      return false;
    }
  }

  /**
   * Send push notification to offline users
   */
  async sendPushNotification(chatId, senderId, content) {
    try {
      const shard = getShardForUser(senderId);
      // Get chat participants
      const result = await pgPool.query(
        `SELECT DISTINCT receiver_id FROM messages_shard_${shard} WHERE chat_id = $1 AND sender_id != $2`,
        [chatId, senderId]
      );

      for (const row of result.rows) {
        const isOnline = await this.isUserOnline(row.receiver_id);

        if (!isOnline) {
          // Queue push notification
          await this.queuePushNotification(row.receiver_id, {
            type: 'message',
            chatId,
            senderId,
            content: content.substring(0, 100)
          });
        }
      }
    } catch (error) {
      console.error('[SEND PUSH NOTIFICATION ERROR]', error);
    }
  }

  /**
   * Queue push notification (для mobile apps)
   */
  async queuePushNotification(userId, notification) {
    try {
      // TODO: Integrate with BullMQ notification queue when available
      // For now, log the notification
      console.log('[PUSH NOTIFICATION]', { userId, notification });
      
      // Store in Redis for later processing
      if (redis && redis.isReady) {
        await redis.lPush('notifications:push', JSON.stringify({
          userId,
          notification,
          timestamp: Date.now()
        }));
      }
    } catch (error) {
      console.error('[QUEUE PUSH NOTIFICATION ERROR]', error);
    }
  }

  /**
   * Get real-time metrics для admin dashboard
   */
  async getRealtimeMetrics() {
    try {
      const connectedClients = await this.io.of('/').fetchSockets();

      let onlineUsers = 0;
      if (redis && redis.isReady) {
        const keys = await redis.keys('user:*:online');
        onlineUsers = keys.length;
      }

      return {
        connectedUsers: connectedClients.length,
        onlineUsers,
        messagesPerSecond: await this.getMessagesPerSecond(),
        serverUptime: process.uptime(),
        memoryUsage: process.memoryUsage(),
        timestamp: Date.now()
      };
    } catch (error) {
      console.error('[GET REALTIME METRICS ERROR]', error);
      return {
        connectedUsers: 0,
        onlineUsers: 0,
        messagesPerSecond: 0,
        serverUptime: process.uptime(),
        memoryUsage: process.memoryUsage(),
        timestamp: Date.now()
      };
    }
  }

  async getMessagesPerSecond() {
    if (!redis || !redis.isReady) return 0;

    try {
      const key = 'metrics:messages:count';
      const count = await redis.get(key) || '0';
      return parseInt(count);
    } catch (error) {
      console.error('[GET MESSAGES PER SECOND ERROR]', error);
      return 0;
    }
  }

  /**
   * Setup monitoring
   */
  setupMonitoring() {
    // Track connections
    this.io.on('connection', () => {
      if (redis && redis.isReady) {
        redis.incr('metrics:connections:total').catch(() => {});
      }
    });

    // Track messages
    this.io.of('/chat').on('connection', (socket) => {
      socket.on('send_message', () => {
        if (redis && redis.isReady) {
          redis.incr('metrics:messages:count').catch(() => {});
          redis.expire('metrics:messages:count', 1).catch(() => {}); // Reset every second
        }
      });
    });

    // Log stats every minute
    setInterval(async () => {
      const stats = await this.getRealtimeMetrics();
      console.log('[WS STATS]', JSON.stringify(stats, null, 2));
    }, 60000);
  }

  /**
   * Graceful shutdown
   */
  setupShutdown() {
    const shutdown = async () => {
      console.log('[WS] Shutting down gracefully...');

      // Notify all clients
      this.io.emit('server_shutdown', {
        message: 'Server is restarting, please reconnect in a moment',
        reconnectDelay: 5000
      });

      // Wait for clients to disconnect
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Close all connections
      this.io.close(() => {
        console.log('[WS] All connections closed');
        process.exit(0);
      });
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  }

  /**
   * Get IO instance
   */
  getIO() {
    return this.io;
  }
}

export default WebSocketServer;

