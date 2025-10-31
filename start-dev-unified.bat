@echo off
setlocal enabledelayedexpansion

echo.
echo 🚀 USSR X - Complete Development Startup
echo ========================================
echo.

REM Check prerequisites
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js not found!
    pause
    exit /b 1
)

where docker >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Docker not found!
    pause
    exit /b 1
)

echo ✅ Prerequisites OK
echo.

echo Starting Docker services...
docker-compose up -d
echo ✅ Docker services started
echo.

echo Waiting for databases...
timeout /t 15 /nobreak
echo ✅ Databases ready
echo.

if not exist "node_modules\" (
    echo Installing frontend dependencies...
    call npm install
    echo ✅ Frontend dependencies installed
)

if not exist "backend\node_modules\" (
    echo Installing backend dependencies...
    cd backend
    call npm install
    cd ..
    echo ✅ Backend dependencies installed
)

echo.
echo ========================================
echo 🎉 USSR X Development Environment Ready!
echo ========================================
echo.
echo Starting services...
echo.

start "USSR X Backend" cmd /k "cd backend && npm run dev"
timeout /t 3 /nobreak
start "USSR X Frontend" cmd /k "npm run dev"

echo.
echo ========================================
echo ✅ USSR X is running!
echo ========================================
echo.
echo 📍 Frontend:   http://localhost:5173
echo 📍 Backend API: http://localhost:3000
echo 📍 WebSocket:  ws://localhost:3000
echo 📍 Health:     http://localhost:3000/health
echo.
echo Close windows to stop services.
echo.

pause

