# ═══════════════════════════════════════════════════════════════════════════════
# USSR X - Остановка проекта
# ═══════════════════════════════════════════════════════════════════════════════

Write-Host "🛑 Остановка USSR X..." -ForegroundColor Yellow
Write-Host ""

# Остановка Docker
Write-Host "🐳 Остановка Docker сервисов..." -ForegroundColor Cyan
Set-Location backend
docker-compose down
Set-Location ..

Write-Host ""
Write-Host "✅ Проект остановлен!" -ForegroundColor Green
Write-Host ""
Write-Host "💡 Примечание: Backend и Frontend процессы нужно остановить вручную" -ForegroundColor Yellow
Write-Host "   (закрой окна PowerShell где они запущены)" -ForegroundColor Yellow
Write-Host ""

