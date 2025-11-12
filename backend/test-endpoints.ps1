# USSR X Backend Test Script для PowerShell
# Encoding: UTF-8

Write-Host "`n🚩 Тестирование USSR X Backend" -ForegroundColor Red

# 1. Health check
Write-Host "`n✅ Тест 1: Health Check" -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "http://localhost:3000/health" -Method Get
    Write-Host "Статус: $($health.status)" -ForegroundColor Green
    Write-Host "Сервисы:" -ForegroundColor Cyan
    if ($health.services) {
        $health.services.PSObject.Properties | ForEach-Object {
            Write-Host "  - $($_.Name): $($_.Value)" -ForegroundColor White
        }
    }
} catch {
    Write-Host "❌ Health check failed: $_" -ForegroundColor Red
}

# 2. WebFinger
Write-Host "`n✅ Тест 2: WebFinger" -ForegroundColor Yellow
try {
    $webfinger = Invoke-RestMethod -Uri "http://localhost:3000/.well-known/webfinger?resource=acct:testuser@localhost:3000" -Method Get
    Write-Host "WebFinger OK" -ForegroundColor Green
    Write-Host "Subject: $($webfinger.subject)" -ForegroundColor Cyan
} catch {
    $statusCode = $_.Exception.Response.StatusCode.value__
    if ($statusCode -eq 404) {
        Write-Host "⚠️ WebFinger: User not found (ожидаемо для тестового пользователя)" -ForegroundColor Yellow
    } else {
        Write-Host "⚠️ WebFinger error: $_" -ForegroundColor Yellow
    }
}

# 3. Actor endpoint
Write-Host "`n✅ Тест 3: Actor Endpoint" -ForegroundColor Yellow
try {
    $actor = Invoke-RestMethod -Uri "http://localhost:3000/users/testuser" -Method Get
    Write-Host "Actor OK" -ForegroundColor Green
    Write-Host "Type: $($actor.type)" -ForegroundColor Cyan
    Write-Host "Username: $($actor.preferredUsername)" -ForegroundColor Cyan
} catch {
    $statusCode = $_.Exception.Response.StatusCode.value__
    if ($statusCode -eq 404) {
        Write-Host "⚠️ Actor: User not found (ожидаемо для тестового пользователя)" -ForegroundColor Yellow
    } else {
        Write-Host "⚠️ Actor error: $_" -ForegroundColor Yellow
    }
}

# 4. Inbox endpoint (POST)
Write-Host "`n✅ Тест 4: Inbox Endpoint" -ForegroundColor Yellow
try {
    $body = @{
        "@context" = "https://www.w3.org/ns/activitystreams"
        "id" = "https://mastodon.social/users/test/follows/1"
        "type" = "Follow"
        "actor" = "https://mastodon.social/users/test"
        "object" = "http://localhost:3000/users/testuser"
    } | ConvertTo-Json -Depth 10

    $headers = @{
        "Content-Type" = "application/activity+json"
    }

    $inbox = Invoke-RestMethod -Uri "http://localhost:3000/users/testuser/inbox" `
                                -Method Post `
                                -Headers $headers `
                                -Body $body
    
    Write-Host "Inbox response: $($inbox.message)" -ForegroundColor Green
} catch {
    $statusCode = $_.Exception.Response.StatusCode.value__
    if ($statusCode -eq 404) {
        Write-Host "⚠️ Inbox: User not found (ожидаемо для тестового пользователя)" -ForegroundColor Yellow
    } elseif ($statusCode -eq 401) {
        Write-Host "⚠️ Inbox: Invalid signature (ожидаемо без реальной подписи)" -ForegroundColor Yellow
    } else {
        Write-Host "⚠️ Inbox error: $_" -ForegroundColor Yellow
    }
}

# 5. Outbox endpoint
Write-Host "`n✅ Тест 5: Outbox Endpoint" -ForegroundColor Yellow
try {
    $outbox = Invoke-RestMethod -Uri "http://localhost:3000/users/testuser/outbox" -Method Get
    Write-Host "Outbox OK" -ForegroundColor Green
    Write-Host "Type: $($outbox.type)" -ForegroundColor Cyan
    Write-Host "Total Items: $($outbox.totalItems)" -ForegroundColor Cyan
} catch {
    $statusCode = $_.Exception.Response.StatusCode.value__
    if ($statusCode -eq 404) {
        Write-Host "⚠️ Outbox: User not found (ожидаемо для тестового пользователя)" -ForegroundColor Yellow
    } else {
        Write-Host "⚠️ Outbox error: $_" -ForegroundColor Yellow
    }
}

Write-Host "`n🚩 Тестирование завершено!" -ForegroundColor Red
Write-Host "`nПримечание: Некоторые тесты могут вернуть 404 если пользователь 'testuser' не существует в БД" -ForegroundColor Gray
