# 🚩 USSR X - Глубокие промпты для Cursor AI

**Дата создания**: 11 ноября 2025  
**Назначение**: Полная доработка архитектуры USSR X  
**Статус**: Готов к реализации

---

## 📊 ТЕКУЩЕЕ СОСТОЯНИЕ

### ✅ Что уже работает:
- ✅ Регистрация и авторизация
- ✅ Backend API (100% готов)
- ✅ Загрузка постов с сервера
- ✅ Создание постов с медиа
- ✅ WebSocket подключение
- ✅ Базовая структура страниц

### ❌ Что нужно доработать:
- ❌ Система подписок/отписок (backend готов, нужна frontend интеграция)
- ❌ USSR стилизация всех компонентов
- ❌ Real-time обновления через WebSocket
- ❌ Система поиска
- ❌ Полноценная система уведомлений
- ❌ USSR геймификация (значки, ранги)

---

## 🔥 ПРОМПТ 1: СИСТЕМА ПОДПИСОК/ОТПИСОК

### Задача:
Интегрировать систему подписок в Profile.tsx с реальным API и USSR стилизацией.

### Технические детали:

**Backend API (уже готов):**
- `POST /api/profiles/:username/follow` - подписаться
- `DELETE /api/profiles/:username/follow` - отписаться
- `GET /api/profiles/:username` - получить профиль с информацией о подписке

**Frontend интеграция:**

1. **Обновить `src/lib/api/client.ts`**:
   - Добавить методы `profiles.followUser()` и `profiles.unfollowUser()`
   - Использовать endpoint `/api/profiles/:username/follow`

2. **Создать компонент `src/components/social/FollowButton.tsx`**:
   ```typescript
   interface FollowButtonProps {
     username: string;
     isFollowing: boolean;
     isOwnProfile: boolean;
     onFollowChange?: (isFollowing: boolean) => void;
   }
   
   // USSR стилизация:
   // - Красная кнопка с неоновым свечением при hover
   // - Анимация при клике
   // - Optimistic updates
   // - Обработка ошибок с откатом
   ```

3. **Обновить `src/pages/Profile.tsx`**:
   - Загружать реальные данные подписки из API
   - Интегрировать FollowButton
   - Real-time обновления через WebSocket событие `user_followed`/`user_unfollowed`

**USSR стилизация:**
- Кнопка "ПОДПИСАТЬСЯ" в красном цвете с золотой рамкой
- Кнопка "ПОДПИСАН" в зеленом цвете с галочкой
- Неоновое свечение при hover
- Анимация как в советских плакатах

**WebSocket события:**
```typescript
socket.on('user_followed', (data: { userId: string; followerId: string }) => {
  // Обновить состояние подписки
});

socket.on('user_unfollowed', (data: { userId: string; followerId: string }) => {
  // Обновить состояние подписки
});
```

---

## 🔥 ПРОМПТ 2: USSR КОМПОНЕНТЫ ГЕЙМИФИКАЦИИ

### Задача:
Создать систему значков, рангов и достижений в советском стиле.

### Компоненты для создания:

#### 1. `src/components/ussr/USSRBadges.tsx`
```typescript
interface USSRBadge {
  id: string;
  name: string;
  description: string;
  icon: string; // Эмодзи или SVG
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  unlockedAt?: Date;
}

// USSR стилизация:
// - Красные звезды для значков
// - Неоновое свечение для редких значков
// - Анимация при получении нового значка
// - Советские символы (серп и молот, звезда)
```

#### 2. `src/components/ussr/USSRRankSystem.tsx`
```typescript
interface USSRRank {
  id: string;
  name: string; // "Рядовой", "Сержант", "Лейтенант", "Генсек"
  level: number;
  minPoints: number;
  icon: string;
  color: string;
}

// USSR стилизация:
// - Визуализация ранга с советской символикой
// - Прогресс-бар до следующего ранга
// - Анимация повышения ранга
// - Золотые акценты для высоких рангов
```

