# ================================================
# FILE: start-3-backends.ps1
# PURPOSE: Запуск 3 backend instances для load balancing
# PORTS: 3000, 3001, 3002
# ================================================

param(
    [switch]$Production = $false
)

$ErrorActionPreference = "Stop"

Write-Host "`n╔════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║   USSR X - Start 3 Backend Instances              ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════╝`n" -ForegroundColor Cyan

# Определяем директорию backend
$backendDir = Split-Path -Parent $PSScriptRoot
if (-not (Test-Path "$backendDir\src\index-production.js")) {
    Write-Host "❌ Backend directory not found!" -ForegroundColor Red
    Write-Host "Expected: $backendDir" -ForegroundColor Yellow
    exit 1
}

Write-Host "📁 Backend directory: $backendDir" -ForegroundColor Gray

# Определяем entry point
$entryPoint = if ($Production) { "src/index-production.js" } else { "src/index.js" }

Write-Host "🚀 Entry point: $entryPoint`n" -ForegroundColor Gray

# Функция для запуска backend instance
function Start-BackendInstance {
    param(
        [int]$Port,
        [string]$BackendDir,
        [string]$EntryPoint
    )
    
    Write-Host "[Instance $Port] Starting..." -ForegroundColor Yellow
    
    # Устанавливаем PORT через environment variable
    $env:PORT = $Port
    
    # Запускаем в отдельном процессе (background)
    $processInfo = New-Object System.Diagnostics.ProcessStartInfo
    $processInfo.FileName = "node"
    $processInfo.Arguments = $EntryPoint
    $processInfo.WorkingDirectory = $BackendDir
    $processInfo.UseShellExecute = $true
    $processInfo.CreateNoWindow = $false
    $processInfo.WindowStyle = [System.Diagnostics.ProcessWindowStyle]::Normal
    
    # Set environment variable для этого процесса
    $processInfo.EnvironmentVariables["PORT"] = $Port
    
    try {
        $process = [System.Diagnostics.Process]::Start($processInfo)
        
        if ($process) {
            Write-Host "[Instance $Port] ✅ Started (PID: $($process.Id))" -ForegroundColor Green
            return $process
        } else {
            Write-Host "[Instance $Port] ❌ Failed to start" -ForegroundColor Red
            return $null
        }
    }
    catch {
        Write-Host "[Instance $Port] ❌ Error: $($_.Exception.Message)" -ForegroundColor Red
        return $null
    }
}

# Проверяем, не заняты ли порты
Write-Host "🔌 Checking ports..." -ForegroundColor Yellow
$ports = @(3000, 3001, 3002)
foreach ($port in $ports) {
    try {
        $connection = Test-NetConnection -ComputerName localhost -Port $port -WarningAction SilentlyContinue -InformationLevel Quiet
        if ($connection.TcpTestSucceeded) {
            Write-Host "   ⚠️  Port $port already in use" -ForegroundColor Yellow
            
            $response = Read-Host "   Kill process on port $port? (y/n)"
            if ($response -eq 'y') {
                # Находим и убиваем процесс
                $proc = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue | Select-Object -First 1
                if ($proc) {
                    Stop-Process -Id $proc.OwningProcess -Force
                    Write-Host "   ✅ Process killed" -ForegroundColor Green
                    Start-Sleep -Seconds 1
                }
            }
        } else {
            Write-Host "   ✅ Port $port available" -ForegroundColor Green
        }
    }
    catch {
        Write-Host "   ✅ Port $port available" -ForegroundColor Green
    }
}

Write-Host "`n🚀 Starting backend instances...`n" -ForegroundColor Yellow

# Запускаем 3 instance в разных окнах PowerShell
Write-Host "Opening 3 PowerShell windows for backend instances..." -ForegroundColor Cyan

# Instance 1 (port 3000)
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backendDir'; `$env:PORT=3000; Write-Host '🚀 Backend Instance 1 - Port 3000' -ForegroundColor Green; node $entryPoint"
Start-Sleep -Seconds 2

# Instance 2 (port 3001)
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backendDir'; `$env:PORT=3001; Write-Host '🚀 Backend Instance 2 - Port 3001' -ForegroundColor Yellow; node $entryPoint"
Start-Sleep -Seconds 2

# Instance 3 (port 3002)
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backendDir'; `$env:PORT=3002; Write-Host '🚀 Backend Instance 3 - Port 3002' -ForegroundColor Magenta; node $entryPoint"

Write-Host "`n⏳ Waiting for backends to initialize (10 seconds)..." -ForegroundColor Cyan
Start-Sleep -Seconds 10

# Проверяем health всех instances
Write-Host "`n💚 Checking health of all instances...`n" -ForegroundColor Yellow

foreach ($port in $ports) {
    try {
        $response = Invoke-WebRequest "http://localhost:$port/health" -UseBasicParsing -TimeoutSec 5
        if ($response.StatusCode -eq 200) {
            Write-Host "   ✅ Instance :$port is healthy" -ForegroundColor Green
        }
    }
    catch {
        Write-Host "   ❌ Instance :$port not responding" -ForegroundColor Red
    }
}

# Summary
Write-Host "`n╔════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║   3 Backend Instances Started                      ║" -ForegroundColor Green
Write-Host "╚════════════════════════════════════════════════════╝`n" -ForegroundColor Green

Write-Host "📍 Backend Instances:" -ForegroundColor Cyan
Write-Host "   - Instance 1: http://localhost:3000" -ForegroundColor White
Write-Host "   - Instance 2: http://localhost:3001" -ForegroundColor White
Write-Host "   - Instance 3: http://localhost:3002" -ForegroundColor White

Write-Host "`n💡 Next steps:" -ForegroundColor Cyan
Write-Host "   1. Verify all instances are healthy" -ForegroundColor White
Write-Host "   2. Setup Nginx load balancer in WSL2" -ForegroundColor White
Write-Host "   3. Access via Nginx: https://localhost" -ForegroundColor White

Write-Host "`n⚠️  To stop all instances: Close the 3 PowerShell windows`n" -ForegroundColor Yellow

