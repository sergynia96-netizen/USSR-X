-- Миграция: Увеличение длины поля party_number с VARCHAR(20) до VARCHAR(50)
-- Проблема: Генерируемое значение "USSR-{timestamp}-{random}" может превышать 20 символов
-- Дата: 2025-11-11

-- Для простой таблицы users
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'users' 
               AND column_name = 'party_number' 
               AND character_maximum_length = 20) THEN
        ALTER TABLE users ALTER COLUMN party_number TYPE VARCHAR(50);
        RAISE NOTICE 'Таблица users: party_number увеличен до VARCHAR(50)';
    END IF;
END $$;

-- Для sharded таблиц (users_shard_0, users_shard_1, users_shard_2, users_shard_3)
DO $$
DECLARE
    shard_num INTEGER;
    table_name TEXT;
BEGIN
    FOR shard_num IN 0..3 LOOP
        table_name := 'users_shard_' || shard_num;
        
        IF EXISTS (SELECT 1 FROM information_schema.tables 
                   WHERE table_schema = 'public' 
                   AND table_name = table_name) THEN
            IF EXISTS (SELECT 1 FROM information_schema.columns 
                       WHERE table_name = table_name 
                       AND column_name = 'party_number' 
                       AND character_maximum_length = 20) THEN
                EXECUTE format('ALTER TABLE %I ALTER COLUMN party_number TYPE VARCHAR(50)', table_name);
                RAISE NOTICE 'Таблица %: party_number увеличен до VARCHAR(50)', table_name;
            END IF;
        END IF;
    END LOOP;
END $$;

-- Проверка результата
DO $$
DECLARE
    max_length INTEGER;
BEGIN
    -- Проверяем простую таблицу users
    IF EXISTS (SELECT 1 FROM information_schema.tables 
               WHERE table_schema = 'public' 
               AND table_name = 'users') THEN
        SELECT character_maximum_length INTO max_length
        FROM information_schema.columns
        WHERE table_name = 'users' 
        AND column_name = 'party_number';
        
        IF max_length = 50 THEN
            RAISE NOTICE '✅ Миграция успешна: users.party_number = VARCHAR(50)';
        ELSE
            RAISE WARNING '⚠️ Проверьте миграцию: users.party_number = VARCHAR(%)', max_length;
        END IF;
    END IF;
END $$;

