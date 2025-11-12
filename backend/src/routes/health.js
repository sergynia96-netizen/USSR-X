// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - Health Check Endpoints                                ║
// ║              /health, /ready, /live для Kubernetes probes                  ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import express from 'express';
import { pgPool } from '../config/database.js';
import { redis } from '../services/redis.js';
import { getSocketIOServer } from '../websocket/index.js';

const router = express.Router();

/**
 * Health check endpoint для load balancer
 */
router.get('/health', async (req, res) => {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    checks: {}
  };

  let isHealthy = true;

  // Check PostgreSQL
  try {
    await pgPool.query('SELECT 1');
    health.checks.postgres = { status: 'ok' };
  } catch (error) {
    health.checks.postgres = { status: 'error', message: error.message };
    isHealthy = false;
  }

  // Check Redis
  try {
    if (redis && redis.isReady) {
      await redis.ping();
      health.checks.redis = { status: 'ok' };
    } else {
      health.checks.redis = { status: 'error', message: 'Redis not connected' };
      isHealthy = false;
    }
  } catch (error) {
    health.checks.redis = { status: 'error', message: error.message };
    isHealthy = false;
  }

  // Check WebSocket
  try {
    const io = getSocketIOServer();
    const sockets = await io.of('/').fetchSockets();
    health.checks.websocket = { 
      status: 'ok', 
      connections: sockets.length 
    };
  } catch (error) {
    health.checks.websocket = { status: 'error', message: error.message };
    // WebSocket failure is not critical
  }

  // Check memory
  const memUsage = process.memoryUsage();
  const memUsageGB = memUsage.heapUsed / 1024 / 1024 / 1024;

  if (memUsageGB > 1.5) {
    health.checks.memory = { status: 'warning', used: `${memUsageGB.toFixed(2)}GB` };
  } else {
    health.checks.memory = { status: 'ok', used: `${memUsageGB.toFixed(2)}GB` };
  }

  health.status = isHealthy ? 'ok' : 'degraded';

  res.status(isHealthy ? 200 : 503).json(health);
});

/**
 * Readiness check (готовность принимать трафик)
 */
router.get('/ready', async (req, res) => {
  // Check all dependencies are ready
  const checks = [];

  // PostgreSQL
  checks.push(
    pgPool.query('SELECT 1')
      .then(() => true)
      .catch(() => false)
  );

  // Redis
  if (redis && redis.isReady) {
    checks.push(
      redis.ping()
        .then(() => true)
        .catch(() => false)
    );
  } else {
    checks.push(Promise.resolve(false));
  }

  const results = await Promise.all(checks);
  const isReady = results.every(r => r === true);

  res.status(isReady ? 200 : 503).json({
    ready: isReady,
    timestamp: new Date().toISOString(),
    checks: {
      postgres: results[0],
      redis: results[1] || false
    }
  });
});

/**
 * Liveness check (процесс жив)
 */
router.get('/live', (req, res) => {
  res.status(200).json({
    alive: true,
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

export default router;
