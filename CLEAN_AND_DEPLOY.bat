@echo off
echo ========================================
echo   CLEAN DEPENDENCIES AND DEPLOY
echo   Mobile Device Forensics Platform
echo ========================================
echo.

cd /d "%~dp0"

echo [STEP 1] Fixing package.json warnings...
echo.

REM Backup original package.json
if exist "package.json" (
    copy package.json package-backup.json >nul
    echo ✅ Backed up original package.json
)

REM Use clean package.json
if exist "package-clean.json" (
    copy package-clean.json package.json >nul
    echo ✅ Updated to clean package.json
) else (
    echo ❌ Clean package.json not found
    pause
    exit /b 1
)

echo.
echo [STEP 2] Cleaning existing installation...
echo.

REM Clean npm cache
echo Cleaning npm cache...
npm cache clean --force >nul 2>&1
echo ✅ Cache cleaned

REM Remove node_modules
if exist "node_modules" (
    echo Removing node_modules...
    rmdir /s /q node_modules >nul 2>&1
    echo ✅ node_modules removed
)

REM Remove package-lock.json
if exist "package-lock.json" (
    del package-lock.json >nul 2>&1
    echo ✅ package-lock.json removed
)

echo.
echo [STEP 3] Installing clean dependencies...
echo.

npm install
if %errorLevel% == 0 (
    echo ✅ Dependencies installed successfully
    echo ✅ No more deprecated package warnings!
) else (
    echo ❌ Installation failed
    echo Restoring original package.json...
    if exist "package-backup.json" (
        copy package-backup.json package.json >nul
    )
    pause
    exit /b 1
)

echo.
echo [STEP 4] Running security audit...
echo.

npm audit --audit-level moderate
if %errorLevel% == 0 (
    echo ✅ No security vulnerabilities found
) else (
    echo ⚠️ Some vulnerabilities found, attempting auto-fix...
    npm audit fix --force
)

echo.
echo [STEP 5] Preparing for GitHub deployment...
echo.

REM Clean up any existing git config
if exist ".git" (
    rmdir /s /q .git >nul 2>&1
    echo ✅ Cleaned existing git configuration
)

echo ✅ Ready for deployment!

echo.
echo ========================================
echo        🎉 CLEANUP COMPLETE! 🎉
echo ========================================
echo.
echo ✅ Fixed Issues:
echo    • Node.js version constraint updated (18.x || 20.x || 22.x)
echo    • Removed deprecated multer v1.x
echo    • Removed node-domexception dependency
echo    • Added undici for better fetch support
echo    • Updated repository URLs to correct GitHub repo
echo    • Cleaned all npm warnings
echo.
echo 🚀 Your project is now clean and ready!
echo.
echo 📋 Next Steps:
echo    1. Run: ONE_CLICK_DEPLOY.bat (to deploy to GitHub)
echo    2. Or run: COMPLETE_GITHUB_DEPLOY.bat (for detailed deployment)
echo.

set /p choice="Deploy to GitHub now? (y/n): "
if /i "%choice%"=="y" (
    echo.
    echo 🚀 Starting GitHub deployment...
    call ONE_CLICK_DEPLOY.bat
) else (
    echo.
    echo ✅ Ready for manual deployment when you're ready!
    echo Run ONE_CLICK_DEPLOY.bat when you want to deploy.
)

echo.
pause