# 🚩 USSR X - Быстрый старт

## 📋 Полная установка и запуск (Windows PowerShell)

### Вариант 1: Автоматическая установка (рекомендуется)

```powershell
# Запусти один скрипт - он сделает всё:
.\scripts\full-setup.ps1
```

Этот скрипт выполнит:
1. ✅ Проверку зависимостей (Docker, Node.js)
2. ✅ Установку всех npm пакетов
3. ✅ Запуск Docker сервисов
4. ✅ Применение миграций БД
5. ✅ Запуск Backend и Frontend

### Вариант 2: Пошаговая установка

```powershell
# Шаг 1: Установка зависимостей
.\scripts\setup.ps1

# Шаг 2: Запуск Docker
.\scripts\start-docker.ps1

# Шаг 3: Применение миграций
.\scripts\migrate.ps1

# Шаг 4: Запуск приложения
.\scripts\start.ps1
```

## 🔍 Проверка проекта

Проверь что всё на месте:

```powershell
.\scripts\check-project.ps1
```

## 🛑 Остановка

```powershell
.\scripts\stop.ps1
```

## 📦 Ручная установка зависимостей

Если скрипты не работают, установи вручную:

### Backend

```powershell
cd backend
npm install
npm install openai speakeasy qrcode stripe
cd ..
```

### Frontend

```powershell
npm install
npm install i18next react-i18next i18next-browser-languagedetector
```

## 🗄️ Ручное применение миграций

```powershell
# Через Docker
Get-Content backend\migrations\002_add_activitypub_support.sql | docker exec -i ussrx-postgres psql -U ussrx_admin -d ussrx_db
Get-Content backend\migrations\003_add_activity_handlers.sql | docker exec -i ussrx-postgres psql -U ussrx_admin -d ussrx_db
Get-Content backend\migrations\006_notifications.sql | docker exec -i ussrx-postgres psql -U ussrx_admin -d ussrx_db
Get-Content backend\migrations\007_add_oauth_fields.sql | docker exec -i ussrx-postgres psql -U ussrx_admin -d ussrx_db
Get-Content backend\migrations\010_ai_moderation.sql | docker exec -i ussrx-postgres psql -U ussrx_admin -d ussrx_db
Get-Content backend\migrations\011_gamification.sql | docker exec -i ussrx-postgres psql -U ussrx_admin -d ussrx_db
Get-Content backend\migrations\012_2fa_fields.sql | docker exec -i ussrx-postgres psql -U ussrx_admin -d ussrx_db
Get-Content backend\migrations\013_premium_fields.sql | docker exec -i ussrx-postgres psql -U ussrx_admin -d ussrx_db
Get-Content backend\migrations\014_performance_indexes.sql | docker exec -i ussrx-postgres psql -U ussrx_admin -d ussrx_db
```

## 🌐 Доступ к сервисам

После запуска доступны:

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **Health Check**: http://localhost:3000/health
- **Metrics**: http://localhost:3000/metrics

## ⚙️ Настройка .env

Перед запуском отредактируй `backend\.env`:

```env
# Обязательные настройки
DOMAIN=localhost:3000
FRONTEND_URL=http://localhost:5173
JWT_SECRET=твой_секретный_ключ_минимум_64_символа

# Базы данных (уже настроены для Docker)
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=ussrx_db
POSTGRES_USER=ussrx_admin
POSTGRES_PASSWORD=ussrx_secure_pass_2025

# Опциональные (для Premium фич)
OPENAI_API_KEY=твой_openai_key
AI_MODERATION_ENABLED=false
AI_ANALYSIS_ENABLED=false
STRIPE_SECRET_KEY=твой_stripe_key
```

## 🐛 Решение проблем

### Docker не запускается

```powershell
# Проверь статус Docker Desktop
docker ps

# Перезапусти Docker Desktop
# Затем попробуй снова:
.\scripts\start-docker.ps1
```

### Ошибки миграций

```powershell
# Проверь подключение к БД
docker exec -it ussrx-postgres psql -U ussrx_admin -d ussrx_db -c "SELECT 1;"

# Если таблицы уже существуют, это нормально
# Миграции используют IF NOT EXISTS
```

### Backend не запускается

```powershell
# Проверь логи
cd backend
npm run dev

# Проверь что все зависимости установлены
npm list --depth=0
```

### Frontend не запускается

```powershell
# Проверь зависимости
npm list --depth=0

# Переустанови если нужно
Remove-Item -Recurse -Force node_modules
npm install
```

## 📚 Дополнительная информация

- Полная документация: `README.md`
- Промпт 7 summary: `PROMPT7_SUMMARY.md`
- Структура проекта: см. `backend/src/` и `src/`

## 🎉 Готово!

После успешного запуска открой http://localhost:5173 и наслаждайся USSR X!

