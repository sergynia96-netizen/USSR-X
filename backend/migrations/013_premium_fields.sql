-- ═══════════════════════════════════════════════════════════════════════════════
-- USSR X - Premium Subscriptions
-- Поля для Premium подписок
-- ═══════════════════════════════════════════════════════════════════════════════

-- Добавляем поля для Premium в users
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_premium BOOLEAN DEFAULT false;
ALTER TABLE users ADD COLUMN IF NOT EXISTS premium_since TIMESTAMPTZ;
ALTER TABLE users ADD COLUMN IF NOT EXISTS premium_plan VARCHAR(50);
ALTER TABLE users ADD COLUMN IF NOT EXISTS stripe_customer_id VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS stripe_subscription_id VARCHAR(255);

-- Индекс для Premium пользователей
CREATE INDEX IF NOT EXISTS idx_users_premium ON users(is_premium) WHERE is_premium = true;

