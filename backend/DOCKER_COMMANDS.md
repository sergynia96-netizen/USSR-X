# 🐳 Docker команды для USSR X

## Основные команды

### Перезапуск контейнеров

```bash
# Перезапустить все контейнеры
docker-compose restart

# Перезапустить конкретный сервис
docker-compose restart postgres
docker-compose restart redis
```

### Запуск и остановка

```bash
# Запустить все контейнеры в фоне
docker-compose up -d

# Остановить все контейнеры
docker-compose stop

# Запустить остановленные контейнеры
docker-compose start
```

### Полная перезагрузка

```bash
# Остановить и удалить контейнеры (БЕЗ удаления данных)
docker-compose down
docker-compose up -d

# Остановить и удалить контейнеры (С удалением всех данных!)
docker-compose down -v
docker-compose up -d
```

### Просмотр статуса

```bash
# Статус всех контейнеров
docker-compose ps

# Детальная информация
docker-compose ps -a
```

### Логи

```bash
# Логи всех сервисов
docker-compose logs -f

# Логи конкретного сервиса
docker-compose logs -f postgres
docker-compose logs -f redis
docker-compose logs -f mongodb
docker-compose logs -f minio

# Последние 100 строк
docker-compose logs --tail=100 postgres
```

### Управление отдельными контейнерами

```bash
# Остановить контейнер
docker stop ussrx-postgres

# Запустить контейнер
docker start ussrx-postgres

# Перезапустить контейнер
docker restart ussrx-postgres

# Удалить контейнер
docker rm ussrx-postgres

# Просмотр логов контейнера
docker logs -f ussrx-postgres
```

### Проверка здоровья

```bash
# Проверить health check
docker inspect ussrx-postgres | grep -A 10 Health

# Проверить подключение к PostgreSQL
docker exec -it ussrx-postgres psql -U ussrx_admin -d ussrx_db

# Проверить подключение к Redis
docker exec -it ussrx-redis redis-cli ping

# Проверить подключение к MongoDB
docker exec -it ussrx-mongodb mongosh -u ussrx_admin -p ussrx_mongo_pass_2025
```

### Очистка

```bash
# Удалить все остановленные контейнеры
docker container prune

# Удалить неиспользуемые образы
docker image prune

# Полная очистка (осторожно!)
docker system prune -a
```

## Быстрые команды

### Полный перезапуск всех сервисов

```bash
docker-compose down && docker-compose up -d
```

### Перезапуск только баз данных

```bash
docker-compose restart postgres redis mongodb
```

### Просмотр использования ресурсов

```bash
docker stats
```

### Проверка портов

```bash
# Windows
netstat -an | findstr "5432 6379 27017 9000 9200"

# Linux/macOS
lsof -i :5432 -i :6379 -i :27017 -i :9000 -i :9200
```

## Решение проблем

### Контейнер не запускается

```bash
# Проверить логи
docker-compose logs [имя_сервиса]

# Пересоздать контейнер
docker-compose up -d --force-recreate [имя_сервиса]
```

### Порт занят

```bash
# Найти процесс, использующий порт (Windows)
netstat -ano | findstr :5432

# Убить процесс (Windows)
taskkill /PID [PID] /F

# Linux/macOS
lsof -ti:5432 | xargs kill -9
```

### Проблемы с данными

```bash
# Просмотр volumes
docker volume ls

# Удалить volume (осторожно - удалит данные!)
docker volume rm backend_postgres_data
```

---

*Последнее обновление: 2025*

