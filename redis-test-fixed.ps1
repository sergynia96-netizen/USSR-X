Write-Host "🚩 USSR X Redis Integration Test" -ForegroundColor Red
Write-Host "=================================" -ForegroundColor Cyan

$baseUrl = "http://localhost:3000"

# Test 1: Health Check
Write-Host "`n1. Testing Health Check..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "$baseUrl/health" -UseBasicParsing -ErrorAction Stop
    if ($response.StatusCode -eq 200) {
        Write-Host "✅ Health Check: PASSED" -ForegroundColor Green
        $healthData = $response.Content | ConvertFrom-Json
        Write-Host "   Backend Status: $($healthData.status)" -ForegroundColor Gray
        Write-Host "   Uptime: $([math]::Round($healthData.uptime, 2))s" -ForegroundColor Gray
        if ($healthData.services.redis) {
            Write-Host "   Redis Status: $($healthData.services.redis.status)" -ForegroundColor $(if ($healthData.services.redis.status -eq 'healthy') { 'Green' } else { 'Yellow' })
            Write-Host "   Redis Latency: $($healthData.services.redis.latency)" -ForegroundColor Gray
        } else {
            Write-Host "   ⚠️  Redis status not available" -ForegroundColor Yellow
        }
    } else {
        Write-Host "❌ Health Check: FAILED (Status: $($response.StatusCode))" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Health Check: ERROR - $($_.Exception.Message)" -ForegroundColor Red
}

