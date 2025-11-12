# ⚡ USSR X - Быстрый старт всех 10 промптов

## 🎯 Для новичков: Пошаговая инструкция

### 📋 Предварительные требования

1. **Docker Desktop** установлен и запущен
2. **Node.js 20+** установлен (для локальной разработки)
3. **Git** установлен

---

## 🚀 Шаг 1: Первый запуск (5 минут)

### 1.1 Создайте .env файл

**Создайте файл:** `D:\USSR X\backend\.env`

```env
NODE_ENV=development
PORT=3000
FRONTEND_URL=http://localhost:5173

POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=ussrx_db
POSTGRES_USER=ussrx_admin
POSTGRES_PASSWORD=ussrx_secure_pass_2025

REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=ussrx_redis_pass_2025

JWT_SECRET=ussrx_jwt_secret_2025
```

### 1.2 Запустите Docker контейнеры

```powershell
cd "D:\USSR X"
docker-compose up -d
```

**Подождите 30 секунд** для запуска всех сервисов.

### 1.3 Проверьте статус

```powershell
docker-compose ps
```

Все сервисы должны быть в статусе `Up`.

### 1.4 Проверьте health check

```powershell
curl http://localhost:3000/health
```

Должен вернуть JSON с `"status": "ok"`.

---

## 🎯 Шаг 2: Запуск Backend (2 минуты)

### 2.1 Установите зависимости

```powershell
cd backend
npm install
```

### 2.2 Запустите backend

```powershell
npm run dev
```

Backend будет доступен на: **http://localhost:3000**

---

## 🎨 Шаг 3: Запуск Frontend (2 минуты)

### 3.1 Установите зависимости

```powershell
cd "D:\USSR X"
npm install
```

### 3.2 Запустите frontend

```powershell
npm run dev
```

Frontend будет доступен на: **http://localhost:5173**

---

## 📊 Шаг 4: Monitoring Stack (Промпт 7) - 10 минут

### 4.1 Запустите monitoring

```powershell
cd "D:\USSR X"
docker-compose -f docker-compose-monitoring.yml up -d
```

**Подождите 60 секунд** для инициализации.

### 4.2 Откройте сервисы в браузере

- **Prometheus:** http://localhost:9090
- **Grafana:** http://localhost:3001
  - Логин: `admin`
  - Пароль: `ussrx_grafana_admin_2025`
- **Kibana:** http://localhost:5601
- **Jaeger:** http://localhost:16686

### 4.3 Проверьте метрики

```powershell
# Health checks
curl http://localhost:3000/health
curl http://localhost:3000/ready
curl http://localhost:3000/live

# Prometheus metrics
curl http://localhost:3000/metrics
```

---

## 💾 Шаг 5: Настройка Backups (Промпт 10) - 5 минут

### 5.1 Создайте директорию для backups

```powershell
mkdir "D:\USSR X\backups"
mkdir "D:\USSR X\backups\postgres"
```

### 5.2 Сделайте скрипт исполняемым (через WSL или Git Bash)

```bash
# В Git Bash или WSL
cd /mnt/d/USSR\ X/backend/scripts
chmod +x backup-postgres.sh
chmod +x restore-postgres.sh
```

### 5.3 Ручной запуск backup

```bash
# В Git Bash или WSL
cd /mnt/d/USSR\ X/backend/scripts
./backup-postgres.sh
```

Или через Docker:

```powershell
docker-compose exec postgres pg_dump -U ussrx_admin -d ussrx_db > backup.sql
```

### 5.4 Настройка автоматических backups (Windows Task Scheduler)

1. Откройте **Task Scheduler**
2. **Create Basic Task**
3. Название: `USSR X PostgreSQL Backup`
4. Trigger: **Daily**, время: `02:00`
5. Action: **Start a program**
6. Program: `wsl` (или путь к bash.exe)
7. Arguments:
   ```
   bash -c "cd /mnt/d/USSR\ X/backend/scripts && ./backup-postgres.sh"
   ```

---

## 🔍 Шаг 6: Проверка всех компонентов

### 6.1 Проверка Docker контейнеров

```powershell
# Список всех контейнеров
docker ps

# Логи конкретного сервиса
docker-compose logs backend
docker-compose logs postgres
```

### 6.2 Проверка API endpoints

