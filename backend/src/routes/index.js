// Русский: Унифицированная настройка маршрутов
import express from 'express';
import postsAdvancedRouter from './posts-advanced.js';
import searchRouter from './search.js';
import exportRouter from './export.js';
import recommendationsRouter from './recommendations.js';
import analyticsRouter from './analytics.js';
import likesRouter from './likes.js';
import fypRouter from './fyp.js';
import authRouter from './auth.js';
import profilesRouter from './profiles.js';
import postsRouter from './posts.js';
import likesRouterSimple from './likes-simple.js';
import commentsRouter from './comments.js';
import mediaRouter from './media.js';
import spacesRouter from './spaces.js';
import notificationsRouter from './notifications.js';
import searchElasticRouter from './search-elastic.js';
import oauthRouter from './oauth.js';
import adminRouter from './admin.js';
import mobileRouter from './mobile.js';
import gamificationRouter from './gamification.js';
import twoFARouter from './2fa.js';
import subscriptionsRouter from './subscriptions.js';

const router = express.Router();

// Русский: Базовые маршруты для тестирования
router.get('/auth/status', (req, res) => {
  res.json({ authenticated: false, message: 'Auth endpoint ready' });
});

router.get('/users', (req, res) => {
  res.json({ users: [], message: 'Users endpoint ready' });
});

// Русский: Настройка всех маршрутов
export function setupRoutes(app) {
  const apiPrefix = '/api';

  // Health check (без /api prefix) с проверкой Redis
  app.get('/health', async (req, res) => {
    try {
      // Redis health check
      let redisStatus = 'unknown';
      let redisLatency = null;
      let redisConnected = false;
      
      try {
        const { redisHealthCheck } = await import('../services/redis.js');
        const redisHealth = await redisHealthCheck();
        redisStatus = redisHealth.status || 'unknown';
        redisLatency = redisHealth.latency || null;
        redisConnected = redisHealth.connected || false;
      } catch (error) {
        redisStatus = 'unhealthy';
        redisConnected = false;
        console.warn('⚠️ Redis health check failed:', error.message);
      }

      const health = {
        status: redisStatus === 'healthy' ? 'ok' : 'degraded',
        timestamp: new Date().toISOString(),
        uptime: Math.floor(process.uptime()),
        environment: process.env.NODE_ENV || 'development',
        services: {
          redis: {
            status: redisStatus,
            latency: redisLatency,
            connected: redisConnected,
          },
        },
      };

      const statusCode = health.status === 'ok' ? 200 : 503;
      res.status(statusCode).json(health);
    } catch (error) {
      res.status(503).json({
        status: 'error',
        error: error.message,
        timestamp: new Date().toISOString(),
      });
    }
  });

  // Metrics endpoint для Prometheus (без /api prefix)
  app.get('/metrics', async (req, res) => {
    try {
      const { metricsHandler } = await import('../utils/metrics.js');
      await metricsHandler(req, res);
    } catch (error) {
      res.status(500).json({
        error: 'Metrics endpoint error',
        message: error.message,
      });
    }
  });

  // Русский: Advanced API routes
  app.use(`${apiPrefix}/auth`, authRouter);
  app.use(`${apiPrefix}/profiles`, profilesRouter);
  app.use(`${apiPrefix}/posts`, postsRouter);
  app.use(`${apiPrefix}/likes`, likesRouterSimple);
  app.use(`${apiPrefix}/comments`, commentsRouter);
  app.use(`${apiPrefix}/media`, mediaRouter);
  app.use(`${apiPrefix}/spaces`, spacesRouter);
  app.use(`${apiPrefix}/notifications`, notificationsRouter);
  app.use(`${apiPrefix}/search`, searchElasticRouter);
  app.use(`${apiPrefix}/oauth`, oauthRouter);
  app.use(`${apiPrefix}/admin`, adminRouter);
  app.use(`${apiPrefix}/mobile`, mobileRouter);
  app.use(`${apiPrefix}/gamification`, gamificationRouter);
  app.use(`${apiPrefix}/2fa`, twoFARouter);
  app.use(`${apiPrefix}/subscriptions`, subscriptionsRouter);
  app.use(apiPrefix, postsAdvancedRouter);
  app.use(apiPrefix, searchRouter);
  app.use(apiPrefix, exportRouter);
  app.use(apiPrefix, recommendationsRouter);
  app.use(apiPrefix, analyticsRouter);
  app.use(apiPrefix, likesRouter);
  app.use(`${apiPrefix}/fyp`, fypRouter);

  // Русский: Base routes
  app.use(apiPrefix, router);
}

