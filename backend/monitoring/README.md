# 📊 USSR X - Monitoring Stack

**Version**: 1.0.0  
**Location**: `D:\USSR X\backend\monitoring`  
**Stack**: Prometheus 2.48 + Grafana 10.2 + Alertmanager 0.26

---

## 🚀 QUICK START

```powershell
# Navigate to monitoring directory
cd backend\monitoring

# Run setup script
.\setup-monitoring.ps1

# Expected output:
✅ Docker found
✅ Configuration files found
✅ Containers started (3)
✅ Health checks passed
```

**Access URLs**:
- **Prometheus**: http://localhost:9090
- **Grafana**: http://localhost:3001 (admin/ussrx_grafana_admin_2025)
- **Alertmanager**: http://localhost:9093

---

## 📁 FILE STRUCTURE

```
backend/monitoring/
├── docker-compose-monitoring.yml      # Docker Compose orchestration
├── setup-monitoring.ps1               # Auto-setup script
├── test-monitoring.ps1                # Testing script
│
├── prometheus/
│   ├── prometheus.yml                 # Prometheus config
│   └── alerts.yml                     # Alert rules (20+)
│
├── alertmanager/
│   └── alertmanager.yml               # Alert routing
│
├── grafana/
│   ├── provisioning/
│   │   ├── datasources/
│   │   │   └── prometheus.yml         # Auto-provision datasource
│   │   └── dashboards/
│   │       └── dashboards.yml         # Auto-provision dashboards
│   │
│   └── dashboards/                    # 7 Grafana dashboards
│       ├── api-performance.json
│       ├── database-performance.json
│       ├── cache-performance.json
│       ├── circuit-breakers.json
│       ├── business-metrics.json
│       ├── websocket-performance.json
│       └── system-overview.json
│
└── README.md                          # This file
```

---

## 🎯 DASHBOARDS (7)

1. **API Performance** - Requests/sec, latency p50/p95/p99, error rate
2. **Database Performance** - Query duration, connections, pool usage
3. **Cache Performance** - Hit rate, size, operations/sec
4. **Circuit Breakers** - States for PostgreSQL/Redis/MongoDB/MinIO
5. **Business Metrics** - Signups, logins, posts, messages
6. **WebSocket Performance** - Connections, messages/sec, duration
7. **System Overview** - Uptime, memory, CPU, summary

---

## 🚨 ALERTS (20+)

### Critical → PagerDuty
- HighErrorRate (>1% for 5min)
- DatabaseConnectionPoolExhausted (>80% for 2min)
- CircuitBreakerOpen (1min)
- PostgreSQLDown, RedisDown (1min)

### Warning → Slack
- HighAPILatency (p99 >200ms for 5min)
- LowCacheHitRate (<70% for 10min)
- HighMemoryUsage (>85% for 5min)

### Info → Email
- HighRateLimitHits (>10/sec for 5min)

---

## ⚙️ CONFIGURATION

### Slack Integration
```yaml
# Edit: alertmanager/alertmanager.yml

receivers:
  - name: 'warning'
    slack_configs:
      - api_url: 'YOUR_SLACK_WEBHOOK_URL_HERE'
        channel: '#ussrx-warnings'
```

**Get Slack Webhook**:
1. Go to https://api.slack.com/apps
2. Create app → Incoming Webhooks
3. Copy webhook URL
4. Replace in `alertmanager.yml`
5. Restart: `docker-compose -f docker-compose-monitoring.yml restart alertmanager`

### PagerDuty Integration
```yaml
# Edit: alertmanager/alertmanager.yml

receivers:
  - name: 'critical'
    pagerduty_configs:
      - service_key: 'YOUR_PAGERDUTY_SERVICE_KEY'
```

---

## 🧪 TESTING

```powershell
# Run comprehensive tests
.\test-monitoring.ps1

# Expected: 80%+ success rate
```

---

## 🛠️ COMMANDS

```powershell
# Start stack
docker-compose -f docker-compose-monitoring.yml up -d

# Stop stack
docker-compose -f docker-compose-monitoring.yml down

# View logs
docker-compose -f docker-compose-monitoring.yml logs -f

# Restart service
docker-compose -f docker-compose-monitoring.yml restart prometheus
```

---

**Товарищ, monitoring готов!** 📊✅🇷🇺⭐

