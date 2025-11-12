-- ═══════════════════════════════════════════════════════════════════════════════
-- USSR X - Notifications System
-- Таблица уведомлений с триггерами
-- ═══════════════════════════════════════════════════════════════════════════════

-- Таблица уведомлений
CREATE TABLE IF NOT EXISTS notifications (
    id SERIAL PRIMARY KEY,
    recipient_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    actor_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    type VARCHAR(50) NOT NULL,  -- follow, like, repost, comment, mention, space_invite
    
    post_id INTEGER REFERENCES posts(id) ON DELETE CASCADE,
    comment_id INTEGER REFERENCES posts(id) ON DELETE CASCADE,
    space_id INTEGER REFERENCES voice_rooms(id) ON DELETE CASCADE,
    
    is_read BOOLEAN DEFAULT false,
    
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_notifications_recipient ON notifications(recipient_id, created_at DESC);
CREATE INDEX idx_notifications_unread ON notifications(recipient_id, is_read) WHERE NOT is_read;
CREATE INDEX idx_notifications_type ON notifications(type);

-- Триггер для создания уведомлений при лайке
CREATE OR REPLACE FUNCTION notify_on_like()
RETURNS TRIGGER AS $$
BEGIN
    -- Создаем уведомление автору поста
    INSERT INTO notifications (recipient_id, actor_id, type, post_id, created_at)
    SELECT
        p.author_id,
        NEW.user_id,
        'like',
        NEW.post_id,
        NOW()
    FROM posts p
    WHERE p.id = NEW.post_id AND p.author_id != NEW.user_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_like_notification 
AFTER INSERT ON likes 
FOR EACH ROW 
EXECUTE FUNCTION notify_on_like();

-- Триггер для уведомлений о комментариях
CREATE OR REPLACE FUNCTION notify_on_comment()
RETURNS TRIGGER AS $$
BEGIN
    -- Уведомление автору поста
    INSERT INTO notifications (recipient_id, actor_id, type, post_id, comment_id, created_at)
    SELECT
        p.author_id,
        NEW.author_id,
        'comment',
        NEW.thread_root_id,
        NEW.id,
        NOW()
    FROM posts p
    WHERE p.id = NEW.thread_root_id AND p.author_id != NEW.author_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_comment_notification 
AFTER INSERT ON posts 
FOR EACH ROW 
WHEN (NEW.thread_root_id IS NOT NULL)
EXECUTE FUNCTION notify_on_comment();

-- Триггер для уведомлений о подписках
CREATE OR REPLACE FUNCTION notify_on_follow()
RETURNS TRIGGER AS $$
BEGIN
    -- Уведомление о новой подписке
    INSERT INTO notifications (recipient_id, actor_id, type, created_at)
    VALUES (NEW.following_id, NEW.follower_id, 'follow', NOW());
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_follow_notification 
AFTER INSERT ON follows 
FOR EACH ROW 
WHEN (NEW.state = 'accepted')
EXECUTE FUNCTION notify_on_follow();

