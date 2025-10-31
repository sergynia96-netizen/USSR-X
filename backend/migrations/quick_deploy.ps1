Write-Host "=== USSR X Quick Deployment ===" -ForegroundColor Green

# Configuration
$containerName = "ussrx-postgres"
$database = "ussrx_billion" 
$user = "ussrx_admin"

# Test Docker connection
Write-Host "Testing Docker connection..." -ForegroundColor Yellow
try {
    $test = docker exec $containerName psql -U $user -d postgres -c "SELECT 1;" 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ PostgreSQL connection successful" -ForegroundColor Green
    } else {
        Write-Host "❌ PostgreSQL connection failed" -ForegroundColor Red
        Write-Host $test
        Read-Host "Press Enter to exit"
        return
    }
} catch {
    Write-Host "❌ Docker error: $_" -ForegroundColor Red
    Read-Host "Press Enter to exit"  
    return
}

# Create clean database
Write-Host "Creating clean database..." -ForegroundColor Yellow
docker exec $containerName psql -U $user -d postgres -c "DROP DATABASE IF EXISTS $database;"
docker exec $containerName psql -U $user -d postgres -c "CREATE DATABASE $database;"

# Apply billion-scale schema if exists
if (Test-Path "001_billion_scale_schema.sql") {
    Write-Host "Applying billion-scale schema..." -ForegroundColor Yellow
    Get-Content "001_billion_scale_schema.sql" -Raw | docker exec -i $containerName psql -U $user -d $database
} else {
    # Simple schema fallback
    Write-Host "Applying simple schema..." -ForegroundColor Yellow
    $simpleSchema = @"
-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    display_name VARCHAR(100),
    avatar_url TEXT,
    bio TEXT,
    followers_count INTEGER DEFAULT 0,
    following_count INTEGER DEFAULT 0,
    posts_count INTEGER DEFAULT 0,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Posts table (with partitioning)
CREATE TABLE posts (
    id UUID NOT NULL DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    media_urls TEXT[],
    hashtags TEXT[],
    likes_count INTEGER DEFAULT 0,
    comments_count INTEGER DEFAULT 0,
    shares_count INTEGER DEFAULT 0,
    engagement_score FLOAT DEFAULT 0,
    visibility VARCHAR(20) DEFAULT 'public',
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);

-- Create partitions
CREATE TABLE posts_2025_10 PARTITION OF posts FOR VALUES FROM ('2025-10-01') TO ('2025-11-01');
CREATE TABLE posts_2025_11 PARTITION OF posts FOR VALUES FROM ('2025-11-01') TO ('2025-12-01');
CREATE TABLE posts_2025_12 PARTITION OF posts FOR VALUES FROM ('2025-12-01') TO ('2026-01-01');

-- Other tables
CREATE TABLE likes (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    target_id UUID NOT NULL,
    target_type VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    PRIMARY KEY (user_id, target_id, target_type)
);

CREATE TABLE follows (
    follower_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    following_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT NOW(),
    PRIMARY KEY (follower_id, following_id)
);

-- Indexes
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_posts_user_id ON posts(user_id);
CREATE INDEX idx_posts_created_at ON posts(created_at DESC);
CREATE INDEX idx_posts_engagement ON posts(engagement_score DESC);
CREATE INDEX idx_likes_target ON likes(target_id, target_type);

-- Sample data
INSERT INTO users (username, email, password_hash, display_name) VALUES
('admin', 'admin@ussr.com', 'dummy_hash', 'USSR X Admin'),
('user1', 'user1@ussr.com', 'dummy_hash', 'Test User 1'),
('user2', 'user2@ussr.com', 'dummy_hash', 'Test User 2');

INSERT INTO posts (user_id, content) VALUES
((SELECT id FROM users WHERE username = 'admin'), 'Welcome to USSR X! 🚩'),
((SELECT id FROM users WHERE username = 'admin'), 'Billion-scale database ready!'),
((SELECT id FROM users WHERE username = 'user1'), 'First user post!');
"@

    $simpleSchema | docker exec -i $containerName psql -U $user -d $database
}

# Check results
Write-Host ""
Write-Host "📊 Database Statistics:" -ForegroundColor Cyan
docker exec $containerName psql -U $user -d $database -c "\dt"

Write-Host ""
Write-Host "📈 Data Summary:" -ForegroundColor Cyan
docker exec $containerName psql -U $user -d $database -c "SELECT 'Users' as table_name, COUNT(*) as count FROM users UNION ALL SELECT 'Posts', COUNT(*) FROM posts;"

Write-Host ""
Write-Host "🎉 SUCCESS! Database deployed!" -ForegroundColor Green
Write-Host "   Database: $database" -ForegroundColor Yellow
Write-Host "   Tables created with UUID IDs" -ForegroundColor Yellow
Write-Host "   Posts table partitioned by month" -ForegroundColor Yellow
Write-Host ""

Read-Host "Press Enter to exit"
