# USSR X - Скрипт быстрого запуска (Development)
# Запуск: .\start-dev.ps1

Write-Host "🚀 USSR X - Development Startup" -ForegroundColor Green
Write-Host "================================`n" -ForegroundColor Gray

# 1. Проверка Docker
Write-Host "1️⃣ Checking Docker..." -ForegroundColor Yellow
try {
    $dockerVersion = docker --version
    $composeVersion = docker-compose --version
    Write-Host "   ✅ Docker: $dockerVersion" -ForegroundColor Green
    Write-Host "   ✅ Docker Compose: $composeVersion`n" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Docker not found! Please install Docker Desktop." -ForegroundColor Red
    exit 1
}

# 2. Остановка старых контейнеров
Write-Host "2️⃣ Stopping old containers..." -ForegroundColor Yellow
docker-compose down 2>$null
Write-Host "   ✅ Old containers stopped`n" -ForegroundColor Green

# 3. Запуск Docker сервисов
Write-Host "3️⃣ Starting Docker services (PostgreSQL, Redis, MongoDB, MinIO)..." -ForegroundColor Yellow
docker-compose up -d postgres redis mongodb minio

if ($LASTEXITCODE -ne 0) {
    Write-Host "   ❌ Failed to start Docker services" -ForegroundColor Red
    exit 1
}

Write-Host "   ⏳ Waiting for services to start (15 seconds)..." -ForegroundColor Gray
Start-Sleep -Seconds 15
Write-Host "   ✅ Docker services started`n" -ForegroundColor Green

# 4. Проверка подключения к БД
Write-Host "4️⃣ Testing database connection..." -ForegroundColor Yellow
try {
    $dbTest = docker-compose exec -T postgres psql -U ussrx_admin -d ussrx_db -c "SELECT 1;" 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   ✅ Database connected`n" -ForegroundColor Green
    } else {
        Write-Host "   ⚠️ Database may not be ready yet`n" -ForegroundColor Yellow
    }
} catch {
    Write-Host "   ⚠️ Database check skipped`n" -ForegroundColor Yellow
}

# 5. Инициализация БД (если нужно)
Write-Host "5️⃣ Checking database schema..." -ForegroundColor Yellow
$tablesCheck = docker-compose exec -T postgres psql -U ussrx_admin -d ussrx_db -c "\dt" 2>&1
if ($tablesCheck -match "users") {
    Write-Host "   ✅ Database schema exists`n" -ForegroundColor Green
} else {
    Write-Host "   📦 Initializing database schema..." -ForegroundColor Yellow
    if (Test-Path "backend/database/schema-simple.sql") {
        Get-Content backend/database/schema-simple.sql | docker-compose exec -T postgres psql -U ussrx_admin -d ussrx_db 2>&1 | Out-Null
        Write-Host "   ✅ Database schema initialized`n" -ForegroundColor Green
    } else {
        Write-Host "   ⚠️ Schema file not found, skipping`n" -ForegroundColor Yellow
    }
}

# 6. Проверка .env файлов
Write-Host "6️⃣ Checking environment files..." -ForegroundColor Yellow
if (-not (Test-Path "backend/.env")) {
    Write-Host "   ⚠️ backend/.env not found! Creating template..." -ForegroundColor Yellow
    @"
NODE_ENV=development
PORT=3000
DOMAIN=localhost:3000
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=ussrx_db
POSTGRES_USER=ussrx_admin
POSTGRES_PASSWORD=ussrx_password
REDIS_HOST=localhost
REDIS_PORT=6379
JWT_SECRET=dev_jwt_secret_key_32_chars_long
JWT_REFRESH_SECRET=dev_refresh_secret_key_32_chars
CORS_ORIGIN=http://localhost:5173
"@ | Out-File -FilePath "backend/.env" -Encoding UTF8
    Write-Host "   ✅ Created backend/.env template`n" -ForegroundColor Green
} else {
    Write-Host "   ✅ backend/.env exists`n" -ForegroundColor Green
}

# 7. Установка backend зависимостей
Write-Host "7️⃣ Installing backend dependencies..." -ForegroundColor Yellow
Push-Location backend
if (-not (Test-Path "node_modules")) {
    Write-Host "   📦 Running npm install..." -ForegroundColor Gray
    npm install 2>&1 | Out-Null
    Write-Host "   ✅ Backend dependencies installed`n" -ForegroundColor Green
} else {
    Write-Host "   ✅ Backend dependencies already installed`n" -ForegroundColor Green
}
Pop-Location

