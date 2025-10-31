# 📊 USSR X - Monitoring Stack (Production-Ready)

**Version**: 1.0.0  
**Stack**: Prometheus 2.48 + Grafana 10.2 + Alertmanager 0.26  
**Status**: ✅ **READY FOR DEPLOYMENT**

---

## 🎯 ЧТО ВКЛЮЧЕНО

- ✅ **Prometheus**: Metrics collection + alerting
- ✅ **Grafana**: 7 dashboards для visualization
- ✅ **Alertmanager**: Alert routing (Slack/PagerDuty/Email)
- ✅ **Docker Compose**: Оркестрация всех сервисов
- ✅ **PowerShell Scripts**: Auto-setup, backup, restore, testing
- ✅ **Alert Rules**: 20+ production-ready alerts
- ✅ **Health Checks**: Автоматический мониторинг здоровья сервисов

---

## 🚀 QUICK START (5 минут)

### Windows PowerShell (Администратор):

```powershell
# 1. Запустите setup script
.\setup-monitoring.ps1

# 2. Дождитесь завершения (автоматически ~1 минута)

# 3. Откройте Grafana
Start-Process "http://localhost:3001"

# Login: admin / ussrx_grafana_admin_2025

# 4. Запустите backend (в новом окне)
cd backend
node src/index-production.js

# 5. Проверьте что все работает
.\test-monitoring.ps1
```

**Done!** Мониторинг работает ✅

---

## 📁 СТРУКТУРА ФАЙЛОВ

```
USSR X/
├── docker-compose-monitoring.yml          # Docker Compose для monitoring stack
├── setup-monitoring.ps1                   # ✅ Автоматическая установка
├── backup-monitoring.ps1                  # ✅ Backup Prometheus + Grafana
├── restore-monitoring.ps1                 # ✅ Restore из backup
├── test-monitoring.ps1                    # ✅ Тестирование всего стека
│
└── backend/
    ├── prometheus/
    │   ├── prometheus.yml                 # ✅ Prometheus configuration
    │   └── alerts.yml                     # ✅ 20+ alert rules
    │
    ├── alertmanager/
    │   └── alertmanager.yml               # ✅ Alert routing config
    │
    └── grafana/
        ├── provisioning/
        │   ├── datasources/
        │   │   └── prometheus.yml         # ✅ Auto-provision Prometheus
        │   └── dashboards/
        │       └── dashboards.yml         # ✅ Auto-provision dashboards
        │
        └── dashboards/                    # ✅ 7 Grafana dashboards (JSON)
            ├── api-performance.json
            ├── database-performance.json
            ├── cache-performance.json
            ├── circuit-breakers.json
            ├── business-metrics.json
            ├── websocket-performance.json
            └── system-overview.json
```

**Total Files**: 17  
**Total Lines**: ~4,000+

---

## 🌐 ACCESS URLs

После запуска доступны:

| Service | URL | Login |
|---------|-----|-------|
| **Prometheus** | http://localhost:9090 | No auth |
| **Grafana** | http://localhost:3001 | admin / ussrx_grafana_admin_2025 |
| **Alertmanager** | http://localhost:9093 | No auth |

---

## 📊 GRAFANA DASHBOARDS (7 штук)

### 1. **API Performance**
- HTTP requests per second
- API latency (p50, p95, p99)
- Error rate %
- Top endpoints by latency
- Request volume by endpoint

### 2. **Database Performance**
- Query duration (p50, p95, p99)
- Active connections
- Connection pool usage %
- Queries per second by operation
- Slow queries (>100ms)

### 3. **Cache Performance**
- Cache hit rate % (Local + Redis)
- Cache size growth
- Cache operations per second
- Hit rate by key prefix

### 4. **Circuit Breakers**
- PostgreSQL circuit breaker state
- Redis circuit breaker state
- MongoDB circuit breaker state
- MinIO circuit breaker state
- Circuit breaker failures
- State timeline

### 5. **Business Metrics**
- User signups per hour
- User logins per minute
- Posts created per minute
- Messages sent per minute
- Active WebSocket connections
- Total users/posts counters

### 6. **WebSocket Performance**
- Active connections
- Messages per second (inbound/outbound)
- Message processing duration
- Messages by event type
- Connection rate

### 7. **System Overview**
- Server uptime
- Memory usage
- CPU usage
- Total requests (24h)
- Error rate
- Database status
- Circuit breaker summary

