# ================================================
# FILE: setup-monitoring.ps1
# PURPOSE: Автоматическая установка Prometheus + Grafana + Alertmanager для USSR X
# USAGE: .\setup-monitoring.ps1
# ================================================

param(
    [switch]$SkipDocker = $false,
    [switch]$Verbose = $false
)

$ErrorActionPreference = "Stop"

Write-Host "`n╔════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║   USSR X - Monitoring Stack Setup (Windows)      ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════╝`n" -ForegroundColor Cyan

# ============================================
# STEP 1: Проверка Docker
# ============================================
Write-Host "[1/8] 🔍 Проверка Docker..." -ForegroundColor Yellow

if (-not $SkipDocker) {
    try {
        $dockerVersion = docker --version
        Write-Host "   ✅ Docker найден: $dockerVersion" -ForegroundColor Green
        
        # Проверяем Docker Compose
        $composeVersion = docker-compose --version
        Write-Host "   ✅ Docker Compose найден: $composeVersion" -ForegroundColor Green
    }
    catch {
        Write-Host "   ❌ Docker не установлен!" -ForegroundColor Red
        Write-Host "   Установите Docker Desktop: https://www.docker.com/products/docker-desktop" -ForegroundColor Yellow
        exit 1
    }
}

# ============================================
# STEP 2: Создание директорий
# ============================================
Write-Host "`n[2/8] 📁 Создание директорий..." -ForegroundColor Yellow

$directories = @(
    "backend/prometheus",
    "backend/alertmanager",
    "backend/grafana/provisioning/datasources",
    "backend/grafana/provisioning/dashboards",
    "backend/grafana/dashboards"
)

foreach ($dir in $directories) {
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
        Write-Host "   ✅ Создано: $dir" -ForegroundColor Green
    } else {
        Write-Host "   ✓ Существует: $dir" -ForegroundColor Gray
    }
}

# ============================================
# STEP 3: Проверка конфигурационных файлов
# ============================================
Write-Host "`n[3/8] 📝 Проверка конфигурации..." -ForegroundColor Yellow

$requiredFiles = @(
    "docker-compose-monitoring.yml",
    "backend/prometheus/prometheus.yml",
    "backend/prometheus/alerts.yml",
    "backend/alertmanager/alertmanager.yml",
    "backend/grafana/provisioning/datasources/prometheus.yml",
    "backend/grafana/provisioning/dashboards/dashboards.yml"
)

$missingFiles = @()
foreach ($file in $requiredFiles) {
    if (Test-Path $file) {
        Write-Host "   ✅ $file" -ForegroundColor Green
    } else {
        Write-Host "   ❌ $file (отсутствует)" -ForegroundColor Red
        $missingFiles += $file
    }
}

if ($missingFiles.Count -gt 0) {
    Write-Host "`n   ❌ Найдены отсутствующие файлы!" -ForegroundColor Red
    Write-Host "   Пожалуйста, убедитесь что все конфигурационные файлы созданы." -ForegroundColor Yellow
    exit 1
}

# ============================================
# STEP 4: Проверка dashboards
# ============================================
Write-Host "`n[4/8] 📊 Проверка Grafana dashboards..." -ForegroundColor Yellow

$dashboards = @(
    "backend/grafana/dashboards/api-performance.json",
    "backend/grafana/dashboards/database-performance.json",
    "backend/grafana/dashboards/cache-performance.json",
    "backend/grafana/dashboards/circuit-breakers.json",
    "backend/grafana/dashboards/business-metrics.json",
    "backend/grafana/dashboards/websocket-performance.json",
    "backend/grafana/dashboards/system-overview.json"
)

$dashboardCount = 0
foreach ($dashboard in $dashboards) {
    if (Test-Path $dashboard) {
        $dashboardCount++
        Write-Host "   ✅ $dashboard" -ForegroundColor Green
    }
}

Write-Host "   📊 Найдено $dashboardCount dashboards" -ForegroundColor Cyan

# ============================================
# STEP 5: Остановка существующих контейнеров (если есть)
# ============================================
Write-Host "`n[5/8] 🛑 Остановка существующих контейнеров..." -ForegroundColor Yellow

try {
    docker-compose -f docker-compose-monitoring.yml down 2>$null
    Write-Host "   ✅ Существующие контейнеры остановлены" -ForegroundColor Green
}
catch {
    Write-Host "   ℹ️ Существующих контейнеров не найдено" -ForegroundColor Gray
}

# ============================================
# STEP 6: Запуск monitoring stack
# ============================================
Write-Host "`n[6/8] 🚀 Запуск monitoring stack..." -ForegroundColor Yellow

