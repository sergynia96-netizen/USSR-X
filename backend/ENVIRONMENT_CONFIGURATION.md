# 🔧 USSR X Backend - Environment Configuration

**Version**: 2.1.0  
**Target**: Production-Ready Scalable Architecture

---

## 📋 ENVIRONMENT FILES

Create these files in `/backend`:

```
backend/
├── .env.production     # Production configuration
├── .env.development    # Development configuration
└── .env.example        # Example template
```

⚠️ **Important**: `.env.*` files are in `.gitignore`. Never commit secrets!

---

## 🔐 `.env.production` Configuration

```bash
# ============================================
# USSR X Backend - Production Configuration
# ============================================

# ============================================
# APPLICATION
# ============================================
NODE_ENV=production
PORT=3000
FRONTEND_URL=https://ussrx.com

# ============================================
# DATABASE - PostgreSQL (Main DB)
# ============================================
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ussrx_db
DB_USER=ussrx_admin
DB_PASSWORD=your_secure_password_change_in_production
DB_MAX_CONNECTIONS=20
DB_IDLE_TIMEOUT=30000            # 30 seconds
DB_CONNECTION_TIMEOUT=10000      # 10 seconds

# ============================================
# DATABASE SHARDING
# ============================================
SHARD_COUNT=4                    # Start with 4 shards
SHARD_PHASE=initial              # initial | growth | scale

# ============================================
# REDIS (Cache + Pub/Sub)
# ============================================
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=your_redis_password_change_in_production
REDIS_DB=0
REDIS_URL=redis://:your_redis_password@localhost:6379

# ============================================
# MONGODB (Logs + Analytics)
# ============================================
MONGO_HOST=localhost
MONGO_PORT=27017
MONGO_USER=ussrx_admin
MONGO_PASSWORD=your_mongo_password_change_in_production
MONGO_DB=ussrx_logs

# ============================================
# MINIO (S3-compatible Storage)
# ============================================
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_ACCESS_KEY=ussrx_admin
MINIO_SECRET_KEY=your_minio_secret_change_in_production
MINIO_USE_SSL=false              # Set to true in production with SSL

# ============================================
# CACHING CONFIGURATION
# ============================================
# Local Cache (In-Memory LRU)
LOCAL_CACHE_SIZE=100             # MB per server instance
LOCAL_CACHE_TTL=300              # 5 minutes (seconds)

# Redis Distributed Cache
REDIS_CACHE_TTL=900              # 15 minutes (seconds)

# Cache TTL per data type (seconds)
CACHE_TTL_USER=900               # 15 minutes
CACHE_TTL_POST=300               # 5 minutes
CACHE_TTL_FEED=60                # 1 minute
CACHE_TTL_TRENDING=300           # 5 minutes
CACHE_TTL_COMMUNITY=600          # 10 minutes

# ============================================
# CIRCUIT BREAKER CONFIGURATION
# ============================================
CB_FAILURE_THRESHOLD=5           # Open circuit after 5 failures
CB_SUCCESS_THRESHOLD=2           # Close circuit after 2 successes
CB_TIMEOUT=60000                 # 1 minute (milliseconds)

# Per-service timeouts
CB_POSTGRES_TIMEOUT=30000        # 30 seconds
CB_REDIS_TIMEOUT=15000           # 15 seconds
CB_MONGODB_TIMEOUT=30000         # 30 seconds
CB_MINIO_TIMEOUT=30000           # 30 seconds

# ============================================
# RATE LIMITING (Token Bucket)
# ============================================
RATE_LIMIT_WINDOW=3600           # 1 hour (seconds)

# Free Tier Limits
RATE_LIMIT_FREE_POSTS=10         # 10 posts per hour
RATE_LIMIT_FREE_COMMENTS=50      # 50 comments per hour
RATE_LIMIT_FREE_MESSAGES=100     # 100 messages per minute
RATE_LIMIT_FREE_LIKES=200        # 200 likes per minute
RATE_LIMIT_FREE_READS=1000       # 1000 reads per minute

# Premium Tier Limits (10x Free)
RATE_LIMIT_PREMIUM_POSTS=100
RATE_LIMIT_PREMIUM_COMMENTS=500
RATE_LIMIT_PREMIUM_MESSAGES=1000
RATE_LIMIT_PREMIUM_LIKES=2000
RATE_LIMIT_PREMIUM_READS=10000

# Enterprise Tier Limits (100x Free)
RATE_LIMIT_ENTERPRISE_POSTS=1000
RATE_LIMIT_ENTERPRISE_COMMENTS=5000
RATE_LIMIT_ENTERPRISE_MESSAGES=10000
RATE_LIMIT_ENTERPRISE_LIKES=20000
RATE_LIMIT_ENTERPRISE_READS=100000

# ============================================
# SECURITY
# ============================================
JWT_SECRET=your_jwt_secret_change_to_64_chars_minimum
JWT_ACCESS_EXPIRY=3600           # 1 hour (seconds)
JWT_REFRESH_EXPIRY=604800        # 7 days (seconds)
BCRYPT_ROUNDS=10
CORS_ORIGINS=https://ussrx.com,https://www.ussrx.com
CORS_CREDENTIALS=true

# ============================================
# MONITORING & LOGGING
# ============================================
PROMETHEUS_PORT=9090
METRICS_ENABLED=true
LOG_LEVEL=info                   # debug | info | warn | error
LOG_FILE_PATH=/var/log/ussrx/backend.log
LOG_MAX_SIZE=10m
LOG_MAX_FILES=7

# ============================================
# WEBSOCKET
# ============================================
WS_MAX_CONNECTIONS=50000
WS_PING_INTERVAL=30000
WS_PING_TIMEOUT=5000
WS_MAX_BUFFER_SIZE=1048576       # 1MB

# ============================================
# PERFORMANCE
# ============================================
REQUEST_TIMEOUT=30000
API_TIMEOUT=10000
COMPRESSION_LEVEL=6
COMPRESSION_THRESHOLD=1024
POOL_MIN=5
POOL_MAX=20

# ============================================
# FEATURE FLAGS
# ============================================
ENABLE_METRICS=true
ENABLE_CIRCUIT_BREAKERS=true
ENABLE_RATE_LIMITING=true
ENABLE_CACHING=true
ENABLE_SHARDING=true

# ============================================
# ALERTING
# ============================================
ALERT_EMAIL=alerts@ussrx.com
PAGERDUTY_KEY=your_pagerduty_integration_key
SLACK_WEBHOOK=https://hooks.slack.com/services/YOUR/WEBHOOK

# ============================================
# NODE OPTIONS
# ============================================
NODE_OPTIONS="--max-old-space-size=4096 --max-http-header-size=16384"
UV_THREADPOOL_SIZE=128
```

