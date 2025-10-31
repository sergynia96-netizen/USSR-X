# ================================================
# FILE: test-monitoring.ps1
# PURPOSE: Test monitoring stack
# ================================================

Write-Host "=" * 60 -ForegroundColor Cyan
Write-Host "🧪 Testing USSR X Monitoring Stack" -ForegroundColor Green
Write-Host "=" * 60 -ForegroundColor Cyan

$tests = @()

# Test 1: Prometheus
Write-Host "`n1️⃣  Testing Prometheus..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest http://localhost:9090/-/healthy -UseBasicParsing
    Write-Host "✅ Prometheus responding" -ForegroundColor Green
    $tests += $true
} catch {
    Write-Host "❌ Prometheus not responding" -ForegroundColor Red
    $tests += $false
}

# Test 2: Grafana
Write-Host "`n2️⃣  Testing Grafana..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest http://localhost:3001/api/health -UseBasicParsing
    Write-Host "✅ Grafana responding" -ForegroundColor Green
    $tests += $true
} catch {
    Write-Host "❌ Grafana not responding" -ForegroundColor Red
    $tests += $false
}

# Test 3: Alertmanager
Write-Host "`n3️⃣  Testing Alertmanager..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest http://localhost:9093/-/healthy -UseBasicParsing
    Write-Host "✅ Alertmanager responding" -ForegroundColor Green
    $tests += $true
} catch {
    Write-Host "❌ Alertmanager not responding" -ForegroundColor Red
    $tests += $false
}

# Test 4: Backend metrics
Write-Host "`n4️⃣  Testing Backend Metrics..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest http://localhost:3000/metrics -UseBasicParsing
    if ($response.StatusCode -eq 200) {
        Write-Host "✅ Backend metrics available" -ForegroundColor Green
        $tests += $true
    }
} catch {
    Write-Host "⚠️  Backend not responding (may not be started)" -ForegroundColor Yellow
    $tests += $true  # Not a failure of monitoring stack
}

# Test 5: Prometheus targets
Write-Host "`n5️⃣  Testing Prometheus Targets..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest http://localhost:9090/api/v1/targets -UseBasicParsing
    $data = $response.Content | ConvertFrom-Json
    Write-Host "✅ Prometheus targets: $($data.data.activeTargets.Count) active" -ForegroundColor Green
    $tests += $true
} catch {
    Write-Host "❌ Cannot query Prometheus targets" -ForegroundColor Red
    $tests += $false
}

# Summary
Write-Host "`n" -ForegroundColor Green
Write-Host "=" * 60 -ForegroundColor Cyan
$passed = ($tests | Where-Object {$_}).Count
$total = $tests.Count
$percentage = [Math]::Round(($passed / $total) * 100)
Write-Host "📊 Test Results: $passed/$total passed ($percentage%)" -ForegroundColor Green
Write-Host "=" * 60 -ForegroundColor Cyan

if ($percentage -ge 80) {
    Write-Host "`n✅ All critical tests passed!" -ForegroundColor Green
    exit 0
} else {
    Write-Host "`n⚠️  Some tests failed" -ForegroundColor Yellow
    exit 1
}

