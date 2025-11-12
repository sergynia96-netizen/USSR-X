# 🔍 Руководство по Отладке Регистрации

**Дата**: 30 октября 2025  
**Версия**: 1.0.0

---

## ✅ ЧТО РЕАЛИЗОВАНО

### Backend
1. ✅ POST `/api/auth/register` endpoint с полной валидацией
2. ✅ Проверка уникальности по всем 4 shards
3. ✅ Sharding через `getUserShard(userId, 4)`
4. ✅ Хеширование паролей (bcryptjs, 10 rounds)
5. ✅ Генерация JWT токенов (Access + Refresh)
6. ✅ Установка токенов в httpOnly cookies
7. ✅ Обработка ошибок USER_EXISTS и EMAIL_EXISTS

### Frontend
1. ✅ Использование `apiClient` для запросов
2. ✅ Сохранение токенов в Zustand store
3. ✅ Сохранение пользователя в Zustand store
4. ✅ Автоматический редирект после успешной регистрации
5. ✅ Проверка `isAuthenticated` для редиректа если уже авторизован
6. ✅ Отображение ошибок API в UI

### Infrastructure
1. ✅ Cookie-parser middleware установлен и подключен
2. ✅ CORS настроен с `credentials: true`
3. ✅ API client отправляет `credentials: 'include'`

---

## 🧪 ПОШАГОВОЕ ТЕСТИРОВАНИЕ

### Шаг 1: Проверка Backend

```bash
# 1. Установить зависимости
cd backend
npm install

# 2. Запустить backend
npm run dev

# Ожидаемый вывод:
# ✅ PostgreSQL connected
# ✅ Redis initialized
# ✅ MongoDB connected
# 🚀 USSR X Backend Started 🚀
```

### Шаг 2: Проверка Database

```bash
# Проверить, что таблицы созданы
psql -U ussrx_admin -d ussrx_db -c "\dt"

# Должны быть видны:
# users_shard_0
# users_shard_1
# users_shard_2
# users_shard_3
```

### Шаг 3: Тестовый запрос регистрации

```bash
# Используя curl для тестирования backend напрямую
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "Test1234",
    "displayName": "Test User"
  }'

# Ожидаемый ответ:
# {
#   "success": true,
#   "message": "Регистрация успешна! Добро пожаловать, товарищ! 🚩",
#   "user": {...},
#   "tokens": {...}
# }
```

### Шаг 4: Тестирование через Frontend

1. Откройте `http://localhost:5173`
2. Перейдите на `/register`
3. Заполните форму и пройдите все шаги
4. Нажмите "ЗАВЕРШИТЬ РЕГИСТРАЦИЮ"

---

## 🔍 ОТЛАДКА ПО ЛОГАМ

### Browser Console (F12)

**Успешная регистрация**:
```
🚀 [Register] Отправка данных регистрации...
📥 [Register] Ответ сервера: {success: true, user: {...}, tokens: {...}}
✅ [Register] Токены сохранены в store
✅ [Register] Пользователь сохранен в store
🔍 [Register] Состояние store после setUser: {isAuthenticated: true, ...}
🧭 [Register] Редирект на главную страницу...
```

**Ошибка валидации**:
```
❌ [Register] Ошибка регистрации: Username должен быть не менее 3 символов
```

**Ошибка уникальности**:
```
❌ [Register] Ошибка регистрации: Пользователь с таким именем уже существует
```

### Backend Terminal

**Успешная регистрация**:
```
POST /api/auth/register 201 123.45 ms
✅ [Auth] Пользователь testuser успешно зарегистрирован
✅ Новый пользователь зарегистрирован: testuser (shard 2)
```

**Ошибка валидации**:
```
POST /api/auth/register 400 12.34 ms
❌ [Auth Register Error] Username должен быть не менее 3 символов
```

**Ошибка уникальности**:
```
POST /api/auth/register 409 45.67 ms
❌ [Auth Register Error] USER_EXISTS
```

---

## 🐛 ЧАСТЫЕ ПРОБЛЕМЫ И РЕШЕНИЯ

### Проблема 1: "Network Error" или CORS Error

**Симптомы**:
- В Browser Console: `CORS policy` или `Network Error`
- В Network Tab: Request failed или CORS error

**Решение**:
1. Проверьте, что backend запущен на `http://localhost:3000`
2. Проверьте CORS конфигурацию в `backend/src/middleware/pipeline.js`
3. Убедитесь, что `credentials: true` в CORS
4. Проверьте, что `credentials: 'include'` в apiClient

### Проблема 2: "Cookie не устанавливается"

**Симптомы**:
- В Application Tab нет cookies
- Cookies не отправляются в последующих запросах

**Решение**:
1. Убедитесь, что `cookie-parser` установлен: `npm list cookie-parser`
2. Проверьте, что cookie-parser подключен в pipeline (после CORS)
3. Проверьте, что `credentials: 'include'` в fetch запросах
4. В development режиме cookies работают без HTTPS

### Проблема 3: "Пользователь не создается в БД"