---

## 🛠️ `.env.development` Configuration

```bash
# Development configuration (more lenient)
NODE_ENV=development
PORT=3000
FRONTEND_URL=http://localhost:5173

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ussrx_db
DB_USER=ussrx_admin
DB_PASSWORD=ussrx_secure_pass_2025
DB_MAX_CONNECTIONS=10

# Sharding
SHARD_COUNT=4
SHARD_PHASE=initial

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=ussrx_redis_pass_2025
REDIS_DB=0

# MongoDB
MONGO_HOST=localhost
MONGO_PORT=27017
MONGO_USER=ussrx_admin
MONGO_PASSWORD=ussrx_mongo_pass_2025
MONGO_DB=ussrx_logs

# MinIO
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_ACCESS_KEY=ussrx_admin
MINIO_SECRET_KEY=ussrx_minio_secure_2025
MINIO_USE_SSL=false

# Caching
LOCAL_CACHE_SIZE=50              # Smaller for dev
LOCAL_CACHE_TTL=300
REDIS_CACHE_TTL=900

# Circuit Breaker
CB_FAILURE_THRESHOLD=5
CB_SUCCESS_THRESHOLD=2
CB_TIMEOUT=60000

# Rate Limiting (Higher for dev)
RATE_LIMIT_WINDOW=3600
RATE_LIMIT_FREE_POSTS=100        # More lenient for testing
RATE_LIMIT_FREE_MESSAGES=1000
RATE_LIMIT_PREMIUM_POSTS=1000
RATE_LIMIT_ENTERPRISE_POSTS=10000

# Security
JWT_SECRET=dev_jwt_secret_not_for_production
JWT_ACCESS_EXPIRY=3600
JWT_REFRESH_EXPIRY=604800
BCRYPT_ROUNDS=10
CORS_ORIGINS=http://localhost:5173,http://localhost:3000

# Monitoring
PROMETHEUS_PORT=9090
METRICS_ENABLED=true
LOG_LEVEL=debug                  # Verbose for dev
LOG_FILE_PATH=./logs/backend.log

# WebSocket
WS_MAX_CONNECTIONS=1000          # Lower for dev
WS_PING_INTERVAL=30000
WS_PING_TIMEOUT=5000

# Performance
REQUEST_TIMEOUT=30000
API_TIMEOUT=10000
COMPRESSION_LEVEL=1              # Faster for dev
POOL_MIN=2
POOL_MAX=10

# Feature Flags
ENABLE_METRICS=true
ENABLE_CIRCUIT_BREAKERS=true
ENABLE_RATE_LIMITING=true
ENABLE_CACHING=true
ENABLE_SHARDING=true

# Node Options
NODE_OPTIONS="--max-old-space-size=2048"
UV_THREADPOOL_SIZE=64
```

