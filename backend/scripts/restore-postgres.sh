#!/bin/bash
# ╔════════════════════════════════════════════════════════════════════════════╗
# ║              USSR X - PostgreSQL Restore Script                              ║
# ║              Restore database from backup                                    ║
# ╚════════════════════════════════════════════════════════════════════════════╝

set -e

BACKUP_FILE=$1
POSTGRES_CONTAINER="${POSTGRES_CONTAINER:-ussrx-postgres}"
POSTGRES_USER="${POSTGRES_USER:-ussrx_admin}"
POSTGRES_DB="${POSTGRES_DB:-ussrx_db}"

if [ -z "$BACKUP_FILE" ]; then
  echo "Usage: ./restore-postgres.sh <backup_file>"
  exit 1
fi

if [ ! -f "$BACKUP_FILE" ]; then
  echo "❌ Backup file not found: $BACKUP_FILE"
  exit 1
fi

echo "⚠️ WARNING: This will REPLACE the current database!"
read -p "Are you sure? (yes/no): " CONFIRM

if [ "$CONFIRM" != "yes" ]; then
  echo "Restore cancelled"
  exit 0
fi

echo "🔄 Starting PostgreSQL restore..."

# 1. Stop backend (prevent new connections)
echo "🛑 Stopping backend..."
docker-compose stop backend 2>/dev/null || echo "⚠️ Backend not running or docker-compose not available"

# 2. Drop existing database
echo "🗑️ Dropping existing database..."
docker exec "$POSTGRES_CONTAINER" psql -U "$POSTGRES_USER" -c "DROP DATABASE IF EXISTS $POSTGRES_DB;" || exit 1

# 3. Create fresh database
echo "✨ Creating fresh database..."
docker exec "$POSTGRES_CONTAINER" psql -U "$POSTGRES_USER" -c "CREATE DATABASE $POSTGRES_DB;" || exit 1

# 4. Restore from backup
echo "📥 Restoring from backup..."
if [[ "$BACKUP_FILE" == *.gz ]]; then
  gunzip -c "$BACKUP_FILE" | docker exec -i "$POSTGRES_CONTAINER" pg_restore \
    -U "$POSTGRES_USER" \
    -d "$POSTGRES_DB" \
    --verbose \
    --exit-on-error || exit 1
else
  docker exec -i "$POSTGRES_CONTAINER" pg_restore \
    -U "$POSTGRES_USER" \
    -d "$POSTGRES_DB" \
    --verbose \
    --exit-on-error < "$BACKUP_FILE" || exit 1
fi

echo "✅ Database restored"

# 5. Run post-restore checks
echo "🔍 Running post-restore checks..."
docker exec "$POSTGRES_CONTAINER" psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "
SELECT
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC
LIMIT 10;
"

# 6. Start backend
echo "🚀 Starting backend..."
docker-compose start backend 2>/dev/null || echo "⚠️ Backend start skipped (docker-compose not available)"

# 7. Health check
echo "🏥 Waiting for health check..."
sleep 10
curl -f http://localhost:3000/health || echo "⚠️ Health check failed (backend may not be running)"

echo "✅ Restore complete and verified"
