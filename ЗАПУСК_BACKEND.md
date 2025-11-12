# 🚀 Запуск Backend - Пошаговая инструкция

## ❌ Проблема: Backend не запускается

Если видишь ошибки WebSocket подключения, значит Backend не запущен.

## ✅ Решение 1: Автоматический запуск (рекомендуется)

```powershell
# Из корневой директории проекта
.\scripts\start-all.ps1
```

Этот скрипт автоматически запустит все необходимое.

---

## ✅ Решение 2: Запуск Backend отдельно

### Вариант A: Через скрипт
```powershell
.\scripts\start-backend.ps1
```

### Вариант B: Вручную (3 команды)

**Открой НОВОЕ окно PowerShell и выполни:**

```powershell
# 1. Переход в директорию backend
cd "d:\USSR X\backend"

# 2. Установка переменной окружения
$env:NODE_ENV = "development"

# 3. Запуск Backend
npm run dev
```

**Важно:** Все 3 команды должны быть выполнены в одном окне PowerShell!

---

## ✅ Решение 3: Полный запуск (Docker + Backend + Frontend)

### Шаг 1: Запуск Docker
```powershell
.\scripts\start-docker.ps1
```

Подожди 30 секунд для готовности сервисов.

### Шаг 2: Запуск Backend
```powershell
.\scripts\start-backend.ps1
```

Или вручную в новом окне:
```powershell
cd "d:\USSR X\backend"
$env:NODE_ENV = "development"
npm run dev
```

### Шаг 3: Запуск Frontend
```powershell
.\scripts\start.ps1
```

Или вручную в новом окне:
```powershell
cd "d:\USSR X"
npm run dev
```

---

## 🔍 Проверка что Backend запущен

### В PowerShell:
```powershell
Invoke-WebRequest -Uri "http://localhost:3000/health" -Method GET
```

### В браузере:
Открой: http://localhost:3000/health

Должен вернуться JSON с `"status": "ok"`

---

## ⚠️ Частые проблемы

### Проблема 1: Команда не выполняется полностью

**Симптом:** Видишь `$env:NODE` но команда не завершается

**Решение:** 
1. Нажми `Ctrl+C` чтобы отменить текущую команду
2. Выполни команды по одной:
   ```powershell
   cd "d:\USSR X\backend"
   ```
   ```powershell
   $env:NODE_ENV = "development"
   ```
   ```powershell
   npm run dev
   ```

### Проблема 2: Порт 3000 занят

**Решение:**
```powershell
# Найти процесс на порту 3000
netstat -ano | findstr ":3000"

# Остановить процесс (замени PID на реальный ID)
taskkill /PID <PID> /F
```

### Проблема 3: Ошибки при запуске

**Проверь:**
1. Docker сервисы запущены: `docker ps`
2. Зависимости установлены: `cd backend; npm install`
3. Файл `.env` существует: `Test-Path backend\.env`

---

## 📋 Чеклист запуска

- [ ] Docker Desktop запущен
- [ ] Docker сервисы запущены (`docker ps`)
- [ ] Backend запущен (проверь `http://localhost:3000/health`)
- [ ] Frontend запущен (проверь `http://localhost:5173`)
- [ ] WebSocket подключение работает (нет ошибок в консоли браузера)

---

## 🎯 Быстрая команда для запуска всего

```powershell
.\scripts\start-all.ps1
```

Это запустит Docker, Backend и Frontend автоматически!

