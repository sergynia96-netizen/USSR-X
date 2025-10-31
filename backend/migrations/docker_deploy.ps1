# Русский: Docker Database Deployment Script для USSR X
# Автоматическая заливка schema в PostgreSQL контейнер

param(
    [string]$SchemaFile = "init_schema_advanced.sql",
    [string]$ContainerName = "",
    [string]$DatabaseName = "postgres"
)

$ErrorActionPreference = "Stop"

# Colors
function Write-Success { param($Message) Write-Host "✅ $Message" -ForegroundColor Green }
function Write-Error { param($Message) Write-Host "❌ $Message" -ForegroundColor Red }
function Write-Info { param($Message) Write-Host "ℹ️  $Message" -ForegroundColor Cyan }
function Write-Warning { param($Message) Write-Host "⚠️  $Message" -ForegroundColor Yellow }

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "USSR X - Docker Database Deployment" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Check Docker
Write-Info "Step 1: Checking Docker..."
try {
    $dockerVersion = docker --version 2>$null
    Write-Success "Docker installed: $dockerVersion"
} catch {
    Write-Error "Docker not found. Please install Docker Desktop."
    Write-Host "Download: https://www.docker.com/products/docker-desktop" -ForegroundColor Yellow
    exit 1
}

# Step 2: Find PostgreSQL container
Write-Info "Step 2: Finding PostgreSQL container..."
$containers = docker ps --format "{{.Names}}" | Where-Object { $_ -match "postgres|db|database" }

if ($containers.Count -eq 0) {
    Write-Error "No PostgreSQL container found!"
    Write-Host ""
    Write-Host "Available containers:" -ForegroundColor Yellow
    docker ps --format "table {{.Names}}\t{{.Image}}\t{{.Status}}"
    Write-Host ""
    Write-Warning "Please start your Docker containers first:"
    Write-Host "  cd 'D:\USSR X'" -ForegroundColor White
    Write-Host "  docker-compose up -d" -ForegroundColor White
    exit 1
}

if ($ContainerName -eq "") {
    if ($containers -is [array]) {
        Write-Host ""
        Write-Host "Found multiple PostgreSQL containers:" -ForegroundColor Yellow
        for ($i = 0; $i -lt $containers.Count; $i++) {
            Write-Host "  $($i + 1)) $($containers[$i])"
        }
        Write-Host ""
        $choice = Read-Host "Select container number [1-$($containers.Count)]"
        $ContainerName = $containers[[int]$choice - 1]
    } else {
        $ContainerName = $containers
    }
}

Write-Success "Using container: $ContainerName"

# Step 3: Check schema file
Write-Info "Step 3: Checking schema file..."
$schemaPath = Join-Path $PSScriptRoot $SchemaFile

if (-not (Test-Path $schemaPath)) {
    Write-Error "Schema file not found: $schemaPath"
    Write-Host ""
    Write-Host "Available schema files:" -ForegroundColor Yellow
    Get-ChildItem $PSScriptRoot -Filter "*.sql" | ForEach-Object {
        Write-Host "  - $($_.Name)" -ForegroundColor White
    }
    exit 1
}

# Check file extension
if (-not $schemaPath.EndsWith(".sql")) {
    Write-Warning "File might have wrong extension!"
    Write-Host "Expected: .sql" -ForegroundColor Yellow
    Write-Host "Got: $($schemaPath.Substring($schemaPath.LastIndexOf('.')))" -ForegroundColor Yellow
    $confirm = Read-Host "Continue anyway? (y/N)"
    if ($confirm -ne "y" -and $confirm -ne "Y") {
        exit 1
    }
}

Write-Success "Schema file: $SchemaFile ($(Get-Item $schemaPath | Select-Object -ExpandProperty Length) bytes)"

# Step 4: Test database connection
Write-Info "Step 4: Testing database connection..."
try {
    $testResult = docker exec $ContainerName psql -U postgres -d postgres -c "\q" 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Database connection successful"
    } else {
        throw "Connection failed"
    }
} catch {
    Write-Error "Cannot connect to database in container $ContainerName"
    Write-Host "Error: $_" -ForegroundColor Red
    exit 1
}

# Step 5: Check existing tables
Write-Info "Step 5: Checking existing tables..."
$existingTables = docker exec $ContainerName psql -U postgres -d $DatabaseName -t -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';" 2>$null

if ($existingTables -and $existingTables.Trim() -gt 0) {
    Write-Warning "Database already has $($existingTables.Trim()) tables"
    Write-Host ""
    Write-Host "Existing tables:" -ForegroundColor Yellow
    docker exec $ContainerName psql -U postgres -d $DatabaseName -c "\dt"
    Write-Host ""
    $confirm = Read-Host "Do you want to DROP all tables and recreate? (y/N)"
    
    if ($confirm -eq "y" -or $confirm -eq "Y") {
        Write-Info "Dropping existing schema..."
        docker exec $ContainerName psql -U postgres -d $DatabaseName -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;" | Out-Null
        Write-Success "Schema dropped"
    } else {
        Write-Warning "Keeping existing tables. Migration may fail if tables already exist."
    }
}

