@echo off
echo Uninstalling Mobile Device Forensics ADB Service...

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

set SERVICE_NAME=MobileForensicsADB

REM Check if service exists
sc query "%SERVICE_NAME%" >nul 2>&1
if %errorLevel% neq 0 (
    echo Service "%SERVICE_NAME%" does not exist or is not installed.
    goto :end
)

REM Stop the service
echo Stopping service...
sc stop "%SERVICE_NAME%"
if %errorLevel% == 0 (
    echo Service stopped successfully.
    timeout /t 5 /nobreak >nul
) else (
    echo Service may already be stopped or failed to stop.
)

REM Delete the service
echo Removing service...
sc delete "%SERVICE_NAME%"
if %errorLevel% == 0 (
    echo ✅ SUCCESS: Service "%SERVICE_NAME%" has been removed successfully!
) else (
    echo ❌ ERROR: Failed to remove service "%SERVICE_NAME%"
    echo The service may still be running or in use.
)

:end
echo.
echo Press any key to exit...
pause >nul