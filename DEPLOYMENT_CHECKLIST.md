# ✅ USSR X - Чеклист для запуска

## 📋 Предварительные требования

- [ ] Docker Desktop установлен и запущен
- [ ] Node.js 20+ установлен
- [ ] PowerShell 7+ (или Windows PowerShell 5.1+)
- [ ] Git (опционально, для клонирования)

## 🔧 Шаг 1: Установка зависимостей

```powershell
.\scripts\setup.ps1
```

Проверь что установилось:
- [ ] Backend зависимости (`backend/node_modules`)
- [ ] Frontend зависимости (`node_modules`)
- [ ] Premium зависимости (openai, speakeasy, qrcode, stripe)
- [ ] i18n зависимости (i18next, react-i18next)

## 🐳 Шаг 2: Запуск Docker сервисов

```powershell
.\scripts\start-docker.ps1
```

Проверь что запустились:
- [ ] PostgreSQL (порт 5432)
- [ ] Redis (порт 6379)
- [ ] MongoDB (порт 27017)
- [ ] MinIO (порт 9000)
- [ ] MinIO Console (порт 9001)
- [ ] Prometheus (порт 9090)
- [ ] Grafana (порт 3001)
- [ ] Elasticsearch (опционально, закомментирован в docker-compose.yml)

Проверка:
```powershell
docker ps
```

## 📊 Шаг 3: Применение миграций

```powershell
.\scripts\migrate.ps1
```

Проверь что применились:
- [ ] 001_billion_scale_schema.sql
- [ ] 002_add_activitypub_support.sql
- [ ] 003_add_activity_handlers.sql
- [ ] 006_notifications.sql
- [ ] 007_add_oauth_fields.sql
- [ ] 010_ai_moderation.sql (опционально)
- [ ] 011_gamification.sql (опционально)
- [ ] 012_2fa_fields.sql (опционально)
- [ ] 013_premium_fields.sql (опционально)
- [ ] 014_performance_indexes.sql (опционально)

Проверка:
```powershell
docker exec -it ussrx-postgres psql -U ussrx_admin -d ussrx_db -c "\dt"
```

## ⚙️ Шаг 4: Настройка .env

Отредактируй `backend\.env`:

```env
# Обязательные
DOMAIN=localhost:3000
FRONTEND_URL=http://localhost:5173
JWT_SECRET=твой_секретный_ключ_минимум_64_символа

# Базы данных (уже настроены для Docker)
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=ussrx_db
POSTGRES_USER=ussrx_admin
POSTGRES_PASSWORD=ussrx_secure_pass_2025

REDIS_HOST=localhost
REDIS_PORT=6379

MONGO_HOST=localhost
MONGO_PORT=27017
MONGO_USER=ussrx_admin
MONGO_PASSWORD=ussrx_mongo_pass_2025

MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_ACCESS_KEY=ussrx_minio
MINIO_SECRET_KEY=ussrx_minio_pass_2025
MINIO_BUCKET=ussrx-media

# Elasticsearch (опционально, закомментирован в docker-compose.yml)
# ELASTICSEARCH_URL=http://localhost:9200

# Опциональные (для Premium фич)
OPENAI_API_KEY=
AI_MODERATION_ENABLED=false
AI_ANALYSIS_ENABLED=false
STRIPE_SECRET_KEY=
```

## 🚀 Шаг 5: Запуск приложения

```powershell
.\scripts\start.ps1
```

Или вручную:

**Терминал 1 (Backend):**
```powershell
cd backend
npm run dev
```

**Терминал 2 (Frontend):**
```powershell
npm run dev
```

## ✅ Шаг 6: Проверка работоспособности

1. **Health Check:**
   ```powershell
   Invoke-RestMethod http://localhost:3000/health
   ```
   Должен вернуть: `{"status": "ok", ...}`

2. **Frontend:**
   Открой http://localhost:5173 в браузере

3. **Backend API:**
   ```powershell
   Invoke-RestMethod http://localhost:3000/api/auth/status
   ```

## 🔍 Проверка интеграции всех промптов

```powershell
.\scripts\verify-integration.ps1
```

Должно показать:
- ✅ Промпт 1: ActivityPub Infrastructure
- ✅ Промпт 2: Authentication & Profiles
- ✅ Промпт 3: Posts & Interactions
- ✅ Промпт 4: Comments & Media
- ✅ Промпт 5: Spaces & Notifications
- ✅ Промпт 6: Production Ready
- ✅ Промпт 7: Premium Features

## 🐛 Решение проблем

### Проблема: Docker контейнеры не запускаются

**Решение:**
```powershell
# Проверь что Docker Desktop запущен
docker ps

# Останови конфликтующие контейнеры
docker ps -a
docker stop <container_id>
docker rm <container_id>

# Перезапусти
.\scripts\start-docker.ps1
```

### Проблема: Ошибки подключения к БД

**Решение:**
```powershell
# Проверь что PostgreSQL запущен
docker ps | Select-String "postgres"

# Проверь подключение
docker exec -it ussrx-postgres psql -U ussrx_admin -d ussrx_db -c "SELECT 1;"

# Если не работает - пересоздай контейнер
cd backend
docker-compose down
docker-compose up -d
```

### Проблема: Backend не запускается

**Решение:**
```powershell
cd backend
npm run dev

# Проверь ошибки в консоли
# Частые проблемы:
# - Отсутствует .env файл
# - Неправильные настройки БД
# - Порт 3000 занят
```

### Проблема: Frontend не запускается

**Решение:**
```powershell
# Проверь зависимости
npm list --depth=0

# Переустанови если нужно
Remove-Item -Recurse -Force node_modules
npm install
```

### Проблема: Миграции не применяются

**Решение:**
```powershell
# Примени вручную через Docker
Get-Content backend\migrations\002_add_activitypub_support.sql | docker exec -i ussrx-postgres psql -U ussrx_admin -d ussrx_db

# Проверь что таблицы созданы
docker exec -it ussrx-postgres psql -U ussrx_admin -d ussrx_db -c "\dt"
```

## 📊 Проверка всех сервисов

```powershell
# PostgreSQL
docker exec -it ussrx-postgres psql -U ussrx_admin -d ussrx_db -c "SELECT version();"

# Redis
docker exec -it ussrx-redis redis-cli ping

# MongoDB
docker exec -it ussrx-mongodb mongosh --eval "db.version()"

# Elasticsearch (опционально, закомментирован)
# Invoke-RestMethod http://localhost:9200

# MinIO
# Открой http://localhost:9001 в браузере
# Логин: ussrx_minio / Пароль: ussrx_minio_pass_2025
```

## 🎉 Готово!

После успешного запуска:
1. ✅ Открой http://localhost:5173
2. ✅ Зарегистрируйся
3. ✅ Создай первый пост
4. ✅ Проверь уведомления
5. ✅ Попробуй поиск
6. ✅ Наслаждайся USSR X!

## 📞 Поддержка

Если что-то не работает:
1. Проверь логи: `docker-compose logs` (в папке backend)
2. Проверь консоль Backend и Frontend
3. Запусти проверку: `.\scripts\verify-integration.ps1`
4. Проверь документацию: `QUICK_START.md`

