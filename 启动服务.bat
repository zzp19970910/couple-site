@echo off
chcp 65001 >nul
cd /d "%~dp0"
cd backend
echo [1/3] Checking Node.js...
where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js not found! Please install Node.js first from https://nodejs.org/
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('node -v') do echo Node version: %%i

echo.
echo [2/3] Installing dependencies...
if not exist "node_modules" (
    call npm install --no-audit --no-fund
    if errorlevel 1 (
        echo [WARNING] npm install failed, trying with --legacy-peer-deps...
        call npm install --no-audit --no-fund --legacy-peer-deps
    )
) else (
    echo node_modules already exists, skip install
)

echo.
echo [3/3] Starting server...
echo ============================================
echo   Couple Space Launch Success!
echo   PC Browser:  http://localhost:3001
echo   Phone:       PC's LAN IP:3001 (same WiFi)
echo   Press Ctrl+C to stop
echo ============================================
start "" "http://localhost:3001"
node server.js
pause