// Русский: Production-Ready Unified Backend для масштабирования до 1B+ users
// Архитектура: API + WebSocket + Circuit Breaker + Multi-Layer Cache + Sharding

import express from 'express';
import { createServer } from 'http';
import { Server as SocketIO } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Database connections
import { connectDatabases, disconnectDatabases, pgPool, redisClient } from './config/database.js';
import { config } from './config/environment.js';

// Utilities
import { circuitBreakers, withCircuitBreaker } from './utils/circuitBreaker.js';
import { initializeRateLimiter } from './utils/rateLimiter.js';
import { initializeCache } from './utils/cache.js';
import { metricsMiddleware, metricsHandler, wsConnections } from './utils/metrics.js';

// Routes and services
import { setupRoutes } from './routes/index.js';
import { setupWebSocket } from './services/websocket.js';
import { setupNotifications } from './websocket/notifications.js';
import { errorHandler } from './middleware/errorHandler.js';

dotenv.config();

// ============ ES MODULE HELPERS ============

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ============ APP SETUP ============

const app = express();
const httpServer = createServer(app);

// ============ WEBSOCKET SETUP ============

const io = new SocketIO(httpServer, {
  cors: {
    origin: config.FRONTEND_URL,
    methods: ['GET', 'POST'],
    credentials: true,
  },
  transports: ['websocket', 'polling'],
  maxHttpBufferSize: config.websocket.maxBufferSize,
  pingInterval: config.websocket.pingInterval,
  pingTimeout: config.websocket.pingTimeout,
});

const PORT = config.PORT || 3000;

// ============ SECURITY MIDDLEWARE ============

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
}));

app.use(cors({
  origin: config.security.corsOrigins,
  credentials: config.security.corsCredentials,
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['X-RateLimit-Remaining', 'X-RateLimit-Reset'],
  maxAge: 86400,
}));

// ============ PERFORMANCE MIDDLEWARE ============

app.use(compression({
  level: config.performance.compressionLevel,
  threshold: config.performance.compressionThreshold,
  filter: (req, res) => {
    if (req.headers['x-no-compression']) {
      return false;
    }
    return compression.filter(req, res);
  },
}));

// ============ LOGGING MIDDLEWARE ============

app.use(morgan('combined', {
  skip: (req) => req.path === '/health' || req.path === '/metrics',
}));

// ============ BODY PARSER ============

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// ============ STATIC FILES ============

// Русский: Раздача статических файлов (landing page)
const publicPath = path.join(__dirname, '../public');
console.log('📁 Static files path:', publicPath);
app.use(express.static(publicPath));

// ============ REQUEST TRACKING ============

app.use((req, res, next) => {
  req.id = crypto.randomUUID();
  req.startTime = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - req.startTime;
    if (config.logging.level === 'debug') {
      console.log(`[${req.id}] ${req.method} ${req.path} - ${res.statusCode} (${duration}ms)`);
    }
  });
  
  next();
});

// ============ METRICS MIDDLEWARE ============

if (config.features.metrics) {
  app.use(metricsMiddleware());
}

// ============ HEALTH CHECKS ============

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    memory: {
      used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
      total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
    },
    version: '2.1.0',
  });
});

app.get('/health/db', async (req, res) => {
  const health = {
    status: 'ok',
    databases: {},
  };

  try {
    // PostgreSQL
    try {
      await withCircuitBreaker('postgres', async () => {
        const result = await pgPool.query('SELECT NOW()');
        health.databases.postgres = {
          status: 'connected',
          timestamp: result.rows[0].now,
        };
      });
    } catch (err) {
      health.databases.postgres = {
        status: 'error',
        error: err.message,
        circuitBreaker: circuitBreakers.postgres.getState(),
      };
      health.status = 'degraded';
    }

    // Redis
    try {
      await withCircuitBreaker('redis', async () => {
        await redisClient.ping();
        health.databases.redis = { status: 'connected' };
      });
    } catch (err) {
      health.databases.redis = {
        status: 'error',
        error: err.message,
        circuitBreaker: circuitBreakers.redis.getState(),
      };
      health.status = 'degraded';
    }

    res.status(health.status === 'ok' ? 200 : 503).json(health);
  } catch (err) {
    res.status(500).json({
      status: 'error',
      error: err.message,
    });
  }
});

app.get('/health/circuit-breakers', (req, res) => {
  const states = {};
  for (const [name, breaker] of Object.entries(circuitBreakers)) {
    states[name] = breaker.getState();
  }
  res.json({
    circuitBreakers: states,
    timestamp: new Date().toISOString(),
  });
});

if (config.features.metrics) {
  app.get('/metrics', metricsHandler);
}

// ============ INITIALIZE SERVICES ============

let rateLimiter;
let cache;

