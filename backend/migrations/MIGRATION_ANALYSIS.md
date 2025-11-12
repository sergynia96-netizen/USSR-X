# 📊 Полный анализ миграций проекта USSR X

## 🔍 Обнаруженные папки с миграциями

### 1. `backend/migrations/` - Основная папка (16 SQL файлов)

#### ✅ Включены в скрипт `run_all_migrations.ps1` (12 файлов):
1. `000_base_schema.sql` - Базовая схема БД
2. `001_billion_scale_schema.sql` - Sharding для масштабирования
3. `002_add_activitypub_support.sql` - Поддержка ActivityPub
4. `003_add_activity_handlers.sql` - Обработчики ActivityPub
5. `004_add_servers_channels.sql` - Серверы и каналы
6. `006_notifications.sql` - Система уведомлений
7. `007_add_oauth_fields.sql` - OAuth2 поля
8. `010_ai_moderation.sql` - AI модерация
9. `011_gamification.sql` - Геймификация
10. `012_2fa_fields.sql` - Двухфакторная аутентификация
11. `013_premium_fields.sql` - Premium функции
12. `014_performance_indexes.sql` - Индексы производительности

#### ❌ НЕ включены в скрипт (4 файла):
1. `002_optimized_queries.sql` - Оптимизация запросов
2. `003_compatibility_layer.sql` - Слой совместимости
3. `004_fix_party_number_length.sql` - Исправление длины party_number
4. `004_missing_columns.sql` - Добавление недостающих колонок

#### 📝 Инициализационные схемы (НЕ миграции):
- `init_schema.sql` - Базовая схема (SERIAL ID)
- `init_schema_advanced.sql` - Продвинутая схема (UUID)

---

### 2. `backend/database/migrations/` - Дополнительная папка (7 файлов)

#### ❌ НЕ включены в скрипт:
1. `001_fix_communities.sql` - Исправление таблицы communities
2. `001_recreate_communities.sql` - Пересоздание communities
3. `002_add_performance_indexes.sql` - Индексы производительности
4. `003_add_activitypub_tables.sql` - Таблицы ActivityPub
5. `004_optimize_queries.sql` - Оптимизация запросов
6. `005_add_federation_moderation.sql` - Модерация федерации
7. `006_migrate_users_to_activitypub.sql` - Миграция пользователей в ActivityPub

---

## ⚠️ Проблемы и конфликты

### Дублирование функциональности:
- `002_optimized_queries.sql` (backend/migrations) vs `004_optimize_queries.sql` (backend/database/migrations)
- `003_add_activity_handlers.sql` (backend/migrations) vs `003_add_activitypub_tables.sql` (backend/database/migrations)
- `014_performance_indexes.sql` (backend/migrations) vs `002_add_performance_indexes.sql` (backend/database/migrations)

### Конфликты имен:
- `001_fix_communities.sql` и `001_recreate_communities.sql` - оба начинаются с 001
- `004_fix_party_number_length.sql`, `004_missing_columns.sql`, `004_add_servers_channels.sql` - все начинаются с 004

---

## 📋 Рекомендуемый порядок выполнения

### Этап 1: Основные миграции (backend/migrations/)
```
1. 000_base_schema.sql
2. 001_billion_scale_schema.sql
3. 002_add_activitypub_support.sql
4. 002_optimized_queries.sql ⚠️ НЕ в скрипте
5. 003_add_activity_handlers.sql
6. 003_compatibility_layer.sql ⚠️ НЕ в скрипте
7. 004_add_servers_channels.sql
8. 004_fix_party_number_length.sql ⚠️ НЕ в скрипте
9. 004_missing_columns.sql ⚠️ НЕ в скрипте
10. 006_notifications.sql
11. 007_add_oauth_fields.sql
12. 010_ai_moderation.sql
13. 011_gamification.sql
14. 012_2fa_fields.sql
15. 013_premium_fields.sql
16. 014_performance_indexes.sql
```

### Этап 2: Дополнительные миграции (backend/database/migrations/)
```
⚠️ ВНИМАНИЕ: Эти миграции могут конфликтовать с основными!

1. 001_fix_communities.sql или 001_recreate_communities.sql (выбрать один)
2. 002_add_performance_indexes.sql (может дублировать 014_performance_indexes.sql)
3. 003_add_activitypub_tables.sql (может дублировать 002_add_activitypub_support.sql)
4. 004_optimize_queries.sql (может дублировать 002_optimized_queries.sql)
5. 005_add_federation_moderation.sql
6. 006_migrate_users_to_activitypub.sql
```

---

## ✅ Рекомендации

### Вариант 1: Минимальный (текущий скрипт)
Выполнить только миграции из `run_all_migrations.ps1` - это безопасный вариант.

### Вариант 2: Полный (рекомендуется)
1. Выполнить все миграции из `backend/migrations/` (включая пропущенные 4 файла)
2. Проверить конфликты с `backend/database/migrations/`
3. Выполнить только уникальные миграции из `backend/database/migrations/`

### Вариант 3: Ручной выбор
Проверить каждую миграцию вручную и выбрать нужные.

---

## 🔧 Действия

1. ✅ Обновить `run_all_migrations.ps1` - добавить пропущенные 4 файла
2. ⚠️ Проверить конфликты между `backend/migrations/` и `backend/database/migrations/`
3. 📝 Создать скрипт для выполнения миграций из `backend/database/migrations/`
4. 🧪 Протестировать на тестовой БД перед production

---

**Дата анализа:** 2025-01-XX
**Всего найдено миграций:** 23 файла
**Включено в скрипт:** 12 файлов
**Пропущено:** 11 файлов

