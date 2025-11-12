# 📋 Полный список PowerShell скриптов проекта USSR X

## 🚀 Основные скрипты для запуска (в порядке использования)

### 1. **Полная автоматическая установка** ⭐ РЕКОМЕНДУЕТСЯ
```
.\scripts\full-setup.ps1
```
**Назначение:** Полная автоматическая установка и запуск всего проекта
- ✅ Проверяет Docker и Node.js
- ✅ Устанавливает все зависимости
- ✅ Запускает Docker сервисы
- ✅ Применяет все миграции БД
- ✅ Запускает Backend и Frontend

---

### 2. **Пошаговая установка**

#### Шаг 1: Установка зависимостей
```
.\scripts\setup.ps1
```
**Назначение:** Установка всех npm зависимостей

#### Шаг 2: Запуск Docker сервисов
```
.\scripts\start-docker.ps1
```
**Назначение:** Запуск всех Docker контейнеров (PostgreSQL, Redis, MongoDB, MinIO)

#### Шаг 3: Применение миграций БД
```
.\scripts\migrate.ps1
```
**Назначение:** Применение всех SQL миграций

#### Шаг 4: Запуск Backend и Frontend
```
.\scripts\start.ps1
```
**Назначение:** Запуск Backend и Frontend серверов

---

## 🗄️ Миграции базы данных

### Основные миграции (16 файлов)
```
.\backend\migrations\run_all_migrations.ps1
```
**Назначение:** Выполнение всех основных миграций из `backend/migrations/`
- 16 SQL файлов в правильном порядке
- Автоматическая проверка Docker контейнера
- Обработка ошибок

**Параметры:**
```powershell
.\backend\migrations\run_all_migrations.ps1 -AutoContinue    # Автоматически продолжать при ошибках
.\backend\migrations\run_all_migrations.ps1 -SkipErrors     # Пропускать ошибки без запроса
```

### Дополнительные миграции (7 файлов)
```
.\backend\migrations\run_database_migrations.ps1
```
**Назначение:** Выполнение миграций из `backend/database/migrations/`
- ⚠️ ВНИМАНИЕ: Могут конфликтовать с основными миграциями!

---

## 🛠️ Утилиты и вспомогательные скрипты

### Проверка проекта
```
.\scripts\check-project.ps1
```
**Назначение:** Общая проверка состояния проекта

```
.\scripts\verify-integration.ps1
```
**Назначение:** Проверка интеграции всех 7 промптов

```
.\check-compatibility.ps1
```
**Назначение:** Проверка совместимости зависимостей

---

### Управление процессами

```
.\scripts\stop.ps1
```
**Назначение:** Остановка всех сервисов (Backend, Frontend, Docker)

```
.\scripts\kill-node-processes.ps1
```
**Назначение:** Принудительное завершение всех Node.js процессов

```
.\scripts\free-port-3000.ps1
```
**Назначение:** Освобождение порта 3000

---

### Запуск отдельных компонентов

```
.\scripts\start-backend.ps1
```
**Назначение:** Запуск только Backend сервера

```
.\scripts\start-all.ps1
```
**Назначение:** Запуск всех сервисов одновременно

```
.\start-dev.ps1
```
**Назначение:** Запуск в development режиме

```
.\backend\start-server.ps1
```
**Назначение:** Запуск Backend сервера (альтернативный)

---

## 🧪 Тестирование

### API тесты
```
.\backend\test-endpoints.ps1
```
**Назначение:** Тестирование API endpoints

```
.\backend\test-api-gateway.ps1
```
**Назначение:** Тестирование API Gateway

```
.\backend\test_likes_api.ps1
```
**Назначение:** Тестирование API лайков

### Redis тесты
```
.\backend\test-redis-integration.ps1
```
**Назначение:** Тестирование интеграции с Redis

```
.\backend\test-redis-integration-simple.ps1
```
**Назначение:** Простое тестирование Redis

```
.\backend\redis-test-fixed.ps1
```
**Назначение:** Исправленный тест Redis

```
.\redis-test-fixed.ps1
```
**Назначение:** Тест Redis (корневой)

