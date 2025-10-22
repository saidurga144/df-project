@echo off
setlocal enabledelayedexpansion

echo ========================================
echo   MOBILE DEVICE FORENSICS PLATFORM
echo   Complete GitHub Deployment Script
echo ========================================
echo.
echo Repository: https://github.com/saidurga144/df-project
echo.

REM Navigate to script directory
cd /d "%~dp0"

REM Check Git installation
echo [1/8] Checking Git installation...
git --version >nul 2>&1
if %errorLevel% neq 0 (
    echo ❌ ERROR: Git is not installed or not in PATH
    echo.
    echo 🔧 SOLUTION:
    echo 1. Download Git from: https://git-scm.com/download/windows
    echo 2. Install with default settings
    echo 3. Restart command prompt
    echo 4. Run this script again
    echo.
    pause
    exit /b 1
)
echo ✅ Git is installed and ready

REM Clean any existing Git configuration
echo.
echo [2/8] Cleaning existing Git configuration...
if exist ".git" (
    echo Removing existing .git directory...
    rmdir /s /q .git 2>nul
)
git remote remove origin >nul 2>&1
echo ✅ Clean slate ready

REM Initialize Git repository
echo.
echo [3/8] Initializing Git repository...
git init
if %errorLevel% neq 0 (
    echo ❌ ERROR: Failed to initialize Git repository
    pause
    exit /b 1
)
echo ✅ Git repository initialized

REM Configure Git user (required for commits)
echo.
echo [4/8] Configuring Git user...
git config user.name "saidurga144"
git config user.email "saidurga144@users.noreply.github.com"
echo ✅ Git user configured

REM Add all files
echo.
echo [5/8] Adding files to repository...
git add .
if %errorLevel% neq 0 (
    echo ❌ ERROR: Failed to add files
    pause
    exit /b 1
)
echo ✅ All files added successfully

REM Create initial commit
echo.
echo [6/8] Creating initial commit...
git commit -m "Initial commit: Mobile Device Forensics Platform

🔍 Professional Android Device Forensics Platform

Key Features:
✅ Professional ADB Integration (USB & Wireless)
✅ VirusTotal Malware Analysis (70+ engines)
✅ Wireless Device Discovery & Secure Pairing
✅ PIN Unlock System for Forensic Access
✅ Network Monitoring & WiFi Analysis
✅ Persistent Services with Auto-restart
✅ Comprehensive Audit Logging
✅ Cross-platform Support (Windows/macOS/Linux)
✅ Real-time Device Management
✅ Evidence Integrity & Chain of Custody

Built for digital forensics professionals, law enforcement, and security researchers.

Tech Stack: React, TypeScript, Node.js, Express, WebSocket, Android ADB
Version: 1.3.0
License: MIT"

if %errorLevel% neq 0 (
    echo ❌ ERROR: Failed to create commit
    pause
    exit /b 1
)
echo ✅ Initial commit created

REM Set main branch
echo.
echo [7/8] Setting main branch...
git branch -M main
echo ✅ Main branch set

REM Add remote and push
echo.
echo [8/8] Connecting to GitHub and pushing...
echo.
echo 🔗 Adding remote repository...
git remote add origin https://github.com/saidurga144/df-project.git

echo.
echo 🚀 Pushing to GitHub...
echo.
echo ⚠️  AUTHENTICATION REQUIRED:
echo    If prompted for credentials:
echo    Username: saidurga144
echo    Password: [Your Personal Access Token - NOT your GitHub password]
echo.
echo 💡 Don't have a Personal Access Token?
echo    1. Go to: https://github.com/settings/tokens
echo    2. Click "Generate new token (classic)"
echo    3. Select "repo" scope
echo    4. Copy the token and use it as password
echo.
echo 📤 Pushing now...

git push -u origin main

if %errorLevel% == 0 (
    echo.
    echo ========================================
    echo           🎉 SUCCESS! 🎉
    echo ========================================
    echo.
    echo ✅ Your Mobile Device Forensics Platform has been successfully deployed to GitHub!
    echo.
    echo 🌐 Repository URL: https://github.com/saidurga144/df-project
    echo.
    echo 📋 What's been deployed:
    echo    • Complete React frontend with forensics interface
    echo    • Node.js backend with ADB and WiFi services
    echo    • Persistent ADB service with auto-restart
    echo    • VirusTotal malware analysis integration
    echo    • Wireless device discovery system
    echo    • PIN unlock capabilities
    echo    • Network monitoring tools
    echo    • Comprehensive documentation
    echo    • GitHub Actions CI/CD pipeline
    echo    • Professional README and guides
    echo.
    echo 🔄 Next Steps:
    echo    1. Visit: https://github.com/saidurga144/df-project
    echo    2. Add repository description and topics
    echo    3. Enable Issues and Discussions
    echo    4. Star your own repository ⭐
    echo    5. Share with the forensics community!
    echo.
    echo 🎯 Repository Features:
    echo    • Professional documentation
    echo    • MIT License with forensic disclaimers
    echo    • Contribution guidelines
    echo    • Security best practices
    echo    • Cross-platform compatibility
    echo.
) else (
    echo.
    echo ========================================
    echo           ❌ DEPLOYMENT FAILED
    echo ========================================
    echo.
    echo 🔍 Common Issues and Solutions:
    echo.
    echo 1️⃣ REPOSITORY DOESN'T EXIST:
    echo    • Go to: https://github.com/saidurga144
    echo    • Click "New repository"
    echo    • Name: df-project
    echo    • Make it Public
    echo    • DON'T initialize with README/gitignore/license
    echo    • Click "Create repository"
    echo    • Run this script again
    echo.
    echo 2️⃣ AUTHENTICATION FAILED:
    echo    • Username: saidurga144
    echo    • Password: Use Personal Access Token (NOT GitHub password)
    echo    • Get token: https://github.com/settings/tokens
    echo    • Select "repo" permissions
    echo    • Copy token and use as password
    echo.
    echo 3️⃣ PERMISSION DENIED:
    echo    • Make sure you're logged into the correct GitHub account
    echo    • Verify repository ownership
    echo    • Check if repository is private and you have access
    echo.
    echo 4️⃣ NETWORK ISSUES:
    echo    • Check internet connection
    echo    • Try again in a few minutes
    echo    • Check if GitHub is down: https://status.github.com
    echo.
    echo 🔄 After fixing the issue, run this script again.
)

echo.
echo ========================================
echo Press any key to exit...
pause >nul