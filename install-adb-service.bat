@echo off
echo Installing Mobile Device Forensics ADB Service...

REM Check if running as administrator
net session >nul 2>&1
if %errorLevel% == 0 (
    echo Running as administrator...
) else (
    echo This script must be run as administrator!
    echo Right-click and select "Run as administrator"
    pause
    exit /b 1
)

REM Get current directory
set CURRENT_DIR=%~dp0
set SERVICE_NAME=MobileForensicsADB
set SERVICE_DISPLAY_NAME=Mobile Device Forensics ADB Service
set SERVICE_DESCRIPTION=Persistent ADB service for mobile device forensics application
set NODE_PATH=%CURRENT_DIR%server\persistent-adb-service.mjs

echo Current directory: %CURRENT_DIR%
echo Service path: %NODE_PATH%

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorLevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Check if the service file exists
if not exist "%NODE_PATH%" (
    echo ERROR: Service file not found at %NODE_PATH%
    pause
    exit /b 1
)

REM Stop and remove existing service if it exists
sc query "%SERVICE_NAME%" >nul 2>&1
if %errorLevel% == 0 (
    echo Stopping existing service...
    sc stop "%SERVICE_NAME%"
    timeout /t 5 /nobreak >nul
    echo Removing existing service...
    sc delete "%SERVICE_NAME%"
    timeout /t 2 /nobreak >nul
)

REM Create the service using sc command
echo Creating Windows service...
sc create "%SERVICE_NAME%" ^
    binPath= "cmd /c \"cd /d \"%CURRENT_DIR%\" && node \"%NODE_PATH%\"\"" ^
    DisplayName= "%SERVICE_DISPLAY_NAME%" ^
    Description= "%SERVICE_DESCRIPTION%" ^
    start= auto ^
    type= own

if %errorLevel% == 0 (
    echo Service created successfully!
    
    REM Configure service recovery options
    echo Configuring service recovery options...
    sc failure "%SERVICE_NAME%" reset= 86400 actions= restart/5000/restart/10000/restart/30000
    
    REM Start the service
    echo Starting service...
    sc start "%SERVICE_NAME%"
    
    if %errorLevel% == 0 (
        echo.
        echo ✅ SUCCESS: Mobile Device Forensics ADB Service installed and started!
        echo.
        echo Service Details:
        echo   Name: %SERVICE_NAME%
        echo   Display Name: %SERVICE_DISPLAY_NAME%
        echo   Status: Running
        echo   Startup Type: Automatic
        echo   Recovery: Auto-restart on failure
        echo.
        echo The ADB service will now run automatically on system startup.
        echo You can manage it through Windows Services (services.msc)
        echo.
        echo ADB API will be available at: http://localhost:3002/api/adb
        echo.
    ) else (
        echo ERROR: Failed to start the service
        echo Check the Windows Event Log for details
    )
) else (
    echo ERROR: Failed to create the service
    echo Make sure you're running as administrator
)

echo.
echo Press any key to exit...
pause >nul