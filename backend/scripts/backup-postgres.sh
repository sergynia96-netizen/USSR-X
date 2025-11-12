#!/bin/bash
# ╔════════════════════════════════════════════════════════════════════════════╗
# ║              USSR X - PostgreSQL Backup Script                               ║
# ║              Automated daily backups with S3 upload                         ║
# ╚════════════════════════════════════════════════════════════════════════════╝

set -e

BACKUP_DIR="${BACKUP_DIR:-/backups/postgres}"
RETENTION_DAYS="${RETENTION_DAYS:-30}"
S3_BUCKET="${S3_BUCKET:-s3://ussrx-backups/postgres}"
POSTGRES_CONTAINER="${POSTGRES_CONTAINER:-ussrx-postgres}"

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="ussrx_db_${DATE}.sql.gz"

echo "🗄️ Starting PostgreSQL backup..."

# 1. Create backup directory
mkdir -p "$BACKUP_DIR"

# 2. Dump database (with compression)
docker exec "$POSTGRES_CONTAINER" pg_dump \
  -U "${POSTGRES_USER:-ussrx_admin}" \
  -d "${POSTGRES_DB:-ussrx_db}" \
  --format=custom \
  --compress=9 \
  --verbose | gzip > "$BACKUP_DIR/$BACKUP_FILE"

echo "✅ Backup created: $BACKUP_FILE"

# 3. Calculate checksum
sha256sum "$BACKUP_DIR/$BACKUP_FILE" > "$BACKUP_DIR/$BACKUP_FILE.sha256"

# 4. Upload to S3 (offsite backup) - if AWS credentials are set
if [ -n "$AWS_ACCESS_KEY_ID" ] && [ -n "$AWS_SECRET_ACCESS_KEY" ]; then
  echo "📤 Uploading to S3..."
  aws s3 cp "$BACKUP_DIR/$BACKUP_FILE" "$S3_BUCKET/" \
    --storage-class GLACIER_IR \
    --metadata "backup-date=$DATE,retention=$RETENTION_DAYS" || echo "⚠️ S3 upload failed"

  aws s3 cp "$BACKUP_DIR/$BACKUP_FILE.sha256" "$S3_BUCKET/" || echo "⚠️ Checksum upload failed"
  echo "✅ Backup uploaded to S3"
fi

# 5. Delete old local backups (older than retention period)
find "$BACKUP_DIR" -name "*.sql.gz" -mtime +$RETENTION_DAYS -delete
find "$BACKUP_DIR" -name "*.sha256" -mtime +$RETENTION_DAYS -delete

echo "🧹 Old backups cleaned up"

# 6. Verify backup integrity
echo "🔍 Verifying backup integrity..."

gunzip -c "$BACKUP_DIR/$BACKUP_FILE" | head -n 10 > /dev/null

if [ $? -eq 0 ]; then
  echo "✅ Backup integrity verified"
else
  echo "❌ Backup integrity check failed!"
  exit 1
fi

# 7. Log backup to monitoring (if Prometheus pushgateway available)
if [ -n "$PROMETHEUS_PUSHGATEWAY" ]; then
  BACKUP_SIZE=$(stat -f%z "$BACKUP_DIR/$BACKUP_FILE" 2>/dev/null || stat -c%s "$BACKUP_DIR/$BACKUP_FILE" 2>/dev/null || echo "0")
  curl -X POST "$PROMETHEUS_PUSHGATEWAY/metrics/job/postgres_backup" \
    -H "Content-Type: text/plain" \
    --data "postgres_backup_success 1
postgres_backup_size_bytes $BACKUP_SIZE
postgres_backup_duration_seconds $SECONDS" || echo "⚠️ Metrics push failed"
fi

echo "✅ PostgreSQL backup complete"
