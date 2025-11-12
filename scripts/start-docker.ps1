# ═══════════════════════════════════════════════════════════════════════════════
# USSR X - Запуск Docker сервисов
# ═══════════════════════════════════════════════════════════════════════════════

Write-Host "🐳 Запуск Docker сервисов для USSR X..." -ForegroundColor Cyan
Write-Host ""

# Переход в директорию backend
Set-Location backend

# Проверка существующих контейнеров
Write-Host "🔍 Проверка существующих контейнеров..." -ForegroundColor Yellow
$existingContainers = docker ps -a --filter "name=ussrx" --format "{{.Names}}"

if ($existingContainers) {
    Write-Host "⚠️ Найдены существующие контейнеры:" -ForegroundColor Yellow
    $existingContainers | ForEach-Object { Write-Host "  - $_" -ForegroundColor Gray }
    
    $response = Read-Host "Остановить и удалить существующие контейнеры? (y/n)"
    if ($response -eq "y" -or $response -eq "Y") {
        Write-Host "🛑 Остановка существующих контейнеров..." -ForegroundColor Yellow
        docker-compose down
        Write-Host "✅ Контейнеры остановлены" -ForegroundColor Green
    }
}

# Запуск Docker Compose
Write-Host ""
Write-Host "🚀 Запуск Docker Compose..." -ForegroundColor Cyan
docker-compose up -d

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✅ Docker сервисы запущены!" -ForegroundColor Green
    Write-Host ""
    Write-Host "⏳ Ожидание готовности сервисов (30 секунд)..." -ForegroundColor Yellow
    Start-Sleep -Seconds 30
    
    # Проверка статуса
    Write-Host ""
    Write-Host "📊 Статус контейнеров:" -ForegroundColor Cyan
    docker-compose ps
    
    Write-Host ""
    Write-Host "✅ Сервисы готовы!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📋 Доступные сервисы:" -ForegroundColor Cyan
    Write-Host "  • PostgreSQL: localhost:5432" -ForegroundColor White
    Write-Host "  • Redis: localhost:6379" -ForegroundColor White
    Write-Host "  • MongoDB: localhost:27017" -ForegroundColor White
    Write-Host "  • MinIO: localhost:9000" -ForegroundColor White
    Write-Host "  • MinIO Console: localhost:9001" -ForegroundColor White
    Write-Host "  • Prometheus: localhost:9090" -ForegroundColor White
    Write-Host "  • Grafana: localhost:3001" -ForegroundColor White
    Write-Host "  • Elasticsearch: отключен (закомментирован)" -ForegroundColor Yellow
} else {
    Write-Host ""
    Write-Host "❌ Ошибка запуска Docker сервисов" -ForegroundColor Red
    Write-Host "Проверь логи: docker-compose logs" -ForegroundColor Yellow
    Set-Location ..
    exit 1
}

Set-Location ..