#### 3. `src/components/ussr/USSRMediaGallery.tsx`
```typescript
// Галерея медиа с USSR стилизацией:
// - Красные рамки вокруг изображений
// - Неоновое свечение при hover
// - Советские декоративные элементы
// - Анимация загрузки в стиле пропагандистских плакатов
```

---

## 🔥 ПРОМПТ 3: REAL-TIME ОБНОВЛЕНИЯ

### Задача:
Реализовать real-time обновления через WebSocket для всех функций.

### WebSocket события для реализации:

```typescript
// Подписки
socket.on('user_followed', (data) => {
  // Обновить счетчик подписчиков
  // Показать уведомление
});

socket.on('user_unfollowed', (data) => {
  // Обновить счетчик подписчиков
});

// Посты
socket.on('new_post', (data: Post) => {
  // Добавить новый пост в ленту
  // USSR анимация появления
});

socket.on('post_liked', (data: { postId: string; userId: string; likesCount: number }) => {
  // Обновить счетчик лайков
  // USSR анимация лайка
});

socket.on('post_commented', (data: { postId: string; commentId: string }) => {
  // Обновить счетчик комментариев
});

// Уведомления
socket.on('notification', (data: Notification) => {
  // Показать USSR уведомление
  // Обновить счетчик непрочитанных
});

// Статусы
socket.on('user_online', (data: { userId: string }) => {
  // Показать индикатор онлайн
});

socket.on('user_offline', (data: { userId: string }) => {
  // Скрыть индикатор онлайн
});
```

### Интеграция в компоненты:

1. **Feed.tsx**: Автоматическое добавление новых постов
2. **Profile.tsx**: Real-time обновление счетчиков подписок
3. **PostCard.tsx**: Real-time обновление лайков/комментариев
4. **Messages.tsx**: Real-time получение сообщений
5. **Notifications.tsx**: Real-time уведомления

---

## 🔥 ПРОМПТ 4: СИСТЕМА ПОИСКА

### Задача:
Создать полноценную систему поиска пользователей и постов с USSR стилизацией.

### Компоненты:

#### 1. `src/pages/SearchPage.tsx`
```typescript
// Страница поиска с USSR стилизацией:
// - Поисковая строка в красной рамке
// - Результаты в стиле советских плакатов
// - Фильтры: Пользователи, Посты, Хештеги
// - USSR декоративные элементы
```

#### 2. `src/components/search/UserSearch.tsx`
```typescript
// Поиск пользователей:
// - Карточки пользователей с USSR стилем
// - Кнопка подписки прямо в результатах
// - Статистика пользователя
```

#### 3. `src/components/search/PostSearch.tsx`
```typescript
// Поиск постов:
// - Карточки постов с USSR стилем
// - Фильтры по дате, популярности
// - Хештеги в результатах
```

**API интеграция:**
```typescript
GET /api/search?q=query&type=users|posts&page=1&limit=20
```

---

## 🔥 ПРОМПТ 5: СИСТЕМА УВЕДОМЛЕНИЙ

### Задача:
Создать полноценную систему уведомлений с USSR стилизацией.

### Компоненты:

#### 1. `src/pages/NotificationsPage.tsx`
```typescript
// Страница уведомлений:
// - Список уведомлений с USSR стилем
// - Типы: Лайки, Комментарии, Подписки, Упоминания
// - Фильтры по типам
// - Отметка как прочитанное
```

#### 2. `src/components/ussr/USSRNotifications.tsx`
```typescript
// Компонент уведомления:
// - Красная рамка для непрочитанных
// - Советские иконки для разных типов
// - Анимация появления
// - Звуковые уведомления (опционально)
```

**API интеграция:**
```typescript
GET /api/notifications?page=1&limit=20
POST /api/notifications/:id/read
```

**WebSocket:**
```typescript
socket.on('notification', (data: Notification) => {
  // Показать USSR уведомление
  // Обновить счетчик
});
```

---

## 📁 СТРУКТУРА ФАЙЛОВ ДЛЯ СОЗДАНИЯ

