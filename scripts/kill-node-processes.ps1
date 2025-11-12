# ═══════════════════════════════════════════════════════════════════════════════
# USSR X - Остановка всех процессов Node.js
# ═══════════════════════════════════════════════════════════════════════════════

Write-Host "🔍 Поиск процессов Node.js..." -ForegroundColor Cyan
Write-Host ""

$nodeProcesses = Get-Process -Name node -ErrorAction SilentlyContinue

if ($nodeProcesses) {
    Write-Host "✅ Найдено процессов Node.js: $($nodeProcesses.Count)" -ForegroundColor Yellow
    Write-Host ""
    
    # Показываем список процессов
    $nodeProcesses | Select-Object Id, ProcessName, @{Name="Path";Expression={$_.Path}} | Format-Table -AutoSize
    Write-Host ""
    
    Write-Host "⚠️ Остановить ВСЕ процессы Node.js? (y/n)" -ForegroundColor Yellow
    $response = Read-Host
    
    if ($response -eq "y" -or $response -eq "Y") {
        Write-Host ""
        Write-Host "🛑 Остановка процессов..." -ForegroundColor Yellow
        
        foreach ($process in $nodeProcesses) {
            try {
                Write-Host "   Остановка PID $($process.Id)..." -ForegroundColor Gray
                Stop-Process -Id $process.Id -Force -ErrorAction Stop
            } catch {
                Write-Host "   ⚠️ Не удалось остановить PID $($process.Id): $_" -ForegroundColor Yellow
            }
        }
        
        Write-Host ""
        Write-Host "✅ Процессы остановлены!" -ForegroundColor Green
        
        # Проверка что порт 3000 свободен
        Start-Sleep -Seconds 2
        Write-Host ""
        Write-Host "🔍 Проверка порта 3000..." -ForegroundColor Cyan
        $portCheck = netstat -ano | findstr ":3000" | findstr "LISTENING"
        if (-not $portCheck) {
            Write-Host "✅ Порт 3000 свободен!" -ForegroundColor Green
        } else {
            Write-Host "⚠️ Порт 3000 все еще занят" -ForegroundColor Yellow
            Write-Host $portCheck
        }
    } else {
        Write-Host "❌ Отменено" -ForegroundColor Red
    }
} else {
    Write-Host "✅ Процессы Node.js не найдены" -ForegroundColor Green
}

Write-Host ""

