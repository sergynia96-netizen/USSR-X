// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - Prometheus Metrics Middleware                         ║
// ║              Автоматический сбор HTTP метрик                                ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { httpRequestDuration, httpRequestTotal, httpRequestInFlight } from '../services/metrics.js';

/**
 * Middleware для сбора HTTP метрик Prometheus
 */
export function metricsMiddleware(req, res, next) {
  const start = Date.now();
  const route = req.route?.path || req.path || 'unknown';
  const method = req.method;

  // Увеличиваем счетчик активных запросов
  httpRequestInFlight.inc({ method, route });

  // Перехватываем завершение ответа
  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000;
    const statusCode = res.statusCode.toString();

    // Записываем метрики
    httpRequestDuration.observe({ method, route, status_code: statusCode }, duration);
    httpRequestTotal.inc({ method, route, status_code: statusCode });

    // Уменьшаем счетчик активных запросов
    httpRequestInFlight.dec({ method, route });
  });

  next();
}

/**
 * Metrics endpoint для Prometheus scraping
 */
export async function metricsEndpoint(req, res) {
  try {
    // Update DB connection pool metrics
    const { pgPool } = await import('../config/database.js');
    
    if (pgPool && pgPool.totalCount !== undefined) {
      const { dbConnectionPoolSize } = await import('../services/metrics.js');
      dbConnectionPoolSize.set({ state: 'idle' }, pgPool.idleCount || 0);
      dbConnectionPoolSize.set({ state: 'active' }, (pgPool.totalCount || 0) - (pgPool.idleCount || 0));
    }

    const { register } = await import('../services/metrics.js');
    res.set('Content-Type', register.contentType);
    const metrics = await register.metrics();
    res.end(metrics);
  } catch (error) {
    console.error('[METRICS ENDPOINT ERROR]', error);
    res.status(500).end('# Error generating metrics');
  }
}

