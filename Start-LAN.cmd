@echo off
cd /d "%~dp0"
title Ramein!
where node >nul 2>nul || (echo Node.js 22 atau lebih baru belum terpasang. Unduh di https://nodejs.org & pause & exit /b 1)
if not exist node_modules (echo Memasang bahan, sekali saja... & call npm ci || (pause & exit /b 1))
start "" cmd /c "timeout /t 3 >nul & start http://localhost:4173"
node lan.cjs
pause