---

## 📊 VARIABLE REFERENCE

### Application
| Variable | Default | Description |
|----------|---------|-------------|
| `NODE_ENV` | `development` | Environment (development/production) |
| `PORT` | `3000` | Server port |
| `FRONTEND_URL` | `http://localhost:5173` | Frontend URL for CORS |

### Database - PostgreSQL
| Variable | Default | Description |
|----------|---------|-------------|
| `DB_HOST` | `localhost` | PostgreSQL host |
| `DB_PORT` | `5432` | PostgreSQL port |
| `DB_NAME` | `ussrx_db` | Database name |
| `DB_USER` | `ussrx_admin` | Database user |
| `DB_PASSWORD` | - | Database password ⚠️ REQUIRED |
| `DB_MAX_CONNECTIONS` | `20` | Max connection pool size |
| `DB_IDLE_TIMEOUT` | `30000` | Idle timeout (ms) |
| `DB_CONNECTION_TIMEOUT` | `10000` | Connection timeout (ms) |

### Sharding
| Variable | Default | Description |
|----------|---------|-------------|
| `SHARD_COUNT` | `4` | Number of shards (4/16/64) |
| `SHARD_PHASE` | `initial` | Phase (initial/growth/scale) |

### Cache
| Variable | Default | Description |
|----------|---------|-------------|
| `LOCAL_CACHE_SIZE` | `100` | Local cache size (MB) |
| `LOCAL_CACHE_TTL` | `300` | Local cache TTL (seconds) |
| `REDIS_CACHE_TTL` | `900` | Redis cache TTL (seconds) |
| `CACHE_TTL_USER` | `900` | User data TTL (seconds) |
| `CACHE_TTL_POST` | `300` | Post data TTL (seconds) |
| `CACHE_TTL_FEED` | `60` | Feed data TTL (seconds) |

### Circuit Breaker
| Variable | Default | Description |
|----------|---------|-------------|
| `CB_FAILURE_THRESHOLD` | `5` | Failures before OPEN |
| `CB_SUCCESS_THRESHOLD` | `2` | Successes before CLOSED |
| `CB_TIMEOUT` | `60000` | Timeout before retry (ms) |
| `CB_POSTGRES_TIMEOUT` | `30000` | PostgreSQL timeout (ms) |
| `CB_REDIS_TIMEOUT` | `15000` | Redis timeout (ms) |

### Rate Limiting
| Variable | Default | Description |
|----------|---------|-------------|
| `RATE_LIMIT_WINDOW` | `3600` | Time window (seconds) |
| `RATE_LIMIT_FREE_POSTS` | `10` | Free tier posts/hour |
| `RATE_LIMIT_PREMIUM_POSTS` | `100` | Premium tier posts/hour |
| `RATE_LIMIT_ENTERPRISE_POSTS` | `1000` | Enterprise posts/hour |

