-- USSR X - Migration: Convert existing users to ActivityPub
-- Миграция существующих пользователей в федеративные

SET client_min_messages TO WARNING;

-- Функция для генерации ActivityPub ключей и URLs для существующих пользователей
DO $$
DECLARE
    user_record RECORD;
    domain_url TEXT := 'localhost:3000'; -- Замените на ваш домен
    actor_url TEXT;
    inbox_url TEXT;
    outbox_url TEXT;
BEGIN
    -- Обновляем пользователей, у которых еще нет ActivityPub данных
    FOR user_record IN 
        SELECT id, username FROM users 
        WHERE actor_url IS NULL OR public_key_pem IS NULL
    LOOP
        -- Генерируем URLs
        actor_url := 'https://' || domain_url || '/users/' || LOWER(user_record.username);
        inbox_url := actor_url || '/inbox';
        outbox_url := actor_url || '/outbox';
        
        -- Обновляем пользователя
        -- Примечание: Ключи должны быть сгенерированы отдельно через generateActorKeys()
        UPDATE users 
        SET 
            actor_url = actor_url,
            inbox_url = inbox_url,
            outbox_url = outbox_url,
            updated_at = NOW()
        WHERE id = user_record.id;
        
        RAISE NOTICE 'Обновлен пользователь: % (ID: %)', user_record.username, user_record.id;
    END LOOP;
    
    RAISE NOTICE 'Миграция завершена';
END $$;

-- Создаем функцию для генерации ключей для существующих пользователей
CREATE OR REPLACE FUNCTION generate_activitypub_keys_for_user(user_id UUID)
RETURNS void AS $$
DECLARE
    user_record RECORD;
    domain_url TEXT := 'localhost:3000';
    actor_url TEXT;
BEGIN
    SELECT id, username INTO user_record FROM users WHERE id = user_id;
    
    IF user_record IS NULL THEN
        RAISE EXCEPTION 'User not found: %', user_id;
    END IF;
    
    actor_url := 'https://' || domain_url || '/users/' || LOWER(user_record.username);
    
    -- Обновляем URLs (ключи должны быть сгенерированы в Node.js)
    UPDATE users 
    SET 
        actor_url = actor_url,
        inbox_url = actor_url || '/inbox',
        outbox_url = actor_url || '/outbox',
        updated_at = NOW()
    WHERE id = user_id;
END;
$$ LANGUAGE plpgsql;

RESET client_min_messages;

