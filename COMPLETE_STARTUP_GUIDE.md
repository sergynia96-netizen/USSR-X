# 🚀 USSR X - Полный гайд по запуску проекта для новичков

## 📋 Содержание

1. [Структура проекта](#структура-проекта)
2. [Docker Compose файлы](#docker-compose-файлы)
3. [Первый запуск](#первый-запуск)
4. [Настройка переменных окружения](#настройка-переменных-окружения)
5. [Запуск всех 10 промптов](#запуск-всех-10-промптов)
6. [Проверка работоспособности](#проверка-работоспособности)
7. [Troubleshooting](#troubleshooting)

---

## 📁 Структура проекта

### Основные директории

```
D:\USSR X\
├── backend\                    # Backend (Node.js + Express + Socket.IO)
│   ├── src\                   # Исходный код backend
│   ├── Dockerfile             # Dockerfile для production
│   ├── Dockerfile.dev         # Dockerfile для development
│   ├── package.json           # Backend зависимости
│   └── .env                   # Backend переменные окружения (создать!)
│
├── src\                       # Frontend (React + TypeScript + Vite)
│   ├── components\            # React компоненты
│   ├── pages\                 # Страницы приложения
│   ├── lib\                   # Утилиты и сервисы
│   └── hooks\                 # React hooks
│
├── services\                  # Микросервисы
│   ├── api-gateway\           # API Gateway
│   ├── auth-service\          # Сервис аутентификации
│   ├── media-service\         # Сервис медиа
│   ├── search-service\         # Сервис поиска
│   └── activitypub-service\   # ActivityPub сервис
│
├── docker-compose.yml         # Основной docker-compose (монолит)
├── docker-compose.microservices.yml  # Микросервисы
├── docker-compose-monitoring.yml     # Monitoring stack
├── Dockerfile                 # Frontend Dockerfile
└── package.json               # Frontend зависимости
```

### Точки входа

- **Backend**: `backend/src/index.js`
- **Frontend**: `src/main.tsx` (Vite entry point)
- **API Gateway**: `services/api-gateway/src/index.js`

---

## 🐳 Docker Compose файлы

### 1. `docker-compose.yml` (Основной - для первого запуска)

**Путь:** `D:\USSR X\docker-compose.yml`

**Сервисы:**
- `postgres` - PostgreSQL 15 (база данных)
- `mongodb` - MongoDB 7 (логи и аналитика)
- `redis` - Redis 7 (кэш и Pub/Sub)
- `minio` - MinIO (S3-совместимое хранилище)
- `backend` - Backend API (Express + Socket.IO)

**Dockerfile:**
- `backend/Dockerfile.dev` (для development)

**Использование:** Для разработки и первого запуска

---

### 2. `docker-compose.microservices.yml` (Микросервисы)

**Путь:** `D:\USSR X\docker-compose.microservices.yml`

**Сервисы:**
- `api-gateway` - API Gateway (единая точка входа)
- `auth-service` - Сервис аутентификации
- `media-service` - Сервис медиа
- `search-service` - Сервис поиска
- `activitypub-service` - ActivityPub сервис
- `monolith` - Монолит (временный, до полной миграции)
- `nginx` - Nginx Load Balancer
- `postgres`, `redis`, `minio` - Инфраструктура

**Dockerfile:**
- `services/api-gateway/Dockerfile` (если есть)
- `services/auth-service/Dockerfile`
- `services/media-service/Dockerfile`
- `services/search-service/Dockerfile`
- `services/activitypub-service/Dockerfile`
- `backend/Dockerfile` (для monolith)

**Использование:** Для production с микросервисной архитектурой

---

### 3. `docker-compose-monitoring.yml` (Monitoring Stack)

**Путь:** `D:\USSR X\docker-compose-monitoring.yml`

**Сервисы:**
- `prometheus` - Prometheus (метрики)
- `grafana` - Grafana (визуализация)
- `alertmanager` - Alertmanager (алерты)
- `elasticsearch` - Elasticsearch (логи)
- `logstash` - Logstash (обработка логов)
- `kibana` - Kibana (визуализация логов)
- `jaeger` - Jaeger (distributed tracing)
- `postgres-exporter` - PostgreSQL exporter
- `redis-exporter` - Redis exporter
- `node-exporter` - Node exporter

**Использование:** Для мониторинга и observability

---

## 🎯 Первый запуск

### Шаг 1: Установка Docker Desktop

1. Скачайте Docker Desktop для Windows: https://www.docker.com/products/docker-desktop
2. Установите и запустите Docker Desktop
3. Убедитесь, что Docker запущен (иконка в трее)

### Шаг 2: Создание файлов .env

#### Backend .env

**Путь:** `D:\USSR X\backend\.env`

Создайте файл со следующим содержимым:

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
ENCRYPTION_KEY=your_64_hex_characters_encryption_key_here_change_in_production
BCRYPT_ROUNDS=12

# Elasticsearch (для monitoring)
ELASTICSEARCH_URL=http://localhost:9200
ELASTICSEARCH_USERNAME=
ELASTICSEARCH_PASSWORD=
```

#### Root .env (опционально)

**Путь:** `D:\USSR X\.env`

Создайте файл для общих переменных:

```env
# Общие настройки
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

# Database
POSTGRES_DB=ussrx_db
POSTGRES_USER=ussrx_admin
POSTGRES_PASSWORD=ussrx_secure_pass_2025

# Redis
REDIS_PASSWORD=ussrx_redis_pass_2025

# MinIO
MINIO_ACCESS_KEY=ussrx_access_key
MINIO_SECRET_KEY=ussrx_secret_key_strong

# JWT
JWT_SECRET=ussrx_jwt_secret_2025_change_in_production
```

### Шаг 3: Запуск основного стека

Откройте PowerShell или Command Prompt в директории проекта:

```powershell
# Перейдите в директорию проекта
cd "D:\USSR X"

# Запустите основной docker-compose
docker-compose up -d
```

**Что происходит:**
- Скачиваются Docker образы (PostgreSQL, Redis, MongoDB, MinIO)
- Создаются контейнеры
- Запускаются сервисы

**Проверка:**
```powershell
# Проверьте статус контейнеров
docker-compose ps

# Проверьте логи
docker-compose logs -f
```

### Шаг 4: Инициализация базы данных

```powershell
# Подождите 10-15 секунд, пока PostgreSQL запустится
# Затем выполните миграции

# Вариант 1: Через Docker
docker-compose exec backend npm run migrate

# Вариант 2: Локально (если Node.js установлен)
cd backend
npm install
npm run migrate
```

### Шаг 5: Запуск Backend (без Docker)

Если хотите запустить backend локально для разработки:

```powershell
cd backend
npm install
npm run dev
```

Backend будет доступен на: http://localhost:3000

### Шаг 6: Запуск Frontend

```powershell
# В корневой директории проекта
npm install
npm run dev
```

Frontend будет доступен на: http://localhost:5173

---

## 🚀 Запуск всех 10 промптов

### Промпт 1-2: Микросервисы и Scaling

```powershell
# Запуск микросервисной архитектуры
docker-compose -f docker-compose.microservices.yml up -d

# Проверка статуса
docker-compose -f docker-compose.microservices.yml ps
```

**Доступные сервисы:**
- API Gateway: http://localhost:3000
- Auth Service: http://localhost:3001
- Media Service: http://localhost:3002
- Search Service: http://localhost:3003

---

### Промпт 3-4: Caching и Database Optimization

Эти промпты уже интегрированы в backend. Просто запустите backend:

```powershell
cd backend
npm run dev
```

**Проверка:**
- Cache работает автоматически через `multi-level-cache.js`
- Database индексы создаются через миграции

---

### Промпт 5: Security

Security middleware уже интегрирован. Проверьте:

```powershell
# Проверка security endpoints
curl http://localhost:3000/health
```

---

### Промпт 6: WebSocket

WebSocket запускается автоматически с backend. Проверьте:

```powershell
# В браузере откройте
http://localhost:3000/public/websocket-test.html
```

---

### Промпт 7: Monitoring & Observability

#### Шаг 1: Запуск Monitoring Stack

```powershell
# Запустите monitoring stack
docker-compose -f docker-compose-monitoring.yml up -d

# Подождите 30-60 секунд для инициализации
```

#### Шаг 2: Проверка сервисов

**Prometheus:**
- URL: http://localhost:9090
- Проверьте: http://localhost:9090/targets (должны быть все targets UP)

**Grafana:**
- URL: http://localhost:3001
- Логин: `admin`
- Пароль: `ussrx_grafana_admin_2025` (из docker-compose-monitoring.yml)

**Kibana:**
- URL: http://localhost:5601
- Логин: `elastic`
- Пароль: из переменной окружения `ES_PASSWORD`

**Jaeger:**
- URL: http://localhost:16686

#### Шаг 3: Настройка Prometheus для scraping

Убедитесь, что в `prometheus/prometheus.yml` указаны правильные targets:

```yaml
scrape_configs:
  - job_name: 'ussrx-backend'
    static_configs:
      - targets:
          - 'host.docker.internal:3000'  # Для Windows
```

#### Шаг 4: Health Checks

```powershell
# Health check
curl http://localhost:3000/health

# Readiness check
curl http://localhost:3000/ready

# Liveness check
curl http://localhost:3000/live

# Metrics endpoint
curl http://localhost:3000/metrics
```

---

### Промпт 8: CI/CD Pipeline

CI/CD настроен через GitHub Actions. Файл: `.github/workflows/ci-cd.yml`

**Для локального тестирования:**

```powershell
# Code quality
cd backend
npm run lint
npm run format

# Security audit
npm run audit

# Tests
npm run test:unit
npm run test:integration
```

---

### Промпт 9: Performance Optimization

Frontend оптимизация уже настроена в `vite.config.ts`.

**Проверка bundle size:**

```powershell
# Build frontend
npm run build

# Проверьте размер в dist/stats.html
# Откройте dist/stats.html в браузере
```

**Target:** <500KB gzipped

---

### Промпт 10: Disaster Recovery & Backups

#### Шаг 1: Настройка backup скрипта

```powershell
# Сделайте скрипт исполняемым (в Git Bash или WSL)
chmod +x backend/scripts/backup-postgres.sh

# Или в PowerShell (если используете WSL)
wsl chmod +x /mnt/d/USSR\ X/backend/scripts/backup-postgres.sh
```

#### Шаг 2: Ручной запуск backup

```powershell
# Через WSL или Git Bash
cd backend/scripts
./backup-postgres.sh

# Или через Docker
docker-compose exec postgres pg_dump -U ussrx_admin -d ussrx_db > backup.sql
```

#### Шаг 3: Настройка автоматических backups (Windows Task Scheduler)

1. Откройте Task Scheduler
2. Create Basic Task
3. Название: "USSR X PostgreSQL Backup"
4. Trigger: Daily, 02:00
5. Action: Start a program
6. Program: `wsl` (или путь к bash)
7. Arguments: `bash -c "cd /mnt/d/USSR\ X/backend/scripts && ./backup-postgres.sh"`

#### Шаг 4: Проверка restore

```powershell
# Тест восстановления
cd backend/scripts
./restore-postgres.sh /backups/postgres/ussrx_db_YYYYMMDD_HHMMSS.sql.gz
```

---

## ✅ Проверка работоспособности

### 1. Проверка Docker контейнеров

```powershell
# Статус всех контейнеров
docker ps

# Логи конкретного сервиса
docker-compose logs backend
docker-compose logs postgres
docker-compose logs redis
```

### 2. Проверка Backend API

```powershell
# Health check
curl http://localhost:3000/health

# Metrics
curl http://localhost:3000/metrics

# Test endpoint
curl http://localhost:3000/api/test
```

### 3. Проверка Frontend

Откройте в браузере: http://localhost:5173

### 4. Проверка Database

```powershell
# Подключение к PostgreSQL
docker-compose exec postgres psql -U ussrx_admin -d ussrx_db

# В psql выполните:
SELECT COUNT(*) FROM users_shard_0;
\q
```

### 5. Проверка Redis

```powershell
# Подключение к Redis
docker-compose exec redis redis-cli -a ussrx_redis_pass_2025

# В redis-cli выполните:
PING
# Должен вернуть: PONG
```

### 6. Проверка MinIO

Откройте в браузере: http://localhost:9001
- Логин: `ussrx_access_key`
- Пароль: `ussrx_secret_key_strong`

---

## 🔧 Troubleshooting

### Проблема: Docker не запускается

**Решение:**
1. Убедитесь, что Docker Desktop запущен
2. Проверьте, что виртуализация включена в BIOS
3. Перезапустите Docker Desktop

### Проблема: Порты заняты

**Решение:**
```powershell
# Проверьте, какие порты заняты
netstat -ano | findstr :3000
netstat -ano | findstr :5432
netstat -ano | findstr :6379

# Остановите контейнеры
docker-compose down

# Измените порты в docker-compose.yml
```

### Проблема: Backend не подключается к PostgreSQL

**Решение:**
1. Проверьте, что PostgreSQL запущен: `docker-compose ps postgres`
2. Проверьте логи: `docker-compose logs postgres`
3. Убедитесь, что в `.env` правильные credentials
4. Подождите 10-15 секунд после запуска PostgreSQL

### Проблема: Frontend не подключается к Backend

**Решение:**
1. Проверьте `FRONTEND_URL` в backend `.env`
2. Проверьте CORS настройки в `backend/src/index.js`
3. Убедитесь, что backend запущен на порту 3000

### Проблема: Monitoring не работает

**Решение:**
1. Проверьте, что все контейнеры запущены: `docker-compose -f docker-compose-monitoring.yml ps`
2. Проверьте логи Prometheus: `docker-compose -f docker-compose-monitoring.yml logs prometheus`
3. Убедитесь, что backend доступен из Docker сети
4. Проверьте `prometheus/prometheus.yml` - правильные ли targets

### Проблема: Backups не работают

**Решение:**
1. Убедитесь, что скрипт исполняемый (chmod +x)
2. Проверьте права на директорию `/backups`
3. Для Windows используйте WSL или Git Bash
4. Проверьте, что PostgreSQL контейнер называется `ussrx-postgres`

---

## 📚 Полезные команды

### Docker

```powershell
# Остановить все контейнеры
docker-compose down

# Остановить и удалить volumes
docker-compose down -v

# Пересобрать контейнеры
docker-compose build --no-cache

# Просмотр логов
docker-compose logs -f [service_name]

# Выполнить команду в контейнере
docker-compose exec [service_name] [command]
```

### Backend

```powershell
cd backend

# Установка зависимостей
npm install

# Запуск в dev режиме
npm run dev

# Запуск в production
npm start

# Тесты
npm run test

# Линтинг
npm run lint
```

### Frontend

```powershell
# Установка зависимостей
npm install

# Запуск dev сервера
npm run dev

# Build для production
npm run build

# Preview production build
npm run preview
```

---

## 🎯 Чеклист первого запуска

- [ ] Docker Desktop установлен и запущен
- [ ] Создан `backend/.env` с правильными значениями
- [ ] Запущен `docker-compose up -d`
- [ ] Все контейнеры работают (`docker ps`)
- [ ] Выполнены миграции базы данных
- [ ] Backend запущен и отвечает на `/health`
- [ ] Frontend запущен и открывается в браузере
- [ ] Redis отвечает на PING
- [ ] MinIO доступен через консоль
- [ ] Monitoring stack запущен (опционально)
- [ ] Backups настроены (опционально)

---

## 📞 Дополнительная помощь

- **Документация:** См. файлы `*_GUIDE.md` в директории проекта
- **Логи:** `docker-compose logs -f` для просмотра логов всех сервисов
- **Health checks:** Всегда проверяйте `/health` endpoint перед началом работы

**Удачи с запуском проекта! 🚀**

