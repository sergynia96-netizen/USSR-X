Write-Host "🚩 USSR X Redis Integration Test" -ForegroundColor Red
Write-Host "=================================" -ForegroundColor Cyan

$baseUrl = "http://localhost:3000"

# Test 1: Health Check
Write-Host "`n1. Testing Health Check..." -ForegroundColor Yellow
try {
    $health = curl "$baseUrl/health" -UseBasicParsing
    if ($health.StatusCode -eq 200) {
        Write-Host "✅ Health Check: PASSED" -ForegroundColor Green
        $healthData = $health.Content | ConvertFrom-Json
        Write-Host "   Backend: $($healthData.status)" -ForegroundColor Gray
        if ($healthData.redis) {
            Write-Host "   Redis: $($healthData.redis.status)" -ForegroundColor Gray
        }
    } else {
        Write-Host "❌ Health Check: FAILED" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Health Check: ERROR - $_" -ForegroundColor Red
}

# Test 2: Posts API (Cache Test)
Write-Host "`n2. Testing Posts API Cache..." -ForegroundColor Yellow
try {
    $startTime = Get-Date
    $posts1 = curl "$baseUrl/api/posts" -UseBasicParsing
    $time1 = ((Get-Date) - $startTime).TotalMilliseconds
    
    $startTime = Get-Date
    $posts2 = curl "$baseUrl/api/posts" -UseBasicParsing
    $time2 = ((Get-Date) - $startTime).TotalMilliseconds
    
    if ($posts1.StatusCode -eq 200 -and $posts2.StatusCode -eq 200) {
        Write-Host "✅ Posts API: PASSED" -ForegroundColor Green
        Write-Host "   First request: ${time1}ms" -ForegroundColor Gray
        Write-Host "   Second request: ${time2}ms" -ForegroundColor Gray
        if ($time2 -lt $time1) {
            Write-Host "✅ Cache Working: Second request faster!" -ForegroundColor Green
        }
    } else {
        Write-Host "❌ Posts API: FAILED" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Posts API: ERROR - $_" -ForegroundColor Red
}

# Test 3: Metrics
Write-Host "`n3. Testing Metrics..." -ForegroundColor Yellow
try {
    $metrics = curl "$baseUrl/metrics" -UseBasicParsing
    if ($metrics.StatusCode -eq 200) {
        $redisMetrics = $metrics.Content | Select-String "redis" | Select-Object -First 3
        if ($redisMetrics) {
            Write-Host "✅ Metrics: PASSED" -ForegroundColor Green
            Write-Host "   Redis metrics found: $($redisMetrics.Count) entries" -ForegroundColor Gray
        } else {
            Write-Host "⚠️  Metrics: PARTIAL - No Redis metrics" -ForegroundColor Yellow
        }
    } else {
        Write-Host "❌ Metrics: FAILED" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Metrics: ERROR - $_" -ForegroundColor Red
}

# Test 4: Docker Services
Write-Host "`n4. Testing Docker Services..." -ForegroundColor Yellow
try {
    $containers = docker ps --format "table {{.Names}}\t{{.Status}}" | Select-String "ussrx"
    Write-Host "Docker Services:" -ForegroundColor Gray
    $containers | ForEach-Object { Write-Host "   $_" -ForegroundColor Gray }
    
    $redisContainer = docker ps --filter "name=redis" --format "{{.Names}}"
    if ($redisContainer) {
        Write-Host "✅ Redis Container: RUNNING" -ForegroundColor Green
    } else {
        Write-Host "❌ Redis Container: NOT FOUND" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Docker Check: ERROR - $_" -ForegroundColor Red
}

Write-Host "`n=================================" -ForegroundColor Cyan
Write-Host "🎉 Redis Integration Test Complete!" -ForegroundColor Green
Write-Host "=================================" -ForegroundColor Cyan
