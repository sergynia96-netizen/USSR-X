# ═══════════════════════════════════════════════════════════════════════════════
# USSR X - Проверка интеграции всех 7 промптов
# ═══════════════════════════════════════════════════════════════════════════════

Write-Host "🔍 USSR X - Проверка интеграции всех промптов" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host ""

$allGood = $true

# Проверка Промпт 1: ActivityPub
Write-Host "📋 Промпт 1: ActivityPub Infrastructure" -ForegroundColor Yellow
$prompt1Files = @(
    "backend\src\activitypub\actor.js",
    "backend\src\activitypub\webfinger.js",
    "backend\src\activitypub\http-signature.js",
    "backend\src\activitypub\delivery.js",
    "backend\src\routes\activitypub.js",
    "backend\migrations\002_add_activitypub_support.sql"
)
$prompt1Ok = $true
foreach ($file in $prompt1Files) {
    if (-not (Test-Path $file)) {
        Write-Host "  ❌ Отсутствует: $(Split-Path $file -Leaf)" -ForegroundColor Red
        $prompt1Ok = $false
        $allGood = $false
    }
}
if ($prompt1Ok) {
    Write-Host "  ✅ Все файлы на месте" -ForegroundColor Green
}
Write-Host ""

# Проверка Промпт 2: Auth & Profiles
Write-Host "📋 Промпт 2: Authentication & Profiles" -ForegroundColor Yellow
$prompt2Files = @(
    "backend\src\services\auth.js",
    "backend\src\routes\auth.js",
    "src\store\authStore.ts",
    "src\features\auth\components\LoginForm.tsx",
    "src\features\profile\components\ProfilePage.tsx"
)
$prompt2Ok = $true
foreach ($file in $prompt2Files) {
    if (-not (Test-Path $file)) {
        Write-Host "  ❌ Отсутствует: $(Split-Path $file -Leaf)" -ForegroundColor Red
        $prompt2Ok = $false
        $allGood = $false
    }
}
if ($prompt2Ok) {
    Write-Host "  ✅ Все файлы на месте" -ForegroundColor Green
}
Write-Host ""

# Проверка Промпт 3: Posts & Interactions
Write-Host "📋 Промпт 3: Posts & Interactions" -ForegroundColor Yellow
$prompt3Files = @(
    "backend\src\services\posts.js",
    "backend\src\services\likes.js",
    "backend\src\routes\posts.js",
    "src\features\posts\components\PostCard.tsx",
    "src\features\feed\components\FeedPage.tsx"
)
$prompt3Ok = $true
foreach ($file in $prompt3Files) {
    if (-not (Test-Path $file)) {
        Write-Host "  ❌ Отсутствует: $(Split-Path $file -Leaf)" -ForegroundColor Red
        $prompt3Ok = $false
        $allGood = $false
    }
}
if ($prompt3Ok) {
    Write-Host "  ✅ Все файлы на месте" -ForegroundColor Green
}
Write-Host ""

# Проверка Промпт 4: Comments & Media
Write-Host "📋 Промпт 4: Comments & Media" -ForegroundColor Yellow
$prompt4Files = @(
    "backend\src\services\comments.js",
    "backend\src\services\media.js",
    "backend\src\routes\comments.js",
    "backend\src\routes\media.js",
    "src\features\posts\components\CommentsList.tsx"
)
$prompt4Ok = $true
foreach ($file in $prompt4Files) {
    if (-not (Test-Path $file)) {
        Write-Host "  ❌ Отсутствует: $(Split-Path $file -Leaf)" -ForegroundColor Red
        $prompt4Ok = $false
        $allGood = $false
    }
}
if ($prompt4Ok) {
    Write-Host "  ✅ Все файлы на месте" -ForegroundColor Green
}
Write-Host ""

# Проверка Промпт 5: Spaces & Notifications
Write-Host "📋 Промпт 5: Spaces & Notifications" -ForegroundColor Yellow
$prompt5Files = @(
    "backend\src\services\spaces.js",
    "backend\src\services\notifications.js",
    "backend\src\services\search.js",
    "backend\src\routes\spaces.js",
    "backend\src\routes\notifications.js",
    "backend\migrations\006_notifications.sql",
    "src\features\notifications\components\NotificationBell.tsx"
)
$prompt5Ok = $true
foreach ($file in $prompt5Files) {
    if (-not (Test-Path $file)) {
        Write-Host "  ❌ Отсутствует: $(Split-Path $file -Leaf)" -ForegroundColor Red
        $prompt5Ok = $false
        $allGood = $false
    }
}
if ($prompt5Ok) {
    Write-Host "  ✅ Все файлы на месте" -ForegroundColor Green
}
Write-Host ""

