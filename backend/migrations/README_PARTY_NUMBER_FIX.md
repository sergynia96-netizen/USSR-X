# Исправление ошибки "value too long for type character varying(20)"

## Проблема

При регистрации пользователя возникала ошибка PostgreSQL:
```
value too long for type character varying(20)
```

**Причина**: Поле `party_number` в таблице `users` имело ограничение `VARCHAR(20)`, но генерируемое значение `USSR-{timestamp}-{random}` могло быть длиннее 20 символов (до 23 символов).

## Решение

### 1. Обновлены схемы БД

Увеличено ограничение `party_number` с `VARCHAR(20)` до `VARCHAR(50)` в следующих файлах:
- ✅ `backend/database/schema-simple.sql`
- ✅ `backend/database/schema-sharded.sql`
- ✅ `backend/database/schema-complete.sql`
- ✅ `backend/database/schema-complete.psql`

### 2. Оптимизирована генерация номера партии

В `backend/src/services/auth.js` оптимизирован формат генерации:
- **Было**: `USSR-${Date.now()}-${Math.floor(Math.random() * 10000)}` (до 23 символов)
- **Стало**: `USSR-${timestamp.slice(-10)}-${random.padStart(4, '0')}` (до 20 символов)

Теперь значение гарантированно помещается в VARCHAR(50) и даже в старый VARCHAR(20).

### 3. Создана миграция для существующих БД

Файл: `backend/migrations/004_fix_party_number_length.sql`

## Применение исправлений

### Для новой БД

Если вы создаете БД с нуля, просто используйте обновленные схемы:
```bash
psql -U your_user -d your_database -f backend/database/schema-simple.sql
```

### Для существующей БД

Примените миграцию:
```bash
psql -U your_user -d your_database -f backend/migrations/004_fix_party_number_length.sql
```

Или через Docker:
```bash
docker exec -i ussrx-postgres psql -U ussrx_admin -d ussrx_db < backend/migrations/004_fix_party_number_length.sql
```

## Проверка

После применения миграции проверьте:
```sql
SELECT column_name, character_maximum_length 
FROM information_schema.columns 
WHERE table_name = 'users' 
AND column_name = 'party_number';
```

Должно быть: `character_maximum_length = 50`

## Дополнительно

Остальные поля с `VARCHAR(20)` безопасны, так как используют фиксированные значения:
- `tier`: 'free', 'premium', 'enterprise'
- `visibility`: 'public', 'followers', 'private'
- `community_type`: 'public', 'private', 'closed'
- `status`: 'pending', 'accepted', 'rejected'
- `billing_cycle`: 'monthly', 'yearly'

---

**Дата исправления**: 11 ноября 2025  
**Статус**: ✅ Исправлено

