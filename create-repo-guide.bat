@echo off
echo 📋 GitHub Repository Creation Guide
echo.
echo ❌ The repository 'df-project' doesn't exist yet on GitHub.
echo.
echo 🔧 STEP-BY-STEP FIX:
echo.
echo 1️⃣ CREATE REPOSITORY ON GITHUB:
echo    - Open your browser
echo    - Go to: https://github.com/saidurga144
echo    - Click the green "New" button (or go to https://github.com/new)
echo    - Repository name: df-project
echo    - Description: Mobile Device Forensics Platform
echo    - Make it Public (recommended) or Private
echo    - ❌ DO NOT check "Add a README file"
echo    - ❌ DO NOT check "Add .gitignore"
echo    - ❌ DO NOT check "Choose a license"
echo    - Click "Create repository"
echo.
echo 2️⃣ AFTER CREATING THE REPOSITORY:
echo    - Come back to this folder
echo    - Run: fix-and-deploy.bat
echo.
echo 3️⃣ IF YOU GET AUTHENTICATION ERRORS:
echo    - Username: saidurga144
echo    - Password: Use Personal Access Token (NOT your GitHub password)
echo    - Get token at: https://github.com/settings/tokens
echo    - Click "Generate new token (classic)"
echo    - Select "repo" permissions
echo    - Copy the token and use it as password
echo.
echo 🌐 Repository URL will be: https://github.com/saidurga144/df-project
echo.
echo Press any key to open GitHub in your browser...
pause >nul

REM Open GitHub new repository page
start https://github.com/new

echo.
echo ✅ Browser opened! Create the repository, then run: fix-and-deploy.bat
echo.
pause