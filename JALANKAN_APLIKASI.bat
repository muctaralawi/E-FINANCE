@echo off
setlocal
title E-finance School - Mode Pengembang
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Mode pengembang memerlukan Node.js.
  echo Untuk pengguna biasa, jalankan installer di folder dist.
  pause
  exit /b 1
)
if not exist "node_modules" call npm install
call npm run build:css
if errorlevel 1 pause
call npm start
