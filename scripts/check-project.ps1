# ═══════════════════════════════════════════════════════════════════════════════
# USSR X - Проверка проекта (все 7 промптов)
# ═══════════════════════════════════════════════════════════════════════════════

Write-Host "🔍 USSR X - Проверка проекта" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host ""

$errors = 0
$warnings = 0

# Проверка структуры директорий
Write-Host "📁 Проверка структуры проекта..." -ForegroundColor Yellow

$requiredDirs = @(
    "backend\src",
    "backend\src\services",
    "backend\src\routes",
    "backend\src\activitypub",
    "backend\migrations",
    "src\features",
    "src\components\ui",
    "src\i18n\locales"
)

foreach ($dir in $requiredDirs) {
    if (Test-Path $dir) {
        Write-Host "  ✅ $dir" -ForegroundColor Green
    } else {
        Write-Host "  ❌ $dir - НЕ НАЙДЕН" -ForegroundColor Red
        $errors++
    }
}

Write-Host ""

# Проверка ключевых файлов Backend
Write-Host "📦 Проверка Backend файлов..." -ForegroundColor Yellow

$backendFiles = @(
    "backend\src\index.js",
    "backend\src\config\environment.js",
    "backend\src\services\auth.js",
    "backend\src\services\posts.js",
    "backend\src\services\likes.js",
    "backend\src\services\comments.js",
    "backend\src\services\media.js",
    "backend\src\services\video.js",
    "backend\src\services\spaces.js",
    "backend\src\services\notifications.js",
    "backend\src\services\search.js",
    "backend\src\services\oauth.js",
    "backend\src\services\admin.js",
    "backend\src\services\ai-moderation.js",
    "backend\src\services\gamification.js",
    "backend\src\services\analytics.js",
    "backend\src\services\2fa.js",
    "backend\src\services\subscriptions.js",
    "backend\src\routes\auth.js",
    "backend\src\routes\posts.js",
    "backend\src\routes\profiles.js",
    "backend\src\activitypub\actor.js",
    "backend\activitypub\delivery.js"
)

foreach ($file in $backendFiles) {
    if (Test-Path $file) {
        Write-Host "  ✅ $(Split-Path $file -Leaf)" -ForegroundColor Green
    } else {
        Write-Host "  ⚠️ $(Split-Path $file -Leaf) - НЕ НАЙДЕН" -ForegroundColor Yellow
        $warnings++
    }
}

Write-Host ""

# Проверка Frontend файлов
Write-Host "🎨 Проверка Frontend файлов..." -ForegroundColor Yellow

$frontendFiles = @(
    "src\App.tsx",
    "src\main.tsx",
    "src\store\authStore.ts",
    "src\lib\api\auth-client.ts",
    "src\features\auth\components\LoginForm.tsx",
    "src\features\auth\components\RegisterForm.tsx",
    "src\features\profile\components\ProfilePage.tsx",
    "src\features\posts\components\PostCard.tsx",
    "src\features\posts\components\CreatePostForm.tsx",
    "src\features\feed\components\FeedPage.tsx",
    "src\features\notifications\components\NotificationBell.tsx",
    "src\features\admin\components\AdminDashboard.tsx",
    "src\i18n\config.ts",
    "src\i18n\locales\ru.json",
    "src\i18n\locales\en.json"
)

foreach ($file in $frontendFiles) {
    if (Test-Path $file) {
        Write-Host "  ✅ $(Split-Path $file -Leaf)" -ForegroundColor Green
    } else {
        Write-Host "  ⚠️ $(Split-Path $file -Leaf) - НЕ НАЙДЕН" -ForegroundColor Yellow
        $warnings++
    }
}

Write-Host ""

# Проверка миграций
Write-Host "📊 Проверка миграций..." -ForegroundColor Yellow

$migrations = @(
    "002_add_activitypub_support.sql",
    "003_add_activity_handlers.sql",
    "006_notifications.sql",
    "007_add_oauth_fields.sql",
    "010_ai_moderation.sql",
    "011_gamification.sql",
    "012_2fa_fields.sql",
    "013_premium_fields.sql",
    "014_performance_indexes.sql"
)

foreach ($migration in $migrations) {
    $filePath = "backend\migrations\$migration"
    if (Test-Path $filePath) {
        Write-Host "  ✅ $migration" -ForegroundColor Green
    } else {
        Write-Host "  ⚠️ $migration - НЕ НАЙДЕН" -ForegroundColor Yellow
        $warnings++
    }
}

Write-Host ""

# Проверка зависимостей
Write-Host "📦 Проверка зависимостей..." -ForegroundColor Yellow

if (Test-Path "backend\node_modules") {
    Write-Host "  ✅ Backend зависимости установлены" -ForegroundColor Green
} else {
    Write-Host "  ⚠️ Backend зависимости НЕ установлены (запусти: .\scripts\setup.ps1)" -ForegroundColor Yellow
    $warnings++
}

if (Test-Path "node_modules") {
    Write-Host "  ✅ Frontend зависимости установлены" -ForegroundColor Green
} else {
    Write-Host "  ⚠️ Frontend зависимости НЕ установлены (запусти: .\scripts\setup.ps1)" -ForegroundColor Yellow
    $warnings++
}

Write-Host ""

# Проверка Docker
Write-Host "🐳 Проверка Docker сервисов..." -ForegroundColor Yellow

$containers = docker ps --filter "name=ussrx" --format "{{.Names}}" 2>&1
if ($LASTEXITCODE -eq 0 -and $containers) {
    Write-Host "  ✅ Docker контейнеры запущены:" -ForegroundColor Green
    $containers | ForEach-Object { Write-Host "    • $_" -ForegroundColor Gray }
} else {
    Write-Host "  ⚠️ Docker контейнеры НЕ запущены (запусти: .\scripts\start-docker.ps1)" -ForegroundColor Yellow
    $warnings++
}

Write-Host ""

# Итоговый отчет
Write-Host "═══════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host ""
Write-Host "📊 Итоговый отчет:" -ForegroundColor Cyan
Write-Host "  ❌ Ошибок: $errors" -ForegroundColor $(if ($errors -eq 0) { "Green" } else { "Red" })
Write-Host "  ⚠️ Предупреждений: $warnings" -ForegroundColor $(if ($warnings -eq 0) { "Green" } else { "Yellow" })
Write-Host ""

if ($errors -eq 0 -and $warnings -eq 0) {
    Write-Host "✅ Проект полностью готов!" -ForegroundColor Green
} elseif ($errors -eq 0) {
    Write-Host "⚠️ Проект готов, но есть предупреждения (можно игнорировать)" -ForegroundColor Yellow
} else {
    Write-Host "❌ Обнаружены критические ошибки!" -ForegroundColor Red
}

Write-Host ""

