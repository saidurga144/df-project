@echo off
echo 🚀 Mobile Device Forensics - Deploy to GitHub
echo Repository: https://github.com/saidurga144/df-project.git
echo.

cd /d "%~dp0"

REM Clean start
if exist ".git" rmdir /s /q .git

echo Step 1: Initialize Git...
git init

echo Step 2: Add files...
git add .

echo Step 3: Create commit...
git commit -m "Mobile Device Forensics Platform - Initial Release"

echo Step 4: Set main branch...
git branch -M main

echo Step 5: Add remote...
git remote add origin https://github.com/saidurga144/df-project.git

echo Step 6: Push to GitHub...
echo.
echo ⚠️  You may be prompted for credentials:
echo    Username: saidurga144
echo    Password: [Use your Personal Access Token]
echo.
git push -u origin main

if %errorLevel% == 0 (
    echo.
    echo ✅ SUCCESS! Repository deployed!
    echo 🌐 https://github.com/saidurga144/df-project
) else (
    echo.
    echo ❌ Failed. Repository might not exist.
    echo 🔧 Run: create-repo-guide.bat to create it first.
)

pause