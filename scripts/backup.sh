#!/bin/bash
# USSR X - Production Backup Script
# Автоматическое резервное копирование базы данных и файлов

set -e

BACKUP_DIR="/backups"
DATE=$(date +%Y%m%d_%H%M%S)
RETENTION_DAYS=30

# PostgreSQL backup
echo "📦 Создание резервной копии PostgreSQL..."
docker exec ussrx-postgres-prod pg_dump -U ussrx_admin ussrx_db | gzip > "$BACKUP_DIR/postgres_$DATE.sql.gz"

# Redis backup
echo "📦 Создание резервной копии Redis..."
docker exec ussrx-redis-prod redis-cli --rdb - | gzip > "$BACKUP_DIR/redis_$DATE.rdb.gz"

# MinIO backup (S3 files)
echo "📦 Создание резервной копии MinIO..."
docker exec ussrx-minio-prod mc mirror /data "$BACKUP_DIR/minio_$DATE/"

# MongoDB backup
echo "📦 Создание резервной копии MongoDB..."
docker exec ussrx-mongodb-prod mongodump --archive | gzip > "$BACKUP_DIR/mongodb_$DATE.archive.gz"

# Cleanup old backups
echo "🧹 Удаление старых резервных копий (старше $RETENTION_DAYS дней)..."
find "$BACKUP_DIR" -type f -mtime +$RETENTION_DAYS -delete

echo "✅ Резервное копирование завершено: $DATE"
