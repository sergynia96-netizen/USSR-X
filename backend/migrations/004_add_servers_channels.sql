-- ╔════════════════════════════════════════════════════════════════════════════╗
-- ║              SERVERS & CHANNELS - Database Migration                        ║
-- ║              Discord архитектура для групп и каналов                        ║
-- ╚════════════════════════════════════════════════════════════════════════════╝

-- Таблица серверов (Discord паттерн)
CREATE TABLE IF NOT EXISTS servers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  icon_url TEXT,
  banner_url TEXT,
  owner_id INTEGER REFERENCES users(id) ON DELETE CASCADE,

  -- USSR X тематика
  theme VARCHAR(100),                         -- КПСС, Космос, Завод
  is_official BOOLEAN DEFAULT false,

  -- Настройки
  is_public BOOLEAN DEFAULT true,
  invite_code VARCHAR(50) UNIQUE,

  member_count INTEGER DEFAULT 0,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_servers_owner ON servers(owner_id);
CREATE INDEX idx_servers_invite_code ON servers(invite_code);
CREATE INDEX idx_servers_public ON servers(is_public) WHERE is_public = true;

-- Участники серверов
CREATE TABLE IF NOT EXISTS server_members (
  id SERIAL PRIMARY KEY,
  server_id INTEGER REFERENCES servers(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(50) DEFAULT 'member',         -- owner, admin, moderator, member

  joined_at TIMESTAMPTZ DEFAULT NOW(),

  CONSTRAINT unique_server_member UNIQUE(server_id, user_id)
);

CREATE INDEX idx_server_members_server ON server_members(server_id);
CREATE INDEX idx_server_members_user ON server_members(user_id);

-- Каналы (Discord + Slack паттерн)
CREATE TABLE IF NOT EXISTS channels (
  id SERIAL PRIMARY KEY,
  server_id INTEGER REFERENCES servers(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  type VARCHAR(20) DEFAULT 'text',            -- text, voice, video
  position INTEGER DEFAULT 0,

  -- Permissions
  is_private BOOLEAN DEFAULT false,

  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_channels_server ON channels(server_id, position);

-- Разговоры (Discord + MERN DMs)
CREATE TABLE IF NOT EXISTS conversations (
  id SERIAL PRIMARY KEY,
  type VARCHAR(20) DEFAULT 'direct',         -- direct, group

  -- Для group чатов
  name VARCHAR(255),
  icon_url TEXT,

  last_message_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Участники разговора
CREATE TABLE IF NOT EXISTS conversation_participants (
  id SERIAL PRIMARY KEY,
  conversation_id INTEGER REFERENCES conversations(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,

  -- Настройки
  is_muted BOOLEAN DEFAULT false,
  last_read_at TIMESTAMPTZ,

  joined_at TIMESTAMPTZ DEFAULT NOW(),

  CONSTRAINT unique_participant UNIQUE(conversation_id, user_id)
);

CREATE INDEX idx_conv_participants_user ON conversation_participants(user_id);
CREATE INDEX idx_conv_participants_conv ON conversation_participants(conversation_id);

-- Сообщения (Discord + MERN)
CREATE TABLE IF NOT EXISTS messages (
  id SERIAL PRIMARY KEY,
  conversation_id INTEGER REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id INTEGER REFERENCES users(id) ON DELETE CASCADE,

  content TEXT NOT NULL,
  content_html TEXT,

  -- Attachments
  attachments JSONB DEFAULT '[]',

  -- Reply to message (Discord thread паттерн)
  reply_to_id INTEGER REFERENCES messages(id) ON DELETE SET NULL,

  -- Status
  is_edited BOOLEAN DEFAULT false,
  read_by INTEGER[] DEFAULT '{}',             -- Массив user_id кто прочитал

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_messages_conversation ON messages(conversation_id, created_at DESC);
CREATE INDEX idx_messages_sender ON messages(sender_id);

-- Голосовые комнаты (USSR Spaces - GetStream паттерн)
CREATE TABLE IF NOT EXISTS voice_rooms (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  host_id INTEGER REFERENCES users(id) ON DELETE CASCADE,

  -- LiveKit интеграция
  livekit_room_id VARCHAR(255) UNIQUE,

  -- Настройки
  is_public BOOLEAN DEFAULT true,
  max_participants INTEGER DEFAULT 50,

  -- Статус
  status VARCHAR(20) DEFAULT 'scheduled',     -- scheduled, live, ended
  scheduled_at TIMESTAMPTZ,
  started_at TIMESTAMPTZ,
  ended_at TIMESTAMPTZ,

  -- Счетчики
  participant_count INTEGER DEFAULT 0,
  listener_count INTEGER DEFAULT 0,

  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_voice_rooms_status ON voice_rooms(status, scheduled_at);
CREATE INDEX idx_voice_rooms_host ON voice_rooms(host_id);

-- Участники голосовых комнат
CREATE TABLE IF NOT EXISTS voice_room_participants (
  id SERIAL PRIMARY KEY,
  room_id INTEGER REFERENCES voice_rooms(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(20) DEFAULT 'listener',        -- speaker, listener

  joined_at TIMESTAMPTZ DEFAULT NOW(),
  left_at TIMESTAMPTZ,

  CONSTRAINT unique_room_participant UNIQUE(room_id, user_id) WHERE left_at IS NULL
);

CREATE INDEX idx_voice_participants_room ON voice_room_participants(room_id);
CREATE INDEX idx_voice_participants_user ON voice_room_participants(user_id);

-- Комментарии для документации
COMMENT ON TABLE servers IS 'Серверы/группы (Discord архитектура)';
COMMENT ON TABLE channels IS 'Каналы внутри серверов';
COMMENT ON TABLE conversations IS 'Прямые сообщения и групповые чаты';
COMMENT ON TABLE messages IS 'Сообщения в чатах';
COMMENT ON TABLE voice_rooms IS 'Голосовые комнаты (USSR Spaces)';