---

## 📊 Мониторинг

```
.\backend\monitoring\setup-monitoring.ps1
```
**Назначение:** Настройка мониторинга (Prometheus, Grafana)

```
.\backend\monitoring\test-monitoring.ps1
```
**Назначение:** Тестирование мониторинга

```
.\setup-monitoring.ps1
```
**Назначение:** Настройка мониторинга (корневой)

```
.\test-monitoring.ps1
```
**Назначение:** Тест мониторинга (корневой)

```
.\backup-monitoring.ps1
```
**Назначение:** Резервное копирование данных мониторинга

```
.\restore-monitoring.ps1
```
**Назначение:** Восстановление данных мониторинга

---

## 🌐 Nginx и Load Balancing

```
.\backend\nginx\start-3-backends.ps1
```
**Назначение:** Запуск 3 Backend инстансов для load balancing

```
.\backend\nginx\test-load-balancer.ps1
```
**Назначение:** Тестирование load balancer

---

## 🔄 Альтернативные скрипты миграций

```
.\backend\migrations\run_migration.ps1
```
**Назначение:** Выполнение одной миграции (устаревший)

```
.\backend\migrations\quick_deploy.ps1
```
**Назначение:** Быстрое развертывание миграций

```
.\backend\migrations\simple_deploy.ps1
```
**Назначение:** Простое развертывание

```
.\backend\migrations\docker_deploy.ps1
```
**Назначение:** Развертывание через Docker

```
.\backend\migrations\apply_billion_scale.ps1
```
**Назначение:** Применение billion-scale схемы

```
.\backend\migrations\apply_compatibility.ps1
```
**Назначение:** Применение compatibility layer

---

## 📝 Дополнительные скрипты

```
.\scripts\migrate.ps1
```
**Назначение:** Применение миграций (обертка)

```
.\scripts\migrate-en.ps1
```
**Назначение:** Применение миграций (английская версия)

```
.\scripts\migrate-compatible.ps1
```
**Назначение:** Применение совместимых миграций

```
.\scripts\start-en.ps1
```
**Назначение:** Запуск (английская версия)

```
.\scripts\QUICK_START_COMMANDS.ps1
```
**Назначение:** Быстрые команды для старта

```
.\scripts\START_HERE.ps1
```
**Назначение:** Точка входа для новых пользователей

---

## ✅ Рекомендуемый порядок запуска (первый раз)

### Вариант 1: Автоматический (РЕКОМЕНДУЕТСЯ)
```powershell
# Один скрипт делает всё
.\scripts\full-setup.ps1
```

### Вариант 2: Пошаговый
```powershell
# 1. Установка зависимостей
.\scripts\setup.ps1

# 2. Запуск Docker
.\scripts\start-docker.ps1

# 3. Миграции БД
.\backend\migrations\run_all_migrations.ps1

# 4. Запуск сервисов
.\scripts\start.ps1
```

---

## 🔍 Проверка после запуска

```powershell
# Проверка проекта
.\scripts\check-project.ps1

# Проверка интеграции
.\scripts\verify-integration.ps1
```

---

## 🛑 Остановка

```powershell
# Остановка всех сервисов
.\scripts\stop.ps1

# Принудительное завершение Node.js процессов
.\scripts\kill-node-processes.ps1
```

---

## 📊 Статистика

- **Всего PowerShell скриптов:** 43 файла
- **Основные для запуска:** 5 скриптов
- **Миграции:** 2 основных + 6 альтернативных
- **Тестирование:** 8 скриптов
- **Мониторинг:** 6 скриптов
- **Утилиты:** 16 скриптов

---

## ⚠️ Важные замечания

1. **Первый запуск:** Используйте `.\scripts\full-setup.ps1`
2. **Миграции:** Сначала `run_all_migrations.ps1`, затем `run_database_migrations.ps1` (с проверкой конфликтов)
3. **Docker:** Убедитесь, что Docker Desktop запущен перед выполнением скриптов
4. **Порты:** Убедитесь, что порты 3000, 5173, 5432, 6379 свободны

---

**Последнее обновление:** 2025-01-XX

