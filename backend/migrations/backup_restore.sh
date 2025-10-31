#!/bin/bash
# ╔════════════════════════════════════════════════════════════════════════════╗
# ║                   USSR X - DATABASE BACKUP & RESTORE SYSTEM                  ║
# ║                        Enterprise-Grade Disaster Recovery                     ║
# ╚════════════════════════════════════════════════════════════════════════════╝
#
# Recovery Targets:
#   • RTO (Recovery Time Objective): <1 hour
#   • RPO (Recovery Point Objective): <15 minutes
#   • Data durability: 99.999%
#
# Backup Strategy:
#   • Full backup: Daily at 2 AM
#   • Incremental: Every 15 minutes (WAL)
#   • Retention: 30 days local, 1 year cloud
#
# Author: USSR X DevOps Team
# Version: 1.0.0

set -euo pipefail

# ═══════════════════════════════════════════════════════════════════════════════
# CONFIGURATION
# ═══════════════════════════════════════════════════════════════════════════════

# Database connection
export PGHOST="${PGHOST:-localhost}"
export PGPORT="${PGPORT:-5432}"
export PGDATABASE="${PGDATABASE:-ussrx_db}"
export PGUSER="${PGUSER:-ussrx_admin}"
export PGPASSWORD="${PGPASSWORD:-ussrx_secure_pass_2025}"

# Backup directories
BACKUP_DIR="/var/backups/ussrx"
WAL_ARCHIVE_DIR="${BACKUP_DIR}/wal_archive"
FULL_BACKUP_DIR="${BACKUP_DIR}/full"
INCREMENTAL_DIR="${BACKUP_DIR}/incremental"

# S3 configuration (for cloud backup)
S3_BUCKET="${S3_BUCKET:-ussrx-backups}"
S3_REGION="${S3_REGION:-us-east-1}"
AWS_PROFILE="${AWS_PROFILE:-default}"

# Retention policy
LOCAL_RETENTION_DAYS=30
CLOUD_RETENTION_DAYS=365

# Logging
LOG_DIR="/var/log/ussrx"
LOG_FILE="${LOG_DIR}/backup_$(date +%Y%m%d).log"

# Notification settings
SLACK_WEBHOOK="${SLACK_WEBHOOK:-}"
ALERT_EMAIL="${ALERT_EMAIL:-devops@ussrx.com}"

# ═══════════════════════════════════════════════════════════════════════════════
# FUNCTIONS
# ═══════════════════════════════════════════════════════════════════════════════

# Logging function
log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

# Error handling
error_exit() {
    log "ERROR: $1"
    send_alert "Backup Failed" "$1"
    exit 1
}

# Send notifications
send_alert() {
    local subject="$1"
    local message="$2"
    
    # Send to Slack if configured
    if [[ -n "$SLACK_WEBHOOK" ]]; then
        curl -X POST "$SLACK_WEBHOOK" \
            -H 'Content-Type: application/json' \
            -d "{\"text\":\"🚨 *${subject}*\n${message}\"}" \
            2>/dev/null || true
    fi
    
    # Send email if configured
    if command -v mail &> /dev/null && [[ -n "$ALERT_EMAIL" ]]; then
        echo "$message" | mail -s "USSR X Backup: $subject" "$ALERT_EMAIL" || true
    fi
}

# Create directories
setup_directories() {
    log "Setting up backup directories..."
    mkdir -p "$BACKUP_DIR"
    mkdir -p "$WAL_ARCHIVE_DIR"
    mkdir -p "$FULL_BACKUP_DIR"
    mkdir -p "$INCREMENTAL_DIR"
    mkdir -p "$LOG_DIR"
}

# Check disk space
check_disk_space() {
    local required_gb="${1:-50}"
    local available_gb=$(df "$BACKUP_DIR" | awk 'NR==2 {print int($4/1048576)}')
    
    if [[ $available_gb -lt $required_gb ]]; then
        error_exit "Insufficient disk space. Required: ${required_gb}GB, Available: ${available_gb}GB"
    fi
    
    log "Disk space check passed: ${available_gb}GB available"
}

# ═══════════════════════════════════════════════════════════════════════════════
# BACKUP FUNCTIONS
# ═══════════════════════════════════════════════════════════════════════════════

