# ═══════════════════════════════════════════════════════════════════════════════
# USSR X - Запуск Backend
# ═══════════════════════════════════════════════════════════════════════════════

Write-Host "🚀 USSR X - Запуск Backend" -ForegroundColor Green
Write-Host ""

# Переход в директорию backend
$backendDir = Join-Path $PSScriptRoot "..\backend"
Set-Location $backendDir

Write-Host "📁 Директория: $backendDir" -ForegroundColor Cyan
Write-Host ""

# Проверка package.json
if (-not (Test-Path "package.json")) {
    Write-Host "❌ Ошибка: package.json не найден!" -ForegroundColor Red
    Write-Host "   Убедись что ты в правильной директории" -ForegroundColor Yellow
    exit 1
}

# Установка переменной окружения
$env:NODE_ENV = "development"
Write-Host "✅ NODE_ENV установлен: $env:NODE_ENV" -ForegroundColor Green
Write-Host ""

# Проверка зависимостей
if (-not (Test-Path "node_modules")) {
    Write-Host "⚠️ node_modules не найден, устанавливаю зависимости..." -ForegroundColor Yellow
    npm install
    Write-Host ""
}

# Запуск Backend
Write-Host "🚀 Запуск Backend (npm run dev)..." -ForegroundColor Cyan
Write-Host "   Порт: 3000" -ForegroundColor Gray
Write-Host "   URL: http://localhost:3000" -ForegroundColor Gray
Write-Host ""

npm run dev

