-- ╔════════════════════════════════════════════════════════════════════════════╗
-- ║              USSR X - Vacuum и Analyze Schedule                            ║
-- ║              Автоматическая очистка и анализ таблиц                        ║
-- ╚════════════════════════════════════════════════════════════════════════════╝

-- =================================================================
-- AUTOVACUUM TUNING
-- =================================================================

-- Increase autovacuum aggressiveness for high-write tables
ALTER TABLE posts SET (
  autovacuum_vacuum_scale_factor = 0.05, -- Vacuum after 5% of rows change
  autovacuum_analyze_scale_factor = 0.02, -- Analyze after 2% of rows change
  autovacuum_vacuum_cost_delay = 10, -- Faster vacuum
  autovacuum_vacuum_cost_limit = 1000
);

ALTER TABLE comments SET (
  autovacuum_vacuum_scale_factor = 0.05,
  autovacuum_analyze_scale_factor = 0.02
);

ALTER TABLE messages SET (
  autovacuum_vacuum_scale_factor = 0.05,
  autovacuum_analyze_scale_factor = 0.02
);

-- =================================================================
-- MANUAL VACUUM SCHEDULE (cron job)
-- =================================================================

-- Run VACUUM ANALYZE on large tables weekly
-- Add to crontab: 0 2 * * 0 psql -U ussrx_admin -d ussrx_db -f vacuum_schedule.sql

VACUUM ANALYZE posts;
VACUUM ANALYZE comments;
VACUUM ANALYZE messages;
VACUUM ANALYZE notifications;
VACUUM ANALYZE subscriptions;

-- =================================================================
-- REINDEX SCHEDULE (monthly)
-- =================================================================

-- Rebuild indexes to remove bloat
-- Add to crontab: 0 3 1 * * psql -U ussrx_admin -d ussrx_db -f reindex_schedule.sql

-- Note: REINDEX CONCURRENTLY requires PostgreSQL 12+
-- For older versions, use regular REINDEX during maintenance window

-- REINDEX TABLE CONCURRENTLY posts;
-- REINDEX TABLE CONCURRENTLY comments;
-- REINDEX TABLE CONCURRENTLY messages;

