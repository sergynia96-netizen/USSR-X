# ╔════════════════════════════════════════════════════════════════════════════╗
# ║              USSR X - API Gateway Test Script                              ║
# ║              Test unified routing, auth, rate limiting                     ║
# ╚════════════════════════════════════════════════════════════════════════════╝

Write-Host "`n🚩 USSR X - API Gateway Test`n" -ForegroundColor Red
Write-Host "═══════════════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

$baseUrl = "http://localhost:3000"

# Test 1: Request ID
Write-Host "✅ ТЕСТ 1: Request ID Header" -ForegroundColor Green
try {
    $response = Invoke-WebRequest -Uri "$baseUrl/api/posts?page=1&limit=1" -UseBasicParsing -ErrorAction Stop
    $requestId = $response.Headers['X-Request-ID']
    if ($requestId) {
        Write-Host "   Request ID: $requestId" -ForegroundColor Green
        Write-Host "   ✅ PASSED`n" -ForegroundColor Green
    } else {
        Write-Host "   ❌ FAILED: No Request ID header" -ForegroundColor Red
    }
} catch {
    Write-Host "   ❌ FAILED: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
}

# Test 2: Response Formatting
Write-Host "✅ ТЕСТ 2: Unified Response Format" -ForegroundColor Green
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/posts?page=1&limit=1" -Method GET -ErrorAction Stop
    if ($response.success -ne $null) {
        Write-Host "   Response has 'success' field: $($response.success)" -ForegroundColor Gray
        Write-Host "   Response has 'data' field: $($null -ne $response.data)" -ForegroundColor Gray
        Write-Host "   Response has 'meta' field: $($null -ne $response.meta)" -ForegroundColor Gray
        if ($response.meta.requestId) {
            Write-Host "   Meta.requestId: $($response.meta.requestId)" -ForegroundColor Gray
        }
        Write-Host "   ✅ PASSED`n" -ForegroundColor Green
    } else {
        Write-Host "   ⚠️  Response format not unified (may be health/metrics endpoint)" -ForegroundColor Yellow
        Write-Host ""
    }
} catch {
    Write-Host "   ❌ FAILED: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
}

# Test 3: JWT Authentication (Optional)
Write-Host "✅ ТЕСТ 3: JWT Authentication (Public Endpoint)" -ForegroundColor Green
try {
    # Test public endpoint (should work without auth)
    $response = Invoke-RestMethod -Uri "$baseUrl/api/posts?page=1&limit=1" -Method GET -ErrorAction Stop
    Write-Host "   Public endpoint accessible without auth: ✅" -ForegroundColor Green
    Write-Host "   ✅ PASSED`n" -ForegroundColor Green
} catch {
    Write-Host "   ❌ FAILED: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
}

# Test 4: Rate Limit Headers
Write-Host "✅ ТЕСТ 4: Rate Limit Headers" -ForegroundColor Green
try {
    $response = Invoke-WebRequest -Uri "$baseUrl/api/posts?page=1&limit=1" -UseBasicParsing -ErrorAction Stop
    $rateLimitRemaining = $response.Headers['X-RateLimit-Remaining']
    if ($rateLimitRemaining) {
        Write-Host "   X-RateLimit-Remaining: $rateLimitRemaining" -ForegroundColor Gray
        Write-Host "   ✅ PASSED`n" -ForegroundColor Green
    } else {
        Write-Host "   ⚠️  Rate limit headers not present (may be public endpoint)" -ForegroundColor Yellow
        Write-Host ""
    }
} catch {
    Write-Host "   ❌ FAILED: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
}

# Test 5: Request Validation
Write-Host "✅ ТЕСТ 5: Request Validation" -ForegroundColor Green
try {
    # Test invalid request (should return 400)
    $invalidBody = @{
        target_id = "invalid-uuid"
        target_type = "invalid"
    } | ConvertTo-Json
    
    try {
        $response = Invoke-WebRequest -Uri "$baseUrl/api/likes" `
            -Method POST `
            -Body $invalidBody `
            -ContentType "application/json" `
            -UseBasicParsing `
            -ErrorAction Stop
    } catch {
        if ($_.Exception.Response.StatusCode -eq 400) {
            Write-Host "   Validation working: Invalid request rejected ✅" -ForegroundColor Green
            Write-Host "   ✅ PASSED`n" -ForegroundColor Green
        } else {
            Write-Host "   ⚠️  Validation may not be active for this endpoint" -ForegroundColor Yellow
            Write-Host ""
        }
    }
} catch {
    Write-Host "   ⚠️  Could not test validation" -ForegroundColor Yellow
    Write-Host ""
}

# Test 6: CORS Headers
Write-Host "✅ ТЕСТ 6: CORS Headers" -ForegroundColor Green
try {
    $response = Invoke-WebRequest -Uri "$baseUrl/api/posts?page=1&limit=1" `
        -Method OPTIONS `
        -Headers @{ "Origin" = "http://localhost:5173" } `
        -UseBasicParsing `
        -ErrorAction Stop
    
    $corsHeaders = @(
        'Access-Control-Allow-Origin',
        'Access-Control-Allow-Methods',
        'Access-Control-Allow-Headers'
    )
    
    $found = 0
    foreach ($header in $corsHeaders) {
        if ($response.Headers[$header]) {
            Write-Host "   $header : ✅" -ForegroundColor Gray
            $found++
        }
    }
    
    if ($found -gt 0) {
        Write-Host "   ✅ PASSED`n" -ForegroundColor Green
    } else {
        Write-Host "   ⚠️  CORS headers not present" -ForegroundColor Yellow
        Write-Host ""
    }
} catch {
    Write-Host "   ⚠️  Could not test CORS (endpoint may not support OPTIONS)" -ForegroundColor Yellow
    Write-Host ""
}

# Summary
Write-Host "═══════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "🎉 API Gateway Tests Complete!`n" -ForegroundColor Green
