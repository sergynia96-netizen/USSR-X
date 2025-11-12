# 📋 USSR X - Информация о структуре проекта

## 🎯 Общая информация

**Путь проекта:** `D:\USSR X`  
**Тип:** Full-stack социальная сеть  
**Frontend:** React + TypeScript + Vite  
**Backend:** Node.js + Express + Socket.IO  
**База данных:** PostgreSQL 15 + Redis 7 + MongoDB 7  
**Хранилище:** MinIO (S3-compatible)

---

## 🐳 Docker Compose файлы

### 1. `docker-compose.yml` (Основной - для первого запуска)

**Путь:** `D:\USSR X\docker-compose.yml`

**Сервисы:**
1. **postgres** - PostgreSQL 15
   - Порт: `5432`
   - Контейнер: `ussrx-postgres`
   - Image: `postgres:15-alpine`
   - Volume: `postgres_data`
   - Healthcheck: `pg_isready`

2. **mongodb** - MongoDB 7
   - Порт: `27017`
   - Контейнер: `ussrx-mongodb`
   - Image: `mongo:7`
   - Volume: `mongodb_data`

3. **redis** - Redis 7
   - Порт: `6379`
   - Контейнер: `ussrx-redis`
   - Image: `redis:7-alpine`
   - Volume: `redis_data`
   - Команда: `redis-server --requirepass ... --appendonly yes`

4. **minio** - MinIO (S3-compatible)
   - Порт: `9000` (API), `9001` (Console)
   - Контейнер: `ussrx-minio`
   - Image: `minio/minio:latest`
   - Volume: `minio_data`

5. **backend** - Backend API
   - Порт: `3000`
   - Контейнер: `ussrx-backend`
   - Build context: `./backend`
   - **Dockerfile:** `backend/Dockerfile.dev`
   - **Путь к Dockerfile:** `D:\USSR X\backend\Dockerfile.dev`

**Использование:** Для разработки и первого запуска

---

### 2. `docker-compose.microservices.yml` (Микросервисы)

**Путь:** `D:\USSR X\docker-compose.microservices.yml`

**Сервисы:**
1. **api-gateway** - API Gateway
   - Порт: `3000`
   - Build: `./services/api-gateway`
   - **Dockerfile:** `services/api-gateway/Dockerfile` (если есть)
   - **Путь:** `D:\USSR X\services\api-gateway\Dockerfile`

2. **auth-service** - Сервис аутентификации
   - Порт: `3001`
   - Build: `./services/auth-service`
   - **Dockerfile:** `services/auth-service/Dockerfile`
   - **Путь:** `D:\USSR X\services\auth-service\Dockerfile`

3. **media-service** - Сервис медиа
   - Порт: `3004`
   - Build: `./services/media-service`
   - **Dockerfile:** `services/media-service/Dockerfile`
   - **Путь:** `D:\USSR X\services\media-service\Dockerfile`

4. **search-service** - Сервис поиска
   - Порт: `3003`
   - Build: `./services/search-service`
   - **Dockerfile:** `services/search-service/Dockerfile`
   - **Путь:** `D:\USSR X\services\search-service\Dockerfile`

5. **activitypub-service** - ActivityPub сервис
   - Порт: `3004`
   - Build: `./services/activitypub-service`
   - **Dockerfile:** `services/activitypub-service/Dockerfile`
   - **Путь:** `D:\USSR X\services\activitypub-service\Dockerfile`

6. **monolith** - Монолит (временный)
   - Порт: `3000`
   - Build: `./backend`
   - **Dockerfile:** `backend/Dockerfile`
   - **Путь:** `D:\USSR X\backend\Dockerfile`

7. **nginx** - Load Balancer
   - Порт: `80`, `443`
   - Image: `nginx:alpine`
   - Config: `nginx/load-balancer.conf`

8. **postgres**, **redis**, **minio** - Инфраструктура (те же, что в основном docker-compose)

**Использование:** Для production с микросервисной архитектурой

---

### 3. `docker-compose-monitoring.yml` (Monitoring Stack)

**Путь:** `D:\USSR X\docker-compose-monitoring.yml`

**Сервисы:**
1. **prometheus** - Prometheus
   - Порт: `9090`
   - Image: `prom/prometheus:v2.48.0`
   - Config: `backend/prometheus/prometheus.yml`
   - Volume: `prometheus_data`

2. **grafana** - Grafana
   - Порт: `3001`
   - Image: `grafana/grafana:10.2.0`
   - Config: `backend/grafana/provisioning/`
   - Volume: `grafana_data`

3. **alertmanager** - Alertmanager
   - Порт: `9093`
   - Image: `prom/alertmanager:v0.26.0`
   - Config: `backend/alertmanager/alertmanager.yml`

4. **elasticsearch** - Elasticsearch
   - Порт: `9200`
   - Image: `docker.elastic.co/elasticsearch/elasticsearch:8.11.0`
   - Volume: `elasticsearch_data`

5. **logstash** - Logstash
   - Image: `docker.elastic.co/logstash/logstash:8.11.0`

