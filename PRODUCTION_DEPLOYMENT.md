# USSR X - Production Deployment Guide
# Полное руководство по развертыванию в production

## 📋 Предварительные требования

- Docker и Docker Compose установлены
- Домен настроен и указывает на сервер
- SSL сертификаты (Let's Encrypt)
- Минимум 4GB RAM, 2 CPU cores, 50GB диска

## 🚀 Шаги развертывания

### 1. Подготовка сервера

```bash
# Обновление системы
sudo apt update && sudo apt upgrade -y

# Установка Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Установка Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

### 2. Клонирование репозитория

```bash
git clone https://github.com/your-org/ussrx.git
cd ussrx
```

### 3. Настройка переменных окружения

```bash
# Копируем шаблон
cp .env.prod.example .env.prod

# Редактируем файл
nano .env.prod

# Генерируем секреты
openssl rand -base64 32  # Для JWT_SECRET
openssl rand -base64 32  # Для JWT_REFRESH_SECRET
openssl rand -base64 32  # Для SESSION_SECRET
```

### 4. Настройка SSL сертификатов

```bash
# Установка Certbot
sudo apt install certbot

# Получение сертификата
sudo certbot certonly --standalone -d ussrx.social -d www.ussrx.social

# Копирование сертификатов в nginx/ssl
sudo cp /etc/letsencrypt/live/ussrx.social/fullchain.pem nginx/ssl/
sudo cp /etc/letsencrypt/live/ussrx.social/privkey.pem nginx/ssl/
sudo chmod 644 nginx/ssl/*.pem
```

### 5. Инициализация базы данных

```bash
# Запуск только PostgreSQL
docker-compose -f docker-compose.prod.yml up -d postgres

# Ожидание готовности БД
sleep 10

# Применение миграций
docker-compose -f docker-compose.prod.yml exec -T postgres psql -U ussrx_admin -d ussrx_db < backend/database/schema-simple.sql
```

### 6. Запуск всех сервисов

```bash
# Сборка и запуск
docker-compose -f docker-compose.prod.yml build
docker-compose -f docker-compose.prod.yml up -d

# Проверка статуса
docker-compose -f docker-compose.prod.yml ps
```

### 7. Настройка мониторинга

```bash
# Доступ к Grafana
# http://your-server:3001
# Логин: admin / пароль из .env.prod

# Импорт дашбордов из monitoring/grafana/dashboards/
```

### 8. Настройка автоматических бэкапов

```bash
# Добавление в crontab
crontab -e

# Ежедневный бэкап в 2:00
0 2 * * * /path/to/ussrx/scripts/backup.sh >> /var/log/ussrx-backup.log 2>&1
```

## 🔧 Обслуживание

### Обновление приложения

```bash
# Остановка сервисов
docker-compose -f docker-compose.prod.yml down

# Обновление кода
git pull origin main

# Пересборка и запуск
docker-compose -f docker-compose.prod.yml build --no-cache backend
docker-compose -f docker-compose.prod.yml up -d
```

### Просмотр логов

```bash
# Все логи
docker-compose -f docker-compose.prod.yml logs -f

# Логи конкретного сервиса
docker-compose -f docker-compose.prod.yml logs -f backend
```

### Масштабирование

```bash
# Увеличение количества инстансов backend
docker-compose -f docker-compose.prod.yml up -d --scale backend=4
```

## 🔒 Безопасность

1. **Firewall**: Настройте UFW или firewalld
2. **Fail2Ban**: Защита от брутфорса
3. **Regular updates**: Обновляйте Docker образы регулярно
4. **Secrets**: Никогда не коммитьте .env.prod в git
5. **Backups**: Проверяйте бэкапы регулярно

## 📊 Мониторинг

- **Grafana**: http://your-server:3001
- **Prometheus**: http://your-server:9090
- **Health Check**: https://ussrx.social/health
- **Metrics**: https://ussrx.social/metrics (internal only)

## 🆘 Troubleshooting

### Проблема: Backend не запускается

```bash
# Проверка логов
docker-compose -f docker-compose.prod.yml logs backend

# Проверка подключения к БД
docker-compose -f docker-compose.prod.yml exec backend node -e "require('./src/config/database.js').connectDatabases()"
```

### Проблема: SSL сертификат истек

```bash
# Обновление сертификата
sudo certbot renew

# Перезагрузка Nginx
docker-compose -f docker-compose.prod.yml restart nginx
```

## 📈 Производительность

- **Database**: Настройте connection pooling
- **Redis**: Используйте для кэширования
- **CDN**: Настройте CloudFlare или аналоги
- **Load Balancer**: Используйте для горизонтального масштабирования

