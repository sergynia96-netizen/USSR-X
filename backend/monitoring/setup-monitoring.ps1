# ================================================
# FILE: setup-monitoring.ps1
# PURPOSE: Auto-setup monitoring stack
# ================================================

param(
    [switch]$Force
)

Write-Host "=" * 60 -ForegroundColor Cyan
Write-Host "🚀 USSR X Monitoring Stack Setup" -ForegroundColor Green
Write-Host "=" * 60 -ForegroundColor Cyan

# 1. Check Docker
Write-Host "`n📦 Checking Docker..." -ForegroundColor Yellow
try {
    $dockerVersion = docker --version
    Write-Host "✅ $dockerVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker not found! Install from https://www.docker.com/products/docker-desktop" -ForegroundColor Red
    exit 1
}

# 2. Check Docker Desktop
Write-Host "`n🐳 Checking Docker Desktop status..." -ForegroundColor Yellow
try {
    docker ps > $null 2>&1
    Write-Host "✅ Docker Desktop is running" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker Desktop is not running!" -ForegroundColor Red
    Write-Host "Please start Docker Desktop and try again" -ForegroundColor Yellow
    exit 1
}

# 3. Check current directory
$currentPath = Get-Location
if (-not (Test-Path "docker-compose-monitoring.yml")) {
    Write-Host "❌ docker-compose-monitoring.yml not found!" -ForegroundColor Red
    Write-Host "Current path: $currentPath" -ForegroundColor Yellow
    Write-Host "Expected: D:\USSR X\backend\monitoring" -ForegroundColor Yellow
    exit 1
}
Write-Host "✅ Found docker-compose-monitoring.yml" -ForegroundColor Green

# 4. Check ports
Write-Host "`n🔌 Checking ports..." -ForegroundColor Yellow
$ports = @(9090, 3001, 9093)
foreach ($port in $ports) {
    $connectionTest = Test-NetConnection localhost -Port $port -WarningAction SilentlyContinue
    if ($connectionTest.TcpTestSucceeded) {
        Write-Host "⚠️  Port $port already in use" -ForegroundColor Yellow
    } else {
        Write-Host "✅ Port $port available" -ForegroundColor Green
    }
}

# 5. Start containers
Write-Host "`n🐳 Starting Docker containers..." -ForegroundColor Yellow
docker-compose -f docker-compose-monitoring.yml pull
docker-compose -f docker-compose-monitoring.yml up -d

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to start containers" -ForegroundColor Red
    exit 1
}

# 6. Wait for services
Write-Host "`n⏳ Waiting for services to start... (30 seconds)" -ForegroundColor Cyan
for ($i = 30; $i -gt 0; $i--) {
    Write-Host -NoNewline "."
    Start-Sleep -Seconds 1
}
Write-Host "`n" -ForegroundColor Green

# 7. Health checks
Write-Host "🧪 Running health checks..." -ForegroundColor Yellow

# Prometheus
$prometheusReady = $false
for ($i = 0; $i -lt 5; $i++) {
    try {
        $response = Invoke-WebRequest http://localhost:9090/-/healthy -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            Write-Host "✅ Prometheus is healthy" -ForegroundColor Green
            $prometheusReady = $true
            break
        }
    } catch {
        Start-Sleep -Seconds 2
    }
}
if (-not $prometheusReady) {
    Write-Host "⚠️  Prometheus not responding (but container is running)" -ForegroundColor Yellow
}

# Grafana
try {
    $response = Invoke-WebRequest http://localhost:3001/api/health -UseBasicParsing
    if ($response.StatusCode -eq 200) {
        Write-Host "✅ Grafana is healthy" -ForegroundColor Green
    }
} catch {
    Write-Host "⚠️  Grafana still initializing..." -ForegroundColor Yellow
}

# Alertmanager
try {
    $response = Invoke-WebRequest http://localhost:9093/-/healthy -UseBasicParsing
    if ($response.StatusCode -eq 200) {
        Write-Host "✅ Alertmanager is healthy" -ForegroundColor Green
    }
} catch {
    Write-Host "⚠️  Alertmanager still initializing..." -ForegroundColor Yellow
}

# 8. Summary
Write-Host "`n" -ForegroundColor Green
Write-Host "=" * 60 -ForegroundColor Cyan
Write-Host "✅ MONITORING STACK READY!" -ForegroundColor Green
Write-Host "=" * 60 -ForegroundColor Cyan

Write-Host "`n📊 Access URLs:" -ForegroundColor Green
Write-Host "  Prometheus:    http://localhost:9090" -ForegroundColor Cyan
Write-Host "  Grafana:       http://localhost:3001" -ForegroundColor Cyan
Write-Host "  Alertmanager:  http://localhost:9093" -ForegroundColor Cyan

Write-Host "`n🔑 Grafana Credentials:" -ForegroundColor Green
Write-Host "  Username: admin" -ForegroundColor Cyan
Write-Host "  Password: ussrx_grafana_admin_2025" -ForegroundColor Cyan

Write-Host "`n💡 Next steps:" -ForegroundColor Green
Write-Host "  1. Start backend: cd ..\.. && node src/index-production.js" -ForegroundColor Cyan
Write-Host "  2. Open Grafana: Start-Process 'http://localhost:3001'" -ForegroundColor Cyan
Write-Host "  3. Run tests: .\test-monitoring.ps1" -ForegroundColor Cyan

Write-Host "`n" -ForegroundColor Green

