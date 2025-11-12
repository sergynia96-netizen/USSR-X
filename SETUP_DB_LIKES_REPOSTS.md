# 🚀 Инструкция по пересозданию БД для лайков и репостов

## 📋 Промпт 7.10: Инфраструктура — Пересоздание БД

После применения изменений в `schema-sharded.sql` (добавление таблиц `likes_shard_N` и `retweets_shard_N`), необходимо полностью пересоздать БД с новой схемой.

---

## ⚠️ ВАЖНО

**Этот документ содержит инструкции для ручного выполнения в терминале.**

После применения Cursor'ом Промпта 7.4 (изменение SQL-схемы), вы **обязаны** выполнить следующие команды в PowerShell (`D:\USSR X`), чтобы изменения применились.

---

## 📝 Шаги выполнения

### 1. ПОЛНАЯ ОСТАНОВКА И ОЧИСТКА

```powershell
cd "D:\USSR X"
docker-compose down
```

### 2. ЗАПУСК СЕРВИСОВ (С ЧИСТОГО ЛИСТА)

```powershell
docker-compose up -d
```

### 3. ПРИМЕНЕНИЕ НОВОЙ СХЕМЫ (ВКЛЮЧАЯ `retweets_shard_N`)

```powershell
Get-Content backend/database/schema-sharded.sql | docker-compose exec -T postgres psql -U ussrx_admin -d ussrx_db
```

**Альтернативный способ (если предыдущая команда не работает):**

```powershell
docker-compose exec -T postgres psql -U ussrx_admin -d ussrx_db < backend/database/schema-sharded.sql
```

### 4. ЗАПУСК BACKEND (в Терминале 2)

```powershell
cd "D:\USSR X\backend"
npm run dev
```

### 5. ЗАПУСК FRONTEND (в Терминале 3)

```powershell
cd "D:\USSR X"
npm run dev
```

---

## ✅ Проверка успешности

После выполнения всех шагов проверьте:

1. **Backend запущен** без ошибок подключения к БД
2. **Таблицы созданы:**
   - `likes_shard_0`, `likes_shard_1`, `likes_shard_2`, `likes_shard_3`
   - `retweets_shard_0`, `retweets_shard_1`, `retweets_shard_2`, `retweets_shard_3`
3. **API эндпоинты работают:**
   - `POST /api/posts/:id/like` — лайкнуть пост
   - `DELETE /api/posts/:id/like` — снять лайк
   - `POST /api/posts/:id/repost` — репостнуть пост
   - `DELETE /api/posts/:id/repost` — отменить репост

---

## 🔍 Проверка таблиц в БД

Чтобы проверить, что таблицы созданы, выполните:

```powershell
docker-compose exec postgres psql -U ussrx_admin -d ussrx_db -c "\dt likes_shard_*"
docker-compose exec postgres psql -U ussrx_admin -d ussrx_db -c "\dt retweets_shard_*"
```

---

## 📌 Примечания

- Если у вас уже есть данные в БД, они будут **удалены** при выполнении `docker-compose down`
- Для production-окружения используйте миграции вместо пересоздания БД
- Все изменения применены к файлам:
  - `backend/database/schema-sharded.sql` — добавлены таблицы `likes_shard_N` и `retweets_shard_N`
  - `backend/src/services/likeService.js` — новый сервис для лайков
  - `backend/src/services/repostService.js` — новый сервис для репостов
  - `backend/src/routes/posts.js` — добавлены API роуты
  - `src/lib/store.ts` — добавлены optimistic updates
  - `src/lib/api/client.ts` — добавлены методы API клиента

---

## 🎉 Готово!

После выполнения всех шагов система лайков и репостов будет полностью функциональна.

