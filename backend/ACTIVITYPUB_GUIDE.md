# USSR X - ActivityPub Integration Guide

## 🚀 Быстрый старт ActivityPub

### 1. Применение миграции БД

```bash
Get-Content backend/database/migrations/003_add_activitypub_tables.sql | docker-compose exec -T postgres psql -U ussrx_admin -d ussrx_db
```

Эта миграция создаст:
- ✅ Таблицу `remote_actors` для удаленных пользователей
- ✅ Таблицу `inbox_activities` для входящих активностей
- ✅ Таблицу `outbox_activities` для исходящих активностей
- ✅ Таблицу `follows` для подписок (локальных и удаленных)
- ✅ Поля ActivityPub в таблице `users` (public_key_pem, actor_url, etc.)

### 2. Проверка структуры таблиц

```bash
docker-compose exec postgres psql -U ussrx_admin -d ussrx_db -c "\d remote_actors"
docker-compose exec postgres psql -U ussrx_admin -d ussrx_db -c "\d inbox_activities"
docker-compose exec postgres psql -U ussrx_admin -d ussrx_db -c "\d outbox_activities"
docker-compose exec postgres psql -U ussrx_admin -d ussrx_db -c "\d follows"
```

### 3. Проверка ActivityPub endpoints

#### WebFinger Discovery

```bash
curl "http://localhost:3000/.well-known/webfinger?resource=acct:username@localhost:3000"
```

Ожидаемый ответ:
```json
{
  "subject": "acct:username@localhost:3000",
  "links": [
    {
      "rel": "self",
      "type": "application/activity+json",
      "href": "https://localhost:3000/users/username"
    }
  ]
}
```

#### Actor Endpoint

```bash
curl -H "Accept: application/activity+json" "http://localhost:3000/users/username"
```

Ожидаемый ответ:
```json
{
  "@context": [
    "https://www.w3.org/ns/activitystreams",
    "https://w3id.org/security/v1"
  ],
  "id": "https://localhost:3000/users/username",
  "type": "Person",
  "preferredUsername": "username",
  "name": "Display Name",
  "inbox": "https://localhost:3000/users/username/inbox",
  "outbox": "https://localhost:3000/users/username/outbox",
  "publicKey": {
    "id": "https://localhost:3000/users/username#main-key",
    "owner": "https://localhost:3000/users/username",
    "publicKeyPem": "-----BEGIN PUBLIC KEY-----\n..."
  }
}
```

### 4. Автоматическая генерация ключей

При регистрации нового пользователя автоматически:
- ✅ Генерируются RSA ключи (public/private)
- ✅ Создаются ActivityPub URLs (actor_url, inbox_url, outbox_url)
- ✅ Ключи сохраняются в БД

### 5. Тестирование федерации

#### Создание Follow запроса

```bash
curl -X POST "http://localhost:3000/users/username/inbox" \
  -H "Content-Type: application/activity+json" \
  -H "Signature: keyId=\"...\",algorithm=\"rsa-sha256\",headers=\"(request-target) host date\",signature=\"...\"" \
  -d '{
    "@context": "https://www.w3.org/ns/activitystreams",
    "type": "Follow",
    "actor": "https://remote-server.com/users/remoteuser",
    "object": "https://localhost:3000/users/username"
  }'
```

---

## 📋 ActivityPub Endpoints

| Endpoint | Метод | Описание |
|----------|-------|----------|
| `/.well-known/webfinger` | GET | WebFinger discovery (RFC 7033) |
| `/users/:username` | GET | Actor объект пользователя |
| `/users/:username/inbox` | POST | Входящие активности |
| `/users/:username/outbox` | GET | Исходящие активности |
| `/users/:username/followers` | GET | Список подписчиков |
| `/users/:username/following` | GET | Список подписок |

---

## 🔐 Безопасность

### HTTP Signature Verification

Все входящие активности проверяются через HTTP Signature (RFC 9421):
- ✅ Проверка подписи запроса
- ✅ Валидация публичного ключа отправителя
- ✅ Проверка временных меток

### Хранение ключей

- ✅ Публичные ключи хранятся открыто (для проверки подписей)
- ✅ Приватные ключи хранятся в БД (для подписания исходящих запросов)
- ⚠️ В production рекомендуется шифрование приватных ключей

---

## 📊 Таблицы БД

### remote_actors

Хранит информацию об удаленных пользователях:
- `actor_url` - уникальный URL актера
- `public_key_pem` - публичный ключ для проверки подписей
- `server_domain` - домен сервера

### inbox_activities

Входящие активности от других серверов:
- `activity_type` - тип активности (Follow, Like, Create, etc.)
- `activity_data` - полный JSON объект активности
- `processed` - флаг обработки

### outbox_activities

Исходящие активности для доставки:
- `activity_type` - тип активности
- `target_actor_url` - URL получателя
- `delivered` - флаг доставки
- `delivery_attempts` - количество попыток доставки

### follows

Подписки (локальные и удаленные):
- `follower_id` / `follower_actor_url` - кто подписывается
- `following_id` / `following_actor_url` - на кого подписывается
- `status` - pending, accepted, rejected

---

## 🚧 TODO (Следующие шаги)

- [ ] Полная реализация Inbox handlers (Follow, Like, Create, etc.)
- [ ] Реализация Outbox с пагинацией
- [ ] Доставка активностей на удаленные серверы
- [ ] Поддержка Undo активностей
- [ ] Поддержка Delete активностей
- [ ] Тестирование с Mastodon
- [ ] Тестирование с Pleroma
- [ ] Шифрование приватных ключей

---

## 📚 Дополнительная документация

- `ACTIVITYPUB_INTEGRATION_SUMMARY.md` - Обзор интеграции
- `ACTIVITYPUB_INBOX_OUTBOX_COMPLETE.md` - Детали Inbox/Outbox
- [ActivityPub Spec](https://www.w3.org/TR/activitypub/)
- [WebFinger RFC 7033](https://tools.ietf.org/html/rfc7033)
- [HTTP Signature RFC 9421](https://www.rfc-editor.org/rfc/rfc9421.html)