# Test 2: Posts API (Cache Test)
Write-Host "`n2. Testing Posts API Cache..." -ForegroundColor Yellow
try {
    $startTime = Get-Date
    $response1 = Invoke-WebRequest -Uri "$baseUrl/api/posts?page=1&limit=5" -UseBasicParsing -ErrorAction Stop
    $time1 = ((Get-Date) - $startTime).TotalMilliseconds
    
    Start-Sleep -Milliseconds 100
    
    $startTime = Get-Date
    $response2 = Invoke-WebRequest -Uri "$baseUrl/api/posts?page=1&limit=5" -UseBasicParsing -ErrorAction Stop
    $time2 = ((Get-Date) - $startTime).TotalMilliseconds
    
    if ($response1.StatusCode -eq 200 -and $response2.StatusCode -eq 200) {
        Write-Host "✅ Posts API: PASSED" -ForegroundColor Green
        Write-Host "   First request: $([math]::Round($time1, 2))ms" -ForegroundColor Gray
        Write-Host "   Second request: $([math]::Round($time2, 2))ms" -ForegroundColor Gray
        if ($time2 -lt ($time1 * 0.8)) {
            Write-Host "   ✅ Cache Working: Second request significantly faster!" -ForegroundColor Green
        } elseif ($time2 -lt $time1) {
            Write-Host "   ⚠️  Cache: Second request slightly faster" -ForegroundColor Yellow
        } else {
            Write-Host "   ⚠️  Cache: Second request not faster (may need warming)" -ForegroundColor Yellow
        }
    } else {
        Write-Host "❌ Posts API: FAILED" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Posts API: ERROR - $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: Metrics
Write-Host "`n3. Testing Metrics..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "$baseUrl/metrics" -UseBasicParsing -ErrorAction Stop
    if ($response.StatusCode -eq 200) {
        $redisMetrics = $response.Content | Select-String "redis" 
        $metricCount = ($redisMetrics | Measure-Object).Count
        if ($metricCount -gt 0) {
            Write-Host "✅ Metrics: PASSED" -ForegroundColor Green
            Write-Host "   Redis metrics found: $metricCount entries" -ForegroundColor Gray
            $redisMetrics | Select-Object -First 5 | ForEach-Object {
                $line = $_.Line.Trim()
                if ($line -notmatch "^#") {
                    Write-Host "   • $line" -ForegroundColor DarkGray
                }
            }
        } else {
            Write-Host "⚠️  Metrics: PARTIAL - No Redis metrics found" -ForegroundColor Yellow
        }
    } else {
        Write-Host "❌ Metrics: FAILED (Status: $($response.StatusCode))" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Metrics: ERROR - $($_.Exception.Message)" -ForegroundColor Red
}

# Test 4: Docker Services
Write-Host "`n4. Testing Docker Services..." -ForegroundColor Yellow
try {
    $containers = docker ps --format "table {{.Names}}\t{{.Status}}" 2>&1 | Select-String "ussrx"
    if ($containers) {
        Write-Host "Docker Services:" -ForegroundColor Gray
        $containers | ForEach-Object { 
            $line = $_.Line.Trim()
            if ($line -match "ussrx-redis") {
                Write-Host "   $line ✅" -ForegroundColor Green
            } else {
                Write-Host "   $line" -ForegroundColor Gray
            }
        }
    }
    
    $redisContainer = docker ps --filter "name=ussrx-redis" --format "{{.Names}}" 2>&1
    if ($redisContainer -and $redisContainer -match "ussrx-redis") {
        Write-Host "✅ Redis Container: RUNNING ($redisContainer)" -ForegroundColor Green
        
        # Check Redis connection from container
        $redisPing = docker exec ussrx-redis redis-cli -a ussrx_redis_pass_2025 ping 2>&1
        if ($redisPing -match "PONG") {
            Write-Host "✅ Redis Connection: OK" -ForegroundColor Green
        } else {
            Write-Host "⚠️  Redis Connection: Could not verify" -ForegroundColor Yellow
        }
    } else {
        Write-Host "❌ Redis Container: NOT FOUND" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Docker Check: ERROR - $($_.Exception.Message)" -ForegroundColor Red
}

# Test 5: Redis Keys (if accessible)
Write-Host "`n5. Testing Redis Keys..." -ForegroundColor Yellow
try {
    $redisKeys = docker exec ussrx-redis redis-cli -a ussrx_redis_pass_2025 KEYS "*" 2>&1
    if ($redisKeys -and $redisKeys -notmatch "error" -and $redisKeys -notmatch "Warning") {
        $keyCount = ($redisKeys -split "`n" | Where-Object { $_.Trim() -ne "" }).Count
        if ($keyCount -gt 0) {
            Write-Host "✅ Redis Keys: Found $keyCount keys" -ForegroundColor Green
            Write-Host "   Sample keys:" -ForegroundColor Gray
            $redisKeys -split "`n" | Where-Object { $_.Trim() -ne "" } | Select-Object -First 5 | ForEach-Object {
                Write-Host "   • $_" -ForegroundColor DarkGray
            }
        } else {
            Write-Host "⚠️  Redis Keys: No keys found (may be empty)" -ForegroundColor Yellow
        }
    } else {
        # Try with password from env
        $redisPassword = $env:REDIS_PASSWORD
        if (-not $redisPassword) {
            $redisPassword = "ussrx_redis_pass_2025"
        }
        $redisKeys = docker exec ussrx-redis redis-cli -a "$redisPassword" KEYS "*" 2>&1 | Select-Object -First 20
        if ($redisKeys -and $redisKeys -notmatch "error" -and $redisKeys -notmatch "Warning" -and $redisKeys -notmatch "NOAUTH") {
            $keyCount = ($redisKeys -split "`n" | Where-Object { $_.Trim() -ne "" -and $_ -notmatch "error" }).Count
            if ($keyCount -gt 0) {
                Write-Host "✅ Redis Keys: Found $keyCount keys" -ForegroundColor Green
                Write-Host "   Sample keys:" -ForegroundColor Gray
                $redisKeys -split "`n" | Where-Object { $_.Trim() -ne "" -and $_ -notmatch "error" } | Select-Object -First 5 | ForEach-Object {
                    Write-Host "   • $_" -ForegroundColor DarkGray
                }
            } else {
                Write-Host "⚠️  Redis Keys: No keys found (empty or connection issue)" -ForegroundColor Yellow
            }
        } else {
            Write-Host "⚠️  Redis Keys: Could not access (authentication required)" -ForegroundColor Yellow
        }
    } else {
        Write-Host "⚠️  Redis Keys: Could not access (may need password)" -ForegroundColor Yellow
    }
} catch {
    Write-Host "⚠️  Redis Keys: ERROR - $($_.Exception.Message)" -ForegroundColor Yellow
}

Write-Host "`n=================================" -ForegroundColor Cyan
Write-Host "🎉 Redis Integration Test Complete!" -ForegroundColor Green
Write-Host "=================================" -ForegroundColor Cyan
