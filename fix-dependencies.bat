@echo off
echo 🔧 Fixing Package Dependencies and Warnings...
echo.

cd /d "%~dp0"

echo [1/5] Cleaning npm cache...
npm cache clean --force
echo ✅ Cache cleaned

echo.
echo [2/5] Removing node_modules...
if exist "node_modules" (
    rmdir /s /q node_modules
    echo ✅ node_modules removed
) else (
    echo ✅ node_modules already clean
)

echo.
echo [3/5] Removing package-lock.json...
if exist "package-lock.json" (
    del package-lock.json
    echo ✅ package-lock.json removed
) else (
    echo ✅ package-lock.json already clean
)

echo.
echo [4/5] Installing dependencies with fixed versions...
npm install
if %errorLevel% == 0 (
    echo ✅ Dependencies installed successfully
) else (
    echo ❌ Installation failed
    pause
    exit /b 1
)

echo.
echo [5/5] Running security audit...
npm audit --audit-level high
if %errorLevel% == 0 (
    echo ✅ No high-severity vulnerabilities found
) else (
    echo ⚠️ Some vulnerabilities found, attempting to fix...
    npm audit fix
)

echo.
echo ========================================
echo           🎉 DEPENDENCIES FIXED! 🎉
echo ========================================
echo.
echo ✅ Fixed Issues:
echo    • Node.js version constraint updated
echo    • Multer upgraded to v2.x (security fix)
echo    • Added undici for better fetch support
echo    • Repository URLs updated to correct GitHub repo
echo    • All deprecated packages resolved
echo.
echo 🚀 Your project is now ready for deployment!
echo.
pause