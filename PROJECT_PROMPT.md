# 🚩 USSR X - Полный промпт для работы с проектом

## 📋 Оглавление
1. [Описание проекта](#описание-проекта)
2. [Технологический стек](#технологический-стек)
3. [Архитектура](#архитектура)
4. [Структура проекта](#структура-проекта)
5. [Стиль кода и конвенции](#стиль-кода-и-конвенции)
6. [Основные компоненты](#основные-компоненты)
7. [Роутинг и навигация](#роутинг-и-навигация)
8. [Состояние приложения](#состояние-приложения)
9. [Дизайн-система](#дизайн-система)
10. [Примеры кода](#примеры-кода)

---

## 🎯 Описание проекта

**USSR X** - это советская социальная сеть нового поколения, объединяющая ностальгию по СССР с современными технологиями. Проект представляет собой полнофункциональную социальную платформу с элементами киберпанк-эстетики и неоновыми эффектами.

### Ключевые особенности:
- 📝 **Посты** с текстом, изображениями и видео
- ❤️ **Лайки, репосты, комментарии** с real-time обновлениями
- 👥 **Подписки и профили** пользователей
- 💬 **Сообщения** (Direct Messaging)
- 🏘️ **Сообщества** (Communities)
- 🔔 **Уведомления** в реальном времени
- 🎵 **Музыка** (Music Player)
- 🎬 **Видео** (Video Platform)
- 🛒 **Маркетплейс** (Marketplace)
- 🏆 **Достижения и лидерборд**
- 📊 **Аналитика**
- ⚙️ **Настройки** пользователя
- 🎨 **Neon Mode** (режим неоновых эффектов)

### Целевая аудитория:
- Пользователи, интересующиеся советской тематикой
- Коллекционеры советских артефактов
- Энтузиасты киберпанк-эстетики
- Сообщества с ностальгией по СССР

---

## 🛠️ Технологический стек

### Frontend
- **React 18.3.1** - UI библиотека
- **TypeScript 5.3.3** - Типизация
- **Vite 6.3.5** - Сборщик
- **Tailwind CSS 4.0** - Стилизация
- **Radix UI** - Доступные UI компоненты (30+ компонентов)
- **Lucide React** - Иконки
- **Zustand 5.0.0** - Управление состоянием
- **Socket.IO Client 4.8.1** - WebSocket соединения
- **Three.js 0.181.0** - 3D графика (для landing page)
- **React Router v6** - Роутинг (используется кастомный роутер)

### Backend (опционально, для будущей интеграции)
- **Node.js 20+** - Runtime
- **Express.js** - Web framework
- **Socket.IO** - WebSocket сервер
- **PostgreSQL 15** - Основная БД
- **Redis 7** - Кэш и очереди
- **MongoDB 7** - Аналитика
- **MinIO** - S3-совместимое хранилище

### Инструменты разработки
- **TypeScript** - Строгая типизация
- **ESLint** - Линтинг
- **Vite** - Быстрая разработка с HMR

---

## 🏗️ Архитектура

### Паттерны проектирования:
1. **Component-Based Architecture** - Все UI разбито на переиспользуемые компоненты
2. **Custom Router** - Простой роутер без React Router (легковесный)
3. **State Management** - Zustand для глобального состояния
4. **Custom Hooks** - Переиспользуемая логика в хуках
5. **Feature-Based Structure** - Организация по фичам (features/)

### Принципы:
- **Single Responsibility** - Каждый компонент отвечает за одну задачу
- **DRY** - Избегание дублирования кода
- **Type Safety** - Строгая типизация TypeScript
- **Accessibility** - WCAG 2.1 AA compliance
- **Performance** - Оптимизация рендеринга и загрузки

---

## 📁 Структура проекта

```
src/
├── components/          # Переиспользуемые UI компоненты
│   ├── ui/             # Базовые UI компоненты (Radix UI)
│   ├── Navbar.tsx      # Навигация (мобильная + десктоп)
│   ├── Sidebar.tsx     # Боковая панель
│   ├── Feed.tsx        # Лента постов
│   ├── CreatePost.tsx  # Создание поста
│   └── ...
├── pages/              # Страницы приложения
│   ├── LandingPage.tsx # Стартовая страница (регистрация)
│   ├── Register.tsx    # Регистрация (4 шага)
│   ├── Login.tsx       # Вход
│   ├── Home.tsx        # Главная страница
│   ├── Messages.tsx    # Сообщения
│   ├── Communities.tsx # Сообщества
│   ├── Profile.tsx     # Профиль пользователя
│   ├── Settings.tsx    # Настройки
│   ├── Marketplace.tsx # Маркетплейс
│   ├── Music.tsx       # Музыка
│   ├── Video.tsx       # Видео
│   └── ...
├── features/           # Функциональные модули
│   ├── admin/          # Админ панель
│   └── feed/           # Лента новостей
├── hooks/              # Custom React hooks
│   ├── useStore.ts     # Хук для доступа к Zustand store
│   ├── useSwipe.ts     # Детектор свайпов
│   └── ...
├── lib/                # Утилиты и библиотеки
│   ├── router.ts       # Кастомный роутер
│   ├── socket.ts       # WebSocket клиент
│   ├── mockData.ts     # Моковые данные
│   └── ...
├── store/              # Zustand stores
│   ├── authStore.ts    # Состояние аутентификации
│   └── ...
├── styles/             # Глобальные стили
│   └── globals.css     # Tailwind + кастомные стили
└── types/              # TypeScript типы
    └── index.ts        # Общие типы
```

---

## 📝 Стиль кода и конвенции

### TypeScript
- **Строгая типизация** - избегай `any`, используй конкретные типы
- **Интерфейсы** для объектов и пропсов компонентов
- **Типы** для union types и сложных структур
- **Enum** для константных значений

```typescript
// ✅ Правильно
interface User {
  id: string;
  username: string;
  avatar?: string;
}

type Route = 'home' | 'messages' | 'profile';

// ❌ Неправильно
const user: any = { ... };
```

### React компоненты
- **Functional Components** - только функциональные компоненты
- **Hooks** - используй хуки для состояния и эффектов
- **Props типизация** - всегда типизируй пропсы

```typescript
// ✅ Правильно
interface ButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
}

export function Button({ onClick, children, variant = 'primary' }: ButtonProps) {
  return <button onClick={onClick} className={variant}>{children}</button>;
}

// ❌ Неправильно
export function Button(props: any) {
  return <button>{props.children}</button>;
}
```

### Именование
- **Компоненты**: PascalCase (`UserProfile`, `CreatePost`)
- **Функции/переменные**: camelCase (`getCurrentUser`, `isLoading`)
- **Константы**: UPPER_SNAKE_CASE (`MAX_POST_LENGTH`)
- **Файлы компонентов**: PascalCase (`Navbar.tsx`, `UserProfile.tsx`)
- **Файлы утилит**: camelCase (`router.ts`, `socket.ts`)

### Комментарии
- **Русский язык** для комментариев и документации
- Комментируй сложную логику
- Используй JSDoc для функций

```typescript
/**
 * Форматирует цену в рублях с разделителями тысяч
 * @param price - Цена в копейках
 * @returns Отформатированная строка (например, "10 000 ₽")
 */
function formatPrice(price: number): string {
  return new Intl.NumberFormat('ru-RU').format(price) + ' ₽';
}
```

### Импорты
- **Абсолютные пути** через `@/` алиасы (если настроено)
- **Относительные пути** для локальных файлов
- Группировка: внешние библиотеки → внутренние компоненты → утилиты → типы

```typescript
// ✅ Правильно
import { useState, useEffect } from 'react';
import { MessageCircle, Heart } from 'lucide-react';
import { Button } from '../components/ui/button';
import { formatDate } from '../lib/utils';
import type { Post } from '../types';
```

---

## 🧩 Основные компоненты

### Роутинг (`src/lib/router.ts`)
Кастомный легковесный роутер без React Router:

```typescript
import { router } from '../lib/router';

// Навигация
router.navigate('home');
router.navigate('profile', { userId: '123' });

// Подписка на изменения
useEffect(() => {
  const unsubscribe = router.subscribe((route, params) => {
    setCurrentRoute(route);
  });
  return unsubscribe;
}, []);
```

**Доступные роуты:**
- `landing` - Стартовая страница
- `register` - Регистрация
- `login` - Вход
- `home` - Главная страница
- `messages` - Сообщения
- `communities` - Сообщества
- `explore` - Исследовать
- `notifications` - Уведомления
- `profile` - Профиль
- `settings` - Настройки
- `marketplace` - Маркетплейс
- `music` - Музыка
- `video` - Видео
- `analytics` - Аналитика
- `leaderboard` - Лидерборд
- `achievements` - Достижения
- `premium` - Премиум
- `admin` - Админ панель

### Состояние (`src/store/authStore.ts`, `src/hooks/useStore.ts`)
Zustand для управления состоянием:

```typescript
// Аутентификация
import { useAuthStore } from '../store/authStore';

const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
const login = useAuthStore((state) => state.login);
const logout = useAuthStore((state) => state.logout);

// Глобальное состояние
import { useStore } from '../hooks/useStore';

const { posts, users, addPost, toggleLike } = useStore();
```

### WebSocket (`src/lib/socket.ts`)
Подключение к WebSocket серверу:

```typescript
import { initializeSocket, disconnectSocket } from '../lib/socket';

useEffect(() => {
  initializeSocket('http://localhost:3000');
  return () => disconnectSocket();
}, []);
```

---

## 🎨 Дизайн-система

### Цветовая палитра
- **Soviet Red**: `#c01530` / `#DC2626` - Основной красный
- **Soviet Red Light**: `#ff5459` - Светлый оттенок
- **Soviet Gold**: `#FFD700` - Золотой для акцентов
- **Background Dark**: `#000000` - Основной фон
- **Background Secondary**: `#16181c` - Вторичный фон
- **Background Tertiary**: `#1e2126` - Третичный фон
- **Text Primary**: `#e7e9ea` - Основной текст
- **Text Secondary**: `#71767b` - Вторичный текст
- **Border**: `#2f3336` - Цвет границ

### Tailwind классы
Используй предопределенные классы из `globals.css`:
- `.neon-text-red` - Красное неоновое свечение текста
- `.neon-text-gold` - Золотое неоновое свечение текста
- `.neon-button-red` - Неоновое свечение кнопки
- `.animate-pulse-glow` - Пульсирующее свечение
- `.animate-float` - Плавающая анимация
- `.animate-spin-slow` - Медленное вращение

### Компоненты UI
Все базовые компоненты находятся в `src/components/ui/`:
- `Button` - Кнопки
- `Card` - Карточки
- `Input` - Поля ввода
- `Badge` - Бейджи
- `Tabs` - Вкладки
- `Select` - Выпадающие списки
- `Dialog` - Модальные окна
- И другие Radix UI компоненты

### Советская эстетика
- Используй символ **☭** (серп и молот) для логотипа
- Красные и золотые акценты
- Неоновые эффекты для интерактивных элементов
- Киберпанк-стиль с градиентами и свечением

---

## 💻 Примеры кода

### Создание страницы

```typescript
import { useState } from 'react';
import { router } from '../lib/router';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';

export function MyPage() {
  const [count, setCount] = useState(0);

  const handleNavigate = () => {
    router.navigate('home');
  };

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <Card className="bg-zinc-900/30 border-red-900/20 p-6">
        <h1 className="text-2xl text-red-50 mb-4">Моя страница</h1>
        <p className="text-gray-400 mb-4">Счетчик: {count}</p>
        <Button 
          onClick={() => setCount(count + 1)}
          className="bg-red-600 hover:bg-red-500"
        >
          Увеличить
        </Button>
      </Card>
    </div>
  );
}
```

### Использование состояния

```typescript
import { useStore } from '../hooks/useStore';
import { useAuthStore } from '../store/authStore';

export function PostList() {
  const { posts, toggleLike } = useStore();
  const currentUser = useAuthStore((state) => state.user);

  return (
    <div>
      {posts.map(post => (
        <div key={post.id}>
          <p>{post.content}</p>
          <button onClick={() => toggleLike(post.id)}>
            ❤️ {post.likesCount}
          </button>
        </div>
      ))}
    </div>
  );
}
```

### Компонент с формой

```typescript
import { useState } from 'react';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';

interface FormData {
  title: string;
  description: string;
}

export function CreateForm() {
  const [formData, setFormData] = useState<FormData>({
    title: '',
    description: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Обработка формы
    console.log(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        placeholder="Название"
        value={formData.title}
        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
        className="bg-zinc-900/50 border-red-900/50"
      />
      <Input
        placeholder="Описание"
        value={formData.description}
        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
        className="bg-zinc-900/50 border-red-900/50"
      />
      <Button type="submit" className="bg-red-600 hover:bg-red-500">
        Создать
      </Button>
    </form>
  );
}
```

### Компонент с модальным окном

```typescript
import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../components/ui/dialog';
import { Button } from '../components/ui/button';

export function ModalExample() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Открыть модальное окно</Button>
      </DialogTrigger>
      <DialogContent className="bg-zinc-900 border-red-900/50">
        <DialogHeader>
          <DialogTitle className="text-red-50">Заголовок</DialogTitle>
        </DialogHeader>
        <p className="text-gray-400">Содержимое модального окна</p>
      </DialogContent>
    </Dialog>
  );
}
```

---

## 🔧 Работа с проектом

### Запуск проекта

```bash
# Установка зависимостей
npm install

# Запуск dev сервера
npm run dev

# Проверка типов
npm run type-check

# Сборка для production
npm run build
```

### Структура данных

**Post (Пост):**
```typescript
interface Post {
  id: string;
  userId: string;
  content: string;
  mediaUrls?: string[];
  likesCount: number;
  commentsCount: number;
  retweetsCount: number;
  createdAt: string;
  isLiked?: boolean;
}
```

**User (Пользователь):**
```typescript
interface User {
  id: string;
  username: string;
  displayName: string;
  avatar?: string;
  bio?: string;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  isOnline: boolean;
  isVerified?: boolean;
}
```

**Message (Сообщение):**
```typescript
interface Message {
  id: string;
  chatId: string;
  senderId: string;
  content: string;
  createdAt: string;
  read: boolean;
}
```

### Моковые данные
Все моковые данные находятся в:
- `src/lib/mockData.ts` - Основные данные (посты, пользователи)
- `src/lib/mockDataEntertainment.ts` - Развлекательный контент (музыка, видео, маркетплейс)

---

## 🎯 Важные правила

### ✅ Делай:
1. **Типизируй всё** - используй TypeScript типы
2. **Используй компоненты UI** - не создавай свои базовые компоненты
3. **Следуй дизайн-системе** - используй предопределенные цвета и стили
4. **Комментируй сложную логику** - на русском языке
5. **Оптимизируй рендеринг** - используй `useMemo` и `useCallback` где нужно
6. **Обрабатывай ошибки** - всегда обрабатывай возможные ошибки
7. **Делай код читаемым** - понятные имена переменных и функций

### ❌ Не делай:
1. **Не используй `any`** - всегда типизируй
2. **Не дублируй код** - выноси в переиспользуемые функции/компоненты
3. **Не игнорируй ошибки линтера** - исправляй все предупреждения
4. **Не используй inline стили** - используй Tailwind классы
5. **Не создавай глобальное состояние** - используй Zustand stores
6. **Не забывай про accessibility** - используй семантические HTML теги
7. **Не коммить `.env` файлы** - используй `.env.example`

---

## 📚 Дополнительные ресурсы

### Документация библиотек:
- [React](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Radix UI](https://www.radix-ui.com/)
- [Zustand](https://zustand-demo.pmnd.rs/)
- [Lucide Icons](https://lucide.dev/)
- [Three.js](https://threejs.org/)

### Внутренняя документация:
- `README.md` - Основная документация проекта
- `START_HERE.md` - Быстрый старт
- `IMPLEMENTATION_CHECKLIST.md` - Чеклист реализации
- `NEW_COMPONENTS.md` - Новые компоненты

---

## 🚀 Быстрый старт для нового разработчика

1. **Клонируй репозиторий**
2. **Установи зависимости**: `npm install`
3. **Запусти dev сервер**: `npm run dev`
4. **Изучи структуру**: начни с `src/App.tsx`
5. **Посмотри примеры**: изучи существующие компоненты
6. **Создай свою фичу**: следуй структуре проекта

---

## 💡 Советы

- **Используй автодополнение** - TypeScript подскажет доступные свойства
- **Проверяй консоль** - смотри на ошибки и предупреждения
- **Используй React DevTools** - для отладки компонентов
- **Читай код** - лучший способ понять проект - изучить существующий код
- **Задавай вопросы** - если что-то непонятно, спрашивай

---

**Удачи в разработке, товарищ! 🚩**

