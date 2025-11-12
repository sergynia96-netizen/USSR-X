# 🚩 USSR X - Полный промпт для переноса проекта

## 📋 ОПИСАНИЕ ПРОЕКТА

**USSR X** - социальная сеть в стиле Советского киберпанка с архитектурой enterprise-уровня, рассчитанная на миллиард пользователей. Проект сочетает ностальгию по СССР с современными технологиями, создавая уникальный пользовательский опыт.

### Концепция дизайна
- **Тема**: Советский киберпанк (USSR + Neon Cyberpunk)
- **Цветовая схема**: Красный (#DC2626), Золотой (#FFD700), Черный (#000000)
- **Эффекты**: Glassmorphism, неоновые эффекты, пропагандистские плакаты в современном стиле
- **Доступность**: WCAG 2.1 AA compliance обязательна
- **Дизайн**: Заблокирован в Figma (источник истины), визуальные изменения запрещены

---

## 🏗️ АРХИТЕКТУРА ПРОЕКТА

### Структура проекта
```
USSR-X/
├── backend/                 # Node.js backend (ES Modules)
│   ├── src/
│   │   ├── index.js        # Единая точка входа (API + WebSocket)
│   │   ├── config/         # Конфигурация (environment.js, database.js)
│   │   ├── middleware/     # API Gateway pipeline (11 middleware)
│   │   ├── routes/         # API маршруты
│   │   ├── services/       # Бизнес-логика (Redis, WebSocket, FYP)
│   │   └── utils/          # Утилиты (cache, metrics)
│   ├── migrations/         # Миграции БД
│   ├── public/             # Статические файлы
│   └── docker-compose.yml  # Docker сервисы
│
├── src/                     # React frontend
│   ├── components/         # UI компоненты
│   │   └── ui/            # Design System компоненты
│   ├── pages/             # Страницы приложения
│   ├── hooks/             # Custom React hooks
│   ├── lib/               # Утилиты и сервисы
│   ├── styles/            # Design tokens
│   └── store/             # Zustand store
│
├── package.json           # Frontend зависимости
├── vite.config.ts        # Vite конфигурация
└── tsconfig.json         # TypeScript конфигурация
```

### Архитектурные принципы
1. **Backend**: Единая точка входа (API + WebSocket в одном сервере)
2. **Frontend**: Feature-based структура компонентов
3. **State**: Zustand с селекторами для мемоизации
4. **Routing**: React Router v6 с lazy loading
5. **API**: Универсальный клиент с кэшированием и retry логикой
6. **Масштабируемость**: Горизонтальное масштабирование (Kubernetes-ready)

---

## 🛠️ ТЕХНОЛОГИЧЕСКИЙ СТЕК

### Frontend
```json
{
  "framework": "React 18.3.1",
  "language": "TypeScript 5.3.3",
  "build": "Vite 6.3.5",
  "styling": "Tailwind CSS 4.0",
  "ui": "@radix-ui/* (30+ компонентов)",
  "icons": "lucide-react 0.487.0",
  "forms": "react-hook-form 7.55.0",
  "state": "Zustand",
  "routing": "React Router v6",
  "websocket": "socket.io-client 4.8.1",
  "charts": "recharts 2.15.2",
  "notifications": "sonner 2.0.3"
}
```

### Backend
```json
{
  "runtime": "Node.js >=20.0.0",
  "framework": "Express.js 4.18.2",
  "language": "JavaScript ES Modules",
  "websocket": "Socket.IO 4.7.2",
  "database": {
    "postgresql": "pg 8.11.3",
    "redis": "redis 4.6.11",
    "mongodb": "mongodb 6.3.0"
  },
  "auth": "jsonwebtoken 9.0.2",
  "validation": "joi 17.13.3",
  "security": "helmet 7.1.0, bcryptjs 2.4.3",
  "monitoring": "prom-client 15.1.3",
  "caching": "lru-cache 10.4.3"
}
```

### Infrastructure
- **PostgreSQL 15**: Основная БД (партиционирование для масштабирования)
- **Redis 7**: Кэш, сессии, rate limiting, Pub/Sub
- **MongoDB 7**: Логи и аналитика
- **MinIO**: S3-совместимое хранилище
- **Docker Compose**: Оркестрация сервисов
- **Prometheus + Grafana**: Мониторинг

---

## 📦 ЗАВИСИМОСТИ

### Frontend (package.json)
```json
{
  "dependencies": {
    "@radix-ui/react-accordion": "^1.2.3",
    "@radix-ui/react-alert-dialog": "^1.1.6",
    "@radix-ui/react-avatar": "^1.1.3",
    "@radix-ui/react-checkbox": "^1.1.4",
    "@radix-ui/react-collapsible": "^1.1.3",
    "@radix-ui/react-context-menu": "^2.2.6",
    "@radix-ui/react-dialog": "^1.1.6",
    "@radix-ui/react-dropdown-menu": "^2.1.6",
    "@radix-ui/react-hover-card": "^1.1.6",
    "@radix-ui/react-label": "^2.1.2",
    "@radix-ui/react-menubar": "^1.1.6",
    "@radix-ui/react-navigation-menu": "^1.2.5",
    "@radix-ui/react-popover": "^1.1.6",
    "@radix-ui/react-progress": "^1.1.2",
    "@radix-ui/react-radio-group": "^1.2.3",
    "@radix-ui/react-scroll-area": "^1.2.3",
    "@radix-ui/react-select": "^2.1.6",
    "@radix-ui/react-separator": "^1.1.2",
    "@radix-ui/react-slider": "^1.2.3",
    "@radix-ui/react-slot": "^1.1.2",
    "@radix-ui/react-switch": "^1.1.3",
    "@radix-ui/react-tabs": "^1.1.3",
    "@radix-ui/react-toggle": "^1.1.2",
    "@radix-ui/react-toggle-group": "^1.1.2",
    "@radix-ui/react-tooltip": "^1.1.8",
    "class-variance-authority": "^0.7.1",
    "clsx": "*",
    "cmdk": "^1.1.1",
    "embla-carousel-react": "^8.6.0",
    "input-otp": "^1.4.2",
    "lucide-react": "^0.487.0",
    "motion": "*",
    "next-themes": "^0.4.6",
    "react": "^18.3.1",
    "react-day-picker": "^8.10.1",
    "react-dom": "^18.3.1",
    "react-hook-form": "^7.55.0",
    "react-resizable-panels": "^2.1.7",
    "recharts": "^2.15.2",
    "socket.io-client": "^4.8.1",
    "sonner": "^2.0.3",
    "tailwind-merge": "*",
    "vaul": "^1.1.2"
  },
  "devDependencies": {
    "@types/node": "^20.10.0",
    "@types/react": "^19.2.2",
    "@types/react-dom": "^19.2.2",
    "@vitejs/plugin-react-swc": "^3.10.2",
    "typescript": "^5.3.3",
    "vite": "^6.3.5"
  }
}
```

### Backend (backend/package.json)
```json
{
  "type": "module",
  "dependencies": {
    "@jest/globals": "^30.2.0",
    "bcryptjs": "^2.4.3",
    "compression": "^1.7.4",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "express": "^4.18.2",
    "express-rate-limit": "^7.1.5",
    "express-validator": "^7.0.1",
    "helmet": "^7.1.0",
    "joi": "^17.13.3",
    "jsonwebtoken": "^9.0.2",
    "lru-cache": "^10.4.3",
    "minio": "^7.1.3",
    "mongodb": "^6.3.0",
    "morgan": "^1.10.0",
    "pg": "^8.11.3",
    "prom-client": "^15.1.3",
    "redis": "^4.6.11",
    "socket.io": "^4.7.2",
    "socket.io-client": "^4.8.1",
    "supertest": "^7.1.4",
    "uuid": "^13.0.0",
    "winston": "^3.11.0"
  }
}
```

---

## ⚙️ КОНФИГУРАЦИЯ

### TypeScript (tsconfig.json)
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    },
    "noEmit": true,
    "skipLibCheck": true
  },
  "include": ["src"],
  "exclude": ["node_modules", "build", "dist", "**/*.d.ts"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

### Vite (vite.config.ts)
```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    extensions: ['.js', '.jsx', '.ts', '.tsx', '.json'],
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    target: 'esnext',
    outDir: 'build',
  },
  server: {
    port: 5173,
    host: 'localhost',
    open: true,
    hmr: false,
  },
});
```

### Docker Compose (backend/docker-compose.yml)
```yaml
services:
  postgres:
    image: postgres:15
    container_name: ussrx-postgres
    environment:
      POSTGRES_USER: ussrx_admin
      POSTGRES_PASSWORD: ussrx_secure_pass_2025
      POSTGRES_DB: ussrx_db
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ussrx_admin"]
      interval: 10s
      timeout: 5s
      retries: 5
  
  redis:
    image: redis:7-alpine
    container_name: ussrx-redis
    ports:
      - "6379:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5
  
  mongodb:
    image: mongo:7
    container_name: ussrx-mongodb
    environment:
      MONGO_INITDB_ROOT_USERNAME: ussrx_admin
      MONGO_INITDB_ROOT_PASSWORD: ussrx_mongo_pass_2025
      MONGO_INITDB_DATABASE: ussrx_logs
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db
    healthcheck:
      test: ["CMD", "mongosh", "--eval", "db.adminCommand('ping')"]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:
  mongodb_data:
```

### Backend Environment (backend/src/config/environment.js)
```javascript
export const config = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT || '3000', 10),
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:5173',
  
  database: {
    postgres: {
      host: process.env.POSTGRES_HOST || 'localhost',
      port: parseInt(process.env.POSTGRES_PORT || '5432', 10),
      database: process.env.POSTGRES_DB || 'ussrx_db',
      user: process.env.POSTGRES_USER || 'ussrx_admin',
      password: process.env.POSTGRES_PASSWORD || 'ussrx_secure_pass_2025',
      poolSize: parseInt(process.env.DB_MAX_CONNECTIONS || '20', 10),
    },
    redis: {
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379', 10),
      password: process.env.REDIS_PASSWORD || undefined,
    },
    mongodb: {
      host: process.env.MONGO_HOST || 'localhost',
      port: parseInt(process.env.MONGO_PORT || '27017', 10),
      user: process.env.MONGO_USER || 'ussrx_admin',
      password: process.env.MONGO_PASSWORD || 'ussrx_mongo_pass_2025',
      database: process.env.MONGO_DB || 'ussrx_logs',
    },
  },
  
  security: {
    jwtSecret: process.env.JWT_SECRET || 'dev_jwt_secret_not_for_production',
    jwtAccessExpiry: parseInt(process.env.JWT_ACCESS_EXPIRY || '3600', 10),
    jwtRefreshExpiry: parseInt(process.env.JWT_REFRESH_EXPIRY || '604800', 10),
    bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS || '10', 10),
  },
};
```

---

## 🎨 DESIGN SYSTEM

### Цветовая палитра
```typescript
// src/styles/colors.ts
export const colors = {
  // Основные цвета СССР
  red: {
    50: '#FEE2E2',
    500: '#DC2626',  // Основной красный
    600: '#B91C1C',
    900: '#7F1D1D',
  },
  gold: {
    400: '#FFD700',  // Золотой
    500: '#FFC107',
  },
  black: '#000000',
  white: '#FFFFFF',
  
  // Neon эффекты
  neon: {
    red: '#FF0066',
    blue: '#00FFFF',
    green: '#00FF00',
  },
};
```

### Типографика
- **Заголовки**: Жирные, пропагандистский стиль
- **Текст**: Читаемый, WCAG AA compliant
- **Кириллица**: Поддержка русского языка обязательна

### Компоненты Design System
Все компоненты в `src/components/ui/` основаны на Radix UI:
- Accordion, Alert, AlertDialog, Avatar, Badge, Button
- Card, Checkbox, Dialog, DropdownMenu, Form
- Input, Label, Popover, Progress, RadioGroup
- Select, Separator, Slider, Switch, Tabs
- Tooltip, и другие...

Каждый компонент:
- Использует `cn()` утилиту для объединения классов
- Поддерживает варианты через `class-variance-authority`
- Полностью типизирован TypeScript
- Соответствует WCAG 2.1 AA

---

## 🔐 БЕЗОПАСНОСТЬ

### Backend Security
1. **Helmet.js**: Защита заголовков HTTP
2. **CORS**: Настроен для фронтенда
3. **Rate Limiting**: Redis-based, <500μs проверка
4. **JWT Authentication**: <10ms валидация
5. **Input Validation**: Joi схемы для всех входных данных
6. **Password Hashing**: bcryptjs с 10 раундами
7. **SQL Injection**: Защита через параметризованные запросы

### Frontend Security
1. **XSS Protection**: React автоматически экранирует
2. **CSRF**: JWT токены в Authorization header
3. **Secure Storage**: Токены в памяти, не localStorage
4. **Input Sanitization**: Все пользовательские данные валидируются

---

## 📡 API ARCHITECTURE

### API Gateway Pipeline (11 middleware)
1. Request ID generation (UUID)
2. Security headers (Helmet)
3. CORS
4. Compression
5. Logging (Morgan)
6. Body parsing
7. Rate limiting (Redis)
8. JWT Authentication
9. Request validation (Joi)
10. Response formatting
11. Error handling

### Основные эндпоинты
```
GET    /health              # Health check
GET    /metrics             # Prometheus metrics
GET    /                    # Landing page

POST   /api/auth/register   # Регистрация
POST   /api/auth/login      # Вход
GET    /api/auth/status     # Статус авторизации

GET    /api/posts           # Получить посты (пагинация)
POST   /api/posts           # Создать пост

POST   /api/likes           # Лайк/анлайк
GET    /api/likes/posts/:id # Лайки поста
GET    /api/likes/check     # Проверить лайк

GET    /api/users           # Список пользователей

GET    /api/fyp/feed        # Персональная лента (FYP алгоритм)
POST   /api/fyp/interaction # Записать взаимодействие

WebSocket /socket.io        # Real-time события
```

### Формат ответа API
```json
{
  "success": true,
  "data": { ... },
  "requestId": "uuid",
  "timestamp": "ISO 8601"
}
```

---

## 🔄 REAL-TIME FEATURES

### WebSocket Events
- `post:liked` - Лайк поста
- `post:commented` - Комментарий к посту
- `post:created` - Новый пост
- `message:received` - Новое сообщение
- `user:online` - Пользователь онлайн
- `user:offline` - Пользователь офлайн

### Redis Pub/Sub
- Каналы для каждого типа события
- Горизонтальное масштабирование через Redis adapter
- Автоматическая синхронизация между серверами

---

## 🎯 FYP ALGORITHM (For You Page)

### Архитектура
1. **Candidate Generation** (<100ms): Генерация 100 кандидатов
2. **Feature Extraction**: Извлечение признаков пользователя и постов
3. **Ranking** (<50ms): Ранжирование 100 → 20 постов
4. **A/B Testing**: Поддержка экспериментов

### Файлы
- `backend/src/services/fyp/index.ts` - Главный сервис
- `backend/src/services/fyp/candidates.ts` - Генерация кандидатов
- `backend/src/services/fyp/ranking.ts` - Ранжирование
- `backend/src/services/fyp/features.ts` - Признаки
- `backend/src/services/fyp/experiments.ts` - A/B тестирование

---

## 📊 MONITORING

### Prometheus Metrics
- HTTP request duration
- Database query latency
- Redis operations
- WebSocket connections
- Error rates
- Rate limit hits

### Grafana Dashboards
- System Overview
- API Performance
- Database Performance
- WebSocket Performance
- Cache Performance
- Circuit Breakers
- Business Metrics

---

## 🚀 ЗАПУСК ПРОЕКТА

### 1. Установка зависимостей
```bash
# Frontend
npm install

# Backend
cd backend
npm install
```

### 2. Запуск баз данных
```bash
cd backend
docker-compose up -d
```

### 3. Запуск Backend
```bash
cd backend
npm run dev
# Backend запустится на http://localhost:3000
```

### 4. Запуск Frontend
```bash
npm run dev
# Frontend запустится на http://localhost:5173
```

### 5. Проверка
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000
- Health: http://localhost:3000/health
- Metrics: http://localhost:3000/metrics

---

## 📝 СТАНДАРТЫ КОДА

### TypeScript
- **100% типизация**: Запрещено использование `any`
- **Строгий режим**: `strict: true`
- **Комментарии**: Русский язык для документации
- **Именование**: camelCase (переменные), PascalCase (компоненты)

### React
- **Функциональные компоненты**: Только функциональные компоненты
- **Hooks**: Использование custom hooks для логики
- **Мемоизация**: React.memo, useMemo, useCallback где необходимо
- **Accessibility**: Все интерактивные элементы доступны

### Backend
- **ES Modules**: Использование `import/export`
- **Async/Await**: Предпочтительно перед промисами
- **Error Handling**: Централизованная обработка ошибок
- **Logging**: Структурированное логирование через Winston

---

## 🚫 ЗАПРЕЩЕНО

1. ❌ Изменять дизайн (Figma - источник истины)
2. ❌ Использовать `any` в TypeScript
3. ❌ Хардкодить секреты и пароли
4. ❌ Создавать дублирующие конфигурационные файлы
5. ❌ Смешивать backend и frontend логику
6. ❌ Создавать циклические зависимости
7. ❌ Коммитить `.env` файлы

---

## 🎯 ЦЕЛЕВЫЕ МЕТРИКИ ПРОИЗВОДИТЕЛЬНОСТИ

- **Query Latency (p99)**: <50ms
- **API Response**: <100ms
- **Gateway Latency**: <5ms
- **Rate Limit Check**: <500μs
- **Throughput**: 100K req/sec
- **Cache Hit Rate**: >85%
- **Bundle Size**: <500KB (gzipped JS), <50KB (gzipped CSS)
- **First Contentful Paint**: <1.5s
- **Lighthouse Score**: 90+

---

## 📚 КЛЮЧЕВЫЕ ФАЙЛЫ ДЛЯ ИЗУЧЕНИЯ

### Frontend
- `src/App.tsx` - Главный компонент приложения
- `src/main.tsx` - Точка входа
- `src/components/ui/*` - Design System компоненты
- `src/lib/api/client.ts` - API клиент
- `src/lib/router.ts` - Роутинг
- `src/store/index.ts` - Zustand store

### Backend
- `backend/src/index.js` - Единая точка входа
- `backend/src/config/environment.js` - Конфигурация
- `backend/src/middleware/pipeline.js` - API Gateway pipeline
- `backend/src/services/redis.js` - Redis unified service
- `backend/src/services/websocket.js` - WebSocket handlers
- `backend/src/routes/*` - API маршруты

---

## 🔧 ИСПРАВЛЕННЫЕ ПРОБЛЕМЫ

1. **TypeScript конфигурация**: Добавлен `composite: true` в tsconfig.node.json
2. **Импорты модулей**: Исправлены пути импортов (убраны версии из путей)
3. **FYP сервисы**: Исправлены импорты `.js` → `.ts` в TypeScript файлах
4. **Docker Compose**: Добавлен MongoDB, исправлен пароль PostgreSQL
5. **Аутентификация**: Исправлен импорт `authenticate` → `authenticateJWT`

---

## 📞 КОНТАКТЫ И ДОКУМЕНТАЦИЯ

- **README.md**: Основная документация проекта
- **.cursorrules**: Правила для AI ассистентов
- **ARCHITECTURE.md**: Детальная архитектура (если существует)

---

## ✅ ЧЕКЛИСТ ПРИ ПЕРЕНОСЕ

1. ✅ Установить все зависимости (frontend + backend)
2. ✅ Настроить Docker Compose для баз данных
3. ✅ Проверить переменные окружения
4. ✅ Запустить базы данных (PostgreSQL, Redis, MongoDB)
5. ✅ Запустить backend и проверить подключение к БД
6. ✅ Запустить frontend и проверить подключение к API
7. ✅ Проверить WebSocket соединение
8. ✅ Проверить health endpoints
9. ✅ Проверить метрики Prometheus
10. ✅ Убедиться, что все импорты работают корректно

---

**КРИТИЧЕСКИ ВАЖНО**: При переносе проекта убедитесь, что все пути импортов используют абсолютные пути через `@/` алиас, и что все TypeScript файлы правильно типизированы без использования `any`.

