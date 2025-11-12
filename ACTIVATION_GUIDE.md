# USSR X - Пошаговый гайд активации проекта
# Версия: 1.0 | Дата: 11 ноября 2025

## 🎯 ЦЕЛЬ
Запустить весь проект USSR X в рабочем состоянии: Backend API, Frontend, Database, Redis, и все сервисы.

---

## 📋 ШАГ 1: ПРОВЕРКА ПРЕДВАРИТЕЛЬНЫХ ТРЕБОВАНИЙ

### 1.1 Проверка Docker
```powershell
# Проверяем версию Docker
docker --version
docker-compose --version

# Если Docker не установлен:
# Скачайте Docker Desktop: https://www.docker.com/products/docker-desktop
```

### 1.2 Проверка Node.js
```powershell
# Проверяем версию Node.js (нужна 20.x)
node --version
npm --version

# Если не установлен:
# Скачайте Node.js 20 LTS: https://nodejs.org/
```

---

## 📋 ШАГ 2: ПОДГОТОВКА ОКРУЖЕНИЯ

### 2.1 Создание .env файлов

**Backend (.env)** - создайте файл `backend/.env`:
```bash
# Application
NODE_ENV=development
PORT=3000
DOMAIN=localhost:3000

# Database
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=ussrx_db
POSTGRES_USER=ussrx_admin
POSTGRES_PASSWORD=ussrx_password

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# MongoDB
MONGO_URI=mongodb://ussrx_admin:ussrx_password@localhost:27017/ussrx_logs?authSource=admin

# MinIO
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_ACCESS_KEY=ussrx_admin
MINIO_SECRET_KEY=ussrx_password

# JWT Secrets (для разработки, в production используйте openssl rand -base64 32)
JWT_SECRET=dev_jwt_secret_key_32_chars_long
JWT_REFRESH_SECRET=dev_refresh_secret_key_32_chars

# CORS
CORS_ORIGIN=http://localhost:5173

# Security
BCRYPT_ROUNDS=10
```

**Frontend (.env)** - создайте файл `src/.env` или `.env` в корне:
```bash
VITE_API_URL=http://localhost:3000
VITE_WEBSOCKET_URL=http://localhost:3000
```

---

## 📋 ШАГ 3: ЗАПУСК DOCKER СЕРВИСОВ

### 3.1 Остановка старых контейнеров
```powershell
# Останавливаем все контейнеры
docker-compose down

# Если есть production контейнеры
docker-compose -f docker-compose.prod.yml down
```

### 3.2 Запуск базовых сервисов (Development)
```powershell
# Запускаем PostgreSQL, Redis, MongoDB, MinIO
docker-compose up -d postgres redis mongodb minio

# Ждем 15 секунд для запуска
Start-Sleep -Seconds 15

# Проверяем статус
docker-compose ps
```

### 3.3 Проверка подключения к БД
```powershell
# Проверяем PostgreSQL
docker-compose exec postgres psql -U ussrx_admin -d ussrx_db -c "SELECT version();"

# Проверяем Redis
docker-compose exec redis redis-cli ping

# Проверяем MongoDB
docker-compose exec mongodb mongosh --eval "db.version()"
```

---

## 📋 ШАГ 4: ИНИЦИАЛИЗАЦИЯ БАЗЫ ДАННЫХ

### 4.1 Применение схемы БД
```powershell
# Применяем упрощенную схему (без sharding)
Get-Content backend/database/schema-simple.sql | docker-compose exec -T postgres psql -U ussrx_admin -d ussrx_db

# Проверяем созданные таблицы
docker-compose exec postgres psql -U ussrx_admin -d ussrx_db -c "\dt"
```

### 4.2 Применение миграций (опционально)
```powershell
# Если нужно применить миграции
Get-Content backend/database/migrations/003_add_activitypub_tables.sql | docker-compose exec -T postgres psql -U ussrx_admin -d ussrx_db
Get-Content backend/database/migrations/005_add_federation_moderation.sql | docker-compose exec -T postgres psql -U ussrx_admin -d ussrx_db
```

---

## 📋 ШАГ 5: УСТАНОВКА ЗАВИСИМОСТЕЙ BACKEND

### 5.1 Установка npm пакетов
```powershell
cd backend
npm install

# Проверяем установку
npm list --depth=0
```

### 5.2 Проверка критических зависимостей
```powershell
# Проверяем наличие ключевых пакетов
npm list express socket.io pg redis mongodb minio jsonwebtoken bcryptjs joi prom-client
```

---

## 📋 ШАГ 6: ИСПРАВЛЕНИЕ ВОЗМОЖНЫХ ОШИБОК

### 6.1 Проверка импортов в index.js
```powershell
# Проверяем наличие всех импортов
cd backend/src
# Убедитесь что все файлы существуют:
# - config/database.js
# - config/environment.js
# - services/*.js
# - middleware/*.js
# - routes/activitypub.js (если используется)
```

### 6.2 Исправление ActivityPub (если вызывает ошибки)
Если `activityPubRoutes` вызывает ошибки, временно закомментируйте:
```javascript
// В backend/src/index.js найдите:
// app.use('/', activityPubRoutes);

// И замените на:
try {
  const activityPubRoutes = await import('./routes/activitypub.js');
  app.use('/', activityPubRoutes.default);
} catch (error) {
  console.warn('⚠️ ActivityPub routes не загружены:', error.message);
}
```

---

