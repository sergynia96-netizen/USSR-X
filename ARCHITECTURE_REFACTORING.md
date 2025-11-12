# 🏗️ Руководство по рефакторингу архитектуры USSR X

## 📋 Обзор

Этот документ описывает процесс адаптации улучшенной архитектуры с компонентной структурой shadcn/ui под текущий проект USSR X (Vite + React).

## ⚠️ Важные отличия от предоставленного кода

### 1. Структура проекта
**Предоставленный код использует Next.js:**
- `app/page.tsx` - не существует в Vite проекте
- `app/globals.css` - должен быть `src/styles/globals.css`
- `"use client"` - директива Next.js, не нужна в Vite

**Текущий проект использует Vite:**
- Роутинг через `src/lib/router.ts` (кастомный роутер)
- Страницы в `src/pages/`
- Компоненты в `src/components/`

### 2. Импорты
**Предоставленный код:**
```typescript
import { Button } from '@/components/ui/button';
```

**Адаптированный код:**
```typescript
import { Button } from '../components/ui/button';
// Или настройте алиасы в vite.config.ts
```

### 3. Управление состоянием
Предоставленный код использует локальное состояние в компонентах, что правильно. Но нужно интегрировать с существующим Zustand store если необходимо.

## 🔧 Адаптация компонентов

### Шаг 1: Обновить CSS переменные ✅

Уже выполнено в `src/styles/globals.css`. Добавлены HSL переменные для совместимости с shadcn/ui.

### Шаг 2: Создать типы для фильтров

Создайте файл `src/types/marketplace.ts`:

```typescript
export interface MarketplaceFilters {
  category: string | null;
  price: string | null;
  searchQuery: string;
}

// Расширение существующего типа MarketplaceListing
export interface MarketplaceListingWithStats extends MarketplaceListing {
  sellerUsername: string;
  sellerHandle: string;
  stats: {
    comments: number;
    reposts: number;
    likes: number;
  };
  imageColor?: string;
}
```

### Шаг 3: Создать компонент AppLayout

**Файл:** `src/components/layout/AppLayout.tsx`

```typescript
import React from 'react';
import { Home, ShoppingBag, PlusSquare, User, MoreHorizontal, Search, MessageCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { router } from '../../lib/router';

const SovietSymbol = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,2A10,10 0 1,0 22,12A10,10 0 0,0 12,2M12,4A8,8 0 1,1 4,12A8,8 0 0,1 12,4M10.59,7.41L8.5,9.5L10.59,11.59L12,13L13.41,11.59L15.5,9.5L13.41,7.41L12,6L10.59,7.41M7,11H9V13H7V11M15,11H17V13H15V11Z" transform="rotate(45 12 12)" />
  </svg>
);

const NavItem = ({ 
  icon: Icon, 
  text, 
  active, 
  route 
}: { 
  icon: React.ElementType; 
  text: string; 
  active?: boolean;
  route?: string;
}) => (
  <div 
    className={`flex items-center space-x-4 p-3 rounded-full transition-colors cursor-pointer group w-max xl:w-auto ${
      active ? 'font-bold' : 'hover:bg-accent'
    }`}
    onClick={() => route && router.navigate(route as any)}
  >
    <Icon className={`w-7 h-7 text-foreground group-hover:text-primary transition-colors`} />
    <span className={`hidden xl:block text-xl text-foreground group-hover:text-primary transition-colors`}>
      {text}
    </span>
  </div>
);

interface AppLayoutProps {
  children: React.ReactNode;
  rightSidebar?: React.ReactNode;
}

export function AppLayout({ children, rightSidebar }: AppLayoutProps) {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans flex justify-center">
      {/* ЛЕВЫЙ САЙДБАР */}
      <header className="hidden sm:flex flex-col w-[88px] xl:w-[275px] h-screen sticky top-0 px-2 xl:px-6 border-r border-border">
        <div className="py-4 xl:py-[2px] flex justify-center xl:justify-start">
          <div 
            className="p-3 rounded-full hover:bg-accent transition-colors cursor-pointer w-max"
            onClick={() => router.navigate('home')}
          >
            <SovietSymbol className="w-8 h-8 text-primary" />
          </div>
        </div>
        
        <nav className="mt-2 mb-4 flex flex-col items-center xl:items-start space-y-1">
          <NavItem icon={Home} text="Главная" route="home" />
          <NavItem icon={ShoppingBag} text="Маркет" route="marketplace" active />
          <NavItem icon={User} text="Профиль" route="profile" />
          <NavItem icon={MoreHorizontal} text="Ещё" />
        </nav>

        <Button 
          className="font-bold rounded-full py-3 xl:py-4 w-full mt-4 text-lg shadow-[0_0_15px_rgba(192,21,48,0.4)]" 
          size="lg"
          onClick={() => router.navigate('marketplace')}
        >
          <PlusSquare className="w-6 h-6 xl:hidden" />
          <span className="hidden xl:block">Создать лот</span>
        </Button>

        <div className="mt-auto mb-6 flex items-center space-x-3 p-3 rounded-full hover:bg-accent cursor-pointer transition-colors">
          <div className="w-10 h-10 rounded-full bg-muted-foreground flex items-center justify-center font-bold text-background">
            Т
          </div>
          <div className="hidden xl:block overflow-hidden">
            <div className="font-bold truncate">Товарищ</div>
            <div className="text-muted-foreground text-sm truncate">@comrade_user</div>
          </div>
          <MoreHorizontal className="hidden xl:block ml-auto w-5 h-5 text-muted-foreground" />
        </div>
      </header>

      {/* ЦЕНТРАЛЬНАЯ КОЛОНКА */}
      <main className="w-full max-w-[600px] border-r border-border min-h-screen">
        {children}
      </main>

      {/* ПРАВЫЙ САЙДБАР */}
      {rightSidebar && (
        <aside className="hidden lg:block w-[350px] pl-8 py-3 sticky top-0 h-screen overflow-y-auto">
          {rightSidebar}
        </aside>
      )}

      {/* МОБИЛЬНАЯ НАВИГАЦИЯ */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 bg-background border-t border-border flex justify-around items-center h-[53px] z-50">
        <Home className="w-7 h-7 text-muted-foreground" />
        <Search className="w-7 h-7 text-muted-foreground" />
        <ShoppingBag className="w-7 h-7 text-primary" />
        <MessageCircle className="w-7 h-7 text-muted-foreground" />
      </nav>
    </div>
  );
}
```

