@echo off
setlocal
title Pembuat Installer Windows - E-finance School
cd /d "%~dp0"
echo ========================================================
echo   MEMBUAT INSTALLER WINDOWS - E-FINANCE SCHOOL
echo ========================================================
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js belum terpasang pada komputer PEMBUAT installer.
  echo Unduh Node.js LTS dari https://nodejs.org lalu jalankan file ini lagi.
  pause
  exit /b 1
)
echo [1/3] Memasang komponen pembuat aplikasi (perlu internet)...
call npm install
if errorlevel 1 goto error
echo.
echo [2/3] Menyiapkan tampilan dan ikon offline...
call npm run build:css
if errorlevel 1 goto error
echo.
echo [3/3] Membuat installer Windows 64-bit...
call npx electron-builder --win nsis --x64
if errorlevel 1 goto error
echo.
echo ========================================================
echo BERHASIL! Installer tersedia di folder dist.
echo File: E-finance School Setup 1.0.0.exe
echo ========================================================
if exist "dist" explorer "dist"
pause
exit /b 0
:error
echo.
echo [ERROR] Proses build gagal. Periksa pesan error di atas.
pause
exit /b 1
