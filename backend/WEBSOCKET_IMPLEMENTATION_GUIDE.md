# USSR X - WebSocket Implementation Guide

## Обзор

Production-ready WebSocket архитектура с Socket.IO и Redis Pub/Sub для real-time функционала.

## Архитектура

### Серверная часть

**Файлы:**
- `backend/src/websocket/server.js` - Основной WebSocket сервер
- `backend/src/websocket/index.js` - Инициализация и экспорт
- `backend/src/websocket/helpers.js` - Вспомогательные функции

**Компоненты:**

1. **Redis Adapter для Multi-Server Setup**
   ```javascript
   import { createAdapter } from '@socket.io/redis-adapter';
   
   this.io.adapter(createAdapter(redisPublisher, redisSubscriber));
   ```

2. **JWT Authentication Middleware**
   - Проверка токена из `handshake.auth.token`
   - Валидация JWT
   - Проверка blacklist в Redis
   - Загрузка пользователя из БД

3. **Rate Limiting по Tier**
   - Free: 100 messages/min
   - Premium: 500 messages/min
   - Enterprise: 2000 messages/min

4. **Namespaces:**
   - `/` - Main namespace (общие события)
   - `/notifications` - Уведомления
   - `/chat` - Личные сообщения
   - `/feed` - Real-time feed updates
   - `/admin` - Административные функции

### Клиентская часть

**Файлы:**
- `src/lib/services/websocket-client.ts` - WebSocket клиент
- `src/hooks/useWebSocket.ts` - React hooks

**Использование:**

```typescript
import { useWebSocket, useNotifications, useTypingIndicator } from '@/hooks/useWebSocket';

// Основное подключение
const { isConnected, wsClient } = useWebSocket();

// Уведомления
const { notifications, unreadCount, markAsRead } = useNotifications();

// Typing indicator
const { typingUsers, startTyping, stopTyping } = useTypingIndicator(chatId);
```

## Namespaces

### Main Namespace (`/`)

**События:**
- `typing_start` / `typing_stop` - Индикаторы печати
- `user_status_changed` - Изменение статуса пользователя

**Rooms:**
- `user:${userId}` - Личная комната пользователя

### Notifications Namespace (`/notifications`)

**События:**
- `get_unread_count` - Получить количество непрочитанных
- `mark_as_read` - Отметить уведомление как прочитанное
- `notification` - Новое уведомление (входящее)
- `unread_count` - Количество непрочитанных (входящее)

**Rooms:**
- `notifications:${userId}` - Комната уведомлений пользователя

### Chat Namespace (`/chat`)

**События:**
- `join_chats` - Присоединиться к чатам
- `send_message` - Отправить сообщение
- `mark_messages_read` - Отметить сообщения как прочитанные
- `new_message` - Новое сообщение (входящее)
- `messages_read` - Сообщения прочитаны (входящее)

**Rooms:**
- `chat:${chatId}` - Комната чата

### Feed Namespace (`/feed`)

**События:**
- `subscribe_to_feeds` - Подписаться на ленты
- `subscribe_to_post` - Подписаться на обновления поста
- `unsubscribe_from_post` - Отписаться от обновлений поста
- `new_post` - Новый пост (входящее)
- `post_update` - Обновление поста (входящее)

**Rooms:**
- `feed:${userId}` - Комната ленты пользователя
- `user:${userId}:posts` - Комната постов пользователя
- `post:${postId}` - Комната поста

### Admin Namespace (`/admin`)

**События:**
- `subscribe_metrics` - Подписаться на метрики
- `broadcast_announcement` - Отправить объявление всем
- `metrics_update` - Обновление метрик (входящее)

**Rooms:**
- `admin-room` - Комната администраторов

## Online/Offline Status

**Реализация:**
- Хранение в Redis: `user:${userId}:online`
- Множество сокетов: `online:${userId}` (SET)
- Broadcast подписчикам при изменении статуса

**Использование:**
```typescript
// Проверка статуса
const isOnline = await wsServer.isUserOnline(userId);

// Установка статуса
await wsServer.setUserOnline(userId, socketId);
await wsServer.setUserOffline(userId, socketId);
```

## Rate Limiting

**Реализация:**
- Token bucket algorithm
- Счетчик сообщений на сокете
- Автоматический сброс каждую минуту

**Настройки:**
```javascript
const rateLimits = {
  free: 100,      // 100 messages per minute
  premium: 500,   // 500 messages per minute
  enterprise: 2000 // 2000 messages per minute
};
```

## Monitoring

**Метрики:**
- Connected users
- Online users (из Redis)
- Messages per second
- Server uptime
- Memory usage

**Логирование:**
- Статистика каждую минуту
- События подключения/отключения
- Ошибки аутентификации

## Graceful Shutdown

**Реализация:**
- Обработка SIGTERM и SIGINT
- Уведомление клиентов о перезапуске
- Ожидание отключения клиентов
- Закрытие всех соединений

## Production Best Practices

1. **Sticky Sessions**
   - Используйте load balancer с sticky sessions
   - Клиент всегда подключается к одному серверу

2. **Redis Adapter**
   - Обязателен для multi-server setup
   - Синхронизирует события между серверами

3. **Connection Recovery**
   - Включен по умолчанию
   - Восстанавливает соединение после разрыва (до 2 минут)

4. **Binary Protocol**
   - Socket.IO использует binary protocol автоматически
   - Минимизирует трафик

5. **Heartbeat/Reconnection**
   - Ping/Pong каждые 25 секунд
   - Timeout 60 секунд
   - Автоматическое переподключение

## Тестирование

### Load Testing с Artillery

```yaml
# artillery-websocket-test.yml
config:
  target: "http://localhost:3000"
  phases:
    - duration: 60
      arrivalRate: 10
    - duration: 300
      arrivalRate: 100
    - duration: 120
      arrivalRate: 200

socketio:
  transports: ["websocket"]

scenarios:
  - name: "WebSocket chat flow"
    engine: socketio
    flow:
      - emit:
          channel: "join_chats"
          data:
            chatIds: ["chat-123"]
      - think: 2
      - emit:
          channel: "send_message"
          data:
            chatId: "chat-123"
            content: "Hello from load test!"
```

**Запуск:**
```bash
artillery run artillery-websocket-test.yml
```

## Environment Variables

```bash
# WebSocket
VITE_WEBSOCKET_URL=http://localhost:3000

# Redis (для adapter)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# JWT
JWT_SECRET=your-secret-key
```

## Troubleshooting

### Проблема: Клиенты не получают события

**Решение:**
- Проверьте Redis adapter
- Убедитесь, что Redis доступен
- Проверьте sticky sessions в load balancer

### Проблема: Высокое потребление памяти

**Решение:**
- Отключите compression (`perMessageDeflate: false`)
- Ограничьте `maxHttpBufferSize`
- Настройте TTL для Redis ключей

### Проблема: Медленное переподключение

**Решение:**
- Увеличьте `reconnectionDelayMax`
- Проверьте сетевую задержку
- Убедитесь, что Redis не перегружен

## Дополнительные ресурсы

- [Socket.IO Documentation](https://socket.io/docs/v4/)
- [Redis Adapter](https://socket.io/docs/v4/redis-adapter/)
- [Production Deployment](https://socket.io/docs/v4/production-deployment/)

