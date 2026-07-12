@echo off
setlocal EnableExtensions EnableDelayedExpansion
title AegisAI Installer

echo ================================================================
echo               AegisAI Local Installer
echo ================================================================
echo.

:: -------------------------------
:: Check Python
:: -------------------------------
python --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python 3 is not installed or not in PATH.
    echo Install Python from https://www.python.org/downloads/
    pause
    exit /b 1
)

echo [OK] Python detected.

:: -------------------------------
:: Check Node.js
:: -------------------------------
npm -v >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js / npm is not installed.
    echo Install Node.js LTS from https://nodejs.org/
    pause
    exit /b 1
)

echo [OK] Node.js detected.
echo.

:: -------------------------------
:: Create Virtual Environment
:: -------------------------------
if exist venv (
    echo [INFO] Existing virtual environment found.
) else (
    echo [INFO] Creating virtual environment...
    python -m venv venv

    if errorlevel 1 (
        echo.
        echo [ERROR] Failed to create virtual environment.
        pause
        exit /b 1
    )

    echo [OK] Virtual environment created.
)

echo.

:: -------------------------------
:: Activate venv
:: -------------------------------
call venv\Scripts\activate.bat

if errorlevel 1 (
    echo [ERROR] Failed to activate virtual environment.
    pause
    exit /b 1
)

echo [OK] Virtual environment activated.
echo.

:: -------------------------------
:: Upgrade pip
:: -------------------------------
echo [INFO] Upgrading pip...
python -m pip install --upgrade pip

echo.

:: -------------------------------
:: Install Python Requirements
:: -------------------------------
if exist requirements.txt (
    echo [INFO] Installing Python packages...
    pip install -r requirements.txt

    if errorlevel 1 (
        echo.
        echo [ERROR] Failed to install Python packages.
        pause
        exit /b 1
    )

    echo [OK] Python packages installed.
) else (
    echo [WARNING] requirements.txt not found. Skipping.
)

echo.

:: -------------------------------
:: Install Node Packages
:: -------------------------------
if exist package.json (
    echo [INFO] Installing Node modules...
    call npm install

    if errorlevel 1 (
        echo.
        echo [ERROR] npm install failed.
        pause
        exit /b 1
    )

    echo [OK] Node modules installed.
) else (
    echo [WARNING] package.json not found. Skipping.
)

echo.

echo ================================================================
echo              INSTALLATION COMPLETED SUCCESSFULLY
echo ================================================================
echo.
echo Run:
echo     run.bat
echo.
pause