# 🚩 USSR X - НАЧНИ ОТСЮДА!

## 🎯 Быстрый запуск (Windows PowerShell)

### Вариант 1: Полная автоматическая установка (РЕКОМЕНДУЕТСЯ)

```powershell
# Один скрипт делает ВСЁ:
.\scripts\full-setup.ps1
```

Этот скрипт автоматически:
1. ✅ Проверит Docker и Node.js
2. ✅ Установит все зависимости
3. ✅ Запустит Docker сервисы
4. ✅ Применит все миграции БД
5. ✅ Запустит Backend и Frontend

### Вариант 2: Пошаговый запуск

```powershell
# Шаг 1: Установка зависимостей
.\scripts\setup.ps1

# Шаг 2: Запуск Docker (PostgreSQL, Redis, MongoDB, MinIO, Prometheus, Grafana)
.\scripts\start-docker.ps1

# Шаг 3: Применение миграций БД
.\scripts\migrate.ps1

# Шаг 4: Запуск Backend и Frontend
.\scripts\start.ps1
```

## 🔍 Проверка проекта

Проверь что все 7 промптов интегрированы:

```powershell
.\scripts\verify-integration.ps1
```

Или общая проверка:

```powershell
.\scripts\check-project.ps1
```

## 🛑 Остановка

```powershell
.\scripts\stop.ps1
```

## 📋 Что включено (все 7 промптов)

### ✅ Промпт 1: ActivityPub Infrastructure
- WebFinger, Actor endpoints
- HTTP Signatures
- Inbox/Outbox handlers

### ✅ Промпт 2: Authentication & Profiles
- JWT аутентификация
- Регистрация/логин
- Профили пользователей
- Follow/Unfollow

### ✅ Промпт 3: Posts & Interactions
- CRUD постов
- Лайки real-time
- Лента постов

### ✅ Промпт 4: Comments & Media
- Threaded комментарии
- Media upload (изображения)
- FYP алгоритм

### ✅ Промпт 5: Spaces & Notifications
- USSR Spaces (аудио-комнаты)
- Real-time уведомления
- Elasticsearch поиск

### ✅ Промпт 6: Production Ready
- Video processing (HLS)
- OAuth2 (Discord, Google)
- Admin панель
- Docker production
- Nginx конфигурация
- PWA support

### ✅ Промпт 7: Premium Features
- AI модерация (OpenAI)
- Gamification (ранги, достижения)
- Analytics (MongoDB)
- 2FA (TOTP)
- Premium subscriptions (Stripe)
- Mobile API
- i18n (RU/EN/ZH)

## 🌐 После запуска

Открой в браузере:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **Health Check**: http://localhost:3000/health

## ⚙️ Настройка .env

Перед первым запуском отредактируй `backend\.env`:

```env
# Минимальные настройки для запуска
DOMAIN=localhost:3000
FRONTEND_URL=http://localhost:5173
JWT_SECRET=твой_секретный_ключ_минимум_64_символа_для_безопасности

# Базы данных (уже настроены для Docker)
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=ussrx_db
POSTGRES_USER=ussrx_admin
POSTGRES_PASSWORD=ussrx_secure_pass_2025

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# MongoDB
MONGO_HOST=localhost
MONGO_PORT=27017
MONGO_USER=ussrx_admin
MONGO_PASSWORD=ussrx_mongo_pass_2025

# MinIO
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_ACCESS_KEY=ussrx_minio
MINIO_SECRET_KEY=ussrx_minio_pass_2025
MINIO_BUCKET=ussrx-media

# Elasticsearch (опционально, закомментирован в docker-compose.yml)
# ELASTICSEARCH_URL=http://localhost:9200

# Опциональные (для Premium фич)
OPENAI_API_KEY=твой_openai_key
AI_MODERATION_ENABLED=false
AI_ANALYSIS_ENABLED=false
STRIPE_SECRET_KEY=твой_stripe_key
```

## 🐛 Решение проблем

### Docker не запускается

```powershell
# Проверь что Docker Desktop запущен
docker ps

# Если ошибка портов - останови конфликтующие контейнеры
docker ps -a
docker stop <container_id>
docker rm <container_id>

# Затем запусти снова
.\scripts\start-docker.ps1
```

### Ошибки миграций

Миграции используют `IF NOT EXISTS`, поэтому безопасно запускать несколько раз.

Если видишь ошибки "already exists" - это нормально, значит миграция уже применена.

### Backend не запускается

```powershell
# Проверь логи
cd backend
npm run dev

# Проверь что .env файл существует
Test-Path .env

# Проверь подключение к БД
docker exec -it ussrx-postgres psql -U ussrx_admin -d ussrx_db -c "SELECT 1;"
```

### Frontend не запускается

```powershell
# Проверь зависимости
npm list --depth=0

# Переустанови если нужно
Remove-Item -Recurse -Force node_modules
npm install
```

## 📚 Дополнительная документация

- **QUICK_START.md** - Детальная инструкция по запуску
- **PROMPT7_SUMMARY.md** - Детали Premium фич
- **README.md** - Полная документация проекта

## 🎉 Готово!

После успешного запуска:
1. Открой http://localhost:5173
2. Зарегистрируйся
3. Создай первый пост
4. Наслаждайся USSR X!

**Товарищ, удачи! 🚩**