---

## 🚨 ALERT RULES (20+)

### Critical Alerts → PagerDuty
1. **HighErrorRate** (>1% for 5min)
2. **DatabaseConnectionPoolExhausted** (>80% for 2min)
3. **CircuitBreakerOpen** (1min)
4. **PostgreSQLDown** (1min)
5. **RedisDown** (1min)
6. **VeryHighAPILatency** (p99 >500ms for 3min)

### Warning Alerts → Slack
1. **HighAPILatency** (p99 >200ms for 5min)
2. **SlowDatabaseQueries** (p95 >100ms for 5min)
3. **LowCacheHitRate** (<70% for 10min)
4. **HighMemoryUsage** (>85% for 5min)
5. **HighConnectionCount** (>15 for 5min)
6. **HighCPUUsage** (>80% for 5min)
7. **CircuitBreakerHalfOpen** (3min)

### Info Alerts → Email
1. **HighRateLimitHits** (>100/s for 5min)
2. **SignupDropDetected** (50% decrease for 1h)
3. **CacheSizeGrowing** (1h)
4. **LowMessageDeliveryRate** (<10/s for 15min)

---

## 🔧 CONFIGURATION

### Prometheus
- **Scrape interval**: 15s
- **Evaluation interval**: 15s
- **Retention**: 30 days, max 10GB
- **Scrape targets**: Backend (:3000/metrics)

### Grafana
- **Port**: 3001 (не конфликтует с backend :3000)
- **Admin user**: admin
- **Admin password**: ussrx_grafana_admin_2025 ⚠️ CHANGE IN PRODUCTION
- **Datasources**: Auto-provisioned (Prometheus)
- **Dashboards**: Auto-provisioned (7 dashboards)

### Alertmanager
- **Port**: 9093
- **Routes**: By severity (critical/warning/info)
- **Receivers**: PagerDuty, Slack, Email

---

## 🔗 INTEGRATION GUIDES

### Slack Integration

#### Step 1: Create Slack App
```
1. Go to https://api.slack.com/apps
2. Click "Create New App" → "From scratch"
3. App Name: "USSR X Monitoring"
4. Workspace: Your workspace
```

#### Step 2: Enable Incoming Webhooks
```
1. In app settings: Features → Incoming Webhooks
2. Toggle "Activate Incoming Webhooks" to ON
3. Click "Add New Webhook to Workspace"
4. Select channel (e.g., #ussrx-alerts)
5. Copy webhook URL
```

#### Step 3: Update Alertmanager Config
```yaml
# backend/alertmanager/alertmanager.yml

global:
  slack_api_url: 'https://hooks.slack.com/services/T00000000/B00000000/XXXXXXXXXXXXXXXXXXXX'

receivers:
  - name: 'slack-warnings'
    slack_configs:
      - channel: '#ussrx-warnings'
        # ... rest of config
```

#### Step 4: Create Slack Channels
```
Create these channels in Slack:
- #ussrx-alerts-all (all alerts)
- #ussrx-warnings (warning severity)
- #ussrx-database (database alerts)
- #ussrx-circuit-breakers (circuit breaker alerts)
```

#### Step 5: Test Slack Integration
```powershell
# Restart Alertmanager
docker-compose -f docker-compose-monitoring.yml restart alertmanager

# Trigger test alert (manually)
# In Prometheus UI (http://localhost:9090/alerts), check if alerts are firing
```

---

### PagerDuty Integration

#### Step 1: Create PagerDuty Service
```
1. Go to https://your-domain.pagerduty.com/services
2. Click "New Service"
3. Name: "USSR X Production Backend"
4. Escalation Policy: Select your policy
5. Integration Type: "Use our API directly" → "Events API v2"
6. Click "Create Service"
```

#### Step 2: Get Integration Key
```
1. In service settings: Integrations tab
2. Find "Events API V2"
3. Copy Integration Key (32 character key)
```

#### Step 3: Update Alertmanager Config
```yaml
# backend/alertmanager/alertmanager.yml

receivers:
  - name: 'pagerduty-critical'
    pagerduty_configs:
      - service_key: 'YOUR_32_CHAR_INTEGRATION_KEY_HERE'
        severity: 'critical'
        description: '{{ .CommonAnnotations.summary }}'
```