# Full database backup
perform_full_backup() {
    log "Starting full database backup..."
    
    local backup_name="ussrx_full_$(date +%Y%m%d_%H%M%S)"
    local backup_file="${FULL_BACKUP_DIR}/${backup_name}.dump"
    
    # Check disk space (require at least 50GB)
    check_disk_space 50
    
    # Create backup with custom format (allows parallel restore)
    pg_dump \
        --format=custom \
        --verbose \
        --no-owner \
        --no-acl \
        --jobs=4 \
        --file="$backup_file" \
        2>&1 | tee -a "$LOG_FILE"
    
    if [[ ${PIPESTATUS[0]} -ne 0 ]]; then
        error_exit "Full backup failed"
    fi
    
    # Compress backup
    log "Compressing backup..."
    gzip -9 "$backup_file"
    backup_file="${backup_file}.gz"
    
    # Calculate checksum
    local checksum=$(sha256sum "$backup_file" | awk '{print $1}')
    echo "$checksum" > "${backup_file}.sha256"
    
    log "Full backup completed: $backup_file (checksum: $checksum)"
    
    # Upload to S3
    upload_to_s3 "$backup_file"
    
    # Clean old backups
    cleanup_old_backups
    
    send_alert "Backup Success" "Full backup completed successfully: ${backup_name}"
    
    return 0
}

# Incremental backup using WAL archiving
setup_wal_archiving() {
    log "Setting up WAL archiving..."
    
    # Configure PostgreSQL for WAL archiving
    psql -c "ALTER SYSTEM SET wal_level = 'replica';"
    psql -c "ALTER SYSTEM SET archive_mode = 'on';"
    psql -c "ALTER SYSTEM SET archive_command = 'test ! -f ${WAL_ARCHIVE_DIR}/%f && cp %p ${WAL_ARCHIVE_DIR}/%f';"
    psql -c "ALTER SYSTEM SET archive_timeout = '5min';"
    
    # Reload configuration
    psql -c "SELECT pg_reload_conf();"
    
    log "WAL archiving configured"
}

# Point-in-time backup using pg_basebackup
perform_pitr_backup() {
    log "Starting point-in-time recovery backup..."
    
    local backup_name="ussrx_pitr_$(date +%Y%m%d_%H%M%S)"
    local backup_dir="${INCREMENTAL_DIR}/${backup_name}"
    
    # Perform base backup
    pg_basebackup \
        --pgdata="$backup_dir" \
        --format=tar \
        --wal-method=stream \
        --gzip \
        --compress=9 \
        --checkpoint=fast \
        --progress \
        --verbose \
        2>&1 | tee -a "$LOG_FILE"
    
    if [[ ${PIPESTATUS[0]} -ne 0 ]]; then
        error_exit "PITR backup failed"
    fi
    
    log "PITR backup completed: $backup_dir"
    
    # Upload to S3
    upload_to_s3 "$backup_dir"
    
    return 0
}

# Backup specific tables
backup_table() {
    local table_name="$1"
    log "Backing up table: $table_name"
    
    local backup_file="${BACKUP_DIR}/table_${table_name}_$(date +%Y%m%d_%H%M%S).sql"
    
    pg_dump \
        --table="$table_name" \
        --data-only \
        --format=plain \
        --file="$backup_file" \
        2>&1 | tee -a "$LOG_FILE"
    
    gzip -9 "$backup_file"
    log "Table backup completed: ${backup_file}.gz"
}

# ═══════════════════════════════════════════════════════════════════════════════
# RESTORE FUNCTIONS
# ═══════════════════════════════════════════════════════════════════════════════

