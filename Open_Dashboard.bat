@echo off
title TradingView Dashboard
cls

echo ============================================
echo  TradingView Charts Dashboard
echo ============================================
echo.

echo Scanning for screenshots and rebuilding dashboard...
node build-dashboard.js
echo.

echo Opening dashboard...
start "" dashboard.html
timeout /t 2 /nobreak >nul