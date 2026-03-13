@echo off
title Refresh Dashboard
echo Refreshing dashboard data...
echo.
node build-dashboard.js
echo.
echo Dashboard updated! Opening now...
start "" dashboard.html
timeout /t 2 /nobreak >nul