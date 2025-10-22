@echo off
title Mobile Device Forensics - One Click GitHub Deploy

echo.
echo  ███╗   ███╗██████╗ ███████╗
echo  ████╗ ████║██╔══██╗██╔════╝
echo  ██╔████╔██║██║  ██║█████╗  
echo  ██║╚██╔╝██║██║  ██║██╔══╝  
echo  ██║ ╚═╝ ██║██████╔╝██║     
echo  ╚═╝     ╚═╝╚═════╝ ╚═╝     
echo.
echo  Mobile Device Forensics Platform
echo  One-Click GitHub Deployment
echo.
echo ========================================

cd /d "%~dp0"

echo.
echo 🚀 DEPLOYING TO: https://github.com/saidurga144/df-project
echo.

REM Step 1: Check if repository exists by trying to clone it
echo [STEP 1] Checking if repository exists...
git ls-remote https://github.com/saidurga144/df-project.git >nul 2>&1

if %errorLevel% == 0 (
    echo ✅ Repository exists on GitHub
    set REPO_EXISTS=true
) else (
    echo ⚠️  Repository doesn't exist yet
    set REPO_EXISTS=false
    echo.
    echo 📋 CREATING REPOSITORY:
    echo    1. Opening GitHub in your browser...
    echo    2. Create repository named: df-project
    echo    3. Make it PUBLIC
    echo    4. DON'T initialize with any files
    echo    5. Come back here and press any key
    echo.
    start https://github.com/new
    pause
)

REM Step 2: Clean and initialize
echo.
echo [STEP 2] Preparing local repository...
if exist ".git" rmdir /s /q .git
git init >nul 2>&1
git config user.name "saidurga144" >nul 2>&1
git config user.email "saidurga144@users.noreply.github.com" >nul 2>&1
echo ✅ Local repository ready

REM Step 3: Add and commit
echo.
echo [STEP 3] Adding files and creating commit...
git add . >nul 2>&1
git commit -m "🚀 Mobile Device Forensics Platform - Initial Release

Professional Android device forensics platform with comprehensive features:

🔍 Core Features:
• Professional ADB Integration (USB & Wireless)
• VirusTotal Malware Analysis (70+ security engines)
• Wireless Device Discovery & Secure Pairing
• PIN Unlock System for Forensic Access
• Network Monitoring & WiFi Analysis
• Persistent Services with Auto-restart
• Comprehensive Audit Logging
• Cross-platform Support

🛡️ Security & Forensics:
• Evidence Integrity & Chain of Custody
• Real-time Device Management
• File Hash Analysis (MD5, SHA1, SHA256)
• APK Extraction & Analysis
• Network Intelligence & Monitoring

🏗️ Technical Stack:
• Frontend: React 18 + TypeScript + Tailwind CSS
• Backend: Node.js + Express + WebSocket
• Mobile: Android Debug Bridge (ADB)
• Security: VirusTotal API Integration
• Services: Persistent background services

Built for digital forensics professionals, law enforcement, and security researchers.

Version: 1.3.0 | License: MIT" >nul 2>&1

if %errorLevel% == 0 (
    echo ✅ Files committed successfully
) else (
    echo ❌ Commit failed
    pause
    exit /b 1
)

REM Step 4: Set branch and remote
echo.
echo [STEP 4] Configuring remote repository...
git branch -M main >nul 2>&1
git remote add origin https://github.com/saidurga144/df-project.git >nul 2>&1
echo ✅ Remote configured

REM Step 5: Push to GitHub
echo.
echo [STEP 5] Pushing to GitHub...
echo.
echo 🔐 AUTHENTICATION:
echo    Username: saidurga144
echo    Password: [Use your Personal Access Token]
echo.
echo 💡 Get token at: https://github.com/settings/tokens
echo    (Select 'repo' permissions)
echo.
echo 📤 Pushing now...

git push -u origin main

if %errorLevel% == 0 (
    echo.
    echo ========================================
    echo            🎉 SUCCESS! 🎉
    echo ========================================
    echo.
    echo ✅ DEPLOYMENT COMPLETE!
    echo.
    echo 🌐 Your repository: https://github.com/saidurga144/df-project
    echo.
    echo 📊 What's deployed:
    echo    • Complete forensics platform
    echo    • Professional documentation
    echo    • All source code and services
    echo    • GitHub Actions CI/CD
    echo    • MIT License with legal notices
    echo.
    echo 🎯 Next steps:
    echo    1. Visit your repository
    echo    2. Add description and topics
    echo    3. Enable Issues and Discussions
    echo    4. Share with the community!
    echo.
    echo 🚀 Ready to help forensics professionals worldwide!
    echo.
) else (
    echo.
    echo ❌ PUSH FAILED
    echo.
    echo 🔧 Common solutions:
    echo    • Make sure repository exists on GitHub
    echo    • Use Personal Access Token as password
    echo    • Check internet connection
    echo    • Verify repository permissions
    echo.
    echo 🔄 Run this script again after fixing the issue.
)

echo.
echo ========================================
pause