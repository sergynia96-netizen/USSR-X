# ═══════════════════════════════════════════════════════════════
# USSR X - Apply Compatible Migrations Only
# ═══════════════════════════════════════════════════════════════

Write-Host "📊 Применение совместимых миграций..." -ForegroundColor Cyan
Write-Host ""

Set-Location backend

$DB_USER = "ussrx_admin"
$DB_NAME = "ussrx_db"
$containerName = "ussrx-postgres"

# Проверка PostgreSQL
Write-Host "🔍 Проверка PostgreSQL контейнера..." -ForegroundColor Yellow
$containerRunning = docker ps --filter "name=$containerName" --filter "status=running" --format "{{.Names}}"

if (-not $containerRunning) {
    Write-Host "❌ PostgreSQL контейнер не запущен!" -ForegroundColor Red
    Write-Host "   Запусти Docker: .\scripts\start-docker.ps1" -ForegroundColor Yellow
    Set-Location ..
    exit 1
}

Write-Host "✅ PostgreSQL запущен: $containerName" -ForegroundColor Green
Write-Host ""

# Применение базовой схемы
Write-Host "📋 Применение базовой схемы (000_base_schema.sql)..." -ForegroundColor Yellow

if (Test-Path "migrations\000_base_schema.sql") {
    $output = Get-Content "migrations\000_base_schema.sql" | docker exec -i $containerName psql -U $DB_USER -d $DB_NAME 2>&1
    
    $hasError = $output | Select-String -Pattern "ERROR|FATAL" -Quiet
    $alreadyExists = $output | Select-String -Pattern "already exists|duplicate" -Quiet
    
    if ($LASTEXITCODE -eq 0 -and -not $hasError) {
        Write-Host "✅ Базовая схема применена" -ForegroundColor Green
    } elseif ($alreadyExists) {
        Write-Host "ℹ️ Базовая схема уже существует" -ForegroundColor Cyan
    } else {
        Write-Host "⚠️ Предупреждения при применении базовой схемы (это нормально если таблицы уже существуют)" -ForegroundColor Yellow
    }
} else {
    Write-Host "❌ Файл 000_base_schema.sql не найден!" -ForegroundColor Red
    Set-Location ..
    exit 1
}

Write-Host ""

# Применение совместимых миграций
Write-Host "📋 Применение совместимых миграций..." -ForegroundColor Yellow
Write-Host ""

$migrations = @(
    @{ File = "002_add_activitypub_support.sql"; Name = "ActivityPub Support" },
    @{ File = "007_add_oauth_fields.sql"; Name = "OAuth Fields" },
    @{ File = "010_ai_moderation.sql"; Name = "AI Moderation" },
    @{ File = "011_gamification.sql"; Name = "Gamification" },
    @{ File = "012_2fa_fields.sql"; Name = "2FA Fields" },
    @{ File = "013_premium_fields.sql"; Name = "Premium Fields" }
)

$appliedCount = 0
$skippedCount = 0

foreach ($migration in $migrations) {
    $filePath = "migrations\$($migration.File)"
    
    if (Test-Path $filePath) {
        Write-Host "⏳ Применяю: $($migration.Name)..." -NoNewline
        
        $output = Get-Content $filePath | docker exec -i $containerName psql -U $DB_USER -d $DB_NAME 2>&1
        
        $hasError = $output | Select-String -Pattern "ERROR|FATAL" -Quiet
        $alreadyExists = $output | Select-String -Pattern "already exists|duplicate" -Quiet
        
        if ($LASTEXITCODE -eq 0 -and -not $hasError) {
            Write-Host " ✅" -ForegroundColor Green
            $appliedCount++
        } elseif ($alreadyExists) {
            Write-Host " ℹ️ (уже применено)" -ForegroundColor Cyan
            $skippedCount++
        } else {
            Write-Host " ⚠️ (пропущено)" -ForegroundColor Yellow
            $skippedCount++
        }
    } else {
        Write-Host "⚠️ Файл не найден: $($migration.File)" -ForegroundColor Yellow
        $skippedCount++
    }
}

Write-Host ""
Write-Host "📊 Результат:" -ForegroundColor Cyan
Write-Host "  ✅ Применено: $appliedCount" -ForegroundColor Green
Write-Host "  ⚠️ Пропущено: $skippedCount" -ForegroundColor Yellow
Write-Host ""

# Показать список таблиц
Write-Host "📋 Таблицы в базе данных:" -ForegroundColor Cyan
docker exec -i $containerName psql -U $DB_USER -d $DB_NAME -c "\dt" 2>&1 | Select-String -Pattern "public|users|posts|follows|likes|comments|notifications" | ForEach-Object { Write-Host "  $_" -ForegroundColor Gray }

Write-Host ""
Write-Host "✅ Миграции завершены!" -ForegroundColor Green
Write-Host ""

Set-Location ..