# Restore full backup
restore_full_backup() {
    local backup_file="$1"
    
    log "Starting full restore from: $backup_file"
    
    # Verify checksum
    if [[ -f "${backup_file}.sha256" ]]; then
        local expected_checksum=$(cat "${backup_file}.sha256")
        local actual_checksum=$(sha256sum "$backup_file" | awk '{print $1}')
        
        if [[ "$expected_checksum" != "$actual_checksum" ]]; then
            error_exit "Checksum verification failed!"
        fi
        log "Checksum verified"
    fi
    
    # Decompress if needed
    if [[ "$backup_file" == *.gz ]]; then
        log "Decompressing backup..."
        gunzip -k "$backup_file"
        backup_file="${backup_file%.gz}"
    fi
    
    # Drop existing database (BE CAREFUL!)
    read -p "⚠️  This will DROP the existing database. Are you sure? (yes/no): " confirm
    if [[ "$confirm" != "yes" ]]; then
        log "Restore cancelled by user"
        exit 0
    fi
    
    # Terminate existing connections
    psql -d postgres -c "
        SELECT pg_terminate_backend(pid) 
        FROM pg_stat_activity 
        WHERE datname = '${PGDATABASE}' AND pid <> pg_backend_pid();
    "
    
    # Drop and recreate database
    psql -d postgres -c "DROP DATABASE IF EXISTS ${PGDATABASE};"
    psql -d postgres -c "CREATE DATABASE ${PGDATABASE} OWNER ${PGUSER};"
    
    # Restore backup
    pg_restore \
        --dbname="$PGDATABASE" \
        --verbose \
        --no-owner \
        --no-acl \
        --jobs=4 \
        "$backup_file" \
        2>&1 | tee -a "$LOG_FILE"
    
    if [[ ${PIPESTATUS[0]} -ne 0 ]]; then
        error_exit "Restore failed"
    fi
    
    log "Full restore completed successfully"
    
    # Run post-restore tasks
    post_restore_tasks
    
    send_alert "Restore Success" "Database restored successfully from: ${backup_file}"
}

# Point-in-time recovery
perform_pitr_recovery() {
    local base_backup="$1"
    local target_time="${2:-}"  # Optional: recover to specific time
    
    log "Starting point-in-time recovery..."
    
    # Stop PostgreSQL
    systemctl stop postgresql
    
    # Backup current data directory
    mv /var/lib/postgresql/15/main /var/lib/postgresql/15/main.old
    
    # Extract base backup
    tar -xzf "$base_backup" -C /var/lib/postgresql/15/main
    
    # Create recovery configuration
    cat > /var/lib/postgresql/15/main/postgresql.auto.conf << EOF
restore_command = 'cp ${WAL_ARCHIVE_DIR}/%f %p'
recovery_target_time = '${target_time}'
recovery_target_action = 'promote'
EOF
    
    # Start PostgreSQL (will perform recovery)
    systemctl start postgresql
    
    # Wait for recovery to complete
    while ! pg_isready; do
        sleep 1
    done
    
    log "Point-in-time recovery completed"
}

# ═══════════════════════════════════════════════════════════════════════════════
# CLOUD BACKUP FUNCTIONS
# ═══════════════════════════════════════════════════════════════════════════════

# Upload backup to S3
upload_to_s3() {
    local file_path="$1"
    
    if ! command -v aws &> /dev/null; then
        log "AWS CLI not installed, skipping S3 upload"
        return 0
    fi
    
    log "Uploading to S3: $file_path"
    
    local s3_path="s3://${S3_BUCKET}/$(date +%Y/%m/%d)/$(basename "$file_path")"
    
    aws s3 cp "$file_path" "$s3_path" \
        --storage-class STANDARD_IA \
        --metadata "backup-date=$(date -I)" \
        --profile "$AWS_PROFILE" \
        2>&1 | tee -a "$LOG_FILE"
    
    if [[ ${PIPESTATUS[0]} -eq 0 ]]; then
        log "S3 upload successful: $s3_path"
        
        # Set lifecycle policy for long-term storage
        aws s3api put-object-tagging \
            --bucket "$S3_BUCKET" \
            --key "$(date +%Y/%m/%d)/$(basename "$file_path")" \
            --tagging "TagSet=[{Key=retention,Value=${CLOUD_RETENTION_DAYS}days}]" \
            --profile "$AWS_PROFILE"
    else
        log "WARNING: S3 upload failed"
    fi
}

# Download backup from S3
download_from_s3() {
    local s3_path="$1"
    local local_path="${2:-${BACKUP_DIR}/$(basename "$s3_path")}"
    
    log "Downloading from S3: $s3_path"
    
    aws s3 cp "$s3_path" "$local_path" \
        --profile "$AWS_PROFILE" \
        2>&1 | tee -a "$LOG_FILE"
    
    if [[ ${PIPESTATUS[0]} -eq 0 ]]; then
        log "S3 download successful: $local_path"
        echo "$local_path"
    else
        error_exit "S3 download failed"
    fi
}