async function initializeServices() {
  // Connect to databases
  await connectDatabases();
  console.log('✅ All databases connected');

  // Initialize rate limiter
  if (config.features.rateLimiting) {
    rateLimiter = initializeRateLimiter(redisClient);
  }
  
  // Initialize multi-layer cache
  if (config.features.caching) {
    cache = initializeCache(redisClient);
  }

  // Attach to app for use in routes
  app.locals.rateLimiter = rateLimiter;
  app.locals.cache = cache;
  app.locals.circuitBreakers = circuitBreakers;
}

// ============ ROUTES ============

// Русский: Главная страница (landing page)
app.get('/', (req, res) => {
  const indexPath = path.join(__dirname, '../public/index.html');
  console.log('🏠 Home route called! Path:', indexPath);
  res.sendFile(indexPath, (err) => {
    if (err) {
      console.log('❌ Error sending file:', err.message);
      res.status(404).json({
        success: false,
        error: 'Landing page not found',
        message: 'Create public/index.html file',
      });
    } else {
      console.log('✅ File sent successfully');
    }
  });
});

// Rate limiting middleware (applied to /api routes)
if (config.features.rateLimiting) {
  app.use('/api/', (req, res, next) => {
    if (rateLimiter && req.user) {
      return rateLimiter.middleware()(req, res, next);
    }
    next();
  });
}

// Setup API routes
setupRoutes(app);

// ============ 404 HANDLER ============

// Русский: Обработчик несуществующих маршрутов (должен быть последним!)
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    path: req.path,
  });
});

// ============ ERROR HANDLER ============

app.use(errorHandler);

// ============ WEBSOCKET ============

setupWebSocket(io);

// Русский: Setup advanced notifications
setupNotifications(io);

// Русский: Сохраняем io в app.locals для доступа из роутов
app.locals.io = io;

// Track WebSocket connections for metrics
if (config.features.metrics) {
  io.on('connection', (socket) => {
    wsConnections.inc();
    socket.on('disconnect', () => {
      wsConnections.dec();
    });
  });
}

// ============ SERVER START ============

async function startServer() {
  try {
    // Initialize all services
    await initializeServices();

    // Start HTTP server
    httpServer.listen(PORT, '0.0.0.0', () => {
      console.log(`
╔════════════════════════════════════════════════════╗
║     🚀 USSR X Production Backend Started 🚀       ║
╠════════════════════════════════════════════════════╣
║ 📍 API:          http://localhost:${PORT}/api          ║
║ 🔌 WebSocket:    ws://localhost:${PORT}               ║
║ 🔔 Notifications: ws://localhost:${PORT}/notifications ║
║ 💚 Health:       http://localhost:${PORT}/health      ║
║ 📊 Metrics:      http://localhost:${PORT}/metrics     ║
║ 🔐 Circuit:      http://localhost:${PORT}/health/circuit-breakers ║
║ 🌍 Environment:  ${config.NODE_ENV.padEnd(11)}          ║
║ 🎯 Target:       1B+ users scalable architecture     ║
╚════════════════════════════════════════════════════╝

✅ Features Enabled:
   - Multi-Layer Caching: ${config.features.caching ? 'ON' : 'OFF'}
   - Circuit Breakers: ${config.features.circuitBreakers ? 'ON' : 'OFF'}
   - Rate Limiting: ${config.features.rateLimiting ? 'ON' : 'OFF'}
   - Database Sharding: ${config.features.sharding ? 'ON' : 'OFF'} (${config.sharding.count} shards)
   - Prometheus Metrics: ${config.features.metrics ? 'ON' : 'OFF'}
   - Connection Pooling: ${config.database.postgres.poolSize} max connections
   - WebSocket Notifications: ON

📚 Advanced API Endpoints:
   - GET  /api/posts (pagination, sorting, search)
   - POST /api/posts/bulk (bulk insert up to 1000)
   - GET  /api/posts/trending (trending by period)
   - GET  /api/search/posts (full-text search)
   - GET  /api/posts/export (CSV/JSON export)
   - GET  /api/users/:id/recommendations (ML-based)
   - GET  /api/analytics/dashboard (real-time stats)

⚡ Performance Targets:
   - API Latency: <100ms p99
   - Search Latency: <200ms p99
   - WebSocket Latency: <50ms
   - Cache Hit Rate: >80%
   - Throughput: 100K req/sec capacity
   - Uptime: 99.99%
      `);
    });

    // Graceful shutdown handler
    const shutdown = async (signal) => {
      console.log(`\n${signal} received, shutting down gracefully...`);
      
      httpServer.close(async () => {
        console.log('✅ HTTP server closed');
        
        io.close(() => {
          console.log('✅ WebSocket server closed');
        });
        
        await disconnectDatabases();
        
        console.log('✅ Graceful shutdown complete');
        process.exit(0);
      });

      setTimeout(() => {
        console.error('❌ Forced shutdown after 30s timeout');
        process.exit(1);
      }, 30000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('uncaughtException', (err) => {
      console.error('❌ Uncaught Exception:', err);
      shutdown('uncaughtException');
    });
    process.on('unhandledRejection', (reason, promise) => {
      console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

export { app, httpServer, io };

