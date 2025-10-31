# Docker Deployment Guide - USSR X

Полная инструкция по развертыванию базы данных в Docker контейнере.

---

## 🚀 Быстрый старт (Автоматический)

### PowerShell (Windows):
```powershell
cd "D:\USSR X\backend\migrations"
.\docker_deploy.ps1
```

Скрипт автоматически:
- ✅ Найдет PostgreSQL контейнер
- ✅ Проверит schema файл
- ✅ Зальет схему в базу
- ✅ Создаст тестовые данные
- ✅ Перезапустит backend
- ✅ Проверит что все работает

---

## 📝 Ручной способ (Пошаговый)

### Шаг 1: Проверьте Docker контейнеры

```powershell
docker ps
```

**Должны увидеть:**
```
CONTAINER ID   IMAGE          NAMES
xxxxx          postgres:15    ussr-x_db_1
xxxxx          node:18        ussr-x_backend_1
xxxxx          redis:7        ussr-x_redis_1
```

**Если контейнеры не запущены:**
```powershell
cd "D:\USSR X"
docker-compose up -d
```

---

### Шаг 2: Найдите имя PostgreSQL контейнера

```powershell
docker ps --filter "ancestor=postgres"
```

**Запомните имя контейнера** (например: `ussr-x_db_1` или `ussr_x_db_1`)

---

### Шаг 3: Залейте схему в базу данных

#### 3.1 Проверьте файл схемы

```powershell
# Проверьте что файл существует
Test-Path "D:\USSR X\backend\migrations\init_schema_advanced.sql"

# Проверьте размер файла
(Get-Item "D:\USSR X\backend\migrations\init_schema_advanced.sql").Length
```

⚠️ **ВАЖНО**: Убедитесь что файл имеет расширение `.sql`, а не `.sql.txt`!

Если файл называется `init_schema_advanced.sql.txt`:
```powershell
Rename-Item "D:\USSR X\backend\migrations\init_schema_advanced.sql.txt" "init_schema_advanced.sql"
```

#### 3.2 Залейте схему

**Замените `ussr-x_db_1` на ваше имя контейнера!**

```powershell
# Вариант 1: Basic Schema
Get-Content "D:\USSR X\backend\migrations\init_schema.sql" -Raw | docker exec -i ussr-x_db_1 psql -U postgres -d postgres

# Вариант 2: Advanced Schema (рекомендуется)
Get-Content "D:\USSR X\backend\migrations\init_schema_advanced.sql" -Raw | docker exec -i ussr-x_db_1 psql -U postgres -d postgres
```

**Альтернативный способ** (если база данных называется по-другому):
```powershell
Get-Content "D:\USSR X\backend\migrations\init_schema_advanced.sql" -Raw | docker exec -i ussr-x_db_1 psql -U postgres -d ussr_x_db
```

#### 3.3 Проверьте что таблицы созданы

```powershell
docker exec -it ussr-x_db_1 psql -U postgres -d postgres -c "\dt"
```

**Должны увидеть:**
```
                List of relations
 Schema |        Name        | Type  |  Owner
--------+--------------------+-------+----------
 public | users              | table | postgres
 public | posts              | table | postgres
 public | post_comments      | table | postgres
 public | post_likes         | table | postgres
 public | post_shares        | table | postgres
 public | post_tags          | table | postgres
 public | user_follows       | table | postgres
 public | communities        | table | postgres
 public | notifications      | table | postgres
```

---

### Шаг 4: Проверьте тестовые данные

```powershell
# Проверьте пользователей
docker exec -it ussr-x_db_1 psql -U postgres -d postgres -c "SELECT username, display_name FROM users;"

# Проверьте посты
docker exec -it ussr-x_db_1 psql -U postgres -d postgres -c "SELECT title FROM posts;"
```

**Должны увидеть:**
```
  username  |   display_name
------------+-------------------
 admin      | Администратор
 user1      | Товарищ Иванов
 user2      | Товарищ Петров
 user3      | Товарищ Сидоров
```

---

### Шаг 5: Перезапустите приложение

#### 5.1 Перезапустите backend (сброс CircuitBreaker)

```powershell
# Найдите имя backend контейнера
docker ps --filter "ancestor=node"

# Перезапустите (замените имя контейнера)
docker restart ussr-x_backend_1
```

#### 5.2 Очистите Redis cache (опционально)

```powershell
docker exec ussr-x_redis_1 redis-cli FLUSHALL
```

#### 5.3 Проверьте логи backend

```powershell
docker logs -f ussr-x_backend_1
```

**Должны увидеть:**
```
✅ All databases connected
🚀 USSR X Production Backend Started 🚀
📍 API: http://localhost:3000/api
```

---

### Шаг 6: Проверьте что все работает

#### 6.1 Откройте браузер

```
http://localhost
```

#### 6.2 Проверьте API endpoints

**Health check:**
```powershell
curl http://localhost:3000/health
```

**Posts API:**
```powershell
curl http://localhost:3000/api/posts
```

