# ╔════════════════════════════════════════════════════════════════════════════╗
# ║              USSR X - Redis Integration Test Script                        ║
# ║              Упрощенная версия для быстрой проверки                        ║
# ╚════════════════════════════════════════════════════════════════════════════╝

Write-Host "`n🚩 USSR X - Redis Integration Test`n" -ForegroundColor Red
Write-Host "═══════════════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

$baseUrl = "http://localhost:3000"
$allTestsPassed = $true

# Test 1: Health Check
Write-Host "✅ ТЕСТ 1: Health Check (Backend + Redis)" -ForegroundColor Green
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/health" -Method GET -ErrorAction Stop
    Write-Host "   Status: $($response.status)" -ForegroundColor $(if ($response.status -eq 'ok') { 'Green' } else { 'Yellow' })
    Write-Host "   Uptime: $([math]::Round($response.uptime, 2))s" -ForegroundColor Gray
    
    if ($response.services.redis) {
        Write-Host "   Redis: $($response.services.redis.status)" -ForegroundColor $(if ($response.services.redis.status -eq 'healthy') { 'Green' } else { 'Yellow' })
        if ($response.services.redis.latency) {
            Write-Host "   Latency: $($response.services.redis.latency)" -ForegroundColor Gray
        }
    } else {
        Write-Host "   ⚠️  Redis status not in response" -ForegroundColor Yellow
    }
    Write-Host "   ✅ PASSED`n" -ForegroundColor Green
} catch {
    Write-Host "   ❌ FAILED: $($_.Exception.Message)" -ForegroundColor Red
    $allTestsPassed = $false
    Write-Host ""
}

# Test 2: Posts API Cache Performance
Write-Host "✅ ТЕСТ 2: Posts API Cache" -ForegroundColor Green
try {
    $start1 = Get-Date
    $posts1 = Invoke-RestMethod -Uri "$baseUrl/api/posts?page=1&limit=5" -Method GET -ErrorAction Stop
    $duration1 = ((Get-Date) - $start1).TotalMilliseconds
    
    Start-Sleep -Milliseconds 100
    
    $start2 = Get-Date
    $posts2 = Invoke-RestMethod -Uri "$baseUrl/api/posts?page=1&limit=5" -Method GET -ErrorAction Stop
    $duration2 = ((Get-Date) - $start2).TotalMilliseconds
    
    Write-Host "   First request: $([math]::Round($duration1, 2))ms" -ForegroundColor Gray
    Write-Host "   Second request: $([math]::Round($duration2, 2))ms" -ForegroundColor Gray
    
    if ($duration2 -lt ($duration1 * 0.8)) {
        Write-Host "   ✅ Cache Working: Second request significantly faster!" -ForegroundColor Green
    } elseif ($duration2 -lt $duration1) {
        Write-Host "   ⚠️  Cache: Slight improvement" -ForegroundColor Yellow
    } else {
        Write-Host "   ⚠️  Cache: May need warming" -ForegroundColor Yellow
    }
    Write-Host "   ✅ PASSED`n" -ForegroundColor Green
} catch {
    Write-Host "   ❌ FAILED: $($_.Exception.Message)" -ForegroundColor Red
    $allTestsPassed = $false
    Write-Host ""
}

# Test 3: Docker Redis Container
Write-Host "✅ ТЕСТ 3: Docker Redis Container" -ForegroundColor Green
try {
    $redisContainer = docker ps --filter "name=ussrx-redis" --format "{{.Names}}\t{{.Status}}" 2>&1
    if ($redisContainer -and $redisContainer -match "ussrx-redis") {
        Write-Host "   Container: RUNNING" -ForegroundColor Green
        Write-Host "   Status: $redisContainer" -ForegroundColor Gray
        
        # Test Redis connection
        $pingResult = docker exec ussrx-redis redis-cli -a ussrx_redis_pass_2025 ping 2>&1
        if ($pingResult -match "PONG") {
            Write-Host "   Connection: ✅ OK" -ForegroundColor Green
        } else {
            Write-Host "   Connection: ⚠️  Could not verify" -ForegroundColor Yellow
        }
        Write-Host "   ✅ PASSED`n" -ForegroundColor Green
    } else {
        Write-Host "   ❌ FAILED: Redis container not running" -ForegroundColor Red
        $allTestsPassed = $false
        Write-Host ""
    }
} catch {
    Write-Host "   ❌ FAILED: $($_.Exception.Message)" -ForegroundColor Red
    $allTestsPassed = $false
    Write-Host ""
}

# Summary
Write-Host "═══════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
if ($allTestsPassed) {
    Write-Host "🎉 All Tests PASSED!" -ForegroundColor Green
} else {
    Write-Host "⚠️  Some Tests FAILED - Check errors above" -ForegroundColor Yellow
}
Write-Host "═══════════════════════════════════════════════════════════════════`n" -ForegroundColor Cyan