6. **kibana** - Kibana
   - Порт: `5601`
   - Image: `docker.elastic.co/kibana/kibana:8.11.0`

7. **jaeger** - Jaeger
   - Порт: `16686`
   - Image: `jaegertracing/all-in-one:1.51`

8. **postgres-exporter** - PostgreSQL Exporter
   - Порт: `9187`
   - Image: `prometheuscommunity/postgres-exporter:v0.15.0`

9. **redis-exporter** - Redis Exporter
   - Порт: `9121`
   - Image: `oliver006/redis_exporter:v1.55.0`

10. **node-exporter** - Node Exporter
    - Порт: `9100`
    - Image: `prom/node-exporter:v1.7.0`

**Использование:** Для мониторинга и observability

---

### 4. `docker-compose.prod.yml` (Production)

**Путь:** `D:\USSR X\docker-compose.prod.yml`

**Использование:** Для production deployment

---

## 📦 Dockerfile файлы

### Backend

1. **Production Dockerfile**
   - **Путь:** `D:\USSR X\backend\Dockerfile`
   - **Base:** `node:20-alpine`
   - **Entry:** `node src/index.js`
   - **Healthcheck:** `wget http://localhost:3000/health`

2. **Development Dockerfile**
   - **Путь:** `D:\USSR X\backend\Dockerfile.dev`
   - **Base:** `node:20-alpine`
   - **Entry:** `npm run dev`
   - Используется в основном `docker-compose.yml`

### Frontend

1. **Frontend Dockerfile**
   - **Путь:** `D:\USSR X\Dockerfile`
   - **Base:** `node:18-alpine`
   - **Entry:** `npm run dev`
   - **Порт:** `3000` (в Dockerfile, но Vite использует 5173)

### Микросервисы

1. **Auth Service**
   - **Путь:** `D:\USSR X\services\auth-service\Dockerfile`

2. **Media Service**
   - **Путь:** `D:\USSR X\services\media-service\Dockerfile`

3. **Search Service**
   - **Путь:** `D:\USSR X\services\search-service\Dockerfile`

4. **ActivityPub Service**
   - **Путь:** `D:\USSR X\services\activitypub-service\Dockerfile`

---

## 📁 Структура проекта

### Backend

**Путь:** `D:\USSR X\backend\`

**Основные директории:**
- `src/` - Исходный код
  - `config/` - Конфигурация (database, environment, redis)
  - `middleware/` - Express middleware
  - `routes/` - API routes
  - `services/` - Business logic
  - `utils/` - Утилиты
  - `websocket/` - WebSocket сервер
- `database/` - SQL скрипты
- `scripts/` - Скрипты (backup, restore)
- `prometheus/` - Prometheus конфигурация
- `grafana/` - Grafana dashboards

**Точка входа:** `D:\USSR X\backend\src\index.js`

---

### Frontend

**Путь:** `D:\USSR X\src\`

**Основные директории:**
- `components/` - React компоненты
- `pages/` - Страницы приложения
- `lib/` - Утилиты и сервисы
  - `api/` - API клиент
  - `services/` - WebSocket клиент
- `hooks/` - React hooks
- `store/` - State management (Zustand)

**Точка входа:** `D:\USSR X\src\main.tsx`

---

### Микросервисы

**Путь:** `D:\USSR X\services\`

**Директории:**
- `api-gateway/` - API Gateway
- `auth-service/` - Сервис аутентификации
- `media-service/` - Сервис медиа
- `search-service/` - Сервис поиска
- `activitypub-service/` - ActivityPub сервис

---

## 🔧 Переменные окружения

### Backend .env (ОБЯЗАТЕЛЬНО создать!)

**Путь:** `D:\USSR X\backend\.env`

**Обязательные переменные:**
```env
# Application
NODE_ENV=development
PORT=3000
FRONTEND_URL=http://localhost:5173

# Database - PostgreSQL
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=ussrx_db
POSTGRES_USER=ussrx_admin
POSTGRES_PASSWORD=ussrx_secure_pass_2025

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=ussrx_redis_pass_2025

# MongoDB
MONGO_HOST=localhost
MONGO_PORT=27017
MONGO_USER=ussrx_admin
MONGO_PASSWORD=ussrx_mongo_pass_2025
MONGO_DB=ussrx_logs

# MinIO
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_ACCESS_KEY=ussrx_access_key
MINIO_SECRET_KEY=ussrx_secret_key_strong

# JWT
JWT_SECRET=ussrx_jwt_secret_2025_change_in_production
JWT_REFRESH_SECRET=ussrx_jwt_refresh_secret_2025_change_in_production

