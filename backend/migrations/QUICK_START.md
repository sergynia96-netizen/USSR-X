# ⚡ Quick Start - USSR X Database

## 🚀 Самый быстрый способ (1 команда)

### Windows PowerShell:
```powershell
cd "D:\USSR X\backend\migrations"
.\docker_deploy.ps1
```

Готово! Скрипт сделает всё автоматически ✅

---

## 📋 Что нужно перед запуском:

1. **Docker Desktop** установлен и запущен
2. **Контейнеры запущены**: `docker-compose up -d`
3. **Файлы миграций** в папке `backend/migrations/`

---

## 🎯 Выбор схемы:

### Advanced Schema (Рекомендуется) ✅
- UUID ID
- Full-text search
- 10+ таблиц
- Views, Triggers, Functions
- 100% совместима с API

```powershell
.\docker_deploy.ps1
# По умолчанию использует init_schema_advanced.sql
```

### Basic Schema
- SERIAL ID
- 6 базовых таблиц
- Минимальная структура

```powershell
.\docker_deploy.ps1 -SchemaFile "init_schema.sql"
```

---

## ✅ Проверка после запуска:

### 1. Browser:
```
http://localhost
```

### 2. API Test:
```powershell
curl http://localhost:3000/health
curl http://localhost:3000/api/posts
```

### 3. Database Check:
```powershell
docker exec -it <container_name> psql -U postgres -d postgres -c "\dt"
```

---

## 🆘 Быстрое решение проблем:

### Контейнеры не запущены:
```powershell
cd "D:\USSR X"
docker-compose up -d
```

### Backend не работает:
```powershell
docker-compose restart backend
```

### Очистить кэш:
```powershell
docker exec <redis_container> redis-cli FLUSHALL
```

### Пересоздать базу:
```powershell
.\docker_deploy.ps1
# Выберите "y" когда спросит про drop tables
```

---

## 📚 Полная документация:

- **Docker Deployment**: [DOCKER_DEPLOYMENT.md](./DOCKER_DEPLOYMENT.md)
- **Migrations Guide**: [README.md](./README.md)
- **API Documentation**: [README-API-ADVANCED.md](../README-API-ADVANCED.md)

---

## 🎉 Готово!

После успешного запуска скрипта у вас будет:
- ✅ PostgreSQL с полной схемой
- ✅ Тестовые данные (4 users, 2 posts)
- ✅ Full-text search индексы
- ✅ Работающий backend API
- ✅ 8 advanced endpoints готовы к использованию

**Enjoy! 🚀**

