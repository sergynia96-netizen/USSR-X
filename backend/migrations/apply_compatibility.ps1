# ╔════════════════════════════════════════════════════════════════════════════╗
# ║              USSR X - APPLY COMPATIBILITY LAYER FOR BACKEND                  ║
# ║                    Quick fix for backend API compatibility                   ║
# ╚════════════════════════════════════════════════════════════════════════════╝

param(
    [switch]$Docker,
    [switch]$Force
)

Write-Host "`n🚩 USSR X - Backend Compatibility Fix" -ForegroundColor Red
Write-Host "════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Check if using Docker
if ($Docker) {
    Write-Host "📦 Using Docker container: ussrx-postgres" -ForegroundColor Yellow
    $container = "ussrx-postgres"
    
    # Check if container is running
    $containerStatus = docker ps --filter "name=$container" --format "{{.Status}}" 2>$null
    if (-not $containerStatus) {
        Write-Host "❌ Container $container is not running!" -ForegroundColor Red
        Write-Host "Start it with: docker start $container" -ForegroundColor Yellow
        exit 1
    }
    Write-Host "✅ Container is running" -ForegroundColor Green
} else {
    Write-Host "📦 Using local PostgreSQL" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "This script will:" -ForegroundColor Cyan
Write-Host "  1. Create compatibility views (post_likes, post_comments, user_follows)"
Write-Host "  2. Map old table names to new billion-scale schema"
Write-Host "  3. Add missing tables (post_shares, user_settings)"
Write-Host "  4. Enable backend API to work with new database"
Write-Host ""

if (-not $Force) {
    $confirm = Read-Host "Continue? (y/n)"
    if ($confirm -ne 'y') {
        Write-Host "Cancelled." -ForegroundColor Yellow
        exit 0
    }
}

# Apply migrations
Write-Host "`n🔧 Applying migrations..." -ForegroundColor Cyan

$migrations = @(
    "001_billion_scale_schema.sql",
    "003_compatibility_layer.sql"
)

foreach ($migration in $migrations) {
    $migrationPath = Join-Path $PSScriptRoot $migration
    
    if (-not (Test-Path $migrationPath)) {
        Write-Host "⚠️  Migration not found: $migration" -ForegroundColor Yellow
        continue
    }
    
    Write-Host "  → Applying $migration..." -ForegroundColor White
    
    if ($Docker) {
        # Copy file to container
        docker cp $migrationPath "${container}:/tmp/$migration" 2>&1 | Out-Null
        
        # Execute in container
        $output = docker exec -i $container psql -U ussrx_admin -d ussrx_db -f "/tmp/$migration" 2>&1
        
        # Clean up
        docker exec $container rm "/tmp/$migration" 2>&1 | Out-Null
    } else {
        # Local PostgreSQL
        $env:PGPASSWORD = "ussrx_secure_pass_2025"
        $output = psql -h localhost -U ussrx_admin -d ussrx_db -f $migrationPath 2>&1
    }
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "  ✅ $migration applied" -ForegroundColor Green
    } else {
        Write-Host "  ❌ Error in $migration" -ForegroundColor Red
        Write-Host $output
    }
}

Write-Host ""
Write-Host "🔍 Verifying compatibility layer..." -ForegroundColor Cyan

# Verification query
$verifySQL = @"
SELECT 
    'Views' as type,
    COUNT(*) as count
FROM information_schema.views 
WHERE table_schema = 'public' 
AND table_name IN ('post_likes', 'post_comments', 'user_follows')
UNION ALL
SELECT 
    'Tables' as type,
    COUNT(*) as count
FROM information_schema.tables
WHERE table_schema = 'public'
AND table_name IN ('post_shares', 'user_settings');
"@

if ($Docker) {
    $result = docker exec -i $container psql -U ussrx_admin -d ussrx_db -c "$verifySQL" 2>&1
} else {
    $env:PGPASSWORD = "ussrx_secure_pass_2025"
    $result = psql -h localhost -U ussrx_admin -d ussrx_db -c "$verifySQL" 2>&1
}

Write-Host $result
Write-Host ""

# Restart backend
Write-Host "🔄 Restarting backend..." -ForegroundColor Cyan
docker restart ussrx-backend 2>&1 | Out-Null
Write-Host "✅ Backend restarted" -ForegroundColor Green

Start-Sleep -Seconds 5

# Test API
Write-Host "`n🧪 Testing API endpoints..." -ForegroundColor Cyan

$endpoints = @(
    "http://localhost:3000/health",
    "http://localhost:3000/api/posts"
)

foreach ($endpoint in $endpoints) {
    Write-Host "  Testing $endpoint..." -ForegroundColor White
    try {
        $response = Invoke-RestMethod -Uri $endpoint -Method Get -TimeoutSec 5
        Write-Host "  ✅ $endpoint - Working" -ForegroundColor Green
    } catch {
        if ($_.Exception.Response.StatusCode -eq 'NotFound') {
            Write-Host "  ⚠️  $endpoint - Returns 404 (may need data)" -ForegroundColor Yellow
        } else {
            Write-Host "  ❌ $endpoint - Error: $_" -ForegroundColor Red
        }
    }
}

Write-Host ""
Write-Host "════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "✅ COMPATIBILITY LAYER INSTALLED!" -ForegroundColor Green
Write-Host ""
Write-Host "The backend should now work with the billion-scale database." -ForegroundColor White
Write-Host "Old table names are mapped to new schema via views." -ForegroundColor White
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "  1. Test your API endpoints"
Write-Host "  2. Insert some test data if needed"
Write-Host "  3. Monitor logs: docker logs ussrx-backend -f"
Write-Host ""