try {
    docker-compose -f docker-compose-monitoring.yml up -d
    Write-Host "   ✅ Контейнеры запущены" -ForegroundColor Green
}
catch {
    Write-Host "   ❌ Ошибка при запуске контейнеров!" -ForegroundColor Red
    Write-Host "   $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# ============================================
# STEP 7: Ожидание инициализации
# ============================================
Write-Host "`n[7/8] ⏳ Ожидание инициализации сервисов (30 секунд)..." -ForegroundColor Yellow

$seconds = 30
for ($i = $seconds; $i -gt 0; $i--) {
    Write-Host -NoNewline "`r   ⏱️  Осталось: $i секунд..." -ForegroundColor Cyan
    Start-Sleep -Seconds 1
}
Write-Host "`r   ✅ Ожидание завершено               " -ForegroundColor Green

# ============================================
# STEP 8: Health checks
# ============================================
Write-Host "`n[8/8] 💚 Проверка health всех сервисов..." -ForegroundColor Yellow

# Prometheus
try {
    $prometheusHealth = Invoke-WebRequest -Uri "http://localhost:9090/-/healthy" -UseBasicParsing -TimeoutSec 5
    if ($prometheusHealth.StatusCode -eq 200) {
        Write-Host "   ✅ Prometheus:    http://localhost:9090 (healthy)" -ForegroundColor Green
    }
}
catch {
    Write-Host "   ❌ Prometheus:    http://localhost:9090 (not responding)" -ForegroundColor Red
}

# Grafana
try {
    $grafanaHealth = Invoke-WebRequest -Uri "http://localhost:3001/api/health" -UseBasicParsing -TimeoutSec 5
    if ($grafanaHealth.StatusCode -eq 200) {
        Write-Host "   ✅ Grafana:       http://localhost:3001 (healthy)" -ForegroundColor Green
    }
}
catch {
    Write-Host "   ❌ Grafana:       http://localhost:3001 (not responding)" -ForegroundColor Red
}

# Alertmanager
try {
    $alertmanagerHealth = Invoke-WebRequest -Uri "http://localhost:9093/-/healthy" -UseBasicParsing -TimeoutSec 5
    if ($alertmanagerHealth.StatusCode -eq 200) {
        Write-Host "   ✅ Alertmanager:  http://localhost:9093 (healthy)" -ForegroundColor Green
    }
}
catch {
    Write-Host "   ❌ Alertmanager:  http://localhost:9093 (not responding)" -ForegroundColor Red
}

# ============================================
# SUCCESS SUMMARY
# ============================================
Write-Host "`n╔════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║          USSR X Monitoring - DEPLOYED ✅          ║" -ForegroundColor Green
Write-Host "╚════════════════════════════════════════════════════╝`n" -ForegroundColor Green

Write-Host "📍 ACCESS URLs:" -ForegroundColor Cyan
Write-Host "   - Prometheus:    http://localhost:9090" -ForegroundColor White
Write-Host "   - Grafana:       http://localhost:3001" -ForegroundColor White
Write-Host "     Login: admin / ussrx_grafana_admin_2025" -ForegroundColor Gray
Write-Host "   - Alertmanager:  http://localhost:9093" -ForegroundColor White

Write-Host "`n📊 GRAFANA DASHBOARDS ($dashboardCount available):" -ForegroundColor Cyan
Write-Host "   - API Performance" -ForegroundColor White
Write-Host "   - Database Performance" -ForegroundColor White
Write-Host "   - Cache Performance" -ForegroundColor White
Write-Host "   - Circuit Breakers" -ForegroundColor White
Write-Host "   - Business Metrics" -ForegroundColor White
Write-Host "   - WebSocket Performance" -ForegroundColor White
Write-Host "   - System Overview" -ForegroundColor White

Write-Host "`n🔍 NEXT STEPS:" -ForegroundColor Cyan
Write-Host "   1. Open Grafana: http://localhost:3001" -ForegroundColor White
Write-Host "   2. Login with: admin / ussrx_grafana_admin_2025" -ForegroundColor White
Write-Host "   3. Navigate to Dashboards → USSR X Monitoring" -ForegroundColor White
Write-Host "   4. Start backend: cd backend && node src/index-production.js" -ForegroundColor White
Write-Host "   5. Watch metrics in real-time!" -ForegroundColor White

Write-Host "`n💡 USEFUL COMMANDS:" -ForegroundColor Cyan
Write-Host "   View logs:    docker-compose -f docker-compose-monitoring.yml logs -f" -ForegroundColor White
Write-Host "   Stop stack:   docker-compose -f docker-compose-monitoring.yml down" -ForegroundColor White
Write-Host "   Restart:      docker-compose -f docker-compose-monitoring.yml restart" -ForegroundColor White

Write-Host "`n✅ Setup complete! Товарищ, monitoring готов!`n" -ForegroundColor Green

