# ═══════════════════════════════════════════════════════════════════════════════
# USSR X - БЫСТРЫЙ СТАРТ (запусти этот файл!)
# ═══════════════════════════════════════════════════════════════════════════════

Write-Host ""
Write-Host "🚩 USSR X - Быстрый старт" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host ""

# Переход в корневую директорию проекта
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectRoot = Split-Path -Parent $scriptDir
Set-Location $projectRoot

Write-Host "📁 Директория проекта: $projectRoot" -ForegroundColor Cyan
Write-Host ""

# Запуск автоматического скрипта
Write-Host "🚀 Запуск автоматического скрипта..." -ForegroundColor Yellow
Write-Host ""

& "$scriptDir\start-all.ps1"

