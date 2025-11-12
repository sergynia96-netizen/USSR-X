Write-Host "Starting USSR X..." -ForegroundColor Cyan
Write-Host ""

# Check .env
if (-not (Test-Path "backend\.env")) {
    Write-Host "backend\.env not found!" -ForegroundColor Red
    Write-Host "Create it first" -ForegroundColor Yellow
    exit 1
}

# Start Backend
Write-Host "Starting Backend..." -ForegroundColor Yellow
$backendScript = @"
Set-Location '$PWD\backend'
`$env:NODE_ENV = 'development'
npm run dev
"@

Start-Process powershell -ArgumentList @("-NoExit", "-Command", $backendScript)

Start-Sleep -Seconds 3

# Start Frontend
Write-Host "Starting Frontend..." -ForegroundColor Yellow
$frontendScript = @"
Set-Location '$PWD'
npm run dev
"@

Start-Process powershell -ArgumentList @("-NoExit", "-Command", $frontendScript)

Write-Host ""
Write-Host "Services started!" -ForegroundColor Green
Write-Host "  Frontend: http://localhost:5173" -ForegroundColor Cyan
Write-Host "  Backend:  http://localhost:3000" -ForegroundColor Cyan
Write-Host ""
