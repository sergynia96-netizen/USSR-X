// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              Admin Routes - Cache Stats и Management                        ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import express from 'express';
import cache from '../services/multi-level-cache.js';
import queryOptimizer from '../services/query-optimizer.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// Admin only middleware (check if user is admin)
const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ success: false, error: 'Admin access required' });
  }
  next();
};

/**
 * GET /admin/cache/stats
 * Cache stats endpoint
 */
router.get('/cache/stats', requireAuth, requireAdmin, async (req, res) => {
  try {
    const stats = cache.getStats();

    // Add Redis info if available
    let redisInfo = null;
    if (cache.l2Cache && cache.l2Cache.isReady) {
      try {
        const info = await cache.l2Cache.info('memory');
        const memoryLine = info.split('\n').find(line => line.startsWith('used_memory_human'));
        redisInfo = {
          memory: memoryLine ? memoryLine.split(':')[1]?.trim() : 'N/A',
          connected: true
        };
      } catch (error) {
        redisInfo = { connected: false, error: error.message };
      }
    }

    res.json({
      success: true,
      ...stats,
      redis: redisInfo
    });
  } catch (error) {
    console.error('[Admin] Cache stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get cache stats'
    });
  }
});

/**
 * POST /admin/cache/clear
 * Clear cache endpoint (admin only)
 */
router.post('/cache/clear', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { pattern } = req.body;

    if (pattern) {
      await cache.invalidatePattern(pattern);
      res.json({ 
        success: true,
        message: `Cleared cache matching ${pattern}` 
      });
    } else {
      // Clear all cache
      if (cache.l2Cache && cache.l2Cache.isReady) {
        await cache.l2Cache.flushdb();
      }
      cache.l1Cache.clear();
      cache.resetStats();
      
      res.json({ 
        success: true,
        message: 'Cleared all cache' 
      });
    }
  } catch (error) {
    console.error('[Admin] Cache clear error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to clear cache'
    });
  }
});

/**
 * GET /admin/queries/stats
 * Query performance statistics
 */
router.get('/queries/stats', requireAuth, requireAdmin, async (req, res) => {
  try {
    const stats = await queryOptimizer.getQueryStats();
    res.json({
      success: true,
      queries: stats
    });
  } catch (error) {
    console.error('[Admin] Query stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get query stats'
    });
  }
});

export default router;
