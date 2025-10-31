# ================================================
# FILE: test-monitoring.ps1
# PURPOSE: Комплексная проверка monitoring stack (Prometheus + Grafana + Alertmanager)
# USAGE: .\test-monitoring.ps1
# ================================================

$ErrorActionPreference = "Continue"

Write-Host "`n╔════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║   USSR X - Monitoring Stack Verification          ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════╝`n" -ForegroundColor Cyan

$testResults = @{
    Total = 0
    Passed = 0
    Failed = 0
    Warnings = 0
}

function Test-Endpoint {
    param([string]$Name, [string]$Url, [int]$ExpectedStatus = 200)
    
    $testResults.Total++
    
    try {
        $response = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 5
        
        if ($response.StatusCode -eq $ExpectedStatus) {
            Write-Host "   ✅ $Name : $Url (Status: $($response.StatusCode))" -ForegroundColor Green
            $testResults.Passed++
            return $true
        }
        else {
            Write-Host "   ❌ $Name : Unexpected status $($response.StatusCode)" -ForegroundColor Red
            $testResults.Failed++
            return $false
        }
    }
    catch {
        Write-Host "   ❌ $Name : $Url (не отвечает)" -ForegroundColor Red
        $testResults.Failed++
        return $false
    }
}

function Test-PrometheusMetrics {
    param([string]$MetricName)
    
    $testResults.Total++
    
    try {
        $url = "http://localhost:9090/api/v1/query?query=$MetricName"
        $response = Invoke-RestMethod -Uri $url -Method Get -TimeoutSec 5
        
        if ($response.status -eq "success" -and $response.data.result.Count -gt 0) {
            $value = $response.data.result[0].value[1]
            Write-Host "   ✅ Metric '$MetricName' : $value" -ForegroundColor Green
            $testResults.Passed++
            return $true
        }
        else {
            Write-Host "   ⚠️ Metric '$MetricName' : No data" -ForegroundColor Yellow
            $testResults.Warnings++
            return $false
        }
    }
    catch {
        Write-Host "   ❌ Metric '$MetricName' : Error" -ForegroundColor Red
        $testResults.Failed++
        return $false
    }
}

# ============================================
# TEST 1: Docker Containers
# ============================================
Write-Host "[1/7] 🐳 Проверка Docker контейнеров...`n" -ForegroundColor Yellow

$containers = @("ussrx-prometheus", "ussrx-grafana", "ussrx-alertmanager")
foreach ($container in $containers) {
    $testResults.Total++
    
    try {
        $status = docker inspect -f '{{.State.Status}}' $container 2>$null
        
        if ($status -eq "running") {
            Write-Host "   ✅ $container : running" -ForegroundColor Green
            $testResults.Passed++
        }
        else {
            Write-Host "   ❌ $container : $status" -ForegroundColor Red
            $testResults.Failed++
        }
    }
    catch {
        Write-Host "   ❌ $container : не найден" -ForegroundColor Red
        $testResults.Failed++
    }
}

# ============================================
# TEST 2: Health Endpoints
# ============================================
Write-Host "`n[2/7] 💚 Проверка health endpoints...`n" -ForegroundColor Yellow

Test-Endpoint "Prometheus Health" "http://localhost:9090/-/healthy"
Test-Endpoint "Grafana Health" "http://localhost:3001/api/health"
Test-Endpoint "Alertmanager Health" "http://localhost:9093/-/healthy"

# ============================================
# TEST 3: Backend Metrics Endpoint
# ============================================
Write-Host "`n[3/7] 📊 Проверка backend metrics endpoint...`n" -ForegroundColor Yellow

$backendRunning = Test-Endpoint "Backend Metrics" "http://localhost:3000/metrics"

if (-not $backendRunning) {
    Write-Host "   ⚠️ Backend не запущен. Запустите: cd backend && node src/index-production.js" -ForegroundColor Yellow
}

# ============================================
# TEST 4: Prometheus Targets
# ============================================
Write-Host "`n[4/7] 🎯 Проверка Prometheus targets...`n" -ForegroundColor Yellow

try {
    $targets = Invoke-RestMethod -Uri "http://localhost:9090/api/v1/targets" -Method Get
    
    if ($targets.status -eq "success") {
        $activeTargets = $targets.data.activeTargets | Where-Object { $_.health -eq "up" }
        $downTargets = $targets.data.activeTargets | Where-Object { $_.health -ne "up" }
        
        Write-Host "   ✅ Active targets: $($activeTargets.Count)" -ForegroundColor Green
        
        foreach ($target in $activeTargets) {
            Write-Host "      - $($target.labels.job) ($($target.labels.instance)): $($target.health)" -ForegroundColor Green
        }
        
        if ($downTargets.Count -gt 0) {
            Write-Host "   ⚠️ Down targets: $($downTargets.Count)" -ForegroundColor Yellow
            foreach ($target in $downTargets) {
                Write-Host "      - $($target.labels.job): $($target.health)" -ForegroundColor Yellow
            }
        }
        
        $testResults.Total++
        if ($activeTargets.Count -gt 0) {
            $testResults.Passed++
        }
        else {
            $testResults.Failed++
        }
    }
}
catch {
    Write-Host "   ❌ Не удалось получить targets" -ForegroundColor Red
    $testResults.Total++
    $testResults.Failed++
}