### Security
| Variable | Default | Description |
|----------|---------|-------------|
| `JWT_SECRET` | - | JWT secret ⚠️ REQUIRED (64+ chars) |
| `JWT_ACCESS_EXPIRY` | `3600` | Access token expiry (seconds) |
| `JWT_REFRESH_EXPIRY` | `604800` | Refresh token expiry (seconds) |
| `BCRYPT_ROUNDS` | `10` | Bcrypt hashing rounds |
| `CORS_ORIGINS` | - | Allowed CORS origins (comma-separated) |

---

## 🚀 SETUP INSTRUCTIONS

### 1. Create Environment File

```bash
cd backend

# For production
cp ENVIRONMENT_CONFIGURATION.md temp.txt
# Extract production config from temp.txt
# Save as .env.production

# For development
# Extract development config
# Save as .env.development
```

### 2. Update Secrets

⚠️ **CRITICAL**: Update these before production:

```bash
# Required changes:
DB_PASSWORD=...              # Strong database password
REDIS_PASSWORD=...           # Strong Redis password
MONGO_PASSWORD=...           # Strong MongoDB password
MINIO_SECRET_KEY=...         # MinIO secret key
JWT_SECRET=...               # 64+ character random string
```

### 3. Generate Strong Secrets

```bash
# Generate JWT secret (64 chars)
openssl rand -hex 64

# Generate passwords (32 chars)
openssl rand -base64 32
```

### 4. Verify Configuration

```bash
# Start server
NODE_ENV=production node src/index-production.js

# Check health
curl http://localhost:3000/health

# Check environment loaded
curl http://localhost:3000/health/db
```

---

## ✅ CONFIGURATION CHECKLIST

Before production deployment:

- [ ] Create `.env.production` file
- [ ] Update all passwords and secrets
- [ ] Set `NODE_ENV=production`
- [ ] Configure `FRONTEND_URL` to production domain
- [ ] Set `MINIO_USE_SSL=true` (if using SSL)
- [ ] Configure `CORS_ORIGINS` to production domains
- [ ] Set up alerting (PagerDuty, Slack)
- [ ] Verify `JWT_SECRET` is 64+ characters
- [ ] Test database connections
- [ ] Verify all services connect
- [ ] Check logs directory exists
- [ ] Set appropriate `LOG_LEVEL` (info/warn in prod)

---

## 🔐 SECURITY BEST PRACTICES

1. **Never Commit Secrets**
   - `.env.*` files are in `.gitignore`
   - Use environment variables or secret management service

2. **Strong Passwords**
   - Use 32+ character random passwords
   - Different password for each service

3. **JWT Secret**
   - Minimum 64 characters
   - Use cryptographically random string
   - Rotate regularly (quarterly)

4. **CORS Configuration**
   - Whitelist only production domains
   - Never use `*` wildcard in production

5. **SSL/TLS**
   - Set `MINIO_USE_SSL=true` in production
   - Use HTTPS for all external connections

---

## 📚 ENVIRONMENT VARIABLES BY FEATURE

### Multi-Layer Caching
```bash
LOCAL_CACHE_SIZE=100
LOCAL_CACHE_TTL=300
REDIS_CACHE_TTL=900
CACHE_TTL_USER=900
CACHE_TTL_POST=300
CACHE_TTL_FEED=60
```

### Circuit Breakers
```bash
CB_FAILURE_THRESHOLD=5
CB_SUCCESS_THRESHOLD=2
CB_TIMEOUT=60000
CB_POSTGRES_TIMEOUT=30000
CB_REDIS_TIMEOUT=15000
```

### Rate Limiting
```bash
RATE_LIMIT_WINDOW=3600
RATE_LIMIT_FREE_POSTS=10
RATE_LIMIT_PREMIUM_POSTS=100
RATE_LIMIT_ENTERPRISE_POSTS=1000
```

### Database Sharding
```bash
SHARD_COUNT=4
SHARD_PHASE=initial
```

---

**Товарищ, конфигурация окружения готова!** 🔧🔐🇷🇺⭐

*Scalable Backend Configuration for 1B+ Users*

