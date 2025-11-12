# USSR X - Testing Guide

## 🧪 Структура тестов

```
backend/src/tests/
├── api.test.js              # Unit тесты для API endpoints
├── security.test.js         # Тесты безопасности
├── integration/
│   └── services.test.js    # Integration тесты для сервисов
└── e2e/
    └── user-journey.test.js # E2E тесты полных пользовательских сценариев
```

## 🚀 Запуск тестов

### Unit тесты
```bash
cd backend
npm run test:unit
```

### Integration тесты
```bash
npm run test:integration
```

### E2E тесты
```bash
npm run test:e2e
```

### Security тесты
```bash
npm run test:security
```

### Все тесты
```bash
npm run test:all
```

### С coverage отчетом
```bash
npm run test:coverage
```

## 📊 Coverage цели

- **Глобальный минимум**: 75%
- **Сервисы**: 80%+
- **Критические пути**: 90%+

## 🔧 Настройка тестовой среды

### Переменные окружения

Создайте `.env.test`:
```env
NODE_ENV=test
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=ussrx_test_db
POSTGRES_USER=ussrx_admin
POSTGRES_PASSWORD=ussrx_password
REDIS_HOST=localhost
REDIS_PORT=6379
JWT_SECRET=test_jwt_secret
```

### Подготовка БД для тестов

```bash
# Создать тестовую БД
docker-compose exec postgres psql -U ussrx_admin -c "CREATE DATABASE ussrx_test_db;"

# Применить схему
Get-Content backend/database/schema-simple.sql | docker-compose exec -T postgres psql -U ussrx_admin -d ussrx_test_db
```

## 📈 Нагрузочное тестирование

### Быстрый тест
```bash
npm run test:load
```

### Полный load test с Artillery
```bash
cd backend/artillery
npm install
npm run test:load
```

### Настройка Artillery

Перед запуском установите переменные окружения:
```bash
export TEST_TOKEN="your-test-token"
export TEST_USER_ID="your-test-user-id"
export TEST_POST_ID="your-test-post-id"
```

## 🔒 Security тесты

Security тесты проверяют:
- ✅ SQL injection prevention
- ✅ XSS vulnerability protection
- ✅ Authentication bypass attempts
- ✅ Rate limiting enforcement
- ✅ Input validation
- ✅ CORS security

## 🎯 E2E сценарии

Полный пользовательский flow:
1. Регистрация двух пользователей
2. Создание поста
3. Взаимодействие (лайк, комментарий)
4. Проверка real-time уведомлений
5. Лента новостей
6. Поиск
7. Профиль пользователя
8. Отписка и удаление

## 📝 Написание новых тестов

### Пример unit теста
```javascript
import { describe, it, expect } from '@jest/globals';

describe('MyService', () => {
  it('should do something', () => {
    expect(true).toBe(true);
  });
});
```

### Пример integration теста
```javascript
import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import { myService } from '../services/myService.js';

describe('MyService Integration', () => {
  beforeAll(async () => {
    // Setup
  });

  afterAll(async () => {
    // Cleanup
  });

  it('should work with database', async () => {
    const result = await myService.doSomething();
    expect(result).toBeDefined();
  });
});
```

## 🐛 Debugging тестов

### Запуск одного теста
```bash
npm test -- --testNamePattern="should do something"
```

### Verbose режим
```bash
npm test -- --verbose
```

### Watch режим
```bash
npm test -- --watch
```

## 📊 CI/CD

Тесты автоматически запускаются при:
- Push в `main` или `develop`
- Pull Request в `main` или `develop`

CI проверяет:
- ✅ Все unit тесты
- ✅ Все integration тесты
- ✅ Все E2E тесты
- ✅ Security тесты
- ✅ Coverage threshold (75%+)
- ✅ Linting

## 🎯 Цели тестирования

- **85%+ test coverage** для всех критических путей
- **100% coverage** для security-critical кода
- **Все E2E сценарии** проходят успешно
- **Load tests** показывают стабильную производительность
- **Security tests** не выявляют уязвимостей

## 📚 Дополнительные ресурсы

- [Jest Documentation](https://jestjs.io/)
- [Supertest Documentation](https://github.com/visionmedia/supertest)
- [Artillery Documentation](https://www.artillery.io/docs)

