-- ═══════════════════════════════════════════════════════════════════════════════
-- USSR X - Two-Factor Authentication
-- Поля для TOTP 2FA
-- ═══════════════════════════════════════════════════════════════════════════════

-- Добавляем поля для 2FA в users
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_2fa_enabled BOOLEAN DEFAULT false;
ALTER TABLE users ADD COLUMN IF NOT EXISTS totp_secret TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS totp_secret_temp TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS backup_codes TEXT[];

-- Индекс для быстрого поиска пользователей с 2FA
CREATE INDEX IF NOT EXISTS idx_users_2fa ON users(is_2fa_enabled) WHERE is_2fa_enabled = true;