# 8. Установка frontend зависимостей
Write-Host "8️⃣ Installing frontend dependencies..." -ForegroundColor Yellow
if (-not (Test-Path "node_modules")) {
    Write-Host "   📦 Running npm install..." -ForegroundColor Gray
    npm install 2>&1 | Out-Null
    Write-Host "   ✅ Frontend dependencies installed`n" -ForegroundColor Green
} else {
    Write-Host "   ✅ Frontend dependencies already installed`n" -ForegroundColor Green
}

# 9. Проверка критических файлов
Write-Host "9️⃣ Checking critical files..." -ForegroundColor Yellow
$criticalFiles = @(
    "backend/src/index.js",
    "backend/src/config/database.js",
    "backend/src/services/userService.js",
    "backend/package.json"
)

$allExist = $true
foreach ($file in $criticalFiles) {
    if (Test-Path $file) {
        Write-Host "   ✅ $file" -ForegroundColor Green
    } else {
        Write-Host "   ❌ $file NOT FOUND!" -ForegroundColor Red
        $allExist = $false
    }
}
Write-Host ""

if (-not $allExist) {
    Write-Host "❌ Critical files missing! Please check the project structure." -ForegroundColor Red
    exit 1
}

# 10. Запуск backend (в новом окне)
Write-Host "🔟 Starting backend server..." -ForegroundColor Yellow
Write-Host "   Opening new PowerShell window for backend..." -ForegroundColor Gray
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD\backend'; Write-Host '🚀 Starting Backend...' -ForegroundColor Cyan; npm run dev"

# 11. Ожидание запуска backend
Write-Host "   ⏳ Waiting for backend to start (10 seconds)..." -ForegroundColor Gray
Start-Sleep -Seconds 10

# 12. Проверка backend
Write-Host "1️⃣1️⃣ Testing backend..." -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "http://localhost:3000/health" -TimeoutSec 5 -ErrorAction Stop
    Write-Host "   ✅ Backend is running: $($health.status)" -ForegroundColor Green
    Write-Host "   📍 Service: $($health.service)`n" -ForegroundColor Gray
} catch {
    Write-Host "   ⚠️ Backend may still be starting..." -ForegroundColor Yellow
    Write-Host "   💡 Check the backend window for errors`n" -ForegroundColor Gray
}

# 13. Запуск frontend (в новом окне)
Write-Host "1️⃣2️⃣ Starting frontend dev server..." -ForegroundColor Yellow
Write-Host "   Opening new PowerShell window for frontend..." -ForegroundColor Gray
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; Write-Host '🚀 Starting Frontend...' -ForegroundColor Cyan; npm run dev"

# 14. Итоговый статус
Write-Host "`n✅ SETUP COMPLETE!`n" -ForegroundColor Green
Write-Host "🌐 Access points:" -ForegroundColor Cyan
Write-Host "   Backend API:    http://localhost:3000" -ForegroundColor White
Write-Host "   Frontend:       http://localhost:5173" -ForegroundColor White
Write-Host "   Health Check:    http://localhost:3000/health" -ForegroundColor White
Write-Host "   Metrics:         http://localhost:3000/metrics" -ForegroundColor White
Write-Host "   Test API:        http://localhost:3000/api/test`n" -ForegroundColor White

Write-Host "📊 Docker services:" -ForegroundColor Cyan
docker-compose ps

Write-Host "`n📝 Next steps:" -ForegroundColor Yellow
Write-Host "   1. Check backend window for any errors" -ForegroundColor White
Write-Host "   2. Check frontend window for Vite server" -ForegroundColor White
Write-Host "   3. Open http://localhost:5173 in browser" -ForegroundColor White
Write-Host "   4. Test registration at http://localhost:5173/#/register`n" -ForegroundColor White

Write-Host "🆘 Troubleshooting:" -ForegroundColor Yellow
Write-Host "   - Backend logs: Check the backend PowerShell window" -ForegroundColor White
Write-Host "   - Docker logs: docker-compose logs [service]" -ForegroundColor White
Write-Host "   - Stop all: docker-compose down`n" -ForegroundColor White

Write-Host "🚩 Товарищ, проект запущен! 🇷🇺⭐`n" -ForegroundColor Green

