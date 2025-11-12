# 🔍 Скрипты проверки совместимости

## Описание

Созданы скрипты для автоматической проверки совместимости системы перед запуском проекта USSR X.

## Доступные скрипты

### 1. `check-compatibility.js` (Универсальный)
- **Платформы:** Windows, macOS, Linux
- **Запуск:**
  ```bash
  node check-compatibility.js
  # или
  npm run check-compat
  ```

### 2. `check-compatibility.sh` (Linux/macOS)
- **Платформы:** Linux, macOS
- **Запуск:**
  ```bash
  chmod +x check-compatibility.sh
  ./check-compatibility.sh
  ```

### 3. `check-compatibility.ps1` (Windows PowerShell)
- **Платформы:** Windows
- **Запуск:**
  ```powershell
  .\check-compatibility.ps1
  ```

## Что проверяется

✅ **Node.js** - версия >= 20.0.0  
✅ **npm** - наличие и версия  
✅ **Docker** - установка (опционально)  
✅ **Docker Compose** - доступность  
✅ **Порты** - свободность портов 3000, 5173, 5432, 6379, 27017, 9200, 9000  
✅ **Конфигурация** - наличие package.json, docker-compose.yml, .env.example  
✅ **Переменные окружения** - наличие .env и обязательных переменных  
✅ **Зависимости** - установленные node_modules  

## Результаты

- **✅ Все проверки пройдены** - система готова к запуску
- **⚠️ Предупреждения** - можно продолжать, но рекомендуется исправить
- **❌ Критические ошибки** - необходимо исправить перед запуском

## Использование

1. **Перед первым запуском:**
   ```bash
   npm run check-compat
   ```

2. **После изменений в системе:**
   ```bash
   node check-compatibility.js
   ```

3. **В CI/CD:**
   ```bash
   node check-compatibility.js
   # Exit code 0 = OK, 1 = ошибки
   ```

## Интеграция

Скрипты добавлены в `package.json`:
- `npm run check-compat` - запуск проверки

---

*Создано: 2025*

