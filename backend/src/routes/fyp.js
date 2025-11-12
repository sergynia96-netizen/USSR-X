// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              FYP API ROUTES                                                 ║
// ║              API для персональной ленты (For You Page)                    ║
// ╚════════════════════════════════════════════════════════════════════════════╝

// Русский: API маршруты для FYP алгоритма
import express from 'express';
import { pgPool, mongoClient } from '../config/database.js';
import { redis } from '../services/redis.js';
import { createFYPService } from '../services/fyp/index.ts';
import { setupFeedUpdatesPubSub } from '../services/fyp/feedUpdates.ts';
import { authenticateJWT as authenticate } from '../middleware/auth.js';

const router = express.Router();

// Initialize FYP service
let fypService;
let initialized = false;

async function initializeFYPService(app) {
  if (!initialized) {
    fypService = createFYPService(pgPool, redis, mongoClient);
    
    // Setup real-time feed updates (if WebSocket is available from app.locals)
    if (app?.locals?.io) {
      setupFeedUpdatesPubSub(app.locals.io, redis);
    }
    
    initialized = true;
  }
}

// Initialize on first request
router.use(async (req, res, next) => {
  try {
    await initializeFYPService(req.app);
    req.fypService = fypService;
    next();
  } catch (error) {
    console.error('[FYP] Initialization error:', error);
    next(error);
  }
});

/**
 * GET /api/fyp
 * Получить персонализированную ленту (простая версия)
 */
router.get('/', authenticate, async (req, res) => {
  try {
    const userId = req.user.id || req.user.userId;
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 50);

    const { generateFYP } = await import('../services/fyp-simple.js');
    const posts = await generateFYP(userId, page, limit);

    res.json({
      success: true,
      posts,
      pagination: {
        page,
        limit,
        hasMore: posts.length === limit
      }
    });
  } catch (error) {
    console.error('❌ Ошибка FYP:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка генерации ленты'
    });
  }
});

/**
 * GET /api/fyp/feed
 * Русский: Получить персональную ленту для пользователя
 * English: Get personalized feed for user
 * 
 * Query Parameters:
 * - limit: number (default: 20, max: 50)
 * - experiment: string (optional, experiment name for A/B testing)
 * 
 * Response:
 * {
 *   success: true,
 *   data: {
 *     posts: RankedPost[],
 *     experiment?: { variant: 'control' | 'treatment', name: string }
 *   }
 * }
 */
router.get('/feed', authenticate, async (req, res) => {
  try {
    const userId = req.user.id;
    const limit = Math.min(parseInt(req.query.limit || '20', 10), 50);
    const experimentName = req.query.experiment;

    const result = await req.fypService.getFeed(userId, limit, experimentName);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('[GET /fyp/feed] Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate feed',
      message: error.message,
    });
  }
});

/**
 * POST /api/fyp/interaction
 * Русский: Записать взаимодействие пользователя для ML обучения
 * English: Record user interaction for ML training
 * 
 * Body:
 * {
 *   postId: string,
 *   didLike?: boolean,
 *   didComment?: boolean,
 *   didShare?: boolean,
 *   dwellTime?: number (seconds),
 *   wasReported?: boolean
 * }
 */
router.post('/interaction', authenticate, async (req, res) => {
  try {
    const userId = req.user.id;
    const { postId, didLike, didComment, didShare, dwellTime, wasReported } = req.body;

    if (!postId) {
      return res.status(400).json({
        success: false,
        error: 'postId is required',
      });
    }

    await req.fypService.recordInteraction(userId, postId, {
      didLike,
      didComment,
      didShare,
      dwellTime,
      wasReported,
    });

    res.json({
      success: true,
      message: 'Interaction recorded',
    });
  } catch (error) {
    console.error('[POST /fyp/interaction] Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to record interaction',
      message: error.message,
    });
  }
});

/**
 * POST /api/fyp/metric
 * Русский: Записать метрику для A/B тестирования
 * English: Record metric for A/B testing
 * 
 * Body:
 * {
 *   experimentName: string,
 *   metricName: string,
 *   value: number
 * }
 */
router.post('/metric', authenticate, async (req, res) => {
  try {
    const userId = req.user.id;
    const { experimentName, metricName, value } = req.body;

    if (!experimentName || !metricName || value === undefined) {
      return res.status(400).json({
        success: false,
        error: 'experimentName, metricName, and value are required',
      });
    }

    await req.fypService.recordMetric(userId, experimentName, metricName, value);

    res.json({
      success: true,
      message: 'Metric recorded',
    });
  } catch (error) {
    console.error('[POST /fyp/metric] Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to record metric',
      message: error.message,
    });
  }
});

export default router;

