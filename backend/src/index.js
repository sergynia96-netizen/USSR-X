// Русский: Унифицированная точка входа USSR X Backend (API + WebSocket)
import express from 'express';
import { createServer } from 'http';
import { Server as SocketIO } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import { connectDatabases, disconnectDatabases } from './config/database.js';
import { setupMiddleware } from './middleware/index.js';
import { setupRequestPipeline } from './middleware/pipeline.js';
import { setupRoutes } from './routes/index.js';
import { setupWebSocket } from './services/websocket.js';
import { setupWebSocketWithRedis } from './services/redis-websocket.js';
import { setupRedisSubscribers } from './services/redis-pubsub.js';
import { cleanupOfflineUsers } from './services/redis-online-status.js';
import { cleanupTrendingData } from './services/redis-trending.js';
import { cleanupExpiredSessions } from './services/redis-sessions.js';
import { initializeCache } from './utils/cache.js';
// Note: errorHandler is included in setupRequestPipeline
import { config } from './config/environment.js';
import { redis } from './services/redis.js';

dotenv.config();

// ES Module helpers
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const httpServer = createServer(app);
const io = new SocketIO(httpServer, {
  cors: {
    origin: config.FRONTEND_URL,
    methods: ['GET', 'POST'],
    credentials: true,
  },
  transports: ['websocket', 'polling'],
});

const PORT = config.PORT;

// Static files (landing page) - Serve BEFORE API Gateway pipeline
const publicPath = path.join(__dirname, '../public');
console.log('📁 Static files path:', publicPath);
app.use(express.static(publicPath));

// Home route (landing page) - BEFORE API Gateway
app.get('/', (req, res) => {
  const indexPath = path.join(__dirname, '../public/index.html');
  res.sendFile(indexPath, (err) => {
    if (err) {
      res.status(404).json({
        success: false,
        error: 'Landing page not found',
      });
    }
  });
});

// API Gateway Pipeline - Unified request routing, auth, rate limiting
// Includes: Request ID, Security (Helmet), CORS, Compression, Logging, Body parsing,
//          Rate limiting (Redis), JWT Auth, Validation, Response formatting
// NOTE: Health and metrics endpoints skip some middleware
setupRequestPipeline(app);


// Setup API routes
setupRoutes(app);

// Setup WebSocket handlers
setupWebSocket(io);

// Русский: Сохраняем io в app.locals для доступа из роутов
app.locals.io = io;

// Global error handler is included in setupRequestPipeline
// This is kept for backward compatibility if needed

// Русский: Запуск сервера
async function startServer() {
  try {
    // Connect to all databases
    await connectDatabases();
    console.log('✅ All databases connected');

    // Initialize cache (multi-layer: local + Redis)
    const cache = initializeCache(redis);
    app.locals.cache = cache;
    console.log('✅ Cache initialized');

    // Setup Redis WebSocket adapter for horizontal scaling
    try {
      setupWebSocketWithRedis(io);
      console.log('✅ Redis WebSocket adapter configured');
    } catch (error) {
      console.warn('⚠️ Redis WebSocket adapter setup failed:', error.message);
    }

    // Setup Redis Pub/Sub subscribers
    try {
      await setupRedisSubscribers({
        'channel:post:liked': (event) => {
          console.log('📌 Post liked event:', event);
        },
        'channel:post:commented': (event) => {
          console.log('💬 Post commented event:', event);
        },
        'channel:user:online': (event) => {
          console.log('🟢 User online event:', event);
        },
        'channel:user:offline': (event) => {
          console.log('🔴 User offline event:', event);
        },
      });
      console.log('✅ Redis Pub/Sub subscribers configured');
    } catch (error) {
      console.warn('⚠️ Redis Pub/Sub setup failed:', error.message);
    }

    // Periodic cleanup tasks (every hour)
    setInterval(async () => {
      try {
        await cleanupOfflineUsers();
        await cleanupTrendingData(10); // Remove trending scores < 10
        await cleanupExpiredSessions();
        console.log('🧹 Periodic cleanup completed');
      } catch (error) {
        console.error('❌ Cleanup error:', error);
      }
    }, 3600000); // 1 hour

    httpServer.listen(PORT, '0.0.0.0', () => {
      console.log(`
╔════════════════════════════════════════╗
║     🚀 USSR X Backend Started 🚀      ║
╠════════════════════════════════════════╣
║ 📍 API:      http://localhost:${PORT}     ║
║ 🔌 WebSocket: ws://localhost:${PORT}     ║
║ 💚 Health:   http://localhost:${PORT}/health ║
║ 🌍 Environment: ${config.NODE_ENV.padEnd(11)} ║
╚════════════════════════════════════════╝
      `);
    });

    // Graceful shutdown
    const shutdown = async (signal) => {
      console.log(`\n${signal} received, shutting down gracefully...`);
      
      // Close HTTP server
      httpServer.close(async () => {
        console.log('HTTP server closed');
        
        // Disconnect databases
        await disconnectDatabases();
        
        console.log('✅ Graceful shutdown complete');
        process.exit(0);
      });

      // Force exit after 10 seconds
      setTimeout(() => {
        console.error('❌ Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

