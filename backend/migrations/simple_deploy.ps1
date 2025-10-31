Write-Host "=== USSR X Database Migration ===" -ForegroundColor Cyan

# Configuration
$containerName = "ussrx-postgres"
$database = "ussrx_billion"
$user = "ussrx_admin"

# Test connection
Write-Host "Testing connection..." -ForegroundColor Yellow
$test = docker exec $containerName psql -U $user -d postgres -c "SELECT 1;" 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Connection successful" -ForegroundColor Green
} else {
    Write-Host "❌ Connection failed" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit
}

# Create database
Write-Host "Creating database..." -ForegroundColor Yellow
docker exec $containerName psql -U $user -d postgres -c "DROP DATABASE IF EXISTS $database;"
docker exec $containerName psql -U $user -d postgres -c "CREATE DATABASE $database;"

# Apply simple schema
$schema = @"
-- Simple schema
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    display_name VARCHAR(100),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    content TEXT NOT NULL,
    likes_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_posts_user_id ON posts(user_id);
CREATE INDEX idx_posts_created_at ON posts(created_at DESC);

INSERT INTO users (username, email, password_hash, display_name) VALUES
('admin', 'admin@ussr.com', 'dummy_hash', 'Administrator'),
('user1', 'user1@ussr.com', 'dummy_hash', 'Test User');

INSERT INTO posts (user_id, content) VALUES
((SELECT id FROM users WHERE username = 'admin'), 'Welcome to USSR X!'),
((SELECT id FROM users WHERE username = 'admin'), 'System is ready!');
"@

Write-Host "Applying schema..." -ForegroundColor Yellow
$schema | docker exec -i $containerName psql -U $user -d $database

# Check results
Write-Host "Checking results..." -ForegroundColor Yellow
Write-Host "Tables:" -ForegroundColor Cyan
docker exec $containerName psql -U $user -d $database -c "\dt"

Write-Host "Users count:" -ForegroundColor Cyan
docker exec $containerName psql -U $user -d $database -c "SELECT COUNT(*) FROM users;"

Write-Host "Posts count:" -ForegroundColor Cyan
docker exec $containerName psql -U $user -d $database -c "SELECT COUNT(*) FROM posts;"

Write-Host ""
Write-Host "✅ Migration completed successfully!" -ForegroundColor Green
Write-Host "Database: $database" -ForegroundColor Yellow
Write-Host ""

Read-Host "Press Enter to exit"
