# ═══════════════════════════════════════════════════════════════════════════════
# USSR X - Полная установка и настройка проекта
# PowerShell скрипт для Windows
# ═══════════════════════════════════════════════════════════════════════════════

Write-Host "🚩 USSR X - Полная установка проекта" -ForegroundColor Green
Write-Host ""

# Проверка Docker
Write-Host "📦 Проверка Docker..." -ForegroundColor Cyan
try {
    $dockerVersion = docker --version
    Write-Host "✅ Docker установлен: $dockerVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker не установлен! Установи Docker Desktop: https://www.docker.com/products/docker-desktop" -ForegroundColor Red
    exit 1
}

# Проверка Node.js
Write-Host "📦 Проверка Node.js..." -ForegroundColor Cyan
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js установлен: $nodeVersion" -ForegroundColor Green
    
    $nodeMajor = [int]($nodeVersion -replace 'v(\d+)\..*', '$1')
    if ($nodeMajor -lt 20) {
        Write-Host "⚠️ Требуется Node.js >= 20. Текущая версия: $nodeVersion" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Node.js не установлен! Установи Node.js 20+: https://nodejs.org/" -ForegroundColor Red
    exit 1
}

# Проверка PostgreSQL клиента (опционально)
Write-Host "📦 Проверка PostgreSQL клиента..." -ForegroundColor Cyan
try {
    $psqlVersion = psql --version
    Write-Host "✅ PostgreSQL клиент установлен: $psqlVersion" -ForegroundColor Green
} catch {
    Write-Host "⚠️ PostgreSQL клиент не найден. Миграции можно применить через Docker" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🔧 Настройка проекта..." -ForegroundColor Cyan

# Создание .env файлов если их нет
if (-not (Test-Path "backend\.env")) {
    Write-Host "📝 Создание backend\.env из примера..." -ForegroundColor Yellow
    if (Test-Path "backend\.env.example") {
        Copy-Item "backend\.env.example" "backend\.env"
        Write-Host "✅ Файл backend\.env создан. Отредактируй его перед запуском!" -ForegroundColor Green
    } else {
        Write-Host "⚠️ Файл backend\.env.example не найден" -ForegroundColor Yellow
    }
}

# Установка зависимостей Backend
Write-Host ""
Write-Host "📦 Установка зависимостей Backend..." -ForegroundColor Cyan
Set-Location backend
if (Test-Path "node_modules") {
    Write-Host "⚠️ node_modules уже существует. Пропускаю установку..." -ForegroundColor Yellow
    Write-Host "   Для переустановки удали папку node_modules и запусти скрипт снова" -ForegroundColor Gray
} else {
    Write-Host "⏳ Устанавливаю зависимости (это может занять несколько минут)..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Backend зависимости установлены" -ForegroundColor Green
    } else {
        Write-Host "❌ Ошибка установки зависимостей Backend" -ForegroundColor Red
        Set-Location ..
        exit 1
    }
}

# Установка дополнительных зависимостей для Premium фич
Write-Host ""
Write-Host "📦 Установка Premium зависимостей..." -ForegroundColor Cyan
Write-Host "⏳ Устанавливаю: openai, speakeasy, qrcode, stripe..." -ForegroundColor Yellow
npm install openai speakeasy qrcode stripe
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Premium зависимости установлены" -ForegroundColor Green
} else {
    Write-Host "⚠️ Некоторые Premium зависимости не установились (можно установить позже)" -ForegroundColor Yellow
}

Set-Location ..

# Установка зависимостей Frontend
Write-Host ""
Write-Host "📦 Установка зависимостей Frontend..." -ForegroundColor Cyan
if (Test-Path "node_modules") {
    Write-Host "⚠️ node_modules уже существует. Пропускаю установку..." -ForegroundColor Yellow
} else {
    Write-Host "⏳ Устанавливаю зависимости (это может занять несколько минут)..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Frontend зависимости установлены" -ForegroundColor Green
    } else {
        Write-Host "❌ Ошибка установки зависимостей Frontend" -ForegroundColor Red
        exit 1
    }
}

# Установка i18n зависимостей (если еще не установлены)
Write-Host ""
Write-Host "📦 Проверка i18n зависимостей..." -ForegroundColor Cyan
$i18nInstalled = $false
if (Test-Path "node_modules\i18next") {
    Write-Host "✅ i18n зависимости уже установлены" -ForegroundColor Green
    $i18nInstalled = $true
} else {
    Write-Host "⏳ Устанавливаю: i18next, react-i18next, i18next-browser-languagedetector..." -ForegroundColor Yellow
    npm install i18next react-i18next i18next-browser-languagedetector
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ i18n зависимости установлены" -ForegroundColor Green
        $i18nInstalled = $true
    } else {
        Write-Host "⚠️ i18n зависимости не установились (можно установить позже)" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "✅ Установка завершена!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Следующие шаги:" -ForegroundColor Cyan
Write-Host "  1. Отредактируй backend\.env с правильными настройками" -ForegroundColor White
Write-Host "  2. Запусти: .\scripts\start-docker.ps1" -ForegroundColor White
Write-Host "  3. Запусти: .\scripts\migrate.ps1" -ForegroundColor White
Write-Host "  4. Запусти: .\scripts\start.ps1" -ForegroundColor White
Write-Host ""

