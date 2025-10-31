# ╔════════════════════════════════════════════════════════════════════════════╗
# ║                     USSR X - LIKE API TEST SCRIPT                            ║
# ╚════════════════════════════════════════════════════════════════════════════╝

Write-Host ""
Write-Host "🚩 USSR X - Testing Like API Endpoints" -ForegroundColor Red
Write-Host "═══════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$baseUrl = "http://localhost:3000/api"
$testPostId = "68b2cdb7-3d99-4682-9d3a-adc42ad8fd36"
$userId = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11"

# Тест 1: Лайкнуть пост
Write-Host "1️⃣  POST /api/likes - Лайкнуть пост" -ForegroundColor Yellow
try {
    $body = @{
        target_id = $testPostId
        target_type = "post"
    } | ConvertTo-Json
    
    $response = Invoke-RestMethod -Uri "$baseUrl/likes" -Method POST -Body $body -ContentType "application/json"
    Write-Host "   ✅ Успешно!" -ForegroundColor Green
    Write-Host "   Liked: $($response.liked)" -ForegroundColor White
    Write-Host "   Likes Count: $($response.likes_count)" -ForegroundColor White
    Write-Host ""
} catch {
    Write-Host "   ❌ Ошибка: $_" -ForegroundColor Red
    Write-Host ""
}

Start-Sleep -Seconds 1

# Тест 2: Проверить лайк
Write-Host "2️⃣  GET /api/likes/check - Проверить лайк" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/likes/check?target_ids=$testPostId&target_type=post" -Method GET
    Write-Host "   ✅ Успешно!" -ForegroundColor Green
    Write-Host "   User ID: $($response.user_id)" -ForegroundColor White
    Write-Host "   Results: $($response.results | ConvertTo-Json)" -ForegroundColor White
    Write-Host ""
} catch {
    Write-Host "   ❌ Ошибка: $_" -ForegroundColor Red
    Write-Host ""
}

# Тест 3: Получить лайки поста
Write-Host "3️⃣  GET /api/likes/posts/:postId - Получить лайки поста" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/likes/posts/$testPostId" -Method GET
    Write-Host "   ✅ Успешно!" -ForegroundColor Green
    Write-Host "   Total Likes: $($response.total_likes)" -ForegroundColor White
    Write-Host "   Users Liked: $($response.data.Count)" -ForegroundColor White
    if ($response.data.Count -gt 0) {
        Write-Host "   First User: $($response.data[0].username)" -ForegroundColor White
    }
    Write-Host ""
} catch {
    Write-Host "   ❌ Ошибка: $_" -ForegroundColor Red
    Write-Host ""
}

# Тест 4: Получить лайки пользователя
Write-Host "4️⃣  GET /api/likes/users/:userId - Получить лайки пользователя" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/likes/users/$userId?limit=10" -Method GET
    Write-Host "   ✅ Успешно!" -ForegroundColor Green
    Write-Host "   Total User Likes: $($response.pagination.total)" -ForegroundColor White
    Write-Host "   Items in Response: $($response.data.Count)" -ForegroundColor White
    Write-Host ""
} catch {
    Write-Host "   ❌ Ошибка: $_" -ForegroundColor Red
    Write-Host ""
}

# Тест 5: Статистика лайков
Write-Host "5️⃣  GET /api/likes/stats/:targetId - Статистика лайков" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/likes/stats/$testPostId?target_type=post" -Method GET
    Write-Host "   ✅ Успешно!" -ForegroundColor Green
    Write-Host "   Total Likes: $($response.total_likes)" -ForegroundColor White
    Write-Host "   Recent (24h): $($response.recent_likes_count)" -ForegroundColor White
    Write-Host "   Top Likers: $($response.top_likers.Count)" -ForegroundColor White
    Write-Host ""
} catch {
    Write-Host "   ❌ Ошибка: $_" -ForegroundColor Red
    Write-Host ""
}

# Тест 6: Анлайк (убрать лайк)
Write-Host "6️⃣  POST /api/likes - Анлайкнуть пост" -ForegroundColor Yellow
try {
    $body = @{
        target_id = $testPostId
        target_type = "post"
    } | ConvertTo-Json
    
    $response = Invoke-RestMethod -Uri "$baseUrl/likes" -Method POST -Body $body -ContentType "application/json"
    Write-Host "   ✅ Успешно!" -ForegroundColor Green
    Write-Host "   Liked: $($response.liked)" -ForegroundColor White
    Write-Host "   Likes Count: $($response.likes_count)" -ForegroundColor White
    Write-Host ""
} catch {
    Write-Host "   ❌ Ошибка: $_" -ForegroundColor Red
    Write-Host ""
}

Write-Host "═══════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "✅ Тестирование завершено!" -ForegroundColor Green
Write-Host ""
Write-Host "📚 Доступные endpoints:" -ForegroundColor Cyan
Write-Host "   POST   /api/likes                    - Лайкнуть/анлайкнуть" -ForegroundColor White
Write-Host "   GET    /api/likes/posts/:postId      - Лайки поста" -ForegroundColor White
Write-Host "   GET    /api/likes/users/:userId      - Лайки пользователя" -ForegroundColor White
Write-Host "   GET    /api/likes/check              - Проверить лайки" -ForegroundColor White
Write-Host "   GET    /api/likes/stats/:targetId    - Статистика" -ForegroundColor White
Write-Host ""
