# 🚀 USSR X - Полный гайд для новичков

Добро пожаловать в USSR X! Этот гайд поможет вам запустить проект с нуля, даже если вы никогда не работали с подобными технологиями.

## 📋 Содержание

1. [Требования](#требования)
2. [Установка](#установка)
3. [Проверка совместимости](#проверка-совместимости)
4. [Настройка окружения](#настройка-окружения)
5. [Запуск проекта](#запуск-проекта)
6. [Решение проблем](#решение-проблем)
7. [Следующие шаги](#следующие-шаги)

---

## 📦 Требования

### Обязательные компоненты

#### 1. Node.js (версия 20.0.0 или выше)

**Что это?** Node.js - это среда выполнения JavaScript на сервере.

**Как установить?**

**Windows:**
1. Откройте https://nodejs.org/
2. Скачайте LTS версию (рекомендуется)
3. Запустите установщик и следуйте инструкциям
4. Проверьте установку: откройте PowerShell и выполните:
   ```powershell
   node --version
   ```
   Должно показать версию 20.x.x или выше

**macOS:**
```bash
# Через Homebrew (рекомендуется)
brew install node@20

# Или скачайте с https://nodejs.org/
```

**Linux (Ubuntu/Debian):**
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

#### 2. npm (устанавливается вместе с Node.js)

**Что это?** npm - это менеджер пакетов для Node.js.

**Проверка:**
```bash
npm --version
```

#### 3. Git

**Что это?** Git - система контроля версий.

**Установка:**

**Windows:** https://git-scm.com/download/win

**macOS:**
```bash
brew install git
```

**Linux:**
```bash
sudo apt-get install git
```

### Опциональные (но рекомендуемые)

#### 4. Docker и Docker Compose

**Что это?** Docker позволяет запускать базы данных и сервисы в изолированных контейнерах.

**Зачем?** Упрощает настройку PostgreSQL, Redis, MongoDB и других сервисов.

**Установка:**

**Windows:**
1. Скачайте Docker Desktop: https://www.docker.com/products/docker-desktop
2. Установите и перезагрузите компьютер
3. Запустите Docker Desktop

**macOS:**
```bash
brew install --cask docker
```

**Linux:**
```bash
# Ubuntu/Debian
sudo apt-get update
sudo apt-get install docker.io docker-compose-plugin

# Запустите Docker
sudo systemctl start docker
sudo systemctl enable docker
```

**Проверка:**
```bash
docker --version
docker compose version
```

---

## 🔍 Проверка совместимости

Перед началом работы запустите скрипт проверки совместимости:

```bash
# Установите зависимости (если еще не установлены)
npm install

# Запустите проверку
node check-compatibility.js
```

Скрипт проверит:
- ✅ Версию Node.js
- ✅ Наличие npm
- ✅ Установку Docker
- ✅ Свободность портов
- ✅ Наличие конфигурационных файлов
- ✅ Установленные зависимости

**Если есть ошибки** - следуйте рекомендациям скрипта.

---

## 📥 Установка

### Шаг 1: Клонирование репозитория

```bash
# Клонируйте проект
git clone https://github.com/your-org/USSR-X.git
cd USSR-X
```

### Шаг 2: Установка зависимостей Frontend

```bash
# В корневой директории проекта
npm install
```

Это установит все необходимые библиотеки для React приложения.

**Сколько времени займет?** Обычно 2-5 минут, в зависимости от скорости интернета.

### Шаг 3: Установка зависимостей Backend

```bash
# Перейдите в директорию backend
cd backend
npm install
cd ..
```

**Сколько времени займет?** Обычно 3-7 минут.

---

## ⚙️ Настройка окружения

### Шаг 1: Создание файла .env для Backend

```bash
# Перейдите в директорию backend
cd backend

# Скопируйте пример конфигурации
cp .env.example .env

# Откройте файл .env в текстовом редакторе
# Windows:
notepad .env
# macOS/Linux:
nano .env
```

### Шаг 2: Настройка переменных окружения

Минимальная конфигурация для разработки:

```env
# Базовые настройки
NODE_ENV=development
PORT=3000

# JWT секреты (сгенерируйте случайные строки)
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_REFRESH_SECRET=your_super_secret_refresh_key_change_this

# PostgreSQL (для Docker)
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
MONGO_URI=mongodb://ussrx_admin:ussrx_mongo_pass_2025@localhost:27017/ussrx_logs?authSource=admin

# MinIO (S3-совместимое хранилище)
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_ACCESS_KEY=ussrx_access_key
MINIO_SECRET_KEY=ussrx_secret_key
MINIO_PUBLIC_URL=http://localhost:9000

# Elasticsearch
ELASTICSEARCH_URL=http://localhost:9200
```

**Важно:** В production измените все пароли и секреты на безопасные!

### Шаг 3: Запуск Docker сервисов

Если у вас установлен Docker:

```bash
# Перейдите в директорию backend
cd backend

# Запустите все сервисы (PostgreSQL, Redis, MongoDB, MinIO, Elasticsearch)
docker-compose up -d

# Проверьте, что все контейнеры запущены
docker-compose ps
```

Вы должны увидеть что-то вроде:
```
NAME                STATUS
ussrx-postgres      Up
ussrx-redis         Up
ussrx-mongodb       Up
ussrx-minio         Up
ussrx-elasticsearch Up
```

**Если Docker не установлен:** Вам нужно будет установить и настроить все сервисы вручную. См. раздел [Решение проблем](#решение-проблем).

---

## 🚀 Запуск проекта

### Вариант 1: Запуск через скрипты (рекомендуется)

**Windows:**
```powershell
# В корневой директории проекта
.\start-dev-unified.bat
```

**macOS/Linux:**
```bash
# В корневой директории проекта
chmod +x start-dev-unified.sh
./start-dev-unified.sh
```

Эти скрипты автоматически запустят:
- Docker сервисы (если установлен Docker)
- Backend сервер (порт 3000)
- Frontend dev server (порт 5173)

### Вариант 2: Ручной запуск

#### Терминал 1: Backend

```bash
cd backend
npm run dev
```

Вы должны увидеть:
```
🚀 USSR X Backend Server запущен!
📍 Порт: 3000
🌐 Health: http://localhost:3000/health
```

#### Терминал 2: Frontend

```bash
# В корневой директории проекта
npm run dev
```

Вы должны увидеть:
```
  VITE v6.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### Открытие приложения

Откройте браузер и перейдите по адресу:
```
http://localhost:5173
```

Вы должны увидеть главную страницу USSR X!

---

## 🔧 Решение проблем

### Проблема 1: "Port 3000 is already in use"

**Решение:**
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:3000 | xargs kill -9
```

Или измените порт в `backend/.env`:
```env
PORT=3001
```

### Проблема 2: "Cannot connect to PostgreSQL"

**Решение:**

1. Проверьте, запущен ли Docker:
   ```bash
   docker ps
   ```

2. Если контейнер не запущен:
   ```bash
   cd backend
   docker-compose up -d postgres
   ```

3. Проверьте логи:
   ```bash
   docker-compose logs postgres
   ```

### Проблема 3: "Module not found" или ошибки импорта

**Решение:**

1. Удалите `node_modules` и переустановите:
   ```bash
   # Frontend
   rm -rf node_modules package-lock.json
   npm install
   
   # Backend
   cd backend
   rm -rf node_modules package-lock.json
   npm install
   ```

### Проблема 4: "Elasticsearch connection failed"

**Решение:**

Elasticsearch может не запуститься сразу. Подождите 30-60 секунд и проверьте:

```bash
cd backend
docker-compose logs elasticsearch
```

Если ошибки продолжаются, Elasticsearch будет работать в "development bypass" режиме (поиск будет недоступен, но остальные функции работают).

### Проблема 5: Ошибки при регистрации/входе

**Решение:**

1. Проверьте, что все Docker сервисы запущены:
   ```bash
   docker-compose ps
   ```

2. Проверьте логи backend:
   ```bash
   cd backend
   npm run dev
   # Смотрите на ошибки в консоли
   ```

3. Убедитесь, что база данных инициализирована:
   ```bash
   # Backend автоматически создаст таблицы при первом запуске
   # Если нет - проверьте подключение к PostgreSQL
   ```

### Проблема 6: "Docker is not running"

**Решение:**

1. **Windows/macOS:** Запустите Docker Desktop
2. **Linux:** 
   ```bash
   sudo systemctl start docker
   ```

### Проблема 7: Медленная работа

**Решение:**

1. Убедитесь, что у вас достаточно RAM (рекомендуется 8GB+)
2. Закройте другие приложения
3. В development режиме это нормально - в production будет быстрее

---

## 📚 Следующие шаги

### 1. Изучите документацию

- `README.md` - общая информация о проекте
- `USSR_X_TECHNICAL_DOCUMENTATION.md` - техническая документация
- `ARCHITECTURE.md` - архитектура системы

### 2. Попробуйте основные функции

1. **Регистрация:** Создайте новый аккаунт
2. **Создание поста:** Напишите первый пост
3. **Поиск:** Попробуйте найти пользователей и посты
4. **Профиль:** Настройте свой профиль

### 3. Изучите код

**Frontend структура:**
```
src/
├── components/    # React компоненты
├── pages/         # Страницы приложения
├── lib/           # Утилиты и API клиент
└── store/         # Zustand store
```

**Backend структура:**
```
backend/src/
├── routes/        # API роуты
├── services/      # Бизнес-логика
├── config/        # Конфигурация
└── middleware/    # Express middleware
```

### 4. Разработка

**Создание новой функции:**

1. Создайте feature branch:
   ```bash
   git checkout -b feature/my-feature
   ```

2. Внесите изменения

3. Протестируйте локально

4. Создайте Pull Request

### 5. Production деплой

Когда будете готовы к production:

1. Настройте `backend/.env.production`
2. Соберите frontend:
   ```bash
   npm run build
   ```
3. Запустите production сервер:
   ```bash
   cd backend
   npm start
   ```

См. `DEPLOYMENT_CHECKLIST.md` для подробностей.

---

## 🆘 Получение помощи

### Если что-то не работает:

1. **Проверьте логи:**
   - Backend: консоль терминала, где запущен `npm run dev`
   - Docker: `docker-compose logs`

2. **Запустите проверку совместимости:**
   ```bash
   node check-compatibility.js
   ```

3. **Проверьте Issues на GitHub**

4. **Создайте новый Issue** с описанием проблемы

### Полезные команды

```bash
# Остановить все Docker контейнеры
docker-compose down

# Перезапустить все сервисы
docker-compose restart

# Просмотр логов
docker-compose logs -f

# Очистка (удалить все данные!)
docker-compose down -v
```

---

## ✅ Чеклист готовности

Перед началом работы убедитесь:

- [ ] Node.js 20+ установлен
- [ ] npm установлен
- [ ] Git установлен
- [ ] Docker установлен (опционально, но рекомендуется)
- [ ] Проект склонирован
- [ ] Зависимости установлены (frontend и backend)
- [ ] Файл `backend/.env` создан и настроен
- [ ] Docker сервисы запущены
- [ ] Backend запущен на порту 3000
- [ ] Frontend запущен на порту 5173
- [ ] Приложение открывается в браузере

---

## 🎉 Готово!

Теперь вы готовы к разработке на USSR X! 

**Удачи, товарищ! 🚩**

---

*Последнее обновление: 2025*