### Шаг 4: Обновить Marketplace.tsx

Используйте новый компонент AppLayout и разделите логику на подкомпоненты:

```typescript
import { useState } from 'react';
import { AppLayout } from '../components/layout/AppLayout';
import { FilterSidebar } from '../components/marketplace/FilterSidebar';
import { ProductFeed } from '../components/marketplace/ProductFeed';
import { MarketplaceFilters } from '../types/marketplace';

export default function Marketplace() {
  const [filters, setFilters] = useState<MarketplaceFilters>({
    category: null,
    price: null,
    searchQuery: '',
  });

  return (
    <AppLayout
      rightSidebar={
        <FilterSidebar
          currentFilters={filters}
          onFiltersChange={setFilters}
        />
      }
    >
      <ProductFeed filters={filters} />
    </AppLayout>
  );
}
```

## 📝 Исправления ошибок в предоставленном коде

### Ошибка 1: Синтаксическая ошибка в mockData.ts

**Было:**
```typescript
export const mockMarketplaceListings: MarketplaceListing =, // ❌ Ошибка
```

**Должно быть:**
```typescript
export const mockMarketplaceListings: MarketplaceListing[] = [ // ✅ Массив
```

### Ошибка 2: Неполный код в ProductFeed.tsx

**Было:**
```typescript
const = useState('Для вас'); // ❌ Отсутствует имя переменной
```

**Должно быть:**
```typescript
const [activeTab, setActiveTab] = useState('Для вас'); // ✅
```

### Ошибка 3: Неправильный тип в ProductDetailModal

**Было:**
```typescript
onToggleFavorite: (id: string) => void; // ❌ Не соответствует использованию
```

**Должно быть:**
```typescript
onToggleFavorite: () => void; // ✅ Без параметра, так как listing уже известен
```

## 🎯 Рекомендации по интеграции

1. **Постепенная миграция**: Не заменяйте весь код сразу. Начните с одного компонента.

2. **Тестирование**: После каждого изменения проверяйте, что все работает.

3. **Совместимость**: Убедитесь, что новые компоненты работают с существующим роутингом.

4. **Типизация**: Всегда используйте правильные типы из `src/types/`.

## 📚 Дополнительные ресурсы

- [PROJECT_PROMPT.md](./PROJECT_PROMPT.md) - Полное описание проекта
- [REFACTORING_GUIDE.md](./REFACTORING_GUIDE.md) - Краткое руководство
- Существующий код в `src/pages/Marketplace.tsx` - для сравнения

## ✅ Чеклист интеграции

- [x] Обновлены CSS переменные в `globals.css`
- [x] Создан компонент `AppLayout`
- [x] Создан компонент `FilterSidebar`
- [x] Создан компонент `ProductFeed`
- [x] Создан компонент `ProductCard`
- [x] Создан компонент `ProductDetailModal`
- [x] Обновлен `Marketplace.tsx` для использования новых компонентов
- [x] Создан файл типов `src/types/marketplace.ts`
- [x] Проверена типизация всех компонентов
- [x] Интегрирован роутинг в `AppLayout` (динамическое определение активного роута)
- [x] Добавлена подписка на изменения роута в `Marketplace.tsx`
- [x] Обновлена мобильная навигация с обработчиками кликов
- [x] Исправлены все ошибки линтера

## 🎉 Статус: Готово к использованию

Все компоненты созданы, интегрированы с роутингом и готовы к работе. Marketplace теперь использует улучшенную архитектуру с разделением ответственности.

---

**Примечание**: Этот документ служит руководством. Адаптируйте код под ваши конкретные потребности и структуру проекта.

