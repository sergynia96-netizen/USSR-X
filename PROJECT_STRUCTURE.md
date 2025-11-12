# 📁 USSR X - Структура проекта

## 🎯 Общая информация

**Путь проекта:** `D:\USSR X`  
**Тип проекта:** Full-stack социальная сеть (React + Node.js)  
**Архитектура:** Монолит + Микросервисы (гибридная)

---

## 📂 Структура директорий

```
D:\USSR X\
│
├── 📁 backend\                          # Backend (Node.js + Express + Socket.IO)
│   ├── 📁 src\                         # Исходный код
│   │   ├── 📁 config\                  # Конфигурация (database, environment, redis)
│   │   ├── 📁 middleware\              # Express middleware
│   │   ├── 📁 routes\                  # API routes
│   │   ├── 📁 services\                # Business logic
│   │   ├── 📁 utils\                   # Утилиты
│   │   ├── 📁 websocket\               # WebSocket сервер
│   │   └── index.js                    # ⭐ Точка входа backend
│   │
│   ├── 📁 database\                    # SQL скрипты
│   │   ├── 📁 migrations\              # Миграции БД
│   │   ├── 📁 optimizations\           # Оптимизации (индексы, queries)
│   │   └── 📁 monitoring\              # Мониторинг БД
│   │
│   ├── 📁 scripts\                     # Скрипты
│   │   ├── backup-postgres.sh          # Backup PostgreSQL
│   │   └── restore-postgres.sh        # Restore PostgreSQL
│   │
│   ├── 📁 prometheus\                  # Prometheus конфигурация
│   │   ├── prometheus.yml
│   │   └── alerts.yml
│   │
│   ├── 📁 grafana\                     # Grafana dashboards
│   │   └── 📁 dashboards\
│   │
│   ├── Dockerfile                       # Production Dockerfile
│   ├── Dockerfile.dev                   # Development Dockerfile
│   ├── docker-compose.yml              # Backend docker-compose
│   ├── package.json                    # Backend зависимости
│   └── .env                            # ⚠️ Создать! Backend переменные окружения
│
├── 📁 src\                             # Frontend (React + TypeScript + Vite)
│   ├── 📁 components\                  # React компоненты
│   ├── 📁 pages\                       # Страницы приложения
│   ├── 📁 lib\                         # Утилиты и сервисы
│   │   ├── 📁 api\                     # API клиент
│   │   ├── 📁 services\                # WebSocket клиент
│   │   └── store.ts                    # Zustand store
│   ├── 📁 hooks\                       # React hooks
│   ├── 📁 store\                       # State management
│   └── main.tsx                        # ⭐ Точка входа frontend
│
├── 📁 services\                        # Микросервисы
│   ├── 📁 api-gateway\                 # API Gateway
│   │   ├── src\index.js
│   │   └── package.json
│   │
│   ├── 📁 auth-service\                # Сервис аутентификации
│   │   ├── Dockerfile
│   │   ├── src\
│   │   │   ├── config\
│   │   │   ├── middleware\
│   │   │   ├── routes\
│   │   │   └── services\
│   │   └── package.json
│   │
│   ├── 📁 media-service\               # Сервис медиа
│   │   ├── Dockerfile
│   │   ├── src\
│   │   └── package.json
│   │
│   ├── 📁 search-service\              # Сервис поиска
│   │   ├── Dockerfile
│   │   ├── src\
│   │   └── package.json
│   │
│   └── 📁 activitypub-service\         # ActivityPub сервис
│       ├── Dockerfile
│       ├── src\
│       └── package.json
│
├── 📁 prometheus\                      # Prometheus конфигурация (root)
│   ├── prometheus.yml
│   └── 📁 alerts\
│       └── backend.yml
│
├── 📁 monitoring\                      # Monitoring конфигурация
│   └── docker-compose-monitoring.yml
│
├── 📁 nginx\                          # Nginx конфигурация
│   └── load-balancer.conf
│
├── 📄 docker-compose.yml               # ⭐ Основной docker-compose (монолит)
├── 📄 docker-compose.microservices.yml # Микросервисы
├── 📄 docker-compose-monitoring.yml    # Monitoring stack
├── 📄 docker-compose.prod.yml          # Production конфигурация
│
├── 📄 Dockerfile                       # Frontend Dockerfile
├── 📄 vite.config.ts                   # Vite конфигурация
├── 📄 package.json                     # Frontend зависимости
└── 📄 .env                             # ⚠️ Опционально: Root переменные окружения
```