```
src/components/
├── social/
│   ├── FollowButton.tsx          # Кнопка подписки/отписки
│   ├── UserCard.tsx              # Карточка пользователя
│   ├── UserList.tsx              # Список пользователей
│   └── SubscriptionStats.tsx     # Статистика подписок
│
├── ussr/
│   ├── USSRBadges.tsx            # Система значков
│   ├── USSRRankSystem.tsx        # Система рангов
│   ├── USSRMediaGallery.tsx      # Галерея медиа
│   ├── USSRNotifications.tsx      # Уведомления
│   └── USSRStats.tsx             # Статистика
│
├── search/
│   ├── SearchBar.tsx             # Поисковая строка
│   ├── UserSearch.tsx            # Поиск пользователей
│   ├── PostSearch.tsx            # Поиск постов
│   └── SearchFilters.tsx         # Фильтры поиска
│
└── notifications/
    ├── NotificationItem.tsx       # Элемент уведомления
    ├── NotificationList.tsx       # Список уведомлений
    └── NotificationBadge.tsx      # Счетчик непрочитанных
```

---

## 🎨 USSR СТИЛИЗАЦИЯ - ОБЩИЕ ПРИНЦИПЫ

### Цветовая палитра:
```css
--ussr-red: #DC2626;
--ussr-gold: #FFD700;
--ussr-black: #000000;
--ussr-neon-red: #FF1744;
--ussr-neon-blue: #00D9FF;
```

### Визуальные элементы:
- ☭ Серп и молот
- ⭐ Красные звезды
- Неоновое свечение (`neon-glow-red`, `neon-glow-gold`)
- Конструктивистские формы
- Советские плакаты (вдохновение)

### Анимации:
- `star-rotate` - вращение звезды
- `neon-pulse` - пульсация неона
- `fade-in` - появление элементов
- `slide-up` - появление снизу

---

## 🔧 ТЕХНИЧЕСКИЕ ДЕТАЛИ

### API Endpoints (готовы):
```typescript
// Подписки
POST   /api/profiles/:username/follow
DELETE /api/profiles/:username/follow
GET    /api/profiles/:username

// Поиск
GET    /api/search?q=query&type=users|posts

// Уведомления
GET    /api/notifications
POST   /api/notifications/:id/read
```

### WebSocket события (нужно реализовать):
```typescript
// В backend/src/websocket/handlers.js добавить:
socket.on('follow_user', async (data) => {
  // Обработка подписки
  io.emit('user_followed', data);
});

socket.on('unfollow_user', async (data) => {
  // Обработка отписки
  io.emit('user_unfollowed', data);
});
```

---

## 📋 ПРИОРИТЕТЫ РЕАЛИЗАЦИИ

### Приоритет 1 (Критично):
1. ✅ Интеграция загрузки медиа - ЗАВЕРШЕНО
2. 🔄 Система подписок в Profile.tsx
3. ⏳ Real-time обновления постов

### Приоритет 2 (Важно):
4. ⏳ USSR компоненты геймификации
5. ⏳ Система поиска
6. ⏳ Система уведомлений

### Приоритет 3 (Желательно):
7. ⏳ USSR стилизация всех компонентов
8. ⏳ Оптимизация производительности
9. ⏳ E2E тесты

---

## 🚀 ИНСТРУКЦИЯ ДЛЯ CURSOR AI

**Начни с реализации системы подписок:**

1. Создай `src/components/social/FollowButton.tsx` с USSR стилизацией
2. Обнови `src/pages/Profile.tsx` для интеграции с API
3. Добавь real-time обновления через WebSocket
4. Протестируй функциональность

**Затем переходи к USSR компонентам:**

1. Создай `src/components/ussr/USSRBadges.tsx`
2. Создай `src/components/ussr/USSRRankSystem.tsx`
3. Интегрируй в Profile.tsx

**После этого реализуй real-time обновления:**

1. Добавь WebSocket события в backend
2. Интегрируй в Feed.tsx, Profile.tsx, PostCard.tsx
3. Добавь USSR анимации

---

**Статус**: Готов к реализации  
**Приоритет**: Высокий  
**Оценка времени**: 1-2 недели

