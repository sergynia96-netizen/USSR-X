# ═══════════════════════════════════════════════════════════════════════════════
# USSR X - СПРАВОЧНИК команд для запуска проекта
# ═══════════════════════════════════════════════════════════════════════════════
# ВНИМАНИЕ: Этот файл только для справки! Не запускай его напрямую!
# Используй: .\scripts\start-all.ps1 или .\scripts\start.ps1
# ═══════════════════════════════════════════════════════════════════════════════

Write-Host "🚩 USSR X - СПРАВОЧНИК команд для запуска" -ForegroundColor Green
Write-Host "⚠️ ВНИМАНИЕ: Этот файл только для справки!" -ForegroundColor Yellow
Write-Host "   Для запуска используй: .\scripts\start-all.ps1" -ForegroundColor Yellow
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host ""

# Шаг 1: Переход в директорию проекта
Write-Host "📁 ШАГ 1: Переход в директорию проекта" -ForegroundColor Cyan
Write-Host "cd 'd:\USSR X'" -ForegroundColor Yellow
Write-Host ""

# Шаг 2: Запуск Docker сервисов
Write-Host "🐳 ШАГ 2: Запуск Docker сервисов" -ForegroundColor Cyan
Write-Host ".\scripts\start-docker.ps1" -ForegroundColor Yellow
Write-Host ""
Write-Host "   Или вручную:" -ForegroundColor Gray
Write-Host "   cd backend" -ForegroundColor Gray
Write-Host "   docker-compose up -d" -ForegroundColor Gray
Write-Host "   cd .." -ForegroundColor Gray
Write-Host ""

# Шаг 3: Ожидание готовности Docker сервисов
Write-Host "⏳ ШАГ 3: Ожидание готовности Docker (30 секунд)" -ForegroundColor Cyan
Write-Host "Start-Sleep -Seconds 30" -ForegroundColor Yellow
Write-Host ""

# Шаг 4: Проверка Docker сервисов
Write-Host "🔍 ШАГ 4: Проверка Docker сервисов" -ForegroundColor Cyan
Write-Host "docker ps" -ForegroundColor Yellow
Write-Host ""

# Шаг 5: Запуск Backend (в отдельном окне PowerShell)
Write-Host "📦 ШАГ 5: Запуск Backend (в отдельном окне PowerShell)" -ForegroundColor Cyan
Write-Host "Start-Process powershell -ArgumentList '-NoExit', '-Command', \"cd 'd:\USSR X\backend'; `$env:NODE_ENV='development'; npm run dev\"" -ForegroundColor Yellow
Write-Host ""
Write-Host "   Или вручную в новом окне PowerShell:" -ForegroundColor Gray
Write-Host "   cd 'd:\USSR X\backend'" -ForegroundColor Gray
Write-Host "   `$env:NODE_ENV='development'" -ForegroundColor Gray
Write-Host "   npm run dev" -ForegroundColor Gray
Write-Host ""

# Шаг 6: Ожидание запуска Backend
Write-Host "⏳ ШАГ 6: Ожидание запуска Backend (10 секунд)" -ForegroundColor Cyan
Write-Host "Start-Sleep -Seconds 10" -ForegroundColor Yellow
Write-Host ""

# Шаг 7: Проверка Backend
Write-Host "🔍 ШАГ 7: Проверка Backend" -ForegroundColor Cyan
Write-Host "Invoke-WebRequest -Uri 'http://localhost:3000/health' -Method GET" -ForegroundColor Yellow
Write-Host ""

# Шаг 8: Запуск Frontend (в отдельном окне PowerShell)
Write-Host "📦 ШАГ 8: Запуск Frontend (в отдельном окне PowerShell)" -ForegroundColor Cyan
Write-Host "Start-Process powershell -ArgumentList '-NoExit', '-Command', \"cd 'd:\USSR X'; npm run dev\"" -ForegroundColor Yellow
Write-Host ""
Write-Host "   Или вручную в новом окне PowerShell:" -ForegroundColor Gray
Write-Host "   cd 'd:\USSR X'" -ForegroundColor Gray
Write-Host "   npm run dev" -ForegroundColor Gray
Write-Host ""

# Шаг 9: Итоговая информация
Write-Host "✅ ШАГ 9: Проект запущен!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Доступные сервисы:" -ForegroundColor Cyan
Write-Host "  🌐 Frontend: http://localhost:5173" -ForegroundColor White
Write-Host "  🔧 Backend API: http://localhost:3000" -ForegroundColor White
Write-Host "  ❤️ Health Check: http://localhost:3000/health" -ForegroundColor White
Write-Host "  📊 Metrics: http://localhost:3000/metrics" -ForegroundColor White
Write-Host ""
Write-Host "💡 Для остановки:" -ForegroundColor Yellow
Write-Host "  • Закрой окна PowerShell с Backend и Frontend" -ForegroundColor Gray
Write-Host "  • Или нажми Ctrl+C в каждом окне" -ForegroundColor Gray
Write-Host "  • Docker: .\scripts\stop.ps1" -ForegroundColor Gray
Write-Host ""