---

## 🐳 Docker Compose файлы

### 1. `docker-compose.yml` (Основной)

**Путь:** `D:\USSR X\docker-compose.yml`

**Сервисы:**
- `postgres` - PostgreSQL 15
  - Порт: `5432`
  - Контейнер: `ussrx-postgres`
  - Volume: `postgres_data`
  
- `mongodb` - MongoDB 7
  - Порт: `27017`
  - Контейнер: `ussrx-mongodb`
  - Volume: `mongodb_data`
  
- `redis` - Redis 7
  - Порт: `6379`
  - Контейнер: `ussrx-redis`
  - Volume: `redis_data`
  
- `minio` - MinIO
  - Порт: `9000` (API), `9001` (Console)
  - Контейнер: `ussrx-minio`
  - Volume: `minio_data`
  
- `backend` - Backend API
  - Порт: `3000`
  - Контейнер: `ussrx-backend`
  - Dockerfile: `backend/Dockerfile.dev`
  - Build context: `./backend`

**Использование:** Для разработки и первого запуска

---

### 2. `docker-compose.microservices.yml`

**Путь:** `D:\USSR X\docker-compose.microservices.yml`

**Сервисы:**
- `api-gateway` - API Gateway
  - Порт: `3000`
  - Build: `./services/api-gateway`
  - Dockerfile: `services/api-gateway/Dockerfile` (если есть)
  
- `auth-service` - Auth Service
  - Порт: `3001`
  - Build: `./services/auth-service`
  - Dockerfile: `services/auth-service/Dockerfile`
  
- `media-service` - Media Service
  - Порт: `3002`
  - Build: `./services/media-service`
  - Dockerfile: `services/media-service/Dockerfile`
  
- `search-service` - Search Service
  - Порт: `3003`
  - Build: `./services/search-service`
  - Dockerfile: `services/search-service/Dockerfile`
  
- `activitypub-service` - ActivityPub Service
  - Порт: `3004`
  - Build: `./services/activitypub-service`
  - Dockerfile: `services/activitypub-service/Dockerfile`
  
- `monolith` - Монолит (временный)
  - Порт: `3000`
  - Build: `./backend`
  - Dockerfile: `backend/Dockerfile`
  
- `nginx` - Load Balancer
  - Порт: `80`, `443`
  - Image: `nginx:alpine`
  - Config: `nginx/load-balancer.conf`

**Использование:** Для production с микросервисной архитектурой

---

### 3. `docker-compose-monitoring.yml`

**Путь:** `D:\USSR X\docker-compose-monitoring.yml`

**Сервисы:**
- `prometheus` - Prometheus
  - Порт: `9090`
  - Config: `backend/prometheus/prometheus.yml`
  - Volume: `prometheus_data`
  
- `grafana` - Grafana
  - Порт: `3001`
  - Config: `backend/grafana/provisioning/`
  - Volume: `grafana_data`
  
- `alertmanager` - Alertmanager
  - Порт: `9093`
  - Config: `backend/alertmanager/alertmanager.yml`
  
- `elasticsearch` - Elasticsearch
  - Порт: `9200`
  - Volume: `elasticsearch_data`
  
- `logstash` - Logstash
  - Config: `logstash/logstash.conf`
  
- `kibana` - Kibana
  - Порт: `5601`
  
- `jaeger` - Jaeger
  - Порт: `16686`
  
- `postgres-exporter` - PostgreSQL Exporter
  - Порт: `9187`
  
- `redis-exporter` - Redis Exporter
  - Порт: `9121`
  
- `node-exporter` - Node Exporter
  - Порт: `9100`

