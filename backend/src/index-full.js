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
import activityPubRoutes from './routes/activitypub.js';
import { setupWebSocket } from './services/websocket.js';
import { setupWebSocketWithRedis } from './services/redis-websocket.js';
// import { setupRedisSubscribers } from './services/redis-pubsub.js'; // ВРЕМЕННО ОТКЛЮЧЕНО
import { cleanupOfflineUsers } from './services/redis-online-status.js';
import { cleanupTrendingData } from './services/redis-trending.js';
import { cleanupExpiredSessions } from './services/redis-sessions.js';
import { initializeCache } from './utils/cache.js';
import { config } from './config/environment.js';
import { redis } from './services/redis.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const httpServer = createServer(app);

// === НАСТРОЙКА SOCKET.IO (МАКСИМАЛЬНО НАДЕЖНАЯ) ===
const io = new SocketIO(httpServer, {
  cors: {
    origin: [
      "http://localhost:5173",
      "http://127.0.0.1:5173",
      "http://localhost:3000"
    ],
    methods: ["GET", "POST"],
    credentials: true,
  },
  transports: ['polling', 'websocket'],
  pingTimeout: 60000,
  allowEIO3: true
});

io.engine.on("connection_error", (err) => {
  console.log("⚠️ Socket.IO Connection Error:", err.req.url, err.code, err.message);
});
// ==================================================

const PORT = config.PORT || 3000;

const publicPath = path.join(__dirname, '../public');
console.log('📁 Static files path:', publicPath);
app.use(express.static(publicPath));

app.get('/', (req, res) => {
  const indexPath = path.join(__dirname, '../public/index.html');
  res.sendFile(indexPath, (err) => {
    if (err) {
      res.status(404).json({ success: false, error: 'Landing page not found' });
    }
  });
});

setupRequestPipeline(app);
setupRoutes(app);

if (config.ACTIVITYPUB_ENABLED && activityPubRoutes) {
  app.use(activityPubRoutes);
  console.log('✅ ActivityPub federation routes enabled');
} else {
  console.warn('⚠️ ActivityPub federation disabled');
}

setupWebSocket(io);
app.locals.io = io;

try {
  const { setIO } = await import('./services/notifications.js');
  setIO(io);
} catch (err) {
  console.warn('⚠️ Не удалось установить io для notifications:', err.message);
}

async function startServer() {
  try {
    await connectDatabases();
    console.log('✅ All databases connected');

    const cache = initializeCache(redis);
    app.locals.cache = cache;
    console.log('✅ Cache initialized');

    try {
      setupWebSocketWithRedis(io);
      console.log('✅ Redis WebSocket adapter configured');
    } catch (error) {
      console.warn('⚠️ Redis WebSocket adapter setup failed:', error.message);
    }

    // --- ВРЕМЕННО ОТКЛЮЧАЕМ REDIS PUBSUB ЧТОБЫ ИЗБЕЖАТЬ КРАША ---
    /*
    try {
      await setupRedisSubscribers({
        'channel:post:liked': (event) => console.log('📌 Post liked event:', event),
        'channel:post:commented': (event) => console.log('💬 Post commented event:', event),
        'channel:user:online': (event) => console.log('🟢 User online event:', event),
        'channel:user:offline': (event) => console.log('🔴 User offline event:', event),
      });
      console.log('✅ Redis Pub/Sub subscribers configured');
    } catch (error) {
      console.warn('⚠️ Redis Pub/Sub setup failed:', error.message);
    }
    */
   console.log('⚠️ Redis Pub/Sub subscribers TEMPORARILY DISABLED');
   // ------------------------------------------------------------

    setInterval(async () => {
      try {
        await cleanupOfflineUsers();
        await cleanupTrendingData(10);
        await cleanupExpiredSessions();
      } catch (error) {
        console.error('❌ Cleanup error:', error);
      }
    }, 3600000);

    httpServer.listen(PORT, '0.0.0.0', () => {
      console.log(`
╔════════════════════════════════════════╗
║     🚀 USSR X Backend Started 🚀      ║
╠════════════════════════════════════════╣
║ 📍 API:      http://localhost:${PORT}     ║
║ 🔌 WebSocket: ws://localhost:${PORT}     ║
║ 💚 Health:   http://localhost:${PORT}/health ║
║ 🌍 Environment: ${(config.NODE_ENV || 'development').padEnd(11)} ║
╚════════════════════════════════════════╝
      `);
    });

    const shutdown = async (signal) => {
      console.log(`\n${signal} received, shutting down gracefully...`);
      httpServer.close(async () => {
        console.log('HTTP server closed');
        await disconnectDatabases();
        console.log('✅ Graceful shutdown complete');
        process.exit(0);
      });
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