# Mobile Device Forensics - GitHub Deployment Script
Write-Host "🚀 Pushing Mobile Device Forensics Project to GitHub..." -ForegroundColor Green
Write-Host "Repository: https://github.com/saidurga144/df-project.git" -ForegroundColor Cyan
Write-Host ""

# Set location to script directory
Set-Location $PSScriptRoot

# Check if git is installed
try {
    $gitVersion = git --version
    Write-Host "✅ Git is available: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Git is not installed or not in PATH" -ForegroundColor Red
    Write-Host "Please install Git from https://git-scm.com/" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""

try {
    # Initialize git repository
    Write-Host "📁 Initializing Git repository..." -ForegroundColor Yellow
    git init

    # Add all files
    Write-Host "📦 Adding all files..." -ForegroundColor Yellow
    git add .

    # Create initial commit
    Write-Host "💾 Creating initial commit..." -ForegroundColor Yellow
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

    # Set main branch
    Write-Host "🌿 Setting main branch..." -ForegroundColor Yellow
    git branch -M main

    # Add remote origin
    Write-Host "🔗 Adding remote repository..." -ForegroundColor Yellow
    git remote add origin https://github.com/saidurga144/df-project.git

    # Push to GitHub
    Write-Host "🚀 Pushing to GitHub..." -ForegroundColor Yellow
    git push -u origin main

    Write-Host ""
    Write-Host "✅ SUCCESS! Project pushed to GitHub successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "🌐 Your repository is now available at:" -ForegroundColor Cyan
    Write-Host "https://github.com/saidurga144/df-project" -ForegroundColor Blue
    Write-Host ""
    Write-Host "📋 Next steps:" -ForegroundColor Yellow
    Write-Host "1. Visit your repository on GitHub" -ForegroundColor White
    Write-Host "2. Add repository description and topics" -ForegroundColor White
    Write-Host "3. Enable Issues and Discussions" -ForegroundColor White
    Write-Host "4. Set up branch protection rules" -ForegroundColor White
    Write-Host "5. Configure security settings" -ForegroundColor White
    Write-Host ""
    Write-Host "🎉 Your Mobile Device Forensics Platform is now on GitHub!" -ForegroundColor Green

} catch {
    Write-Host ""
    Write-Host "❌ Error occurred during push to GitHub" -ForegroundColor Red
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
    Write-Host "🔧 Troubleshooting:" -ForegroundColor Yellow
    Write-Host "1. Check your internet connection" -ForegroundColor White
    Write-Host "2. Verify GitHub repository exists and is accessible" -ForegroundColor White
    Write-Host "3. Ensure you have push permissions to the repository" -ForegroundColor White
    Write-Host "4. Check if you need to authenticate with GitHub" -ForegroundColor White
    Write-Host ""
    Write-Host "💡 You may need to set up GitHub authentication:" -ForegroundColor Cyan
    Write-Host "- Personal Access Token: https://github.com/settings/tokens" -ForegroundColor White
    Write-Host "- SSH Key: https://github.com/settings/keys" -ForegroundColor White
    Write-Host "- GitHub CLI: gh auth login" -ForegroundColor White
}

Write-Host ""
Read-Host "Press Enter to exit"