**Использование:** Для мониторинга и observability

---

## 📦 Dockerfile файлы

### Backend Dockerfile

**Production:**
- Путь: `D:\USSR X\backend\Dockerfile`
- Base: `node:20-alpine`
- Entry: `node src/index.js`

**Development:**
- Путь: `D:\USSR X\backend\Dockerfile.dev`
- Base: `node:20-alpine`
- Entry: `npm run dev`

### Frontend Dockerfile

**Путь:** `D:\USSR X\Dockerfile`
- Base: `node:18-alpine`
- Entry: `npm run dev`

### Микросервисы Dockerfile

- `D:\USSR X\services\auth-service\Dockerfile`
- `D:\USSR X\services\media-service\Dockerfile`
- `D:\USSR X\services\search-service\Dockerfile`
- `D:\USSR X\services\activitypub-service\Dockerfile`

---

## 🔧 Переменные окружения

### Backend .env

**Путь:** `D:\USSR X\backend\.env` (⚠️ создать!)

**Обязательные переменные:**
```env
# Application
NODE_ENV=development
PORT=3000
FRONTEND_URL=http://localhost:5173

# Database
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=ussrx_db
POSTGRES_USER=ussrx_admin
POSTGRES_PASSWORD=ussrx_secure_pass_2025

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=ussrx_redis_pass_2025

# JWT
JWT_SECRET=ussrx_jwt_secret_2025_change_in_production

# MinIO
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_ACCESS_KEY=ussrx_access_key
MINIO_SECRET_KEY=ussrx_secret_key_strong
```

**Полный список:** См. `COMPLETE_STARTUP_GUIDE.md`

### Root .env (опционально)

**Путь:** `D:\USSR X\.env` (⚠️ создать, если нужен)

Используется для общих переменных, которые используются в docker-compose файлах.

---

## 🚀 Точки входа

### Backend
- **Файл:** `D:\USSR X\backend\src\index.js`
- **Команда:** `npm run dev` (development) или `npm start` (production)
- **Порт:** `3000`

### Frontend
- **Файл:** `D:\USSR X\src\main.tsx`
- **Команда:** `npm run dev`
- **Порт:** `5173` (Vite default)

### API Gateway
- **Файл:** `D:\USSR X\services\api-gateway\src\index.js`
- **Порт:** `3000`

---

## 📊 Какой docker-compose использовать?

### Для первого запуска (рекомендуется):

```powershell
docker-compose up -d
```

Использует: `docker-compose.yml` (монолитная архитектура)

### Для микросервисов:

```powershell
docker-compose -f docker-compose.microservices.yml up -d
```

### Для мониторинга:

```powershell
docker-compose -f docker-compose-monitoring.yml up -d
```

### Для production:

```powershell
docker-compose -f docker-compose.prod.yml up -d
```

---

## 🔍 Проверка структуры

### Проверка наличия файлов

```powershell
# Проверка docker-compose файлов
Test-Path "docker-compose.yml"
Test-Path "docker-compose.microservices.yml"
Test-Path "docker-compose-monitoring.yml"

# Проверка Dockerfile
Test-Path "backend\Dockerfile"
Test-Path "backend\Dockerfile.dev"
Test-Path "Dockerfile"

# Проверка .env
Test-Path "backend\.env"
```

### Проверка структуры директорий

```powershell
# Backend структура
Get-ChildItem -Path "backend\src" -Directory

# Services структура
Get-ChildItem -Path "services" -Directory

# Frontend структура
Get-ChildItem -Path "src" -Directory
```

---

## 📝 Следующие шаги

1. **Создайте `.env` файлы** (см. `COMPLETE_STARTUP_GUIDE.md`)
2. **Запустите основной docker-compose** (`docker-compose up -d`)
3. **Проверьте health checks** (`curl http://localhost:3000/health`)
4. **Запустите backend локально** (`cd backend && npm run dev`)
5. **Запустите frontend** (`npm run dev`)

**Подробная инструкция:** См. `COMPLETE_STARTUP_GUIDE.md`

