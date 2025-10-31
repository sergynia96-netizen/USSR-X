# ================================================
# FILE: backup-monitoring.ps1
# PURPOSE: Backup Prometheus data и Grafana dashboards/datasources
# USAGE: .\backup-monitoring.ps1
# ================================================

param(
    [string]$BackupDir = ".\backups\monitoring",
    [switch]$Compress = $false
)

$ErrorActionPreference = "Stop"

Write-Host "`n╔════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║   USSR X - Monitoring Backup               ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════╝`n" -ForegroundColor Cyan

# Timestamp для backup
$timestamp = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"
$backupPath = Join-Path $BackupDir $timestamp

# Создаем backup директорию
if (-not (Test-Path $backupPath)) {
    New-Item -ItemType Directory -Path $backupPath -Force | Out-Null
    Write-Host "✅ Создана директория: $backupPath" -ForegroundColor Green
}

# ============================================
# BACKUP PROMETHEUS DATA
# ============================================
Write-Host "`n[1/4] 📊 Backup Prometheus data..." -ForegroundColor Yellow

try {
    # Создаем snapshot через API
    $snapshotResponse = Invoke-WebRequest -Uri "http://localhost:9090/api/v1/admin/tsdb/snapshot" -Method Post -UseBasicParsing
    
    if ($snapshotResponse.StatusCode -eq 200) {
        $snapshotData = $snapshotResponse.Content | ConvertFrom-Json
        $snapshotName = $snapshotData.data.name
        
        Write-Host "   ✅ Prometheus snapshot создан: $snapshotName" -ForegroundColor Green
        
        # Копируем snapshot из Docker volume
        docker cp ussrx-prometheus:/prometheus/snapshots/$snapshotName "$backupPath/prometheus-snapshot"
        Write-Host "   ✅ Prometheus data скопирована" -ForegroundColor Green
    }
}
catch {
    Write-Host "   ⚠️ Не удалось создать Prometheus snapshot: $($_.Exception.Message)" -ForegroundColor Yellow
}

# ============================================
# BACKUP GRAFANA CONFIGURATION
# ============================================
Write-Host "`n[2/4] 📈 Backup Grafana configuration..." -ForegroundColor Yellow

try {
    # Копируем Grafana data из Docker volume
    docker cp ussrx-grafana:/var/lib/grafana "$backupPath/grafana-data"
    Write-Host "   ✅ Grafana configuration скопирована" -ForegroundColor Green
}
catch {
    Write-Host "   ⚠️ Не удалось скопировать Grafana data: $($_.Exception.Message)" -ForegroundColor Yellow
}

# ============================================
# BACKUP ALERTMANAGER DATA
# ============================================
Write-Host "`n[3/4] 🚨 Backup Alertmanager data..." -ForegroundColor Yellow

try {
    docker cp ussrx-alertmanager:/alertmanager "$backupPath/alertmanager-data"
    Write-Host "   ✅ Alertmanager data скопирована" -ForegroundColor Green
}
catch {
    Write-Host "   ⚠️ Не удалось скопировать Alertmanager data: $($_.Exception.Message)" -ForegroundColor Yellow
}

# ============================================
# BACKUP CONFIGURATION FILES
# ============================================
Write-Host "`n[4/4] 📄 Backup configuration files..." -ForegroundColor Yellow

$configFiles = @(
    "docker-compose-monitoring.yml",
    "backend/prometheus/prometheus.yml",
    "backend/prometheus/alerts.yml",
    "backend/alertmanager/alertmanager.yml",
    "backend/grafana/provisioning/datasources/prometheus.yml",
    "backend/grafana/provisioning/dashboards/dashboards.yml"
)

foreach ($file in $configFiles) {
    if (Test-Path $file) {
        $destPath = Join-Path $backupPath "config"
        $destFile = Join-Path $destPath (Split-Path $file -Leaf)
        
        if (-not (Test-Path $destPath)) {
            New-Item -ItemType Directory -Path $destPath -Force | Out-Null
        }
        
        Copy-Item $file $destFile -Force
        Write-Host "   ✅ $file" -ForegroundColor Green
    }
}

# ============================================
# BACKUP DASHBOARDS
# ============================================
Write-Host "`n   📊 Backup Grafana dashboards..." -ForegroundColor Yellow

if (Test-Path "backend/grafana/dashboards") {
    Copy-Item -Path "backend/grafana/dashboards" -Destination (Join-Path $backupPath "dashboards") -Recurse -Force
    $dashboardFiles = Get-ChildItem -Path "backend/grafana/dashboards" -Filter "*.json" | Measure-Object
    Write-Host "   ✅ Скопировано $($dashboardFiles.Count) dashboards" -ForegroundColor Green
}

# ============================================
# COMPRESS (опционально)
# ============================================
if ($Compress) {
    Write-Host "`n[OPTIONAL] 📦 Сжатие backup..." -ForegroundColor Yellow
    
    $zipPath = "$backupPath.zip"
    Compress-Archive -Path $backupPath -DestinationPath $zipPath -Force
    
    if (Test-Path $zipPath) {
        Write-Host "   ✅ Backup сжат: $zipPath" -ForegroundColor Green
        
        # Удаляем несжатую версию
        Remove-Item -Path $backupPath -Recurse -Force
        Write-Host "   ✅ Несжатая версия удалена" -ForegroundColor Green
    }
}

# ============================================
# SUMMARY
# ============================================
Write-Host "`n╔════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║      Backup Complete ✅                    ║" -ForegroundColor Green
Write-Host "╚════════════════════════════════════════════╝`n" -ForegroundColor Green

Write-Host "📁 Backup Location:" -ForegroundColor Cyan
if ($Compress) {
    Write-Host "   $backupPath.zip" -ForegroundColor White
}
else {
    Write-Host "   $backupPath" -ForegroundColor White
}

Write-Host "`n📊 Backed Up:" -ForegroundColor Cyan
Write-Host "   - Prometheus data (snapshot)" -ForegroundColor White
Write-Host "   - Grafana configuration" -ForegroundColor White
Write-Host "   - Alertmanager data" -ForegroundColor White
Write-Host "   - Configuration files" -ForegroundColor White
Write-Host "   - Dashboards" -ForegroundColor White

Write-Host "`n💡 To restore:" -ForegroundColor Cyan
Write-Host "   .\restore-monitoring.ps1 -BackupPath '$backupPath'" -ForegroundColor White

Write-Host "`n✅ Товарищ, backup готов!`n" -ForegroundColor Green