# Encryption
ENCRYPTION_KEY=your_64_hex_characters_encryption_key_here
BCRYPT_ROUNDS=12
```

**Полный список:** См. `COMPLETE_STARTUP_GUIDE.md`

---

### Root .env (Опционально)

**Путь:** `D:\USSR X\.env`

Используется для общих переменных, которые используются в docker-compose файлах.

**Пример:**
```env
POSTGRES_DB=ussrx_db
POSTGRES_USER=ussrx_admin
POSTGRES_PASSWORD=ussrx_secure_pass_2025
REDIS_PASSWORD=ussrx_redis_pass_2025
JWT_SECRET=ussrx_jwt_secret_2025
```

---

## 🚀 Какой docker-compose использовать?

### Для первого запуска (РЕКОМЕНДУЕТСЯ):

```powershell
cd "D:\USSR X"
docker-compose up -d
```

**Использует:** `docker-compose.yml` (монолитная архитектура)

**Что запускается:**
- PostgreSQL
- MongoDB
- Redis
- MinIO
- Backend API

---

### Для микросервисов:

```powershell
docker-compose -f docker-compose.microservices.yml up -d
```

**Использует:** `docker-compose.microservices.yml`

**Что запускается:**
- API Gateway
- Auth Service
- Media Service
- Search Service
- ActivityPub Service
- Monolith (временный)
- Nginx Load Balancer
- Инфраструктура (PostgreSQL, Redis, MinIO)

---

### Для мониторинга:

```powershell
docker-compose -f docker-compose-monitoring.yml up -d
```

**Использует:** `docker-compose-monitoring.yml`

**Что запускается:**
- Prometheus
- Grafana
- Alertmanager
- Elasticsearch
- Logstash
- Kibana
- Jaeger
- Exporters (PostgreSQL, Redis, Node)

---

## 📊 Сводная таблица Docker Compose файлов

| Файл | Путь | Назначение | Основные сервисы |
|------|------|------------|------------------|
| `docker-compose.yml` | `D:\USSR X\docker-compose.yml` | Первый запуск, разработка | postgres, redis, mongodb, minio, backend |
| `docker-compose.microservices.yml` | `D:\USSR X\docker-compose.microservices.yml` | Микросервисы, production | api-gateway, auth-service, media-service, search-service, nginx |
| `docker-compose-monitoring.yml` | `D:\USSR X\docker-compose-monitoring.yml` | Мониторинг | prometheus, grafana, elasticsearch, kibana, jaeger |
| `docker-compose.prod.yml` | `D:\USSR X\docker-compose.prod.yml` | Production | Production конфигурация |

---

## 📦 Сводная таблица Dockerfile

| Сервис | Путь к Dockerfile | Base Image | Entry Point |
|--------|-------------------|------------|-------------|
| Backend (Production) | `D:\USSR X\backend\Dockerfile` | `node:20-alpine` | `node src/index.js` |
| Backend (Development) | `D:\USSR X\backend\Dockerfile.dev` | `node:20-alpine` | `npm run dev` |
| Frontend | `D:\USSR X\Dockerfile` | `node:18-alpine` | `npm run dev` |
| Auth Service | `D:\USSR X\services\auth-service\Dockerfile` | `node:20-alpine` | `node src/index.js` |
| Media Service | `D:\USSR X\services\media-service\Dockerfile` | `node:20-alpine` | `node src/index.js` |
| Search Service | `D:\USSR X\services\search-service\Dockerfile` | `node:20-alpine` | `node src/index.js` |
| ActivityPub Service | `D:\USSR X\services\activitypub-service\Dockerfile` | `node:20-alpine` | `node src/index.js` |

---

## 🎯 Основные точки входа

### Backend
- **Файл:** `D:\USSR X\backend\src\index.js`
- **Команда запуска:** `npm run dev` (development) или `npm start` (production)
- **Порт:** `3000`
- **URL:** http://localhost:3000

### Frontend
- **Файл:** `D:\USSR X\src\main.tsx`
- **Команда запуска:** `npm run dev`
- **Порт:** `5173` (Vite default)
- **URL:** http://localhost:5173

### API Gateway
- **Файл:** `D:\USSR X\services\api-gateway\src\index.js`
- **Порт:** `3000`
- **URL:** http://localhost:3000

---

## 📝 Следующие шаги

1. **Создайте `.env` файл** в `backend/` (см. выше)
2. **Запустите основной docker-compose:**
   ```powershell
   docker-compose up -d
   ```
3. **Проверьте health check:**
   ```powershell
   curl http://localhost:3000/health
   ```
4. **Запустите backend локально:**
   ```powershell
   cd backend
   npm install
   npm run dev
   ```
5. **Запустите frontend:**
   ```powershell
   npm install
   npm run dev
   ```

**Подробная инструкция:** См. `COMPLETE_STARTUP_GUIDE.md` или `QUICK_START_10_PROMPTS.md`

---

## 📚 Дополнительная документация

- **Полный гайд запуска:** `COMPLETE_STARTUP_GUIDE.md`
- **Быстрый старт:** `QUICK_START_10_PROMPTS.md`
- **Структура проекта:** `PROJECT_STRUCTURE.md`
- **Security guide:** `backend/SECURITY_IMPLEMENTATION_GUIDE.md`
- **WebSocket guide:** `backend/WEBSOCKET_IMPLEMENTATION_GUIDE.md`
- **Monitoring guide:** `backend/MONITORING_IMPLEMENTATION_GUIDE.md`
- **Disaster recovery:** `backend/DISASTER_RECOVERY_PLAN.md`

---

**Готово! Вся информация о структуре проекта собрана! 📋**

