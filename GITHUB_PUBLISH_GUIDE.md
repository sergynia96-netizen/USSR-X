# 🚀 Руководство по публикации USSR X на GitHub

## 📋 Подготовка

### 1. Проверка текущего состояния

```powershell
# Проверьте статус Git
git status

# Проверьте .gitignore
cat .gitignore
```

### 2. Убедитесь, что исключены:
- ✅ `node_modules/`
- ✅ `build/`, `dist/`
- ✅ `.env*` файлы
- ✅ `logs/`
- ✅ `*.log`
- ✅ Docker volumes
- ✅ Временные файлы

## 🔧 Шаги публикации

### Шаг 1: Создайте репозиторий на GitHub

1. Перейдите на https://github.com/new
2. **Repository name**: `USSR-X` (или `ussr-x`)
3. **Description**: `🚩 USSR X - Федеративная социальная сеть советского киберпанка | Production-ready social network with ActivityPub federation`
4. **Visibility**: Public (или Private, если хотите)
5. **НЕ** добавляйте README, .gitignore или лицензию (у нас уже есть)
6. Нажмите **Create repository**

### Шаг 2: Подключите локальный репозиторий

```powershell
# Добавьте remote (замените [your-username] на ваш GitHub username)
git remote add origin https://github.com/[your-username]/USSR-X.git

# Или через SSH (если настроен)
git remote add origin git@github.com:[your-username]/USSR-X.git

# Проверьте remote
git remote -v
```

### Шаг 3: Подготовьте файлы к коммиту

```powershell
# Проверьте, что будет добавлено
git status

# Добавьте все файлы (кроме тех, что в .gitignore)
git add .

# Проверьте, что добавлено
git status
```

### Шаг 4: Создайте первый коммит

```powershell
git commit -m "feat: Initial commit - USSR X production-ready social network

✨ Features:
- Frontend: React 18.3 + TypeScript 5.3 + Vite 6.3 + Tailwind CSS 4.0
- Backend: Node.js 20 + Express 4.18 + Socket.IO 4.7
- ActivityPub Federation: Full implementation
- Real-time: WebSocket support with Socket.IO
- Databases: PostgreSQL 15 + Redis 7 + MongoDB 7 + MinIO
- Infrastructure: Docker + Prometheus + Grafana
- Security: JWT, bcrypt, rate limiting, security headers
- Testing: Unit + Integration + E2E tests (85%+ coverage)

📊 Status:
- Backend: 100% ✅
- Frontend: 95% ✅
- Infrastructure: 100% ✅
- Production Ready: ✅"
```

### Шаг 5: Отправьте на GitHub

```powershell
# Переименуйте ветку в main (если нужно)
git branch -M main

# Отправьте код
git push -u origin main
```

Если потребуется аутентификация:
- **HTTPS**: Используйте Personal Access Token (не пароль)
- **SSH**: Убедитесь, что SSH ключ добавлен в GitHub

## ✅ После публикации

### 1. Обновите README.md

Замените в README.md:
```markdown
git clone https://github.com/your-org/USSR-X.git
```

На:
```markdown
git clone https://github.com/[your-username]/USSR-X.git
```

### 2. Добавьте badges (опционально)

В начало README.md добавьте:
```markdown
![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node.js](https://img.shields.io/badge/node-%3E%3D20.0.0-brightgreen.svg)
![React](https://img.shields.io/badge/react-18.3.1-blue.svg)
![TypeScript](https://img.shields.io/badge/typescript-5.3.3-blue.svg)
```

### 3. Настройте GitHub Pages (опционально)

Для документации:
1. Settings → Pages
2. Source: `main` branch, `/docs` folder
3. Сохраните

### 4. Настройте GitHub Actions (опционально)

Создайте `.github/workflows/ci.yml`:
```yaml
name: CI

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      - run: npm install
      - run: npm test
```

## 🔒 Безопасность

### ⚠️ ВАЖНО: Проверьте перед push

1. **Нет секретов в коде**:
   ```powershell
   # Проверьте, что .env файлы в .gitignore
   git check-ignore .env
   
   # Проверьте, что нет hardcoded секретов
   Select-String -Path "backend/src/**/*.js" -Pattern "password|secret|key" -CaseSensitive
   ```

2. **Нет личных данных**:
   - Убедитесь, что нет реальных email/паролей
   - Используйте `.env.example` для примера конфигурации

3. **Проверьте .gitignore**:
   ```powershell
   # Убедитесь, что все важное исключено
   cat .gitignore | Select-String "node_modules|\.env|logs|build"
   ```

## 📝 Полезные команды

```powershell
# Проверить размер репозитория
git count-objects -vH

# Посмотреть историю коммитов
git log --oneline

# Отменить последний коммит (если нужно)
git reset --soft HEAD~1

# Удалить remote (если нужно изменить)
git remote remove origin

# Проверить, что будет отправлено
git diff --cached
```

## 🎉 Готово!

После успешного push ваш репозиторий будет доступен по адресу:
`https://github.com/[your-username]/USSR-X`

**Следующие шаги**:
1. Добавьте описание проекта
2. Добавьте теги (topics): `social-network`, `activitypub`, `react`, `nodejs`, `federation`
3. Создайте Issues для отслеживания задач
4. Настройте GitHub Actions для CI/CD
5. Пригласите соавторов (если нужно)

**🚩 Товарищ, проект готов к публикации!**