# Step 6: Apply schema
Write-Info "Step 6: Applying schema to database..."
Write-Host "  Container: $ContainerName" -ForegroundColor White
Write-Host "  Database: $DatabaseName" -ForegroundColor White
Write-Host "  Schema: $SchemaFile" -ForegroundColor White
Write-Host ""

try {
    # Use Get-Content to read file and pipe to docker exec
    Get-Content $schemaPath -Raw | docker exec -i $ContainerName psql -U postgres -d $DatabaseName 2>&1 | Out-Null
    
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Schema applied successfully"
    } else {
        throw "Schema application failed with exit code $LASTEXITCODE"
    }
} catch {
    Write-Error "Failed to apply schema: $_"
    exit 1
}

# Step 7: Verify migration
Write-Info "Step 7: Verifying migration..."
$tableCount = docker exec $ContainerName psql -U postgres -d $DatabaseName -t -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';"
Write-Host "  Tables created: $($tableCount.Trim())" -ForegroundColor White

$userCount = docker exec $ContainerName psql -U postgres -d $DatabaseName -t -c "SELECT COUNT(*) FROM users;" 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "  Test users: $($userCount.Trim())" -ForegroundColor White
}

$postCount = docker exec $ContainerName psql -U postgres -d $DatabaseName -t -c "SELECT COUNT(*) FROM posts;" 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "  Test posts: $($postCount.Trim())" -ForegroundColor White
}

Write-Host ""
Write-Host "Tables:" -ForegroundColor Cyan
docker exec $ContainerName psql -U postgres -d $DatabaseName -c "\dt"

Write-Success "Migration verified"

# Step 8: Restart backend
Write-Host ""
$restart = Read-Host "Do you want to restart backend container? (Y/n)"
if ($restart -ne "n" -and $restart -ne "N") {
    Write-Info "Step 8: Restarting backend..."
    
    # Find backend container
    $backendContainer = docker ps --format "{{.Names}}" | Where-Object { $_ -match "backend|api|app" }
    
    if ($backendContainer) {
        Write-Host "  Restarting: $backendContainer" -ForegroundColor White
        docker restart $backendContainer | Out-Null
        Write-Success "Backend restarted"
        
        Write-Info "Waiting for backend to start..."
        Start-Sleep -Seconds 3
    } else {
        Write-Warning "Backend container not found, skipping restart"
    }
}

# Step 9: Clear Redis cache (optional)
Write-Host ""
$clearCache = Read-Host "Do you want to clear Redis cache? (y/N)"
if ($clearCache -eq "y" -or $clearCache -eq "Y") {
    Write-Info "Step 9: Clearing Redis cache..."
    
    $redisContainer = docker ps --format "{{.Names}}" | Where-Object { $_ -match "redis" }
    
    if ($redisContainer) {
        docker exec $redisContainer redis-cli FLUSHALL | Out-Null
        Write-Success "Redis cache cleared"
    } else {
        Write-Warning "Redis container not found"
    }
}

# Step 10: Test API
Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "🎉 Deployment completed successfully!" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

Write-Info "Testing endpoints..."
Write-Host ""

# Test health endpoint
try {
    $health = Invoke-RestMethod -Uri "http://localhost:3000/health" -TimeoutSec 5 -ErrorAction SilentlyContinue
    if ($health.status -eq "ok") {
        Write-Success "Health check: OK"
    }
} catch {
    Write-Warning "Health check failed (backend might still be starting)"
}

# Test posts endpoint
try {
    $posts = Invoke-RestMethod -Uri "http://localhost:3000/api/posts" -TimeoutSec 5 -ErrorAction SilentlyContinue
    if ($posts) {
        Write-Success "Posts API: OK"
    }
} catch {
    Write-Warning "Posts API failed (backend might still be starting)"
}

Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. Open browser: http://localhost" -ForegroundColor White
Write-Host "  2. Test API: curl http://localhost:3000/api/posts" -ForegroundColor White
Write-Host "  3. View health: curl http://localhost:3000/health" -ForegroundColor White
Write-Host "  4. Check logs: docker logs $ContainerName" -ForegroundColor White
Write-Host ""

Write-Host "View full API documentation:" -ForegroundColor Cyan
Write-Host "  cat 'D:\USSR X\backend\README-API-ADVANCED.md'" -ForegroundColor White
Write-Host ""

Write-Success "Deployment complete! 🚀"

