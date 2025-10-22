@echo off
echo 🔧 Fixing Git Configuration and Deploying to GitHub...
echo Repository: https://github.com/saidurga144/df-project.git
echo.

REM Navigate to project directory
cd /d "%~dp0"

REM Check if git is installed
git --version >nul 2>&1
if %errorLevel% neq 0 (
    echo ❌ Git is not installed or not in PATH
    echo Please install Git from https://git-scm.com/
    pause
    exit /b 1
)

echo ✅ Git is available
echo.

REM Clean up any existing git configuration
echo 🧹 Cleaning up existing Git configuration...
if exist ".git" (
    rmdir /s /q .git
    echo ✅ Removed existing .git directory
)

REM Remove any existing remote configurations
git remote remove origin >nul 2>&1

echo 📁 Initializing fresh Git repository...
git init

echo 👤 Setting up Git user configuration...
git config user.name "saidurga144"
git config user.email "saidurga144@users.noreply.github.com"

echo 📦 Adding all files...
git add .

echo 💾 Creating initial commit...
git commit -m "Initial commit: Mobile Device Forensics Platform

Professional Android device forensics platform with:
- ADB integration (USB & Wireless)
- VirusTotal malware analysis
- Network monitoring and device discovery
- PIN unlock system for forensic access
- Persistent services with auto-restart
- Comprehensive audit logging

Built for digital forensics professionals and security researchers."

echo 🌿 Setting main branch...
git branch -M main

echo 🔗 Adding remote repository...
git remote add origin https://github.com/saidurga144/df-project.git

echo 🚀 Pushing to GitHub...
git push -u origin main

if %errorLevel% == 0 (
    echo.
    echo ✅ SUCCESS! Project pushed to GitHub successfully!
    echo.
    echo 🌐 Your repository is now available at:
    echo https://github.com/saidurga144/df-project
    echo.
) else (
    echo.
    echo ❌ Push failed. This usually means:
    echo.
    echo 🔍 TROUBLESHOOTING STEPS:
    echo.
    echo 1. REPOSITORY DOESN'T EXIST:
    echo    - Go to https://github.com/saidurga144
    echo    - Click "New repository"
    echo    - Name it "df-project"
    echo    - Make it Public
    echo    - Don't initialize with README
    echo    - Click "Create repository"
    echo.
    echo 2. AUTHENTICATION NEEDED:
    echo    - You'll be prompted for username and password
    echo    - Username: saidurga144
    echo    - Password: Use your Personal Access Token (NOT your GitHub password)
    echo    - Get token at: https://github.com/settings/tokens
    echo.
    echo 3. REPOSITORY EXISTS BUT PRIVATE:
    echo    - Make sure you have write access
    echo    - Check repository settings
    echo.
    echo 🔄 After fixing the issue above, run this script again.
)

echo.
pause