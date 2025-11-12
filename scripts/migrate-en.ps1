# Apply compatible migrations
Write-Host "Applying migrations..." -ForegroundColor Cyan
Write-Host ""

Set-Location backend

$DB_USER = "ussrx_admin"
$DB_NAME = "ussrx_db"
$containerName = "ussrx-postgres"

# Check PostgreSQL
Write-Host "Checking PostgreSQL..." -NoNewline
$containerRunning = docker ps --filter "name=$containerName" --filter "status=running" --format "{{.Names}}"

if (-not $containerRunning) {
    Write-Host " FAIL" -ForegroundColor Red
    Write-Host "Start Docker first" -ForegroundColor Yellow
    Set-Location ..
    exit 1
}
Write-Host " OK" -ForegroundColor Green

Write-Host ""

# Apply base schema
Write-Host "Applying base schema..." -NoNewline

if (Test-Path "migrations\000_base_schema.sql") {
    Get-Content "migrations\000_base_schema.sql" | docker exec -i $containerName psql -U $DB_USER -d $DB_NAME 2>&1 | Out-Null
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host " OK" -ForegroundColor Green
    } else {
        Write-Host " FAIL" -ForegroundColor Red
        Set-Location ..
        exit 1
    }
} else {
    Write-Host " NOT FOUND" -ForegroundColor Red
    Write-Host "Create migrations\000_base_schema.sql first" -ForegroundColor Yellow
    Set-Location ..
    exit 1
}

Write-Host ""

# Apply additional migrations
$migrations = @(
    "002_add_activitypub_support.sql",
    "007_add_oauth_fields.sql",
    "010_ai_moderation.sql",
    "012_2fa_fields.sql",
    "013_premium_fields.sql"
)

Write-Host "Applying additional migrations:" -ForegroundColor Cyan

foreach ($migration in $migrations) {
    $filePath = "migrations\$migration"
    
    if (Test-Path $filePath) {
        Write-Host "  $migration..." -NoNewline
        Get-Content $filePath | docker exec -i $containerName psql -U $DB_USER -d $DB_NAME 2>&1 | Out-Null
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host " OK" -ForegroundColor Green
        } else {
            Write-Host " SKIP" -ForegroundColor Yellow
        }
    } else {
        Write-Host "  $migration... NOT FOUND" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "Database tables:" -ForegroundColor Cyan
docker exec -i $containerName psql -U $DB_USER -d $DB_NAME -c "\dt"

Write-Host ""
Write-Host "Migrations completed!" -ForegroundColor Green
Write-Host ""

Set-Location ..