#### Step 4: Test PagerDuty Integration
```powershell
# Restart Alertmanager
docker-compose -f docker-compose-monitoring.yml restart alertmanager

# Trigger critical alert (simulate database down)
docker-compose stop postgres
# Wait 1 minute, should trigger alert in PagerDuty
docker-compose start postgres
```

---

### Email Integration (Gmail SMTP Example)

#### Step 1: Enable Gmail App Password
```
1. Go to Google Account settings
2. Security → 2-Step Verification (enable if not enabled)
3. Security → App passwords
4. Generate app password for "Mail"
5. Copy 16-character password
```

#### Step 2: Update Alertmanager Config
```yaml
# backend/alertmanager/alertmanager.yml

receivers:
  - name: 'email-info'
    email_configs:
      - to: 'alerts@ussrx.com'
        from: 'monitoring@ussrx.com'
        smarthost: 'smtp.gmail.com:587'
        auth_username: 'your-email@gmail.com'
        auth_password: 'YOUR_16_CHAR_APP_PASSWORD'
        require_tls: true
```

#### Step 3: Test Email
```powershell
# Restart Alertmanager
docker-compose -f docker-compose-monitoring.yml restart alertmanager

# Trigger info alert
# (will need to simulate low signup rate or similar)
```

---

## 🧪 TESTING

### Test 1: Setup Script
```powershell
.\setup-monitoring.ps1
# Expected: All green checkmarks, URLs displayed
```

### Test 2: Comprehensive Test
```powershell
.\test-monitoring.ps1
# Expected: Success rate > 80%
```

### Test 3: Manual Health Checks
```powershell
# Prometheus
Invoke-WebRequest http://localhost:9090/-/healthy

# Grafana
Invoke-WebRequest http://localhost:3001/api/health

# Alertmanager
Invoke-WebRequest http://localhost:9093/-/healthy

# Backend metrics
Invoke-WebRequest http://localhost:3000/metrics
```

### Test 4: Generate Sample Metrics
```powershell
# Make requests to backend to generate metrics
for ($i = 1; $i -le 100; $i++) {
    Invoke-WebRequest http://localhost:3000/health -UseBasicParsing | Out-Null
    Start-Sleep -Milliseconds 100
}

# Check metrics in Prometheus
Start-Process "http://localhost:9090/graph?g0.expr=http_requests_total"
```

---

## 💾 BACKUP & RESTORE

### Backup
```powershell
# Create backup
.\backup-monitoring.ps1

# Create compressed backup
.\backup-monitoring.ps1 -Compress

# Backup saved to: .\backups\monitoring\YYYY-MM-DD_HH-mm-ss\
```

### Restore
```powershell
# Restore from backup
.\restore-monitoring.ps1 -BackupPath ".\backups\monitoring\2025-10-30_12-00-00"

# Restore from zip
.\restore-monitoring.ps1 -BackupPath ".\backups\monitoring\2025-10-30_12-00-00.zip"
```

---

## 🔍 TROUBLESHOOTING

### Issue: Prometheus не может scrape backend
**Solution**:
```powershell
# 1. Проверьте что backend запущен
Invoke-WebRequest http://localhost:3000/metrics

# 2. Проверьте Prometheus targets
Start-Process "http://localhost:9090/targets"

# 3. Проверьте Docker network
docker network inspect ussrx_monitoring_network

# 4. В prometheus.yml замените 'host.docker.internal' на '192.168.65.2' (Docker Desktop IP)
```

### Issue: Grafana не показывает dashboards
**Solution**:
```powershell
# 1. Проверьте что dashboards provisioned
docker-compose -f docker-compose-monitoring.yml logs grafana | Select-String "dashboard"

# 2. Проверьте datasource
# Grafana → Configuration → Data Sources → Prometheus

# 3. Перезапустите Grafana
docker-compose -f docker-compose-monitoring.yml restart grafana
```

### Issue: Alerts не отправляются в Slack
**Solution**:
```powershell
# 1. Проверьте Slack webhook URL
# backend/alertmanager/alertmanager.yml → global.slack_api_url

# 2. Проверьте Alertmanager logs
docker-compose -f docker-compose-monitoring.yml logs alertmanager

# 3. Проверьте Alertmanager UI
Start-Process "http://localhost:9093"

# 4. Trigger test alert manually
# Prometheus → Alerts → Manual trigger
```