# List S3 backups
list_s3_backups() {
    log "Listing S3 backups..."
    
    aws s3 ls "s3://${S3_BUCKET}/" \
        --recursive \
        --human-readable \
        --summarize \
        --profile "$AWS_PROFILE"
}

# ═══════════════════════════════════════════════════════════════════════════════
# MAINTENANCE FUNCTIONS
# ═══════════════════════════════════════════════════════════════════════════════

# Clean up old backups
cleanup_old_backups() {
    log "Cleaning up old backups..."
    
    # Clean local backups older than retention period
    find "$FULL_BACKUP_DIR" -name "*.dump.gz" -mtime +${LOCAL_RETENTION_DAYS} -delete
    find "$INCREMENTAL_DIR" -type d -mtime +${LOCAL_RETENTION_DAYS} -exec rm -rf {} +
    find "$WAL_ARCHIVE_DIR" -name "*.wal" -mtime +7 -delete
    
    log "Old backups cleaned"
}

# Verify backup integrity
verify_backup() {
    local backup_file="$1"
    
    log "Verifying backup integrity: $backup_file"
    
    # Check if file exists
    if [[ ! -f "$backup_file" ]]; then
        error_exit "Backup file not found: $backup_file"
    fi
    
    # Verify checksum if available
    if [[ -f "${backup_file}.sha256" ]]; then
        local expected=$(cat "${backup_file}.sha256")
        local actual=$(sha256sum "$backup_file" | awk '{print $1}')
        
        if [[ "$expected" != "$actual" ]]; then
            error_exit "Checksum mismatch!"
        fi
    fi
    
    # Test restore to temporary database
    log "Testing restore to temporary database..."
    
    psql -d postgres -c "CREATE DATABASE ussrx_test_restore;"
    
    if [[ "$backup_file" == *.gz ]]; then
        gunzip -c "$backup_file" | pg_restore --dbname=ussrx_test_restore --no-owner --no-acl
    else
        pg_restore --dbname=ussrx_test_restore --no-owner --no-acl "$backup_file"
    fi
    
    local result=$?
    
    psql -d postgres -c "DROP DATABASE ussrx_test_restore;"
    
    if [[ $result -eq 0 ]]; then
        log "Backup verification successful"
        return 0
    else
        error_exit "Backup verification failed"
    fi
}

# Post-restore tasks
post_restore_tasks() {
    log "Running post-restore tasks..."
    
    # Update statistics
    psql -c "ANALYZE;"
    
    # Rebuild indexes if needed
    psql -c "REINDEX DATABASE ${PGDATABASE};"
    
    # Refresh materialized views
    psql -c "REFRESH MATERIALIZED VIEW CONCURRENTLY hot_posts;"
    psql -c "REFRESH MATERIALIZED VIEW CONCURRENTLY trending_hashtags;"
    psql -c "REFRESH MATERIALIZED VIEW CONCURRENTLY user_recommendations;"
    
    # Reset sequences
    psql -c "
        DO \$\$
        DECLARE
            r RECORD;
        BEGIN
            FOR r IN 
                SELECT schemaname, tablename, pg_get_serial_sequence(schemaname||'.'||tablename, 'id') as seq
                FROM pg_tables 
                WHERE schemaname = 'public'
                AND pg_get_serial_sequence(schemaname||'.'||tablename, 'id') IS NOT NULL
            LOOP
                EXECUTE format('SELECT setval(%L, COALESCE(MAX(id), 1)) FROM %I.%I', 
                    r.seq, r.schemaname, r.tablename);
            END LOOP;
        END \$\$;
    "
    
    log "Post-restore tasks completed"
}

# ═══════════════════════════════════════════════════════════════════════════════
# MONITORING & REPORTING
# ═══════════════════════════════════════════════════════════════════════════════

