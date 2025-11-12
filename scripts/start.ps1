# ═══════════════════════════════════════════════════════════════════════════════
# USSR X - Полный запуск проекта
# ═══════════════════════════════════════════════════════════════════════════════

Write-Host "🚩 USSR X - Запуск проекта" -ForegroundColor Green
Write-Host ""

# Проверка Docker сервисов
Write-Host "🔍 Проверка Docker сервисов..." -ForegroundColor Cyan
$postgresRunning = docker ps --filter "name=ussrx-postgres" --format "{{.Names}}" | Select-String "ussrx-postgres"
$redisRunning = docker ps --filter "name=ussrx-redis" --format "{{.Names}}" | Select-String "ussrx-redis"

if (-not $postgresRunning -or -not $redisRunning) {
    Write-Host "⚠️ Docker сервисы не запущены!" -ForegroundColor Yellow
    $response = Read-Host "Запустить Docker сервисы сейчас? (y/n)"
    if ($response -eq "y" -or $response -eq "Y") {
        Write-Host ""
        & ".\scripts\start-docker.ps1"
        Write-Host ""
        Write-Host "⏳ Ожидание готовности сервисов (10 секунд)..." -ForegroundColor Yellow
        Start-Sleep -Seconds 10
    } else {
        Write-Host "❌ Запуск отменен. Сначала запусти Docker сервисы: .\scripts\start-docker.ps1" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "✅ Docker сервисы запущены" -ForegroundColor Green
}

Write-Host ""
Write-Host "🚀 Запуск Backend и Frontend..." -ForegroundColor Cyan
Write-Host ""

# Проверка .env файла
if (-not (Test-Path "backend\.env")) {
    Write-Host "⚠️ Файл backend\.env не найден!" -ForegroundColor Yellow
    Write-Host "   Создай его из backend\.env.example или запусти: .\scripts\setup.ps1" -ForegroundColor Yellow
}

# Запуск Backend в отдельном окне PowerShell
Write-Host "📦 Запуск Backend (http://localhost:3000)..." -ForegroundColor Yellow
$backendScript = "Set-Location '$PWD\backend'; `$env:NODE_ENV='development'; npm run dev"

Start-Process powershell -ArgumentList "-NoExit", "-Command", $backendScript

# Ожидание запуска Backend
Write-Host "⏳ Ожидание запуска Backend (5 секунд)..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

# Запуск Frontend в отдельном окне PowerShell
Write-Host "📦 Запуск Frontend (http://localhost:5173)..." -ForegroundColor Yellow
$frontendScript = "Set-Location '$PWD'; npm run dev"

Start-Process powershell -ArgumentList "-NoExit", "-Command", $frontendScript

Write-Host ""
Write-Host "✅ Проект запущен!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Доступные сервисы:" -ForegroundColor Cyan
Write-Host "  🌐 Frontend: http://localhost:5173" -ForegroundColor White
Write-Host "  🔧 Backend API: http://localhost:3000" -ForegroundColor White
Write-Host "  ❤️ Health Check: http://localhost:3000/health" -ForegroundColor White
Write-Host "  📊 Metrics: http://localhost:3000/metrics" -ForegroundColor White
Write-Host ""
Write-Host "💡 Для остановки закрой окна PowerShell или нажми Ctrl+C в каждом окне" -ForegroundColor Yellow
Write-Host ""