---

## 📊 PROMETHEUS QUERIES (Examples)

### API Performance
```promql
# Request rate
sum(rate(http_requests_total[5m]))

# Latency p99
histogram_quantile(0.99, sum(rate(http_request_duration_seconds_bucket[5m])) by (le))

# Error rate
(sum(rate(http_requests_total{status_code=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))) * 100
```

### Database
```promql
# Connection pool usage %
(db_connection_pool_active / db_connection_pool_size) * 100

# Query duration p95
histogram_quantile(0.95, sum(rate(db_query_duration_seconds_bucket[5m])) by (le))

# Slow queries count
sum(rate(db_queries_total{duration=~">0.1"}[5m]))
```

### Cache
```promql
# Hit rate %
(sum(rate(cache_hits_total[5m])) / (sum(rate(cache_hits_total[5m])) + sum(rate(cache_misses_total[5m])))) * 100

# Cache size
cache_size_bytes{cache_layer="redis"}
```

### Circuit Breakers
```promql
# Circuit breaker state (0=CLOSED, 1=HALF_OPEN, 2=OPEN)
circuit_breaker_state

# Failure rate
sum(rate(circuit_breaker_failures_total[5m])) by (service)
```

---

## 🎯 ALERT TUNING

### Adjust Alert Thresholds

Edit `backend/prometheus/alerts.yml`:

```yaml
# Example: Change high latency threshold from 200ms to 150ms
- alert: HighAPILatency
  expr: histogram_quantile(0.99, ...) > 0.15  # Changed from 0.2
  for: 5m
```

### Reload Prometheus Configuration
```powershell
# Option 1: Reload via API
Invoke-WebRequest -Uri "http://localhost:9090/-/reload" -Method Post

# Option 2: Restart container
docker-compose -f docker-compose-monitoring.yml restart prometheus
```

---

## 💰 RESOURCE USAGE

| Service | CPU Limit | Memory Limit | Disk Usage |
|---------|-----------|--------------|------------|
| **Prometheus** | 1.0 CPU | 512MB | ~5GB (30 days retention) |
| **Grafana** | 0.5 CPU | 256MB | ~500MB |
| **Alertmanager** | 0.25 CPU | 128MB | ~100MB |
| **Total** | 1.75 CPU | 896MB | ~5.6GB |

**Estimated Monthly Cost** (AWS):
- EC2 t3.large: ~$60/month
- EBS 10GB: ~$1/month
- **Total**: ~$61/month

---

## 🔐 SECURITY BEST PRACTICES

### 1. Change Grafana Admin Password
```powershell
# In docker-compose-monitoring.yml
GF_SECURITY_ADMIN_PASSWORD=YOUR_STRONG_PASSWORD

# Or change via UI after first login
```

### 2. Enable Grafana Authentication
```yaml
# In docker-compose-monitoring.yml
GF_AUTH_ANONYMOUS_ENABLED=false
GF_AUTH_DISABLE_LOGIN_FORM=false
```

### 3. Restrict Metrics Endpoint
```javascript
// backend/src/index-production.js

app.get('/metrics', (req, res, next) => {
  // Only allow from monitoring network
  const allowedIPs = ['127.0.0.1', '172.28.0.0/16'];
  const clientIP = req.ip;
  
  if (!allowedIPs.includes(clientIP)) {
    return res.status(403).send('Forbidden');
  }
  
  next();
}, metricsHandler);
```

### 4. Use HTTPS in Production
```yaml
# Nginx reverse proxy для Grafana
server {
    listen 443 ssl;
    server_name grafana.ussrx.com;
    
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    
    location / {
        proxy_pass http://localhost:3001;
    }
}
```

---

## 📈 SCALING MONITORING STACK

### Phase 1: Initial (0-50K users)
```
Single Prometheus instance
Single Grafana instance
Local storage
Cost: ~$61/month
```

### Phase 2: Growth (50K-500K users)
```
Prometheus HA (2 instances)
Grafana HA (2 instances)
Remote storage (S3/Thanos)
Cost: ~$200/month
```

### Phase 3: Scale (500K+ users)
```
Prometheus federation (multiple instances)
Thanos for long-term storage
Grafana cluster (3+ instances)
Dedicated monitoring infrastructure
Cost: ~$1,000/month
```

---

