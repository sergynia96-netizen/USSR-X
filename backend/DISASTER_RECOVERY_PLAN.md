# USSR X - Disaster Recovery Plan

## RTO/RPO Targets

- **RTO (Recovery Time Objective)**: 1 hour
- **RPO (Recovery Point Objective)**: 15 minutes

## Backup Schedule

### PostgreSQL
- **Frequency**: Daily at 02:00 MSK
- **Type**: Full backup (custom format, compressed)
- **Retention**: 30 days local, 1 year S3
- **Location**: `/backups/postgres` + S3 Glacier IR

### Redis
- **Frequency**: Every 6 hours
- **Type**: RDB + AOF
- **Retention**: 7 days local, 30 days S3
- **Location**: `/backups/redis` + S3

### MinIO
- **Frequency**: Continuous replication
- **Type**: S3 replication
- **Retention**: 90 days
- **Location**: AWS S3

### Config Files
- **Frequency**: On change
- **Type**: Version controlled
- **Location**: Git repository

## Recovery Scenarios

### Scenario 1: Database Corruption

**Detection:**
- Health check fails
- Database errors in logs
- Application errors

**Steps:**
1. Stop backend services
2. Identify last good backup (< 15 minutes old)
3. Run restore script: `./restore-postgres.sh /backups/latest.sql.gz`
4. Verify data integrity
5. Start backend services
6. Run health checks

**Estimated Time:** 20-30 minutes

### Scenario 2: Complete Server Failure

**Detection:**
- Server unreachable
- All services down
- No response to health checks

**Steps:**
1. Provision new server (cloud or backup server)
2. Install Docker + Docker Compose
3. Clone repository
4. Restore from backups:
   - PostgreSQL from S3
   - Redis from S3
   - MinIO from S3 replication
5. Update DNS records (5 minutes propagation)
6. Start all services
7. Verify functionality

**Estimated Time:** 45-60 minutes

### Scenario 3: Data Center Outage

**Detection:**
- All servers in primary DC unreachable
- Network connectivity lost

**Steps:**
1. Activate secondary DC (if configured)
2. DNS failover to secondary DC
3. Verify backups are available
4. Start services in secondary DC
5. Monitor for issues

**Estimated Time:** 15-30 minutes (with pre-configured secondary DC)

## Backup Scripts

### PostgreSQL Backup
```bash
./backend/scripts/backup-postgres.sh
```

**Features:**
- Custom format dump with compression
- SHA256 checksum verification
- S3 upload (Glacier IR storage class)
- Automatic cleanup (30 days retention)
- Integrity verification

### PostgreSQL Restore
```bash
./backend/scripts/restore-postgres.sh <backup_file>
```

**Features:**
- Safety confirmation
- Database drop and recreate
- Restore from backup
- Post-restore verification
- Health check

### Redis Backup
```bash
./backend/scripts/backup-redis.sh
```

**Features:**
- BGSAVE trigger
- RDB + AOF copy
- Compression
- S3 upload

### MinIO Backup
```bash
./backend/scripts/backup-minio.sh
```

**Features:**
- Bucket mirroring
- S3 replication
- Incremental sync

## Testing Schedule

- **Monthly**: Test database restore on staging
- **Quarterly**: Full disaster recovery drill
- **Annually**: Multi-region failover test

## Contacts

- **Incident Commander**: [Primary Contact]
- **Database Admin**: [DBA Contact]
- **Infrastructure Lead**: [Infra Contact]
- **On-Call Engineer**: [PagerDuty]

## Backup Verification

### Automated Checks
- Backup health monitoring service
- Daily backup verification
- Alert on backup failures
- S3 backup age monitoring

### Manual Verification
- Monthly restore test
- Checksum verification
- Data integrity checks

## Point-in-Time Recovery (PITR)

**Requirements:**
- WAL archiving enabled
- Base backups available
- WAL files stored in S3

**Usage:**
```bash
./backend/scripts/pitr-restore.sh '2025-11-12 10:30:00'
```

## Backup Storage

### Local Storage
- **Location**: `/backups/`
- **Retention**: 30 days
- **Cleanup**: Automatic

### S3 Storage
- **Bucket**: `ussrx-backups`
- **Storage Class**: Glacier IR (PostgreSQL), Standard (Redis, MinIO)
- **Retention**: 1 year (PostgreSQL), 30 days (Redis, MinIO)
- **Encryption**: AES-256

## Monitoring

### Backup Health
- Daily backup status check
- Backup age monitoring
- S3 upload verification
- Integrity checks

### Alerts
- Backup failure
- Backup age > 25 hours
- S3 upload failure
- Integrity check failure

## Recovery Procedures

### Pre-Recovery Checklist
- [ ] Identify failure type
- [ ] Assess data loss
- [ ] Notify team
- [ ] Document incident
- [ ] Prepare recovery environment

### Post-Recovery Checklist
- [ ] Verify data integrity
- [ ] Run health checks
- [ ] Monitor for issues
- [ ] Document recovery time
- [ ] Update runbook

## Lessons Learned

### After Each Recovery
1. Document what happened
2. Identify root cause
3. Update procedures
4. Improve monitoring
5. Test improvements

## Backup Best Practices

1. **3-2-1 Rule**
   - 3 copies of data
   - 2 different media types
   - 1 offsite backup

2. **Automated Backups**
   - No manual intervention
   - Scheduled execution
   - Failure alerts

3. **Tested Restores**
   - Monthly testing
   - Verified procedures
   - Documented results

4. **Encryption**
   - At rest encryption
   - In transit encryption
   - Key management

5. **Monitoring**
   - Backup status
   - Backup age
   - Storage usage
   - Integrity checks
