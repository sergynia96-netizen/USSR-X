# ═══════════════════════════════════════════════════════════════════════════════
# USSR X - Полная установка и запуск (все в одном)
# ═══════════════════════════════════════════════════════════════════════════════

Write-Host "🚩 USSR X - Полная установка и запуск" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host ""

# Шаг 1: Установка зависимостей
Write-Host "📦 ШАГ 1: Установка зависимостей" -ForegroundColor Cyan
Write-Host "───────────────────────────────────────────────────────────────────" -ForegroundColor Gray
& ".\scripts\setup.ps1"

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "❌ Ошибка на этапе установки зависимостей" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host ""

# Шаг 2: Запуск Docker
Write-Host "🐳 ШАГ 2: Запуск Docker сервисов" -ForegroundColor Cyan
Write-Host "───────────────────────────────────────────────────────────────────" -ForegroundColor Gray
& ".\scripts\start-docker.ps1"

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "❌ Ошибка на этапе запуска Docker" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host ""

# Шаг 3: Применение миграций
Write-Host "📊 ШАГ 3: Применение миграций базы данных" -ForegroundColor Cyan
Write-Host "───────────────────────────────────────────────────────────────────" -ForegroundColor Gray
& ".\scripts\migrate.ps1"

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "⚠️ Некоторые миграции не применились (это нормально если они уже применены)" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host ""

# Шаг 4: Запуск приложения
Write-Host "🚀 ШАГ 4: Запуск Backend и Frontend" -ForegroundColor Cyan
Write-Host "───────────────────────────────────────────────────────────────────" -ForegroundColor Gray
Write-Host ""
Write-Host "⚠️ ВАЖНО: Backend и Frontend запустятся в отдельных окнах PowerShell" -ForegroundColor Yellow
Write-Host "   Закрой их для остановки приложения" -ForegroundColor Yellow
Write-Host ""
$response = Read-Host "Продолжить запуск? (y/n)"
if ($response -eq "y" -or $response -eq "Y") {
    & ".\scripts\start.ps1"
} else {
    Write-Host ""
    Write-Host "✅ Установка завершена! Запусти позже: .\scripts\start.ps1" -ForegroundColor Green
}

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host ""
Write-Host "🎉 USSR X готов к использованию!" -ForegroundColor Green
Write-Host ""