## 🛠️ MAINTENANCE

### Daily
```powershell
# Check alerts
Start-Process "http://localhost:9090/alerts"

# Check Grafana dashboards
Start-Process "http://localhost:3001"

# Check disk usage
docker system df
```

### Weekly
```powershell
# Backup monitoring data
.\backup-monitoring.ps1 -Compress

# Review alert thresholds
# Edit backend/prometheus/alerts.yml as needed

# Update dashboards
# Grafana UI → Dashboard → Settings → JSON Model
```

### Monthly
```powershell
# Update images
docker-compose -f docker-compose-monitoring.yml pull
docker-compose -f docker-compose-monitoring.yml up -d

# Clean old backups (keep 30 days)
Get-ChildItem ".\backups\monitoring" | 
  Where-Object { $_.CreationTime -lt (Get-Date).AddDays(-30) } | 
  Remove-Item -Recurse -Force

# Review alert rules effectiveness
# Prometheus → Alerts → Review firing history
```

---

## 📚 USEFUL COMMANDS

### Docker Compose
```powershell
# Start stack
docker-compose -f docker-compose-monitoring.yml up -d

# Stop stack
docker-compose -f docker-compose-monitoring.yml down

# View logs (all)
docker-compose -f docker-compose-monitoring.yml logs -f

# View logs (specific service)
docker-compose -f docker-compose-monitoring.yml logs -f prometheus
docker-compose -f docker-compose-monitoring.yml logs -f grafana

# Restart service
docker-compose -f docker-compose-monitoring.yml restart prometheus

# Check status
docker-compose -f docker-compose-monitoring.yml ps
```

### Prometheus
```powershell
# Reload configuration (без restart)
Invoke-WebRequest -Uri "http://localhost:9090/-/reload" -Method Post

# Check targets
Start-Process "http://localhost:9090/targets"

# Check alerts
Start-Process "http://localhost:9090/alerts"

# Query metrics
Start-Process "http://localhost:9090/graph"
```

### Grafana
```powershell
# Access Grafana
Start-Process "http://localhost:3001"

# Restart Grafana
docker-compose -f docker-compose-monitoring.yml restart grafana
```

---

## 🎓 GRAFANA TIPS

### Add New Dashboard
1. Go to Dashboards → New → New Dashboard
2. Add panels with PromQL queries
3. Save dashboard
4. Export JSON: Dashboard Settings → JSON Model → Copy
5. Save to `backend/grafana/dashboards/your-dashboard.json`

### Customize Existing Dashboard
1. Open dashboard
2. Click "Dashboard settings" (gear icon)
3. Edit panels, add new panels
4. Save
5. Export JSON for version control

### Create Alert from Graph
1. Edit panel
2. Alert tab → Create Alert
3. Set conditions (query, threshold, duration)
4. Save

---

## 🔗 EXTERNAL RESOURCES

- [Prometheus Documentation](https://prometheus.io/docs/)
- [Grafana Documentation](https://grafana.com/docs/)
- [Alertmanager Documentation](https://prometheus.io/docs/alerting/latest/alertmanager/)
- [PromQL Cheat Sheet](https://promlabs.com/promql-cheat-sheet/)
- [Grafana Dashboard Best Practices](https://grafana.com/docs/grafana/latest/dashboards/build-dashboards/best-practices/)

---

## ✅ CHECKLIST

Pre-deployment:
- [ ] Run `.\setup-monitoring.ps1`
- [ ] Verify all services healthy
- [ ] Login to Grafana
- [ ] Check all 7 dashboards visible
- [ ] Configure Slack webhook
- [ ] Configure PagerDuty integration
- [ ] Change Grafana admin password
- [ ] Run `.\test-monitoring.ps1`
- [ ] Generate sample metrics
- [ ] Verify alerts are working

Production:
- [ ] Set up HTTPS for Grafana
- [ ] Restrict metrics endpoint access
- [ ] Set up backup cron job
- [ ] Configure alert escalation policies
- [ ] Add oncall rotation

---

## 📞 SUPPORT

For issues:
1. Check `.\test-monitoring.ps1` output
2. Review Docker logs
3. Check Prometheus/Grafana/Alertmanager UIs
4. Consult documentation above

---

**Товарищ, comprehensive monitoring documentation готова!** 📊✅🇷🇺⭐

*Complete guide for production monitoring stack*