```powershell
# Health
curl http://localhost:3000/health

# Metrics
curl http://localhost:3000/metrics

# Test
curl http://localhost:3000/api/test
```

### 6.3 Проверка Database

```powershell
# Подключение к PostgreSQL
docker-compose exec postgres psql -U ussrx_admin -d ussrx_db

# В psql:
SELECT COUNT(*) FROM users_shard_0;
\q
```

### 6.4 Проверка Redis

```powershell
# Подключение к Redis
docker-compose exec redis redis-cli -a ussrx_redis_pass_2025

# В redis-cli:
PING
# Должен вернуть: PONG
```

### 6.5 Проверка MinIO

Откройте в браузере: **http://localhost:9001**
- Логин: `ussrx_access_key`
- Пароль: `ussrx_secret_key_strong`

---

## 🎯 Все 10 промптов - Краткая сводка

### ✅ Промпт 1-2: Микросервисы
```powershell
docker-compose -f docker-compose.microservices.yml up -d
```

### ✅ Промпт 3-4: Caching & DB Optimization
**Уже интегрировано в backend!** Просто запустите backend.

### ✅ Промпт 5: Security
**Уже интегрировано!** Проверьте:
```powershell
curl http://localhost:3000/health
```

### ✅ Промпт 6: WebSocket
**Работает автоматически!** Откройте:
http://localhost:3000/public/websocket-test.html

### ✅ Промпт 7: Monitoring
```powershell
docker-compose -f docker-compose-monitoring.yml up -d
```
См. Шаг 4 выше.

### ✅ Промпт 8: CI/CD
**Настроено через GitHub Actions!** Файл: `.github/workflows/ci-cd.yml`

### ✅ Промпт 9: Performance
**Уже настроено в vite.config.ts!** Проверьте:
```powershell
npm run build
# Откройте dist/stats.html
```

### ✅ Промпт 10: Backups
См. Шаг 5 выше.

---

## 🐛 Troubleshooting

### Проблема: Порты заняты

```powershell
# Остановите все контейнеры
docker-compose down

# Проверьте, что порты свободны
netstat -ano | findstr :3000
netstat -ano | findstr :5432
```

### Проблема: Backend не подключается к PostgreSQL

1. Проверьте, что PostgreSQL запущен:
   ```powershell
   docker-compose ps postgres
   ```

2. Подождите 10-15 секунд после запуска

3. Проверьте логи:
   ```powershell
   docker-compose logs postgres
   ```

### Проблема: Monitoring не работает

1. Проверьте, что все контейнеры запущены:
   ```powershell
   docker-compose -f docker-compose-monitoring.yml ps
   ```

2. Проверьте логи:
   ```powershell
   docker-compose -f docker-compose-monitoring.yml logs prometheus
   ```

3. Убедитесь, что backend доступен:
   ```powershell
   curl http://localhost:3000/metrics
   ```

---

## 📚 Полезные команды

### Docker

```powershell
# Остановить все
docker-compose down

# Остановить и удалить volumes
docker-compose down -v

# Пересобрать
docker-compose build --no-cache

# Логи
docker-compose logs -f [service_name]
```

### Backend

```powershell
cd backend

# Dev режим
npm run dev

# Production
npm start

# Тесты
npm run test

# Линтинг
npm run lint
```

### Frontend

```powershell
# Dev сервер
npm run dev

# Build
npm run build

# Preview
npm run preview
```

---

## ✅ Чеклист запуска

- [ ] Docker Desktop запущен
- [ ] Создан `backend/.env`
- [ ] Запущен `docker-compose up -d`
- [ ] Все контейнеры работают
- [ ] Backend отвечает на `/health`
- [ ] Frontend открывается в браузере
- [ ] Monitoring stack запущен (опционально)
- [ ] Backups настроены (опционально)

---

## 📖 Дополнительная документация

- **Полный гайд:** `COMPLETE_STARTUP_GUIDE.md`
- **Структура проекта:** `PROJECT_STRUCTURE.md`
- **Security guide:** `backend/SECURITY_IMPLEMENTATION_GUIDE.md`
- **WebSocket guide:** `backend/WEBSOCKET_IMPLEMENTATION_GUIDE.md`
- **Monitoring guide:** `backend/MONITORING_IMPLEMENTATION_GUIDE.md`
- **Disaster recovery:** `backend/DISASTER_RECOVERY_PLAN.md`

---

**Готово! Проект запущен! 🚀**

