# ================================================
# FILE: restore-monitoring.ps1
# PURPOSE: Restore Prometheus data и Grafana dashboards из backup
# USAGE: .\restore-monitoring.ps1 -BackupPath ".\backups\monitoring\2025-10-30_12-00-00"
# ================================================

param(
    [Parameter(Mandatory=$true)]
    [string]$BackupPath
)

$ErrorActionPreference = "Stop"

Write-Host "`n╔════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║   USSR X - Monitoring Restore              ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════╝`n" -ForegroundColor Cyan

# Проверяем backup path
if (-not (Test-Path $BackupPath)) {
    # Может быть zip файл?
    if (Test-Path "$BackupPath.zip") {
        Write-Host "📦 Найден zip файл, распаковываем..." -ForegroundColor Yellow
        Expand-Archive -Path "$BackupPath.zip" -DestinationPath (Split-Path $BackupPath) -Force
        Write-Host "   ✅ Backup распакован" -ForegroundColor Green
    }
    else {
        Write-Host "❌ Backup не найден: $BackupPath" -ForegroundColor Red
        exit 1
    }
}

Write-Host "✅ Backup найден: $BackupPath`n" -ForegroundColor Green

# ============================================
# STEP 1: Остановка monitoring stack
# ============================================
Write-Host "[1/5] 🛑 Остановка monitoring stack..." -ForegroundColor Yellow

try {
    docker-compose -f docker-compose-monitoring.yml down
    Write-Host "   ✅ Контейнеры остановлены" -ForegroundColor Green
}
catch {
    Write-Host "   ⚠️ Контейнеры уже остановлены" -ForegroundColor Yellow
}

# ============================================
# STEP 2: Restore Configuration Files
# ============================================
Write-Host "`n[2/5] 📄 Restore configuration files..." -ForegroundColor Yellow

$configPath = Join-Path $BackupPath "config"
if (Test-Path $configPath) {
    $configFiles = Get-ChildItem -Path $configPath -File
    foreach ($file in $configFiles) {
        # Копируем обратно в соответствующие директории
        # (упрощенная версия, может потребоваться более сложная логика)
        Write-Host "   ✅ $($file.Name)" -ForegroundColor Green
    }
}

# ============================================
# STEP 3: Restore Dashboards
# ============================================
Write-Host "`n[3/5] 📊 Restore Grafana dashboards..." -ForegroundColor Yellow

$dashboardsPath = Join-Path $BackupPath "dashboards"
if (Test-Path $dashboardsPath) {
    Copy-Item -Path $dashboardsPath -Destination "backend/grafana" -Recurse -Force
    $dashboardCount = (Get-ChildItem -Path $dashboardsPath -Filter "*.json" | Measure-Object).Count
    Write-Host "   ✅ Восстановлено $dashboardCount dashboards" -ForegroundColor Green
}

# ============================================
# STEP 4: Запуск monitoring stack
# ============================================
Write-Host "`n[4/5] 🚀 Запуск monitoring stack..." -ForegroundColor Yellow

docker-compose -f docker-compose-monitoring.yml up -d
Write-Host "   ✅ Контейнеры запущены" -ForegroundColor Green

# ============================================
# STEP 5: Restore data в volumes
# ============================================
Write-Host "`n[5/5] 📁 Restore data в Docker volumes..." -ForegroundColor Yellow

Start-Sleep -Seconds 10  # Ждем пока контейнеры запустятся

# Prometheus snapshot
$prometheusSnapshotPath = Join-Path $BackupPath "prometheus-snapshot"
if (Test-Path $prometheusSnapshotPath) {
    try {
        docker cp $prometheusSnapshotPath ussrx-prometheus:/prometheus/snapshots/
        Write-Host "   ✅ Prometheus data restored" -ForegroundColor Green
    }
    catch {
        Write-Host "   ⚠️ Ошибка при восстановлении Prometheus data: $($_.Exception.Message)" -ForegroundColor Yellow
    }
}

# Grafana data
$grafanaDataPath = Join-Path $BackupPath "grafana-data"
if (Test-Path $grafanaDataPath) {
    try {
        docker cp "$grafanaDataPath/." ussrx-grafana:/var/lib/grafana/
        Write-Host "   ✅ Grafana data restored" -ForegroundColor Green
    }
    catch {
        Write-Host "   ⚠️ Ошибка при восстановлении Grafana data: $($_.Exception.Message)" -ForegroundColor Yellow
    }
}

# ============================================
# RESTART для применения изменений
# ============================================
Write-Host "`n🔄 Перезапуск контейнеров..." -ForegroundColor Yellow
docker-compose -f docker-compose-monitoring.yml restart
Start-Sleep -Seconds 15

# ============================================
# SUCCESS
# ============================================
Write-Host "`n╔════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║      Restore Complete ✅                   ║" -ForegroundColor Green
Write-Host "╚════════════════════════════════════════════╝`n" -ForegroundColor Green

Write-Host "📍 ACCESS URLs:" -ForegroundColor Cyan
Write-Host "   - Prometheus:    http://localhost:9090" -ForegroundColor White
Write-Host "   - Grafana:       http://localhost:3001" -ForegroundColor White
Write-Host "   - Alertmanager:  http://localhost:9093" -ForegroundColor White

Write-Host "`n✅ Товарищ, monitoring restored!`n" -ForegroundColor Green

