# ================================================
# FILE: test-load-balancer.ps1
# PURPOSE: Тестирование Nginx load balancer (проверка распределения нагрузки)
# ================================================

param(
    [int]$Requests = 30,
    [switch]$Verbose = $false
)

Write-Host "`n╔════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║   USSR X - Load Balancer Test                     ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════╝`n" -ForegroundColor Cyan

# Счетчики для каждого instance
$instanceHits = @{
    "3000" = 0
    "3001" = 0
    "3002" = 0
}

Write-Host "🧪 Sending $Requests requests через load balancer...`n" -ForegroundColor Yellow

# Отправляем requests через Nginx load balancer
for ($i = 1; $i -le $Requests; $i++) {
    try {
        # Делаем request через Nginx (https://localhost)
        # В development можем использовать http://localhost если HTTPS не настроен
        $response = Invoke-RestMethod -Uri "http://localhost/health" -Method Get -TimeoutSec 5
        
        # Backend должен возвращать instance info (если добавлено)
        # Или мы можем проверить через HTTP headers
        
        if ($Verbose) {
            Write-Host "Request $i : Status OK" -ForegroundColor Gray
        } else {
            Write-Host -NoNewline "."
        }
    }
    catch {
        Write-Host "Request $i : Failed - $($_.Exception.Message)" -ForegroundColor Red
    }
    
    Start-Sleep -Milliseconds 100
}

Write-Host "`n"

# ============================================
# Проверяем load distribution напрямую у каждого instance
# ============================================
Write-Host "📊 Checking load distribution across instances...`n" -ForegroundColor Yellow

$ports = @(3000, 3001, 3002)
foreach ($port in $ports) {
    try {
        # Получаем метрики с каждого instance
        $metricsResponse = Invoke-WebRequest -Uri "http://localhost:$port/metrics" -UseBasicParsing
        
        # Ищем http_requests_total в metrics
        if ($metricsResponse.Content -match 'http_requests_total\{[^\}]*\}\s+(\d+)') {
            $requestCount = [int]$matches[1]
            $instanceHits["$port"] = $requestCount
            Write-Host "   Instance :$port - $requestCount total requests" -ForegroundColor Green
        } else {
            Write-Host "   Instance :$port - No metrics data" -ForegroundColor Yellow
        }
    }
    catch {
        Write-Host "   Instance :$port - Not responding" -ForegroundColor Red
    }
}

# ============================================
# Calculate distribution
# ============================================
$totalRequests = ($instanceHits.Values | Measure-Object -Sum).Sum

if ($totalRequests -gt 0) {
    Write-Host "`n📈 Load Distribution:" -ForegroundColor Cyan
    foreach ($port in $ports) {
        $count = $instanceHits["$port"]
        $percentage = [Math]::Round(($count / $totalRequests) * 100, 2)
        $bar = "█" * [Math]::Floor($percentage / 2)
        Write-Host ("   Instance :{0} : {1,6} requests ({2,5}%) {3}" -f $port, $count, $percentage, $bar) -ForegroundColor White
    }
    
    # Check if distribution is balanced (within 10% of 33.33%)
    $balanced = $true
    foreach ($port in $ports) {
        $percentage = ($instanceHits["$port"] / $totalRequests) * 100
        if ($percentage -lt 23 -or $percentage -gt 43) {
            $balanced = $false
        }
    }
    
    if ($balanced) {
        Write-Host "`n✅ Load is balanced across instances!" -ForegroundColor Green
    } else {
        Write-Host "`n⚠️  Load distribution is uneven (may be OK for least_conn algorithm)" -ForegroundColor Yellow
    }
} else {
    Write-Host "`n⚠️  No requests processed yet. Make sure backends are running." -ForegroundColor Yellow
}

# ============================================
# Test Nginx status page
# ============================================
Write-Host "`n🔍 Checking Nginx status page..." -ForegroundColor Yellow

try {
    $statusResponse = Invoke-WebRequest -Uri "http://localhost:8080/nginx_status" -UseBasicParsing
    
    if ($statusResponse.StatusCode -eq 200) {
        Write-Host "`n📊 Nginx Status:" -ForegroundColor Cyan
        Write-Host $statusResponse.Content -ForegroundColor Gray
    }
}
catch {
    Write-Host "   ⚠️  Nginx status page not accessible (Nginx may not be running)" -ForegroundColor Yellow
}

Write-Host "`n✅ Load balancer test complete!`n" -ForegroundColor Green

