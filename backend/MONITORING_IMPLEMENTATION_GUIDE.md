# USSR X - Monitoring & Observability Implementation Guide

## Обзор

Production-grade мониторинг и observability stack с Prometheus, Grafana, ELK и OpenTelemetry.

## Компоненты

### 1. Prometheus Metrics

**Файлы:**
- `backend/src/services/metrics.js` - Определение метрик
- `backend/src/middleware/metrics.js` - Middleware для сбора HTTP метрик
- `prometheus/prometheus.yml` - Конфигурация Prometheus
- `prometheus/alerts/backend.yml` - Alerting rules

**Метрики:**
- HTTP requests (duration, total, in-flight)
- Database queries (duration, total, pool size)
- Cache operations (hits, misses)
- WebSocket connections и messages
- Business metrics (users, posts, revenue)
- System metrics (memory, CPU)

**Использование:**
```javascript
import { httpRequestDuration, businessMetrics } from './services/metrics.js';

// Record custom metric
businessMetrics.postsCreated.inc();
```

### 2. Health Check Endpoints

**Файлы:**
- `backend/src/routes/health.js`

**Endpoints:**
- `GET /health` - Comprehensive health check
- `GET /ready` - Readiness probe (Kubernetes)
- `GET /live` - Liveness probe (Kubernetes)

**Использование:**
```bash
# Health check
curl http://localhost:3000/health

# Readiness
curl http://localhost:3000/ready

# Liveness
curl http://localhost:3000/live
```

### 3. Structured Logging

**Файлы:**
- `backend/src/utils/logger.js`

**Features:**
- Winston logger с daily rotation
- Elasticsearch transport (production)
- Structured JSON logs
- Error tracking
- Security event logging
- Business event logging

**Использование:**
```javascript
import { log } from './utils/logger.js';

log.info('User logged in', { userId: '123' });
log.error('Database error', error, { query: 'SELECT * FROM users' });
log.security('Failed login attempt', { username: 'user', ip: '1.2.3.4' });
log.business('Post created', { postId: '456', userId: '123' });
```

### 4. Prometheus Configuration

**Scrape Targets:**
- Backend servers (3 instances)
- PostgreSQL exporter
- Redis exporter
- Node exporter
- Nginx exporter
- MongoDB exporter

**Alerting Rules:**
- High error rate (>5%)
- High response time (p95 >1s)
- Service down
- High memory usage (>1.5GB)
- Database pool exhausted
- Low cache hit rate (<70%)
- Frequent rate limit exceeded
- WebSocket connections spike

### 5. Grafana Dashboards

**Panels:**
1. Request Rate (req/s)
2. Response Time (p50, p95, p99)
3. Error Rate (4xx, 5xx)
4. Cache Hit Rate
5. Database Query Duration
6. WebSocket Connections
7. Active Users
8. Posts Created

**Dashboard JSON:** См. `grafana/dashboards/backend.json`

## Deployment

### Docker Compose

```bash
docker-compose -f docker-compose.monitoring.yml up -d
```

**Services:**
- Prometheus: http://localhost:9090
- Grafana: http://localhost:3001
- Alertmanager: http://localhost:9093
- Elasticsearch: http://localhost:9200
- Kibana: http://localhost:5601
- Jaeger: http://localhost:16686

### Kubernetes

```yaml
# Health check probes
livenessProbe:
  httpGet:
    path: /live
    port: 3000
  initialDelaySeconds: 30
  periodSeconds: 10

readinessProbe:
  httpGet:
    path: /ready
    port: 3000
  initialDelaySeconds: 5
  periodSeconds: 5
```

## Monitoring Best Practices

1. **Metrics Collection**
   - Scrape interval: 15s
   - Retention: 30 days
   - Alert evaluation: 30s

2. **Logging**
   - Daily rotation
   - 30 days retention
   - Elasticsearch indexing

3. **Alerting**
   - Critical alerts: Immediate notification
   - Warning alerts: Daily summary
   - Alert grouping: By severity

4. **Dashboards**
   - Real-time metrics
   - Historical trends
   - Business KPIs

## Troubleshooting

### Prometheus не собирает метрики

**Решение:**
- Проверьте доступность `/metrics` endpoint
- Проверьте network connectivity
- Проверьте scrape configuration

### Grafana не показывает данные

**Решение:**
- Проверьте Prometheus datasource
- Проверьте query syntax
- Проверьте time range

### Логи не попадают в Elasticsearch

**Решение:**
- Проверьте Elasticsearch connection
- Проверьте index template
- Проверьте log format

## Дополнительные ресурсы

- [Prometheus Documentation](https://prometheus.io/docs/)
- [Grafana Documentation](https://grafana.com/docs/)
- [ELK Stack Guide](https://www.elastic.co/guide/)