# ============================================
# TEST 5: Alert Rules
# ============================================
Write-Host "`n[5/7] 🚨 Проверка alert rules...`n" -ForegroundColor Yellow

try {
    $rules = Invoke-RestMethod -Uri "http://localhost:9090/api/v1/rules" -Method Get
    
    if ($rules.status -eq "success") {
        $ruleGroups = $rules.data.groups
        $totalRules = ($ruleGroups | ForEach-Object { $_.rules.Count } | Measure-Object -Sum).Sum
        
        Write-Host "   ✅ Alert rule groups: $($ruleGroups.Count)" -ForegroundColor Green
        Write-Host "   ✅ Total alert rules: $totalRules" -ForegroundColor Green
        
        foreach ($group in $ruleGroups) {
            Write-Host "      - $($group.name): $($group.rules.Count) rules" -ForegroundColor Gray
        }
        
        $testResults.Total++
        $testResults.Passed++
    }
}
catch {
    Write-Host "   ❌ Не удалось загрузить alert rules" -ForegroundColor Red
    $testResults.Total++
    $testResults.Failed++
}

# ============================================
# TEST 6: Grafana Datasources
# ============================================
Write-Host "`n[6/7] 🔌 Проверка Grafana datasources...`n" -ForegroundColor Yellow

try {
    # Basic auth для Grafana
    $pair = "admin:ussrx_grafana_admin_2025"
    $bytes = [System.Text.Encoding]::ASCII.GetBytes($pair)
    $base64 = [System.Convert]::ToBase64String($bytes)
    $headers = @{ Authorization = "Basic $base64" }
    
    $datasources = Invoke-RestMethod -Uri "http://localhost:3001/api/datasources" -Headers $headers -Method Get
    
    Write-Host "   ✅ Datasources найдено: $($datasources.Count)" -ForegroundColor Green
    
    foreach ($ds in $datasources) {
        Write-Host "      - $($ds.name) ($($ds.type)): $($ds.url)" -ForegroundColor Gray
    }
    
    $testResults.Total++
    if ($datasources.Count -gt 0) {
        $testResults.Passed++
    }
    else {
        $testResults.Failed++
    }
}
catch {
    Write-Host "   ⚠️ Не удалось проверить datasources (возможно Grafana еще инициализируется)" -ForegroundColor Yellow
    $testResults.Total++
    $testResults.Warnings++
}

# ============================================
# TEST 7: Sample Metrics (если backend запущен)
# ============================================
Write-Host "`n[7/7] 📈 Проверка sample метрик...`n" -ForegroundColor Yellow

if ($backendRunning) {
    Test-PrometheusMetrics "http_requests_total"
    Test-PrometheusMetrics "db_connection_pool_active"
    Test-PrometheusMetrics "cache_hits_total"
    Test-PrometheusMetrics "circuit_breaker_state"
    Test-PrometheusMetrics "websocket_connections_active"
}
else {
    Write-Host "   ⚠️ Backend не запущен, пропускаем проверку метрик" -ForegroundColor Yellow
}

# ============================================
# TEST SUMMARY
# ============================================
Write-Host "`n╔════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║          Test Results                      ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════╝`n" -ForegroundColor Cyan

Write-Host "Total Tests:    $($testResults.Total)" -ForegroundColor White
Write-Host "Passed:         $($testResults.Passed)" -ForegroundColor Green
Write-Host "Failed:         $($testResults.Failed)" -ForegroundColor Red
Write-Host "Warnings:       $($testResults.Warnings)" -ForegroundColor Yellow

$successRate = if ($testResults.Total -gt 0) { 
    [math]::Round(($testResults.Passed / $testResults.Total) * 100, 2) 
} else { 0 }

Write-Host "`nSuccess Rate:   $successRate%" -ForegroundColor $(if ($successRate -ge 80) { "Green" } else { "Yellow" })

if ($testResults.Failed -eq 0) {
    Write-Host "`n✅ All tests passed! Товарищ, monitoring работает!`n" -ForegroundColor Green
}
elseif ($testResults.Failed -lt 3) {
    Write-Host "`n⚠️ Some tests failed, check logs above`n" -ForegroundColor Yellow
}
else {
    Write-Host "`n❌ Multiple tests failed, review configuration`n" -ForegroundColor Red
}

# Return exit code based on results
exit $testResults.Failed