# Проверка Промпт 6: Production Ready
Write-Host "📋 Промпт 6: Production Ready" -ForegroundColor Yellow
$prompt6Files = @(
    "backend\src\services\video.js",
    "backend\src\services\oauth.js",
    "backend\src\services\admin.js",
    "backend\src\routes\oauth.js",
    "backend\src\routes\admin.js",
    "docker-compose.prod.yml",
    "backend\Dockerfile.prod",
    "nginx\nginx.conf",
    "public\service-worker.js",
    "public\manifest.json"
)
$prompt6Ok = $true
foreach ($file in $prompt6Files) {
    if (-not (Test-Path $file)) {
        Write-Host "  ⚠️ Отсутствует: $(Split-Path $file -Leaf)" -ForegroundColor Yellow
        $prompt6Ok = $false
    }
}
if ($prompt6Ok) {
    Write-Host "  ✅ Все файлы на месте" -ForegroundColor Green
}
Write-Host ""

# Проверка Промпт 7: Premium Features
Write-Host "📋 Промпт 7: Premium Features" -ForegroundColor Yellow
$prompt7Files = @(
    "backend\src\services\ai-moderation.js",
    "backend\src\services\gamification.js",
    "backend\src\services\analytics.js",
    "backend\src\services\2fa.js",
    "backend\src\services\subscriptions.js",
    "backend\src\routes\gamification.js",
    "backend\src\routes\2fa.js",
    "backend\src\routes\subscriptions.js",
    "backend\src\routes\mobile.js",
    "src\i18n\config.ts",
    "src\features\admin\components\AdminDashboard.tsx"
)
$prompt7Ok = $true
foreach ($file in $prompt7Files) {
    if (-not (Test-Path $file)) {
        Write-Host "  ❌ Отсутствует: $(Split-Path $file -Leaf)" -ForegroundColor Red
        $prompt7Ok = $false
        $allGood = $false
    }
}
if ($prompt7Ok) {
    Write-Host "  ✅ Все файлы на месте" -ForegroundColor Green
}
Write-Host ""

# Проверка интеграции routes
Write-Host "📋 Проверка интеграции Routes..." -ForegroundColor Yellow
$routesFile = "backend\src\routes\index.js"
if (Test-Path $routesFile) {
    $routesContent = Get-Content $routesFile -Raw
    $requiredRoutes = @(
        "gamificationRouter",
        "twoFARouter",
        "subscriptionsRouter",
        "mobileRouter",
        "oauthRouter",
        "adminRouter"
    )
    $routesOk = $true
    foreach ($route in $requiredRoutes) {
        if ($routesContent -notmatch $route) {
            Write-Host "  ❌ Route не зарегистрирован: $route" -ForegroundColor Red
            $routesOk = $false
            $allGood = $false
        }
    }
    if ($routesOk) {
        Write-Host "  ✅ Все routes зарегистрированы" -ForegroundColor Green
    }
} else {
    Write-Host "  ❌ Файл routes не найден!" -ForegroundColor Red
    $allGood = $false
}
Write-Host ""

# Проверка интеграции gamification в posts
Write-Host "📋 Проверка интеграции Gamification..." -ForegroundColor Yellow
$postsFile = "backend\src\services\posts.js"
if (Test-Path $postsFile) {
    $postsContent = Get-Content $postsFile -Raw
    if ($postsContent -match "checkAchievements|gamification") {
        Write-Host "  ✅ Gamification интегрирован в posts" -ForegroundColor Green
    } else {
        Write-Host "  ⚠️ Gamification не интегрирован в posts" -ForegroundColor Yellow
    }
} else {
    Write-Host "  ❌ Файл posts.js не найден!" -ForegroundColor Red
    $allGood = $false
}
Write-Host ""

# Проверка интеграции AI модерации
Write-Host "📋 Проверка интеграции AI Moderation..." -ForegroundColor Yellow
if (Test-Path $postsFile) {
    $postsContent = Get-Content $postsFile -Raw
    if ($postsContent -match "moderateContent|ai-moderation") {
        Write-Host "  ✅ AI Moderation интегрирован в posts" -ForegroundColor Green
    } else {
        Write-Host "  ⚠️ AI Moderation не интегрирован в posts" -ForegroundColor Yellow
    }
}
Write-Host ""

# Итоговый отчет
Write-Host "═══════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host ""
if ($allGood) {
    Write-Host "✅ ВСЕ 7 ПРОМПТОВ ИНТЕГРИРОВАНЫ!" -ForegroundColor Green
    Write-Host ""
    Write-Host "🚀 Готов к запуску:" -ForegroundColor Cyan
    Write-Host "  .\scripts\full-setup.ps1" -ForegroundColor White
} else {
    Write-Host "⚠️ Обнаружены проблемы интеграции" -ForegroundColor Yellow
    Write-Host "   Проверь отсутствующие файлы выше" -ForegroundColor Yellow
}
Write-Host ""

