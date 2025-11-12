# ═══════════════════════════════════════════════════════════════════════════════
# USSR X - Применение миграций базы данных
# ═══════════════════════════════════════════════════════════════════════════════

Write-Host "📊 Применение миграций базы данных..." -ForegroundColor Cyan
Write-Host ""

# Параметры подключения
$DB_USER = "ussrx_admin"
$DB_NAME = "ussrx_db"
$DB_HOST = "localhost"
$DB_PORT = "5432"

# Проверка подключения к PostgreSQL
Write-Host "🔍 Проверка подключения к PostgreSQL..." -ForegroundColor Yellow

# Попытка через Docker
$dockerPsql = docker exec -i ussrx-postgres psql -U $DB_USER -d $DB_NAME -c "SELECT 1;" 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Подключение через Docker успешно" -ForegroundColor Green
    $useDocker = $true
} else {
    # Попытка через локальный psql
    try {
        $localPsql = psql -U $DB_USER -d $DB_NAME -h $DB_HOST -p $DB_PORT -c "SELECT 1;" 2>&1
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✅ Подключение через локальный psql успешно" -ForegroundColor Green
            $useDocker = $false
        } else {
            throw "Не удалось подключиться"
        }
    } catch {
        Write-Host "❌ Не удалось подключиться к PostgreSQL" -ForegroundColor Red
        Write-Host "   Убедись, что Docker контейнер запущен: docker ps" -ForegroundColor Yellow
        exit 1
    }
}

# Список миграций в порядке применения
$migrations = @(
    @{ File = "001_billion_scale_schema.sql"; Name = "Initial Schema (Billion Scale)"; Required = $true },
    @{ File = "002_add_activitypub_support.sql"; Name = "ActivityPub Support"; Required = $true },
    @{ File = "003_add_activity_handlers.sql"; Name = "Activity Handlers"; Required = $true },
    @{ File = "004_add_servers_channels.sql"; Name = "Servers & Channels"; Required = $false },
    @{ File = "006_notifications.sql"; Name = "Notifications"; Required = $true },
    @{ File = "007_add_oauth_fields.sql"; Name = "OAuth Fields"; Required = $true },
    @{ File = "010_ai_moderation.sql"; Name = "AI Moderation"; Required = $false },
    @{ File = "011_gamification.sql"; Name = "Gamification"; Required = $false },
    @{ File = "012_2fa_fields.sql"; Name = "2FA Fields"; Required = $false },
    @{ File = "013_premium_fields.sql"; Name = "Premium Fields"; Required = $false },
    @{ File = "014_performance_indexes.sql"; Name = "Performance Indexes"; Required = $false }
)

$migrationsDir = "backend\migrations"
$appliedCount = 0
$skippedCount = 0
$errorCount = 0

Write-Host ""
Write-Host "📋 Применение миграций..." -ForegroundColor Cyan
Write-Host ""

foreach ($migration in $migrations) {
    $filePath = Join-Path $migrationsDir $migration.File
    
    if (-not (Test-Path $filePath)) {
        if ($migration.Required) {
            Write-Host "❌ ОБЯЗАТЕЛЬНАЯ миграция не найдена: $($migration.Name) (файл: $($migration.File))" -ForegroundColor Red
            $errorCount++
        } else {
            Write-Host "⚠️ Пропущено: $($migration.Name) (файл не найден: $($migration.File))" -ForegroundColor Yellow
            $skippedCount++
        }
        continue
    }
    
    Write-Host "⏳ Применяю: $($migration.Name)..." -ForegroundColor Yellow
    
    $output = ""
    if ($useDocker) {
        # Через Docker
        $output = Get-Content $filePath | docker exec -i ussrx-postgres psql -U $DB_USER -d $DB_NAME 2>&1
    } else {
        # Через локальный psql
        $env:PGPASSWORD = "ussrx_secure_pass_2025"  # Пароль из docker-compose.yml
        $output = Get-Content $filePath | psql -U $DB_USER -d $DB_NAME -h $DB_HOST -p $DB_PORT 2>&1
        Remove-Item Env:PGPASSWORD
    }
    
    # Проверяем наличие ошибок в выводе
    $hasError = $output | Select-String -Pattern "ERROR|FATAL" -Quiet
    
    if ($LASTEXITCODE -eq 0 -and -not $hasError) {
        Write-Host "✅ Применено: $($migration.Name)" -ForegroundColor Green
        $appliedCount++
    } else {
        # Проверяем если это "already exists" - это нормально
        $alreadyExists = $output | Select-String -Pattern "already exists|duplicate" -Quiet
        if ($alreadyExists) {
            Write-Host "ℹ️ Уже применено: $($migration.Name)" -ForegroundColor Cyan
            $skippedCount++
        } else {
            Write-Host "⚠️ Ошибка при применении: $($migration.Name)" -ForegroundColor Yellow
            if ($output) {
                Write-Host "   Детали: $($output -join ' ')" -ForegroundColor Gray
            }
            if ($migration.Required) {
                $errorCount++
            } else {
                $skippedCount++
            }
        }
    }
}

Write-Host ""
Write-Host "📊 Результат миграций:" -ForegroundColor Cyan
Write-Host "  ✅ Применено: $appliedCount" -ForegroundColor Green
Write-Host "  ⚠️ Пропущено: $skippedCount" -ForegroundColor Yellow
Write-Host "  ❌ Ошибок: $errorCount" -ForegroundColor $(if ($errorCount -eq 0) { "Green" } else { "Red" })

Write-Host ""
Write-Host "✅ Миграции завершены!" -ForegroundColor Green

