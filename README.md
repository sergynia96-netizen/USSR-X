# 🚩 USSR X - Социальная сеть советского киберпанка

Enterprise-уровень федеративная социальная сеть, объединяющая лучшие практики из 50+ open-source проектов.

## ✨ Возможности

- 📝 **Посты** с текстом, изображениями и видео (HLS streaming)
- ❤️ **Лайки, репосты, комментарии** с real-time обновлениями
- 👥 **Подписки и профили** пользователей
- 🎙️ **USSR Spaces** (аудио-комнаты через LiveKit)
- 🌐 **ActivityPub федерация** (совместимость с Mastodon)
- 🔍 **Полнотекстовый поиск** (Elasticsearch)
- 🔔 **Real-time уведомления** через WebSocket
- 🎨 **Soviet Cyberpunk дизайн**
- 📱 **PWA support** (offline + push notifications)
- 🔐 **OAuth2** (Discord, Google)
- 👮 **Admin панель** для модерации

## 🛠️ Технологии

### Backend
- **Runtime**: Node.js 20+ (ES Modules)
- **Framework**: Express.js 4.18.2
- **Real-time**: Socket.IO 4.7.2
- **Voice/Video**: LiveKit
- **Federation**: ActivityPub протокол

### Frontend
- **Framework**: React 18.3, TypeScript 5.3
- **Build**: Vite 6.3.5
- **UI**: Radix UI (30+ компонентов), Tailwind CSS 4.0
- **State**: Zustand, TanStack Query
- **Routing**: React Router v6

### Databases
- **Primary**: PostgreSQL 15 (с партиционированием)
- **Cache**: Redis 7 (cache + pub/sub + queue)
- **Logs**: MongoDB 7 (аналитика)
- **Search**: Elasticsearch 8

### Infrastructure
- **Storage**: MinIO (S3-compatible)
- **Video**: FFmpeg + HLS streaming
- **Monitoring**: Prometheus + Grafana
- **Reverse Proxy**: Nginx
- **Containerization**: Docker + Docker Compose

## 🚀 Быстрый старт

### Для новичков

**📖 Полный гайд для начинающих:** См. [GETTING_STARTED.md](./GETTING_STARTED.md)

**🔍 Проверка совместимости:**
```bash
# Проверьте систему перед запуском
npm run check-compat

# Или напрямую:
node check-compatibility.js        # Windows/macOS/Linux
./check-compatibility.sh          # Linux/macOS
.\check-compatibility.ps1         # Windows PowerShell
```

### Development

```bash
# Клонировать репозиторий
git clone https://github.com/your-org/USSR-X.git
cd USSR-X

# Запустить Docker сервисы
cd backend
docker-compose up -d

# Backend
cd backend
npm install
npm run dev

# Frontend (в новом терминале)
cd ..
npm install
npm run dev
```

Открой http://localhost:5173

### Production

```bash
# Настроить переменные окружения
cp backend/.env.production.example backend/.env.production
# Отредактировать backend/.env.production

# Deploy
./scripts/deploy.sh
```

## 📖 Документация

### Архитектура

USSR X использует гибридную архитектуру, объединяющую лучшие практики:

- **Mastodon** - ActivityPub федерация и модерация
- **Discord Clone** - Real-time WebSocket и voice channels
- **GetStream Twitter** - Audio Spaces и media streaming
- **TikTok Clone** - FYP recommendation алгоритм
- **OpenVK** - Советский UI/UX дизайн
- **MERN Clones** - Масштабируемая архитектура

### API Endpoints

#### Аутентификация
- `POST /api/auth/register` - Регистрация
- `POST /api/auth/login` - Вход
- `POST /api/auth/refresh` - Обновление токена
- `GET /api/auth/me` - Текущий пользователь

#### OAuth2
- `GET /api/oauth/discord` - Discord авторизация
- `GET /api/oauth/google` - Google авторизация

#### Посты
- `POST /api/posts` - Создать пост
- `GET /api/posts` - Лента постов
- `GET /api/posts/:id` - Получить пост
- `DELETE /api/posts/:id` - Удалить пост

#### Взаимодействия
- `POST /api/likes` - Лайкнуть пост
- `DELETE /api/likes/:postId` - Убрать лайк
- `POST /api/comments` - Добавить комментарий
- `GET /api/comments/:postId` - Комментарии поста

#### Профили
- `GET /api/profiles/:username` - Профиль пользователя
- `PATCH /api/profiles/me` - Обновить профиль
- `POST /api/profiles/:username/follow` - Подписаться
- `DELETE /api/profiles/:username/follow` - Отписаться

#### Media
- `POST /api/media/upload` - Загрузить изображения
- `POST /api/media/upload-video` - Загрузить видео
- `POST /api/media/avatar` - Загрузить аватар

#### USSR Spaces
- `POST /api/spaces` - Создать Space
- `GET /api/spaces` - Активные Spaces
- `POST /api/spaces/:id/join` - Подключиться к Space
- `POST /api/spaces/:id/end` - Завершить Space

#### Уведомления
- `GET /api/notifications` - Получить уведомления
- `GET /api/notifications/unread` - Счетчик непрочитанных
- `POST /api/notifications/read` - Отметить как прочитанное

#### Поиск
- `GET /api/search?q=query&type=posts|users` - Универсальный поиск

#### Admin
- `GET /api/admin/stats` - Статистика платформы
- `POST /api/admin/users/:id/ban` - Заблокировать пользователя
- `DELETE /api/admin/posts/:id` - Удалить пост
- `GET /api/admin/reports` - Список репортов

### ActivityPub Endpoints

- `GET /.well-known/webfinger?resource=acct:user@domain` - WebFinger
- `GET /users/:username` - Actor объект
- `POST /users/:username/inbox` - Inbox для активностей
- `GET /users/:username/outbox` - Outbox пользователя

## 🔧 Конфигурация

### Переменные окружения

См. `backend/.env.production.example` для полного списка переменных.

Основные:
- `DOMAIN` - Домен инстанса
- `JWT_SECRET` - Секретный ключ для JWT
- `POSTGRES_*` - Настройки PostgreSQL
- `REDIS_*` - Настройки Redis
- `MINIO_*` - Настройки MinIO
- `LIVEKIT_*` - Настройки LiveKit
- `DISCORD_CLIENT_ID/SECRET` - Discord OAuth
- `GOOGLE_CLIENT_ID/SECRET` - Google OAuth

## 📊 Мониторинг

После деплоя доступны:

- **Grafana**: http://your-domain:3001
- **Prometheus**: http://your-ip:9090
- **Health Check**: https://your-domain/api/health
- **Metrics**: https://your-domain/api/metrics

## 🧪 Тестирование

```bash
# Backend tests
cd backend
npm test

# Frontend tests
npm test

# E2E tests
npm run test:e2e
```

## 📈 Масштабирование

USSR X готов к горизонтальному масштабированию:

- Backend: 3+ реплики через Nginx load balancing
- PostgreSQL: Read replicas
- Redis: Cluster mode
- MinIO: Distributed mode

## 🔒 Безопасность

- ✅ HTTPS всегда
- ✅ JWT с коротким TTL
- ✅ Bcrypt для паролей (12 rounds)
- ✅ Rate limiting на всех endpoints
- ✅ CORS настроен правильно
- ✅ Helmet security headers
- ✅ SQL injection защита
- ✅ XSS защита
- ✅ HTTP Signatures для федерации

## 📄 Лицензия

MIT

## 🚩 Товарищи, объединяйтесь!

USSR X - это результат анализа и объединения лучших практик из 50+ open-source проектов социальных сетей.

**Создано с ❤️ для советского киберпанка**
