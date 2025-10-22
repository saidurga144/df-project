# Mobile Device Forensics Platform - Complete GitHub Deployment
# PowerShell Script with Enhanced Error Handling

param(
    [string]$RepoUrl = "https://github.com/saidurga144/df-project.git",
    [string]$Username = "saidurga144"
)

# Set colors for output
$Host.UI.RawUI.WindowTitle = "Mobile Device Forensics - GitHub Deployment"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   MOBILE DEVICE FORENSICS PLATFORM" -ForegroundColor Yellow
Write-Host "   Complete GitHub Deployment Script" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Repository: $RepoUrl" -ForegroundColor Green
Write-Host ""

# Set location to script directory
Set-Location $PSScriptRoot

# Function to write colored status messages
function Write-Status {
    param([string]$Message, [string]$Status = "INFO")
    switch ($Status) {
        "SUCCESS" { Write-Host "✅ $Message" -ForegroundColor Green }
        "ERROR" { Write-Host "❌ $Message" -ForegroundColor Red }
        "WARNING" { Write-Host "⚠️ $Message" -ForegroundColor Yellow }
        "INFO" { Write-Host "ℹ️ $Message" -ForegroundColor Cyan }
        default { Write-Host $Message }
    }
}

try {
    # Step 1: Check Git installation
    Write-Host "[1/8] Checking Git installation..." -ForegroundColor Yellow
    try {
        $gitVersion = git --version
        Write-Status "Git is installed: $gitVersion" "SUCCESS"
    }
    catch {
        Write-Status "Git is not installed or not in PATH" "ERROR"
        Write-Host ""
        Write-Host "🔧 SOLUTION:" -ForegroundColor Yellow
        Write-Host "1. Download Git from: https://git-scm.com/download/windows" -ForegroundColor White
        Write-Host "2. Install with default settings" -ForegroundColor White
        Write-Host "3. Restart PowerShell" -ForegroundColor White
        Write-Host "4. Run this script again" -ForegroundColor White
        Read-Host "Press Enter to exit"
        exit 1
    }

    # Step 2: Clean existing Git configuration
    Write-Host ""
    Write-Host "[2/8] Cleaning existing Git configuration..." -ForegroundColor Yellow
    if (Test-Path ".git") {
        Remove-Item ".git" -Recurse -Force -ErrorAction SilentlyContinue
        Write-Status "Removed existing .git directory" "SUCCESS"
    }
    git remote remove origin 2>$null
    Write-Status "Clean slate ready" "SUCCESS"

    # Step 3: Initialize Git repository
    Write-Host ""
    Write-Host "[3/8] Initializing Git repository..." -ForegroundColor Yellow
    git init
    if ($LASTEXITCODE -ne 0) {
        Write-Status "Failed to initialize Git repository" "ERROR"
        throw "Git init failed"
    }
    Write-Status "Git repository initialized" "SUCCESS"

    # Step 4: Configure Git user
    Write-Host ""
    Write-Host "[4/8] Configuring Git user..." -ForegroundColor Yellow
    git config user.name $Username
    git config user.email "$Username@users.noreply.github.com"
    Write-Status "Git user configured" "SUCCESS"

    # Step 5: Add all files
    Write-Host ""
    Write-Host "[5/8] Adding files to repository..." -ForegroundColor Yellow
    git add .
    if ($LASTEXITCODE -ne 0) {
        Write-Status "Failed to add files" "ERROR"
        throw "Git add failed"
    }
    Write-Status "All files added successfully" "SUCCESS"

    # Step 6: Create initial commit
    Write-Host ""
    Write-Host "[6/8] Creating initial commit..." -ForegroundColor Yellow
    $commitMessage = @"
Initial commit: Mobile Device Forensics Platform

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
License: MIT
"@

    git commit -m $commitMessage
    if ($LASTEXITCODE -ne 0) {
        Write-Status "Failed to create commit" "ERROR"
        throw "Git commit failed"
    }
    Write-Status "Initial commit created" "SUCCESS"

    # Step 7: Set main branch
    Write-Host ""
    Write-Host "[7/8] Setting main branch..." -ForegroundColor Yellow
    git branch -M main
    Write-Status "Main branch set" "SUCCESS"

    # Step 8: Add remote and push
    Write-Host ""
    Write-Host "[8/8] Connecting to GitHub and pushing..." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "🔗 Adding remote repository..." -ForegroundColor Cyan
    git remote add origin $RepoUrl

    Write-Host ""
    Write-Host "🚀 Pushing to GitHub..." -ForegroundColor Cyan
    Write-Host ""
    Write-Host "⚠️  AUTHENTICATION REQUIRED:" -ForegroundColor Yellow
    Write-Host "   If prompted for credentials:" -ForegroundColor White
    Write-Host "   Username: $Username" -ForegroundColor Green
    Write-Host "   Password: [Your Personal Access Token - NOT your GitHub password]" -ForegroundColor Green
    Write-Host ""
    Write-Host "💡 Don't have a Personal Access Token?" -ForegroundColor Cyan
    Write-Host "   1. Go to: https://github.com/settings/tokens" -ForegroundColor White
    Write-Host "   2. Click 'Generate new token (classic)'" -ForegroundColor White
    Write-Host "   3. Select 'repo' scope" -ForegroundColor White
    Write-Host "   4. Copy the token and use it as password" -ForegroundColor White
    Write-Host ""
    Write-Host "📤 Pushing now..." -ForegroundColor Cyan

    git push -u origin main

    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "========================================" -ForegroundColor Green
        Write-Host "           🎉 SUCCESS! 🎉" -ForegroundColor Yellow
        Write-Host "========================================" -ForegroundColor Green
        Write-Host ""
        Write-Host "✅ Your Mobile Device Forensics Platform has been successfully deployed to GitHub!" -ForegroundColor Green
        Write-Host ""
        Write-Host "🌐 Repository URL: https://github.com/$Username/df-project" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "📋 What's been deployed:" -ForegroundColor Yellow
        Write-Host "   • Complete React frontend with forensics interface" -ForegroundColor White
        Write-Host "   • Node.js backend with ADB and WiFi services" -ForegroundColor White
        Write-Host "   • Persistent ADB service with auto-restart" -ForegroundColor White
        Write-Host "   • VirusTotal malware analysis integration" -ForegroundColor White
        Write-Host "   • Wireless device discovery system" -ForegroundColor White
        Write-Host "   • PIN unlock capabilities" -ForegroundColor White
        Write-Host "   • Network monitoring tools" -ForegroundColor White
        Write-Host "   • Comprehensive documentation" -ForegroundColor White
        Write-Host "   • GitHub Actions CI/CD pipeline" -ForegroundColor White
        Write-Host "   • Professional README and guides" -ForegroundColor White
        Write-Host ""
        Write-Host "🔄 Next Steps:" -ForegroundColor Yellow
        Write-Host "   1. Visit: https://github.com/$Username/df-project" -ForegroundColor White
        Write-Host "   2. Add repository description and topics" -ForegroundColor White
        Write-Host "   3. Enable Issues and Discussions" -ForegroundColor White
        Write-Host "   4. Star your own repository ⭐" -ForegroundColor White
        Write-Host "   5. Share with the forensics community!" -ForegroundColor White
        Write-Host ""
        Write-Host "🎯 Repository Features:" -ForegroundColor Yellow
        Write-Host "   • Professional documentation" -ForegroundColor White
        Write-Host "   • MIT License with forensic disclaimers" -ForegroundColor White
        Write-Host "   • Contribution guidelines" -ForegroundColor White
        Write-Host "   • Security best practices" -ForegroundColor White
        Write-Host "   • Cross-platform compatibility" -ForegroundColor White
    }
    else {
        throw "Git push failed"
    }
}
catch {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Red
    Write-Host "           ❌ DEPLOYMENT FAILED" -ForegroundColor Yellow
    Write-Host "========================================" -ForegroundColor Red
    Write-Host ""
    Write-Host "🔍 Common Issues and Solutions:" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "1️⃣ REPOSITORY DOESN'T EXIST:" -ForegroundColor Cyan
    Write-Host "   • Go to: https://github.com/$Username" -ForegroundColor White
    Write-Host "   • Click 'New repository'" -ForegroundColor White
    Write-Host "   • Name: df-project" -ForegroundColor White
    Write-Host "   • Make it Public" -ForegroundColor White
    Write-Host "   • DON'T initialize with README/gitignore/license" -ForegroundColor White
    Write-Host "   • Click 'Create repository'" -ForegroundColor White
    Write-Host "   • Run this script again" -ForegroundColor White
    Write-Host ""
    Write-Host "2️⃣ AUTHENTICATION FAILED:" -ForegroundColor Cyan
    Write-Host "   • Username: $Username" -ForegroundColor White
    Write-Host "   • Password: Use Personal Access Token (NOT GitHub password)" -ForegroundColor White
    Write-Host "   • Get token: https://github.com/settings/tokens" -ForegroundColor White
    Write-Host "   • Select 'repo' permissions" -ForegroundColor White
    Write-Host "   • Copy token and use as password" -ForegroundColor White
    Write-Host ""
    Write-Host "3️⃣ PERMISSION DENIED:" -ForegroundColor Cyan
    Write-Host "   • Make sure you're logged into the correct GitHub account" -ForegroundColor White
    Write-Host "   • Verify repository ownership" -ForegroundColor White
    Write-Host "   • Check if repository is private and you have access" -ForegroundColor White
    Write-Host ""
    Write-Host "4️⃣ NETWORK ISSUES:" -ForegroundColor Cyan
    Write-Host "   • Check internet connection" -ForegroundColor White
    Write-Host "   • Try again in a few minutes" -ForegroundColor White
    Write-Host "   • Check if GitHub is down: https://status.github.com" -ForegroundColor White
    Write-Host ""
    Write-Host "🔄 After fixing the issue, run this script again." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Error details: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Read-Host "Press Enter to exit"