# Generate backup report
generate_report() {
    log "Generating backup report..."
    
    local report_file="${LOG_DIR}/backup_report_$(date +%Y%m).html"
    
    cat > "$report_file" << EOF
<!DOCTYPE html>
<html>
<head>
    <title>USSR X Backup Report - $(date +%B' '%Y)</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        h1 { color: #c01530; }
        table { border-collapse: collapse; width: 100%; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
        .success { color: green; }
        .failed { color: red; }
    </style>
</head>
<body>
    <h1>🚩 USSR X Database Backup Report</h1>
    <h2>Summary for $(date +%B' '%Y)</h2>
    
    <h3>Full Backups</h3>
    <table>
        <tr>
            <th>Date</th>
            <th>File</th>
            <th>Size</th>
            <th>Status</th>
        </tr>
EOF
    
    # Add backup entries
    for backup in $(find "$FULL_BACKUP_DIR" -name "*.dump.gz" -mtime -30 | sort -r); do
        local size=$(du -h "$backup" | cut -f1)
        local date=$(stat -c %y "$backup" | cut -d' ' -f1)
        echo "<tr><td>$date</td><td>$(basename "$backup")</td><td>$size</td><td class='success'>✓</td></tr>" >> "$report_file"
    done
    
    cat >> "$report_file" << EOF
    </table>
    
    <h3>Storage Usage</h3>
    <p>Local: $(du -sh "$BACKUP_DIR" | cut -f1)</p>
    <p>WAL Archive: $(du -sh "$WAL_ARCHIVE_DIR" | cut -f1)</p>
    
    <h3>Database Size</h3>
    <pre>
$(psql -c "SELECT pg_size_pretty(pg_database_size('${PGDATABASE}')) as db_size;")
    </pre>
    
    <h3>Table Sizes</h3>
    <pre>
$(psql -c "
    SELECT 
        tablename,
        pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
    FROM pg_tables
    WHERE schemaname = 'public'
    ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC
    LIMIT 10;
")
    </pre>
    
    <p>Report generated: $(date)</p>
</body>
</html>
EOF
    
    log "Report generated: $report_file"
}

# ═══════════════════════════════════════════════════════════════════════════════
# MAIN SCRIPT
# ═══════════════════════════════════════════════════════════════════════════════

show_usage() {
    cat << EOF
USSR X Database Backup & Restore System

Usage: $0 [COMMAND] [OPTIONS]

Commands:
    backup-full          Perform full database backup
    backup-incremental   Perform incremental backup (WAL)
    backup-table TABLE   Backup specific table
    restore FILE         Restore from backup file
    restore-pitr FILE    Perform point-in-time recovery
    verify FILE          Verify backup integrity
    list                 List available backups
    list-s3              List S3 backups
    cleanup              Clean old backups
    report               Generate backup report
    setup                Initial setup
    
Options:
    -h, --help          Show this help message
    -v, --verbose       Verbose output
    -d, --dry-run       Dry run (don't execute)
    
Examples:
    $0 backup-full
    $0 restore /var/backups/ussrx/full/ussrx_full_20251031.dump.gz
    $0 backup-table users
    $0 verify /var/backups/ussrx/full/latest.dump.gz
    
Environment Variables:
    PGHOST              Database host (default: localhost)
    PGPORT              Database port (default: 5432)
    PGDATABASE          Database name (default: ussrx_db)
    PGUSER              Database user (default: ussrx_admin)
    PGPASSWORD          Database password
    S3_BUCKET           S3 bucket for cloud backups
    SLACK_WEBHOOK       Slack webhook for notifications
    
EOF
}

# Parse command line arguments
main() {
    if [[ $# -eq 0 ]]; then
        show_usage
        exit 0
    fi
    
    setup_directories
    
    case "$1" in
        backup-full)
            perform_full_backup
            ;;
        backup-incremental)
            perform_pitr_backup
            ;;
        backup-table)
            backup_table "$2"
            ;;
        restore)
            restore_full_backup "$2"
            ;;
        restore-pitr)
            perform_pitr_recovery "$2" "${3:-}"
            ;;
        verify)
            verify_backup "$2"
            ;;
        list)
            ls -lah "$FULL_BACKUP_DIR"/*.dump.gz 2>/dev/null || echo "No backups found"
            ;;
        list-s3)
            list_s3_backups
            ;;
        cleanup)
            cleanup_old_backups
            ;;
        report)
            generate_report
            ;;
        setup)
            setup_directories
            setup_wal_archiving
            log "Setup completed"
            ;;
        -h|--help)
            show_usage
            ;;
        *)
            echo "Unknown command: $1"
            show_usage
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
