# ═══════════════════════════════════════════════════════════════════════════════
# USSR X - Освобождение порта 3000
# ═══════════════════════════════════════════════════════════════════════════════

Write-Host "🔍 Поиск процесса на порту 3000..." -ForegroundColor Cyan
Write-Host ""

# Поиск процесса на порту 3000
$portInfo = netstat -ano | findstr ":3000" | findstr "LISTENING"

if ($portInfo) {
    Write-Host "✅ Найден процесс на порту 3000:" -ForegroundColor Yellow
    Write-Host $portInfo
    Write-Host ""
    
    # Извлечение PID
    $pid = ($portInfo -split '\s+')[-1]
    
    if ($pid) {
        Write-Host "🆔 PID процесса: $pid" -ForegroundColor Cyan
        
        # Получение информации о процессе
        try {
            $process = Get-Process -Id $pid -ErrorAction Stop
            Write-Host "📋 Имя процесса: $($process.ProcessName)" -ForegroundColor Gray
            Write-Host "📁 Путь: $($process.Path)" -ForegroundColor Gray
            Write-Host ""
            
            Write-Host "⚠️ Остановить процесс $pid ($($process.ProcessName))? (y/n)" -ForegroundColor Yellow
            $response = Read-Host
            
            if ($response -eq "y" -or $response -eq "Y") {
                Write-Host ""
                Write-Host "🛑 Остановка процесса..." -ForegroundColor Yellow
                Stop-Process -Id $pid -Force -ErrorAction Stop
                Write-Host "✅ Процесс остановлен!" -ForegroundColor Green
                Write-Host ""
                
                # Проверка что порт освобожден
                Start-Sleep -Seconds 2
                $checkPort = netstat -ano | findstr ":3000" | findstr "LISTENING"
                if (-not $checkPort) {
                    Write-Host "✅ Порт 3000 освобожден!" -ForegroundColor Green
                } else {
                    Write-Host "⚠️ Порт все еще занят, попробуй перезапустить компьютер" -ForegroundColor Yellow
                }
            } else {
                Write-Host "❌ Отменено" -ForegroundColor Red
            }
        } catch {
            Write-Host "❌ Ошибка: $_" -ForegroundColor Red
        }
    } else {
        Write-Host "❌ Не удалось определить PID" -ForegroundColor Red
    }
} else {
    Write-Host "✅ Порт 3000 свободен!" -ForegroundColor Green
}

Write-Host ""

