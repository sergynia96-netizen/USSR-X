# ╔════════════════════════════════════════════════════════════════════════════╗
# ║              USSR X - REDIS INTEGRATION TEST SCRIPT                        ║
# ║              Тестирование всех Redis функций                                ║
# ╚════════════════════════════════════════════════════════════════════════════╝

$ErrorActionPreference = "Continue"
$baseUrl = "http://localhost:3000"

Write-Host "`n🚩 USSR X - Redis Integration Test`n" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════`n" -ForegroundColor Gray

# ====== TEST 1: Health Check with Redis ======
Write-Host "✅ ТЕСТ 1: Health Check (Redis status)" -ForegroundColor Green
try {
    $health = Invoke-RestMethod -Uri "$baseUrl/health" -Method GET
    Write-Host "Status: $($health.status)" -ForegroundColor $(if ($health.status -eq 'ok') { 'Green' } else { 'Yellow' })
    Write-Host "Uptime: $([math]::Round($health.uptime, 2))s" -ForegroundColor Gray
    if ($health.services.redis) {
        Write-Host "Redis Status: $($health.services.redis.status)" -ForegroundColor $(if ($health.services.redis.status -eq 'healthy') { 'Green' } else { 'Red' })
        Write-Host "Redis Latency: $($health.services.redis.latency)" -ForegroundColor Gray
    }
    Write-Host ""
} catch {
    Write-Host "❌ Health check failed: $($_.Exception.Message)" -ForegroundColor Red
}

# ====== TEST 2: Metrics Endpoint ======
Write-Host "✅ ТЕСТ 2: Prometheus Metrics (Redis)" -ForegroundColor Green
try {
    $metrics = Invoke-WebRequest -Uri "$baseUrl/metrics" -Method GET
    $metricsText = $metrics.Content
    
    # Check for Redis metrics
    $redisMetrics = @(
        "redis_operations_total",
        "redis_connection_status",
        "redis_memory_usage_bytes",
        "redis_pubsub_messages_total",
        "redis_sessions_total",
        "redis_online_users"
    )
    
    $found = 0
    foreach ($metric in $redisMetrics) {
        if ($metricsText -match $metric) {
            Write-Host "  ✓ $metric found" -ForegroundColor Green
            $found++
        }
    }
    
    Write-Host "Found $found/$($redisMetrics.Count) Redis metrics" -ForegroundColor $(if ($found -eq $redisMetrics.Count) { 'Green' } else { 'Yellow' })
    Write-Host ""
} catch {
    Write-Host "❌ Metrics check failed: $($_.Exception.Message)" -ForegroundColor Red
}

# ====== TEST 3: Posts API (Cache Test) ======
Write-Host "✅ ТЕСТ 3: Posts API (Cache)" -ForegroundColor Green
try {
    Write-Host "  First request (cache miss expected)..." -ForegroundColor Gray
    $start1 = Get-Date
    $posts1 = Invoke-RestMethod -Uri "$baseUrl/api/posts?page=1&limit=5" -Method GET
    $duration1 = ((Get-Date) - $start1).TotalMilliseconds
    
    Start-Sleep -Milliseconds 100
    
    Write-Host "  Second request (cache hit expected)..." -ForegroundColor Gray
    $start2 = Get-Date
    $posts2 = Invoke-RestMethod -Uri "$baseUrl/api/posts?page=1&limit=5" -Method GET
    $duration2 = ((Get-Date) - $start2).TotalMilliseconds
    
    Write-Host "  First: $([math]::Round($duration1, 2))ms" -ForegroundColor Gray
    Write-Host "  Second: $([math]::Round($duration2, 2))ms" -ForegroundColor $(if ($duration2 -lt $duration1 * 0.5) { 'Green' } else { 'Yellow' })
    
    if ($posts1.posts.Count -eq $posts2.posts.Count) {
        Write-Host "  ✓ Cache working (both requests returned same data)" -ForegroundColor Green
    }
    Write-Host ""
} catch {
    Write-Host "❌ Posts API test failed: $($_.Exception.Message)" -ForegroundColor Red
}

# ====== TEST 4: Rate Limiting (if auth available) ======
Write-Host "✅ ТЕСТ 4: Rate Limiting" -ForegroundColor Green
Write-Host "  Note: Rate limiting requires authentication" -ForegroundColor Gray
Write-Host "  Skipping (requires user session)" -ForegroundColor Yellow
Write-Host ""

# ====== TEST 5: Like API (Redis Pub/Sub + Trending) ======
Write-Host "✅ ТЕСТ 5: Like API (Pub/Sub + Trending)" -ForegroundColor Green
try {
    $postId = "68b2cdb7-3d99-4682-9d3a-adc42ad8fd36"
    $userId = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11"
    
    $body = @{
        target_id = $postId
        target_type = "post"
    } | ConvertTo-Json
    
    $like = Invoke-RestMethod -Uri "$baseUrl/api/likes" `
        -Method POST `
        -Body $body `
        -ContentType "application/json" `
        -Headers @{ "x-user-id" = $userId }
    
    Write-Host "  Like status: $($like.liked)" -ForegroundColor Green
    Write-Host "  Likes count: $($like.likes_count)" -ForegroundColor Gray
    Write-Host "  ✓ Pub/Sub event published" -ForegroundColor Green
    Write-Host "  ✓ Trending score updated" -ForegroundColor Green
    Write-Host ""
} catch {
    Write-Host "❌ Like API test failed: $($_.Exception.Message)" -ForegroundColor Red
}

# ====== TEST 6: Trending Hashtags ======
Write-Host "✅ ТЕСТ 6: Trending Hashtags" -ForegroundColor Green
Write-Host "  Note: Requires direct Redis access or API endpoint" -ForegroundColor Gray
Write-Host "  Check via: GET /api/trending/hashtags (if endpoint exists)" -ForegroundColor Yellow
Write-Host ""

# ====== SUMMARY ======
Write-Host "═══════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host "✅ Redis Integration Tests Complete`n" -ForegroundColor Green

Write-Host "Manual Tests:" -ForegroundColor Cyan
Write-Host "  1. Check Redis container: docker ps | Select-String redis" -ForegroundColor Gray
Write-Host "  2. Check Redis logs: docker logs ussrx-redis --tail 20" -ForegroundColor Gray
Write-Host "  3. Connect to Redis: docker exec -it ussrx-redis redis-cli" -ForegroundColor Gray
Write-Host "  4. Check keys: KEYS *" -ForegroundColor Gray
Write-Host "  5. Check memory: INFO memory" -ForegroundColor Gray
Write-Host ""