**Users API:**
```powershell
curl http://localhost:3000/api/users
```

**Database health:**
```powershell
curl http://localhost:3000/health/db
```

---

## 🎉 Готово! Что получилось:

✅ Создали таблицы в PostgreSQL (10+ таблиц)  
✅ Добавили тестовые данные (4 users, 2 posts)  
✅ Настроили full-text search индексы  
✅ Перезапустили приложение  
✅ Сайт снова работает  

---

## 🚨 Troubleshooting

### Ошибка: "No such file or directory"

**Причина:** Файл не найден или имеет неправильное расширение

**Решение:**
```powershell
# Проверьте что файл существует
ls "D:\USSR X\backend\migrations\*.sql"

# Проверьте расширение файла
Get-ChildItem "D:\USSR X\backend\migrations" | Select Name, Extension
```

Если файл называется `init_schema.sql.txt`:
```powershell
Rename-Item "D:\USSR X\backend\migrations\init_schema.sql.txt" "init_schema.sql"
```

---

### Ошибка: "relation already exists"

**Причина:** Таблицы уже существуют в базе данных

**Решение 1:** Удалите существующие таблицы
```powershell
docker exec -it ussr-x_db_1 psql -U postgres -d postgres -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"
```

**Решение 2:** Используйте скрипт с автоматической проверкой
```powershell
.\docker_deploy.ps1
```

---

### Ошибка: "cannot connect to database"

**Причина:** PostgreSQL контейнер не запущен или недоступен

**Решение:**
```powershell
# Проверьте статус контейнеров
docker ps -a

# Если контейнер не запущен, запустите его
docker-compose up -d

# Проверьте логи PostgreSQL
docker logs ussr-x_db_1
```

---

### Ошибка: "permission denied"

**Причина:** PowerShell не может выполнить скрипт

**Решение:**
```powershell
# Разрешите выполнение скриптов (один раз)
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Запустите скрипт снова
.\docker_deploy.ps1
```

---

### Backend не запускается после миграции

**Причина:** CircuitBreaker открыт из-за предыдущих ошибок

**Решение:**
```powershell
# Перезапустите все контейнеры
docker-compose restart

# Или только backend
docker restart ussr-x_backend_1

# Очистите Redis cache
docker exec ussr-x_redis_1 redis-cli FLUSHALL
```

---

### API возвращает пустые массивы

**Причина:** Тестовые данные не были добавлены или используется неправильная база данных

**Решение:**
```powershell
# Проверьте данные в базе
docker exec -it ussr-x_db_1 psql -U postgres -d postgres -c "SELECT COUNT(*) FROM users;"

# Если данных нет, залейте схему заново с тестовыми данными
.\docker_deploy.ps1
```

---

## 📊 Дополнительные команды

### Просмотр всех таблиц

```powershell
docker exec -it ussr-x_db_1 psql -U postgres -d postgres -c "\dt"
```

### Просмотр структуры таблицы

```powershell
docker exec -it ussr-x_db_1 psql -U postgres -d postgres -c "\d users"
```

### Просмотр индексов

```powershell
docker exec -it ussr-x_db_1 psql -U postgres -d postgres -c "\di"
```

### Просмотр views

```powershell
docker exec -it ussr-x_db_1 psql -U postgres -d postgres -c "\dv"
```

### Backup базы данных

```powershell
docker exec ussr-x_db_1 pg_dump -U postgres postgres > backup_$(Get-Date -Format "yyyyMMdd_HHmmss").sql
```

### Restore базы данных

```powershell
Get-Content backup_20251031_120000.sql -Raw | docker exec -i ussr-x_db_1 psql -U postgres -d postgres
```

### Подключиться к PostgreSQL (интерактивно)

```powershell
docker exec -it ussr-x_db_1 psql -U postgres -d postgres
```

Внутри psql:
```sql
-- Список таблиц
\dt

-- Список пользователей
SELECT * FROM users;

-- Выход
\q
```

---

## 🔧 Advanced Configuration

### Изменить имя базы данных

В файле `docker-compose.yml`:
```yaml
services:
  db:
    environment:
      POSTGRES_DB: your_custom_db_name
```

Затем в скрипте:
```powershell
.\docker_deploy.ps1 -DatabaseName "your_custom_db_name"
```

### Использовать другую схему

```powershell
# Basic schema
.\docker_deploy.ps1 -SchemaFile "init_schema.sql"

# Advanced schema (default)
.\docker_deploy.ps1 -SchemaFile "init_schema_advanced.sql"
```

### Указать контейнер вручную

```powershell
.\docker_deploy.ps1 -ContainerName "my_postgres_container"
```

---

## 📚 Дополнительные ресурсы

- [PostgreSQL Docker Image](https://hub.docker.com/_/postgres)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [PostgreSQL Full-Text Search](https://www.postgresql.org/docs/current/textsearch.html)
- [USSR X API Documentation](../README-API-ADVANCED.md)

---

**Последнее обновление:** 2025-10-31  
**Версия схемы:** 2.1.0-advanced

