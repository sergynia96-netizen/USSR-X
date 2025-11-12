# ═══════════════════════════════════════════════════════════════════════════════
# USSR X - Полный автоматический запуск (все в одном)
# ═══════════════════════════════════════════════════════════════════════════════

Write-Host "🚩 USSR X - Автоматический запуск проекта" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host ""

# Переход в директорию проекта
$projectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $projectRoot

# Шаг 1: Проверка Docker сервисов
Write-Host "🔍 ШАГ 1: Проверка Docker сервисов..." -ForegroundColor Cyan
$postgresRunning = docker ps --filter "name=ussrx-postgres" --format "{{.Names}}" | Select-String "ussrx-postgres"
$redisRunning = docker ps --filter "name=ussrx-redis" --format "{{.Names}}" | Select-String "ussrx-redis"

if (-not $postgresRunning -or -not $redisRunning) {
    Write-Host "⚠️ Docker сервисы не запущены, запускаю..." -ForegroundColor Yellow
    & "$PSScriptRoot\start-docker.ps1"
    
    Write-Host ""
    Write-Host "⏳ Ожидание готовности Docker сервисов (30 секунд)..." -ForegroundColor Yellow
    Start-Sleep -Seconds 30
} else {
    Write-Host "✅ Docker сервисы уже запущены" -ForegroundColor Green
}

Write-Host ""

# Шаг 2: Проверка Backend процесса
Write-Host "🔍 ШАГ 2: Проверка Backend..." -ForegroundColor Cyan
try {
    $backendCheck = Invoke-WebRequest -Uri "http://localhost:3000/health" -Method GET -TimeoutSec 2 -ErrorAction Stop
    Write-Host "✅ Backend уже запущен" -ForegroundColor Green
    $backendRunning = $true
} catch {
    Write-Host "⚠️ Backend не запущен, запускаю..." -ForegroundColor Yellow
    $backendRunning = $false
}

Write-Host ""

# Шаг 3: Запуск Backend если не запущен
if (-not $backendRunning) {
    Write-Host "📦 ШАГ 3: Запуск Backend..." -ForegroundColor Cyan
    $backendScript = "Set-Location '$projectRoot\backend'; `$env:NODE_ENV='development'; npm run dev"
    
    Start-Process powershell -ArgumentList "-NoExit", "-Command", $backendScript
    
    Write-Host "⏳ Ожидание запуска Backend (10 секунд)..." -ForegroundColor Yellow
    Start-Sleep -Seconds 10
    
    # Проверка запуска
    $attempts = 0
    $maxAttempts = 6
    while ($attempts -lt $maxAttempts) {
        try {
            $response = Invoke-WebRequest -Uri "http://localhost:3000/health" -Method GET -TimeoutSec 3 -ErrorAction Stop
            Write-Host "✅ Backend запущен успешно!" -ForegroundColor Green
            break
        } catch {
            $attempts++
            if ($attempts -lt $maxAttempts) {
                Write-Host "   Попытка $attempts/$maxAttempts..." -ForegroundColor Gray
                Start-Sleep -Seconds 5
            } else {
                Write-Host "⚠️ Backend не отвечает, но процесс запущен. Проверь окно PowerShell." -ForegroundColor Yellow
            }
        }
    }
} else {
    Write-Host "📦 ШАГ 3: Backend уже запущен, пропускаю" -ForegroundColor Cyan
}

Write-Host ""

# Шаг 4: Проверка Frontend процесса
Write-Host "🔍 ШАГ 4: Проверка Frontend..." -ForegroundColor Cyan
try {
    $frontendCheck = Invoke-WebRequest -Uri "http://localhost:5173" -Method GET -TimeoutSec 2 -ErrorAction Stop
    Write-Host "✅ Frontend уже запущен" -ForegroundColor Green
    $frontendRunning = $true
} catch {
    Write-Host "⚠️ Frontend не запущен, запускаю..." -ForegroundColor Yellow
    $frontendRunning = $false
}

Write-Host ""

# Шаг 5: Запуск Frontend если не запущен
if (-not $frontendRunning) {
    Write-Host "📦 ШАГ 5: Запуск Frontend..." -ForegroundColor Cyan
    $frontendScript = "Set-Location '$projectRoot'; npm run dev"
    
    Start-Process powershell -ArgumentList "-NoExit", "-Command", $frontendScript
    
    Write-Host "⏳ Ожидание запуска Frontend (5 секунд)..." -ForegroundColor Yellow
    Start-Sleep -Seconds 5
} else {
    Write-Host "📦 ШАГ 5: Frontend уже запущен, пропускаю" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host ""
Write-Host "✅ ПРОЕКТ ЗАПУЩЕН!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Доступные сервисы:" -ForegroundColor Cyan
Write-Host "  🌐 Frontend: http://localhost:5173" -ForegroundColor White
Write-Host "  🔧 Backend API: http://localhost:3000" -ForegroundColor White
Write-Host "  ❤️ Health Check: http://localhost:3000/health" -ForegroundColor White
Write-Host "  📊 Metrics: http://localhost:3000/metrics" -ForegroundColor White
Write-Host ""
Write-Host 'Dlya ostanovki:' -ForegroundColor Yellow
Write-Host '  - Zakroy okna PowerShell s Backend i Frontend' -ForegroundColor Gray
Write-Host '  - Ili nazhmi Ctrl+C v kazhdom okne' -ForegroundColor Gray
Write-Host '  - Docker: .\scripts\stop.ps1' -ForegroundColor Gray
Write-Host ""

