@echo off
echo 🚀 Quick Deploy to GitHub: df-project
echo.

REM Navigate to project directory
cd /d "%~dp0"

REM Execute the exact commands you provided
echo 📁 Initializing repository...
git init

echo 📦 Adding files...
git add .

echo 💾 First commit...
git commit -m "first commit"

echo 🌿 Setting main branch...
git branch -M main

echo 🔗 Adding remote...
git remote add origin https://github.com/saidurga144/df-project.git

echo 🚀 Pushing to GitHub...
git push -u origin main

echo.
if %errorLevel% == 0 (
    echo ✅ SUCCESS! Repository pushed to GitHub!
    echo 🌐 https://github.com/saidurga144/df-project
) else (
    echo ❌ Push failed. Check authentication and repository access.
)

pause