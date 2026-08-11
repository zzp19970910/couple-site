@echo off
setlocal
set PATH=C:\Program Files\nodejs;C:\Users\16002\AppData\Roaming\npm;%PATH%
cd /d %~dp0
where node >nul 2>&1
if errorlevel 1 (
  echo [ERR] node not found
  pause
  exit /b 1
)
call npm start