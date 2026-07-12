@echo off
:: AegisAI EDR Orchestrator and SIEM Bootstrapper
:: Developed by Parag Patel (SOC Analyst & SIEM Architect)
:: Launches python telemetry agent and Vite web console in parallel.

echo =========================================================================
echo   AegisAI - Advanced Local EDR and SIEM Orchestration Engine
echo =========================================================================
echo.

:: Verify venv exists
if not exist "venv\Scripts\activate.bat" (
    echo [x] CRITICAL: Virtual environment not found!
    echo     Please run "install.bat" first to provision the system.
    pause
    exit /b 1
)

:: Ensure monitored_folder directory exists
if not exist "monitored_folder" (
    mkdir monitored_folder
    echo [+] Created monitored_folder directory.
)

echo [*] Launching AegisAI Python EDR Telemetry Daemon (Port: 8000)...
start "AegisAI EDR Backend Daemon" cmd /k "call venv\Scripts\activate && python local_backend.py"

echo [*] Waiting 3 seconds for backend database handshake...
timeout /t 3 >nul

echo [*] Launching AegisAI React/Express Frontend Command Center (Port: 3000)...
start "AegisAI SIEM Web Console" cmd /k "npm run dev"

echo [*] Loading default browser...
timeout /t 2 >nul
start http://localhost:3000

echo.
echo =========================================================================
echo [+] STATUS: AegisAI SIEM and EDR is now active and polling!
echo     - Local EDR Daemon: http://127.0.0.1:8000
echo     - SIEM Web Interface: http://localhost:3000
echo     - FIM Audited Folder: %cd%\monitored_folder
echo.
echo     Drop any file (e.g., .ps1, .bat) into 'monitored_folder' to test 
echo     the active File Integrity Monitor alert correlation rules!
echo =========================================================================
echo.
echo Press any key to stop this controller (will keep backend windows open)...
pause
