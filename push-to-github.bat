@echo off
echo 🚀 Pushing Mobile Device Forensics Project to GitHub...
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

REM Initialize git repository
echo 📁 Initializing Git repository...
git init

REM Add all files
echo 📦 Adding all files...
git add .

REM Create initial commit
echo 💾 Creating initial commit...
git commit -m "Initial commit: Mobile Device Forensics Platform

🔍 Professional Android device forensics platform featuring:
- Persistent ADB service with auto-restart capabilities
- Wireless device discovery and secure pairing
- VirusTotal malware analysis integration (70+ engines)
- PIN unlock system for forensic access
- Network monitoring and WiFi analysis
- Comprehensive audit logging and evidence integrity
- Windows service support for 24/7 operation
- Cross-platform compatibility (Windows, macOS, Linux)

Built for digital forensics professionals, law enforcement, and security researchers.

Features:
✅ Professional ADB Integration
✅ Wireless Device Discovery  
✅ Advanced Security Analysis
✅ Forensic Data Extraction
✅ Network Intelligence
✅ Audit Logging & Chain of Custody
✅ Service Persistence & Auto-restart
✅ Cross-platform Support

Tech Stack: React, TypeScript, Node.js, Express, WebSocket, Android ADB"

REM Set main branch
echo 🌿 Setting main branch...
git branch -M main

REM Add remote origin
echo 🔗 Adding remote repository...
git remote add origin https://github.com/saidurga144/df-project.git

REM Push to GitHub
echo 🚀 Pushing to GitHub...
git push -u origin main

if %errorLevel% == 0 (
    echo.
    echo ✅ SUCCESS! Project pushed to GitHub successfully!
    echo.
    echo 🌐 Your repository is now available at:
    echo https://github.com/saidurga144/df-project
    echo.
    echo 📋 Next steps:
    echo 1. Visit your repository on GitHub
    echo 2. Add repository description and topics
    echo 3. Enable Issues and Discussions
    echo 4. Set up branch protection rules
    echo 5. Configure security settings
    echo.
    echo 🎉 Your Mobile Device Forensics Platform is now on GitHub!
) else (
    echo.
    echo ❌ Error occurred during push to GitHub
    echo.
    echo 🔧 Troubleshooting:
    echo 1. Check your internet connection
    echo 2. Verify GitHub repository exists and is accessible
    echo 3. Ensure you have push permissions to the repository
    echo 4. Check if you need to authenticate with GitHub
    echo.
    echo 💡 You may need to set up GitHub authentication:
    echo - Personal Access Token: https://github.com/settings/tokens
    echo - SSH Key: https://github.com/settings/keys
    echo - GitHub CLI: gh auth login
)

echo.
pause