**Симптомы**:
- Нет ошибок, но пользователь не появляется в PostgreSQL
- Backend возвращает успех, но данные не сохраняются

**Решение**:
1. Проверьте логи backend для SQL ошибок
2. Убедитесь, что миграции выполнены: `psql < schema-sharded.sql`
3. Проверьте подключение к PostgreSQL
4. Проверьте, что таблицы `users_shard_0-3` существуют

### Проблема 4: "Редирект не происходит"

**Симптомы**:
- После регистрации остается на странице регистрации
- `isAuthenticated` остается `false`

**Решение**:
1. Проверьте Browser Console для ошибок JavaScript
2. Убедитесь, что `setUser()` вызывается с правильными данными
3. Проверьте, что `isAuthenticated` становится `true` в store
4. Проверьте Route Guard в `App.tsx` - он может блокировать редирект
5. Добавьте задержку перед редиректом: `setTimeout(() => router.navigate('home'), 100)`

### Проблема 5: "Ошибка валидации на backend"

**Симптомы**:
- Backend возвращает 400 с ошибкой валидации
- Данные не соответствуют схеме Joi

**Решение**:
1. Проверьте формат данных в Network Tab → Request Payload
2. Убедитесь, что username соответствует требованиям:
   - Минимум 3 символа
   - Максимум 30 символов
   - Только буквы и цифры (alphanum)
3. Убедитесь, что password соответствует требованиям:
   - Минимум 8 символов
   - Заглавные буквы
   - Строчные буквы
   - Цифры

### Проблема 6: "Ошибка 409 - пользователь уже существует"

**Симптомы**:
- Backend возвращает 409 Conflict
- Сообщение: "Пользователь с таким именем уже существует"

**Решение**:
1. Это нормальное поведение - пользователь уже зарегистрирован
2. Попробуйте другой username или email
3. Или удалите существующего пользователя из БД для тестирования

---

## 📊 ПРОВЕРКА СОСТОЯНИЯ

### Проверка Zustand Store

Откройте Browser Console и выполните:

```javascript
// Проверить состояние store
const state = window.__ZUSTAND_STORE__ || useAuthStore.getState();
console.log('Store state:', {
  user: state.user,
  isAuthenticated: state.isAuthenticated,
  accessToken: state.accessToken ? 'present' : 'missing',
  refreshToken: state.refreshToken ? 'present' : 'missing'
});
```

### Проверка Cookies

Откройте Browser DevTools → Application → Cookies:
- Должны быть видны: `accessToken` и `refreshToken`
- Оба должны быть `httpOnly: true`

### Проверка Database

```sql
-- Проверить пользователя во всех shards
SELECT * FROM users_shard_0 WHERE username = 'testuser';
SELECT * FROM users_shard_1 WHERE username = 'testuser';
SELECT * FROM users_shard_2 WHERE username = 'testuser';
SELECT * FROM users_shard_3 WHERE username = 'testuser';

-- Проверить количество пользователей в каждом shard
SELECT 'shard_0' as shard, COUNT(*) as count FROM users_shard_0
UNION ALL
SELECT 'shard_1', COUNT(*) FROM users_shard_1
UNION ALL
SELECT 'shard_2', COUNT(*) FROM users_shard_2
UNION ALL
SELECT 'shard_3', COUNT(*) FROM users_shard_3;
```

---

## 🎯 КРИТЕРИИ УСПЕХА

Регистрация считается успешной, если:

1. ✅ Backend возвращает `201 Created`
2. ✅ Response содержит `{success: true, user: {...}, tokens: {...}}`
3. ✅ Cookies установлены (`accessToken` и `refreshToken`)
4. ✅ Zustand store обновлен (`user` и `tokens`)
5. ✅ `isAuthenticated === true` в store
6. ✅ Автоматический редирект на `/home`
7. ✅ Пользователь видит главную страницу
8. ✅ Header показывает username нового пользователя
9. ✅ Пользователь создан в соответствующем shard в PostgreSQL

---

## 📝 ДОПОЛНИТЕЛЬНЫЕ КОМАНДЫ

### Очистка тестовых данных

```sql
-- Удалить тестового пользователя
DELETE FROM users_shard_0 WHERE username = 'testuser';
DELETE FROM users_shard_1 WHERE username = 'testuser';
DELETE FROM users_shard_2 WHERE username = 'testuser';
DELETE FROM users_shard_3 WHERE username = 'testuser';
```

### Очистка localStorage

```javascript
// В Browser Console
localStorage.removeItem('ussrx-auth-storage');
location.reload();
```

### Проверка Redis

```bash
# Проверить refresh token в Redis
redis-cli
> GET refresh_token:<user_id>
```

---

## 🚀 ГОТОВО К ТЕСТИРОВАНИЮ!

Все компоненты реализованы и готовы к работе. Следуйте инструкциям выше для тестирования.

**При возникновении проблем**: Используйте логи в Browser Console и Backend Terminal для диагностики.

---

*Документ создан: 30 октября 2025*  
*Версия: 1.0.0*