## 📋 ШАГ 7: ЗАПУСК BACKEND

### 7.1 Запуск в development режиме
```powershell
cd backend

# Запуск с автоперезагрузкой
npm run dev

# Или обычный запуск
npm start
```

### 7.2 Проверка работы Backend
```powershell
# В новом терминале проверяем health
curl http://localhost:3000/health

# Или через PowerShell
Invoke-RestMethod -Uri "http://localhost:3000/health"

# Проверяем test endpoint
Invoke-RestMethod -Uri "http://localhost:3000/api/test"
```

---

## 📋 ШАГ 8: ЗАПУСК FRONTEND

### 8.1 Установка зависимостей Frontend
```powershell
# В корне проекта
npm install

# Проверяем установку
npm list --depth=0
```

### 8.2 Запуск Frontend dev server
```powershell
# Запуск Vite dev server
npm run dev

# Должен запуститься на http://localhost:5173
```

---

## 📋 ШАГ 9: ТЕСТИРОВАНИЕ

### 9.1 Тест регистрации пользователя
```powershell
# POST запрос на регистрацию
$body = @{
    username = "testuser"
    email = "test@example.com"
    password = "testpassword123"
    displayName = "Test User"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/api/auth/register" -Method POST -Body $body -ContentType "application/json"
```

### 9.2 Тест получения постов
```powershell
# GET запрос на посты
Invoke-RestMethod -Uri "http://localhost:3000/api/posts?page=1&limit=10"
```

---

## 🆘 РЕШЕНИЕ ПРОБЛЕМ

### Проблема: "Cannot find module"
**Решение**: Убедитесь что все зависимости установлены:
```powershell
cd backend
npm install
```

### Проблема: "Connection refused" к БД
**Решение**: Проверьте что Docker контейнеры запущены:
```powershell
docker-compose ps
docker-compose logs postgres
```

### Проблема: "Port already in use"
**Решение**: Остановите процесс на порту или измените PORT в .env:
```powershell
# Найти процесс на порту 3000
netstat -ano | findstr :3000
# Остановить процесс (замените PID)
taskkill /PID <PID> /F
```

### Проблема: ActivityPub routes ошибка
**Решение**: Временно закомментируйте ActivityPub в `backend/src/index.js`:
```javascript
// Закомментируйте строку:
// app.use('/', activityPubRoutes);
```

---

## ✅ ЧЕКЛИСТ УСПЕШНОГО ЗАПУСКА

- [ ] Docker Desktop запущен
- [ ] Контейнеры PostgreSQL, Redis, MongoDB, MinIO запущены
- [ ] База данных инициализирована (таблицы созданы)
- [ ] Backend зависимости установлены (`npm install` в `backend/`)
- [ ] Frontend зависимости установлены (`npm install` в корне)
- [ ] `.env` файлы созданы с правильными значениями
- [ ] Backend запущен на `http://localhost:3000`
- [ ] Frontend запущен на `http://localhost:5173`
- [ ] Health check возвращает `{"status": "OK"}`
- [ ] Регистрация пользователя работает

---

## 🚀 БЫСТРЫЙ СТАРТ (Все в одном скрипте)

Создайте файл `start-dev.ps1` в корне проекта:

```powershell
Write-Host "🚀 USSR X - Development Startup" -ForegroundColor Green

# 1. Проверка Docker
Write-Host "`n1. Checking Docker..." -ForegroundColor Yellow
docker --version
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Docker not found!" -ForegroundColor Red
    exit 1
}

# 2. Запуск Docker сервисов
Write-Host "`n2. Starting Docker services..." -ForegroundColor Yellow
docker-compose up -d postgres redis mongodb minio
Start-Sleep -Seconds 15

# 3. Инициализация БД
Write-Host "`n3. Initializing database..." -ForegroundColor Yellow
Get-Content backend/database/schema-simple.sql | docker-compose exec -T postgres psql -U ussrx_admin -d ussrx_db

# 4. Установка backend зависимостей
Write-Host "`n4. Installing backend dependencies..." -ForegroundColor Yellow
cd backend
if (-not (Test-Path "node_modules")) {
    npm install
}
cd ..

# 5. Установка frontend зависимостей
Write-Host "`n5. Installing frontend dependencies..." -ForegroundColor Yellow
if (-not (Test-Path "node_modules")) {
    npm install
}

# 6. Запуск backend (в фоне)
Write-Host "`n6. Starting backend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; npm run dev"

# 7. Ожидание запуска backend
Write-Host "`n7. Waiting for backend..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# 8. Проверка backend
Write-Host "`n8. Testing backend..." -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "http://localhost:3000/health" -TimeoutSec 5
    Write-Host "✅ Backend is running: $($health.status)" -ForegroundColor Green
} catch {
    Write-Host "⚠️ Backend may still be starting..." -ForegroundColor Yellow
}

# 9. Запуск frontend
Write-Host "`n9. Starting frontend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run dev"

Write-Host "`n✅ Setup complete!" -ForegroundColor Green
Write-Host "`n🌐 Access points:" -ForegroundColor Cyan
Write-Host "   Backend: http://localhost:3000" -ForegroundColor White
Write-Host "   Frontend: http://localhost:5173" -ForegroundColor White
Write-Host "   Health: http://localhost:3000/health" -ForegroundColor White
```

---

**Запуск**: `.\start-dev.ps1`

---

*🚩 Товарищ, следуй инструкциям по порядку! 🇷🇺⭐*

