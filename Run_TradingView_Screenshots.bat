@echo off
title TradingView Screenshot Automation
cls

echo ============================================
echo  TradingView Screenshot Automation
echo ============================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [X] Python is not installed or not in PATH
    echo.
    echo Please install Python from https://python.org
    echo.
    pause
    exit /b 1
)

echo [OK] Python found

REM Check if playwright is installed
python -c "import playwright" >nul 2>&1
if %errorlevel% neq 0 (
    echo [!] Playwright not found. Installing...
    pip install playwright
    playwright install
)

echo [OK] Playwright ready
echo.
echo Starting screenshot automation...
echo ============================================
echo.

python tradingview_screenshots.py

echo.
echo ============================================
echo.

REM Build dashboard with new data
echo [INFO] Rebuilding dashboard with new screenshots...
node build-dashboard.js

REM Open the screenshots folder
set "SCREENSHOT_DIR=tradingview-screenshots\%date:~10,4%-%date:~4,2%-%date:~7,2%"
if exist "%SCREENSHOT_DIR%" (
    echo [Folder] Opening screenshots folder...
    start "" "%SCREENSHOT_DIR%"
)

echo.
echo Closing in 3 seconds...
timeout /t 3 /nobreak >nul