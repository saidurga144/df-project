@echo off
echo 🚀 Deploying Mobile Device Forensics Platform to GitHub...
echo.

REM Check if git is installed
git --version >nul 2>&1
if %errorLevel% neq 0 (
    echo ❌ Git is not installed or not in PATH
    echo Please install Git from https://git-scm.com/
    pause
    exit /b 1
)

REM Check if we're in the right directory
if not exist "package.json" (
    echo ❌ package.json not found. Please run this script from the project root directory.
    pause
    exit /b 1
)

echo ✅ Git is installed
echo ✅ In correct directory
echo.

REM Initialize git repository if not already initialized
if not exist ".git" (
    echo 📁 Initializing Git repository...
    git init
    echo ✅ Git repository initialized
) else (
    echo ✅ Git repository already exists
)

REM Add all files
echo 📦 Adding files to Git...
git add .

REM Check if there are changes to commit
git diff --staged --quiet
if %errorLevel% == 0 (
    echo ℹ️ No changes to commit
) else (
    echo 💾 Committing changes...
    git commit -m "Initial commit: Mobile Device Forensics Platform v1.3.0

Features:
- Professional ADB integration with persistent services
- Wireless device discovery and pairing
- VirusTotal malware analysis integration
- PIN unlock system for forensic access
- Network monitoring and WiFi analysis
- Comprehensive audit logging and evidence integrity
- Windows service support for 24/7 operation

Built for digital forensics professionals and security researchers."
    echo ✅ Changes committed
)

echo.
echo 🌐 Ready to push to GitHub!
echo.
echo Next steps:
echo 1. Create a new repository on GitHub.com
echo 2. Copy the repository URL
echo 3. Run the following commands:
echo.
echo    git remote add origin https://github.com/yourusername/mobile-device-forensics.git
echo    git branch -M main
echo    git push -u origin main
echo.
echo 📚 See GITHUB_DEPLOYMENT_GUIDE.md for detailed instructions
echo.

pause