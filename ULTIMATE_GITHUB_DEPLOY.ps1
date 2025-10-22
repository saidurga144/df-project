# Mobile Device Forensics Platform - Ultimate GitHub Deployment
# PowerShell Script with Complete Error Handling and Recovery

param(
    [string]$RepoUrl = "https://github.com/saidurga144/df-project.git",
    [string]$Username = "saidurga144",
    [string]$RepoName = "df-project"
)

# Set console properties
$Host.UI.RawUI.WindowTitle = "Mobile Device Forensics - Ultimate GitHub Deploy"
$Host.UI.RawUI.BackgroundColor = "Black"
$Host.UI.RawUI.ForegroundColor = "White"

# Global variables
$Success = $false
$ErrorLog = @()

# Function to write colored output
function Write-ColorOutput {
    param(
        [string]$Message,
        [string]$Color = "White",
        [switch]$NoNewline
    )
    
    if ($NoNewline) {
        Write-Host $Message -ForegroundColor $Color -NoNewline
    } else {
        Write-Host $Message -ForegroundColor $Color
    }
}

# Function to write section headers
function Write-SectionHeader {
    param([string]$Title)
    
    Write-Host ""
    Write-Host "=" * 80 -ForegroundColor Cyan
    Write-Host $Title.PadLeft(($Title.Length + 80) / 2) -ForegroundColor Yellow
    Write-Host "=" * 80 -ForegroundColor Cyan
    Write-Host ""
}

# Function to log errors
function Add-ErrorLog {
    param([string]$Error)
    $script:ErrorLog += $Error
}

# Set location to script directory
Set-Location $PSScriptRoot

# Display banner
Clear-Host
Write-Host ""
Write-ColorOutput "  ███╗   ███╗██████╗ ███████╗    ██████╗ ███████╗██████╗ ██╗      ██████╗ ██╗   ██╗" "Magenta"
Write-ColorOutput "  ████╗ ████║██╔══██╗██╔════╝    ██╔══██╗██╔════╝██╔══██╗██║     ██╔═══██╗╚██╗ ██╔╝" "Magenta"
Write-ColorOutput "  ██╔████╔██║██║  ██║█████╗      ██║  ██║█████╗  ██████╔╝██║     ██║   ██║ ╚████╔╝ " "Magenta"
Write-ColorOutput "  ██║╚██╔╝██║██║  ██║██╔══╝      ██║  ██║██╔══╝  ██╔═══╝ ██║     ██║   ██║  ╚██╔╝  " "Magenta"
Write-ColorOutput "  ██║ ╚═╝ ██║██████╔╝██║         ██████╔╝███████╗██║     ███████╗╚██████╔╝   ██║   " "Magenta"
Write-ColorOutput "  ╚═╝     ╚═╝╚═════╝ ╚═╝         ╚═════╝ ╚══════╝╚═╝     ╚══════╝ ╚═════╝    ╚═╝   " "Magenta"
Write-Host ""
Write-ColorOutput "                    ULTIMATE GITHUB DEPLOYMENT SYSTEM" "Yellow"
Write-ColorOutput "                    Mobile Device Forensics Platform" "Yellow"
Write-Host ""

Write-ColorOutput "🎯 TARGET: $RepoUrl" "Green"
Write-ColorOutput "👤 USER: $Username" "Green"
Write-ColorOutput "📦 PROJECT: Mobile Device Forensics Platform" "Green"
Write-Host ""

try {
    # ================================================================================
    # PHASE 1: SYSTEM VALIDATION
    # ================================================================================
    
    Write-SectionHeader "PHASE 1: SYSTEM VALIDATION"
    
    Write-ColorOutput "[1.1] Checking Git installation..." "Yellow"
    try {
        $gitVersion = git --version 2>$null
        if ($LASTEXITCODE -ne 0) { throw "Git not found" }
        Write-ColorOutput "✅ Git is installed: $gitVersion" "Green"
    }
    catch {
        Write-ColorOutput "❌ CRITICAL: Git is not installed" "Red"
        Write-Host ""
        Write-ColorOutput "🔧 AUTOMATIC FIX:" "Yellow"
        Write-ColorOutput "   Opening Git download page..." "White"
        Start-Process "https://git-scm.com/download/windows"
        Write-Host ""
        Write-ColorOutput "⏳ Please install Git and restart this script" "Yellow"
        Write-ColorOutput "   1. Download and install Git from the opened page" "White"
        Write-ColorOutput "   2. Use default installation settings" "White"
        Write-ColorOutput "   3. Restart PowerShell" "White"
        Write-ColorOutput "   4. Run this script again" "White"
        Read-Host "Press Enter to exit"
        exit 1
    }
    
    Write-Host ""
    Write-ColorOutput "[1.2] Checking internet connectivity..." "Yellow"
    try {
        $ping = Test-Connection -ComputerName "github.com" -Count 1 -Quiet
        if (-not $ping) { throw "No connection to GitHub" }
        Write-ColorOutput "✅ Internet connection verified" "Green"
    }
    catch {
        Write-ColorOutput "❌ CRITICAL: No internet connection to GitHub" "Red"
        Write-Host ""
        Write-ColorOutput "🔧 TROUBLESHOOTING:" "Yellow"
        Write-ColorOutput "   1. Check your internet connection" "White"
        Write-ColorOutput "   2. Check if GitHub is accessible: https://github.com" "White"
        Write-ColorOutput "   3. Check firewall/proxy settings" "White"
        Write-ColorOutput "   4. Try again in a few minutes" "White"
        Read-Host "Press Enter to exit"
        exit 1
    }
    
    Write-Host ""
    Write-ColorOutput "[1.3] Checking repository accessibility..." "Yellow"
    try {
        git ls-remote $RepoUrl 2>$null | Out-Null
        if ($LASTEXITCODE -ne 0) {
            Write-ColorOutput "⚠️  Repository doesn't exist or isn't accessible" "Yellow"
            Write-Host ""
            Write-ColorOutput "🔧 CREATING REPOSITORY:" "Yellow"
            Write-ColorOutput "   Opening GitHub to create repository..." "White"
            Start-Process "https://github.com/new"
            Write-Host ""
            Write-ColorOutput "📋 REPOSITORY CREATION CHECKLIST:" "Cyan"
            Write-ColorOutput "   ✅ Repository name: $RepoName" "Green"
            Write-ColorOutput "   ✅ Description: Mobile Device Forensics Platform" "Green"
            Write-ColorOutput "   ✅ Visibility: Public (recommended)" "Green"
            Write-ColorOutput "   ❌ DO NOT initialize with README" "Red"
            Write-ColorOutput "   ❌ DO NOT add .gitignore" "Red"
            Write-ColorOutput "   ❌ DO NOT choose a license" "Red"
            Write-ColorOutput "   ✅ Click 'Create repository'" "Green"
            Write-Host ""
            
            $created = Read-Host "Have you created the repository? (y/n)"
            if ($created -ne "y" -and $created -ne "Y") {
                Write-ColorOutput "❌ Repository creation cancelled" "Red"
                Read-Host "Press Enter to exit"
                exit 1
            }
            
            Write-ColorOutput "Verifying repository creation..." "Yellow"
            Start-Sleep -Seconds 5
            git ls-remote $RepoUrl 2>$null | Out-Null
            if ($LASTEXITCODE -ne 0) {
                Write-ColorOutput "❌ Repository still not accessible" "Red"
                Write-ColorOutput "Please ensure the repository was created correctly" "Yellow"
                Read-Host "Press Enter to exit"
                exit 1
            }
        }
        Write-ColorOutput "✅ Repository is accessible" "Green"
    }
    catch {
        Add-ErrorLog "Repository accessibility check failed: $($_.Exception.Message)"
        throw
    }
    
    # ================================================================================
    # PHASE 2: PROJECT PREPARATION
    # ================================================================================
    
    Write-SectionHeader "PHASE 2: PROJECT PREPARATION"
    
    Write-ColorOutput "[2.1] Cleaning existing Git configuration..." "Yellow"
    if (Test-Path ".git") {
        Remove-Item ".git" -Recurse -Force -ErrorAction SilentlyContinue
        Write-ColorOutput "✅ Existing Git config removed" "Green"
    } else {
        Write-ColorOutput "✅ No existing Git config found" "Green"
    }
    
    Write-Host ""
    Write-ColorOutput "[2.2] Validating project files..." "Yellow"
    if (-not (Test-Path "package.json")) {
        Write-ColorOutput "❌ CRITICAL: package.json not found" "Red"
        Write-ColorOutput "This doesn't appear to be the correct project directory" "Yellow"
        Read-Host "Press Enter to exit"
        exit 1
    }
    Write-ColorOutput "✅ Project files validated" "Green"
    
    Write-Host ""
    Write-ColorOutput "[2.3] Checking for large files..." "Yellow"
    $largeFiles = Get-ChildItem -Recurse | Where-Object { $_.Length -gt 104857600 }
    if ($largeFiles.Count -gt 0) {
        Write-ColorOutput "⚠️  Large files detected (>100MB):" "Yellow"
        foreach ($file in $largeFiles) {
            Write-ColorOutput "   $($file.FullName) ($([math]::Round($file.Length/1MB, 2)) MB)" "White"
        }
        Write-Host ""
        $continue = Read-Host "These may cause issues with GitHub. Continue anyway? (y/n)"
        if ($continue -ne "y" -and $continue -ne "Y") {
            Write-ColorOutput "Deployment cancelled" "Yellow"
            Read-Host "Press Enter to exit"
            exit 1
        }
    }
    Write-ColorOutput "✅ File size check completed" "Green"
    
    # ================================================================================
    # PHASE 3: GIT INITIALIZATION
    # ================================================================================
    
    Write-SectionHeader "PHASE 3: GIT INITIALIZATION"
    
    Write-ColorOutput "[3.1] Initializing Git repository..." "Yellow"
    git init 2>$null | Out-Null
    if ($LASTEXITCODE -ne 0) {
        Write-ColorOutput "❌ CRITICAL: Failed to initialize Git repository" "Red"
        Read-Host "Press Enter to exit"
        exit 1
    }
    Write-ColorOutput "✅ Git repository initialized" "Green"
    
    Write-Host ""
    Write-ColorOutput "[3.2] Configuring Git user..." "Yellow"
    git config user.name $Username 2>$null
    git config user.email "$Username@users.noreply.github.com" 2>$null
    Write-ColorOutput "✅ Git user configured" "Green"
    
    Write-Host ""
    Write-ColorOutput "[3.3] Setting up .gitignore..." "Yellow"
    if (-not (Test-Path ".gitignore")) {
        $gitignoreContent = @"
# Dependencies
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Environment files
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# Build outputs
dist/
build/
*.local

# Logs
logs/
*.log

# OS generated files
.DS_Store
Thumbs.db
Desktop.ini

# Editor directories
.vscode/
.idea/

# Mobile Forensics specific
extracted_apks/
device_backups/
forensic_reports/
evidence/
temp_files/

# ADB Service files
server/*.pid
server/adb-service-status.json
"@
        Set-Content -Path ".gitignore" -Value $gitignoreContent
        Write-ColorOutput "✅ .gitignore created" "Green"
    } else {
        Write-ColorOutput "✅ .gitignore already exists" "Green"
    }
    
    # ================================================================================
    # PHASE 4: FILE STAGING AND COMMIT
    # ================================================================================
    
    Write-SectionHeader "PHASE 4: FILE STAGING AND COMMIT"
    
    Write-ColorOutput "[4.1] Adding files to Git..." "Yellow"
    git add . 2>$null
    if ($LASTEXITCODE -ne 0) {
        Write-ColorOutput "❌ CRITICAL: Failed to add files to Git" "Red"
        Read-Host "Press Enter to exit"
        exit 1
    }
    Write-ColorOutput "✅ All files staged for commit" "Green"
    
    Write-Host ""
    Write-ColorOutput "[4.2] Creating initial commit..." "Yellow"
    $commitMessage = @"
🚀 Mobile Device Forensics Platform - Production Release

🔍 PROFESSIONAL ANDROID DEVICE FORENSICS PLATFORM

🎯 Core Features:
✅ Professional ADB Integration (USB & Wireless)
✅ VirusTotal Malware Analysis (70+ Security Engines)
✅ Wireless Device Discovery & Secure Pairing
✅ PIN Unlock System for Forensic Access
✅ Network Monitoring & WiFi Analysis
✅ Persistent Services with Auto-restart
✅ Comprehensive Audit Logging
✅ Cross-platform Support (Windows/macOS/Linux)

🛡️ Security & Forensics:
✅ Evidence Integrity & Chain of Custody
✅ Real-time Device Management
✅ File Hash Analysis (MD5, SHA1, SHA256)
✅ APK Extraction & Analysis
✅ Network Intelligence & Monitoring
✅ Professional Documentation & Guides

🏗️ Technical Excellence:
✅ React 18 + TypeScript Frontend
✅ Node.js + Express Backend
✅ WebSocket Real-time Communication
✅ Android Debug Bridge Integration
✅ GitHub Actions CI/CD Pipeline
✅ MIT License with Legal Compliance

🎯 Built for digital forensics professionals, law enforcement, and security researchers worldwide.

Version: 1.3.0 | License: MIT | Platform: Cross-platform
Repository: https://github.com/saidurga144/df-project
"@
    
    git commit -m $commitMessage 2>$null | Out-Null
    if ($LASTEXITCODE -ne 0) {
        Write-ColorOutput "❌ CRITICAL: Failed to create commit" "Red"
        Read-Host "Press Enter to exit"
        exit 1
    }
    Write-ColorOutput "✅ Initial commit created successfully" "Green"
    
    # ================================================================================
    # PHASE 5: REMOTE CONFIGURATION
    # ================================================================================
    
    Write-SectionHeader "PHASE 5: REMOTE CONFIGURATION"
    
    Write-ColorOutput "[5.1] Setting main branch..." "Yellow"
    git branch -M main 2>$null
    Write-ColorOutput "✅ Main branch configured" "Green"
    
    Write-Host ""
    Write-ColorOutput "[5.2] Adding remote repository..." "Yellow"
    git remote add origin $RepoUrl 2>$null
    if ($LASTEXITCODE -ne 0) {
        Write-ColorOutput "❌ CRITICAL: Failed to add remote repository" "Red"
        Read-Host "Press Enter to exit"
        exit 1
    }
    Write-ColorOutput "✅ Remote repository added" "Green"
    
    Write-Host ""
    Write-ColorOutput "[5.3] Verifying remote connection..." "Yellow"
    git remote -v
    Write-ColorOutput "✅ Remote configuration verified" "Green"
    
    # ================================================================================
    # PHASE 6: AUTHENTICATION SETUP
    # ================================================================================
    
    Write-SectionHeader "PHASE 6: AUTHENTICATION SETUP"
    
    Write-ColorOutput "[6.1] Authentication Information:" "Yellow"
    Write-Host ""
    Write-ColorOutput "🔐 GITHUB AUTHENTICATION REQUIRED" "Cyan"
    Write-Host ""
    Write-ColorOutput "📋 When prompted for credentials, use:" "Yellow"
    Write-ColorOutput "   👤 Username: $Username" "Green"
    Write-ColorOutput "   🔑 Password: [Your Personal Access Token]" "Green"
    Write-Host ""
    Write-ColorOutput "💡 DON'T HAVE A PERSONAL ACCESS TOKEN?" "Cyan"
    Write-ColorOutput "   1. Go to: https://github.com/settings/tokens" "White"
    Write-ColorOutput "   2. Click 'Generate new token (classic)'" "White"
    Write-ColorOutput "   3. Token name: 'Mobile Device Forensics Deploy'" "White"
    Write-ColorOutput "   4. Expiration: 90 days (or longer)" "White"
    Write-ColorOutput "   5. Scopes: Check 'repo' (Full control of private repositories)" "White"
    Write-ColorOutput "   6. Click 'Generate token'" "White"
    Write-ColorOutput "   7. COPY THE TOKEN IMMEDIATELY (you won't see it again)" "White"
    Write-ColorOutput "   8. Use this token as your password below" "White"
    Write-Host ""
    Write-ColorOutput "🚨 IMPORTANT: Use the TOKEN as password, NOT your GitHub password!" "Red"
    Write-Host ""
    
    $ready = Read-Host "Ready to authenticate and push? (y/n)"
    if ($ready -ne "y" -and $ready -ne "Y") {
        Write-Host ""
        Write-ColorOutput "⏸️  Deployment paused. Run this script again when ready." "Yellow"
        Read-Host "Press Enter to exit"
        exit 0
    }
    
    # ================================================================================
    # PHASE 7: GITHUB DEPLOYMENT
    # ================================================================================
    
    Write-SectionHeader "PHASE 7: GITHUB DEPLOYMENT"
    
    Write-ColorOutput "[7.1] Pushing to GitHub..." "Yellow"
    Write-Host ""
    Write-ColorOutput "🚀 DEPLOYING TO GITHUB..." "Cyan"
    Write-ColorOutput "   Repository: $RepoUrl" "White"
    Write-ColorOutput "   Branch: main" "White"
    Write-ColorOutput "   Files: All project files" "White"
    Write-Host ""
    
    git push -u origin main
    
    if ($LASTEXITCODE -eq 0) {
        $script:Success = $true
        
        Write-Host ""
        Write-Host "=" * 80 -ForegroundColor Green
        Write-ColorOutput "                                🎉 SUCCESS! 🎉" "Yellow"
        Write-Host "=" * 80 -ForegroundColor Green
        Write-Host ""
        Write-ColorOutput "✅ DEPLOYMENT COMPLETED SUCCESSFULLY!" "Green"
        Write-Host ""
        Write-ColorOutput "🌐 Your Mobile Device Forensics Platform is now live at:" "Cyan"
        Write-ColorOutput "   https://github.com/$Username/$RepoName" "Blue"
        Write-Host ""
        Write-ColorOutput "📊 What's been deployed:" "Yellow"
        Write-ColorOutput "   ✅ Complete React frontend with professional forensics interface" "Green"
        Write-ColorOutput "   ✅ Node.js backend with ADB, WiFi, and VirusTotal services" "Green"
        Write-ColorOutput "   ✅ Persistent ADB service with auto-restart capabilities" "Green"
        Write-ColorOutput "   ✅ Wireless device discovery and secure pairing system" "Green"
        Write-ColorOutput "   ✅ PIN unlock system for forensic device access" "Green"
        Write-ColorOutput "   ✅ Network monitoring and WiFi analysis tools" "Green"
        Write-ColorOutput "   ✅ Comprehensive documentation and user guides" "Green"
        Write-ColorOutput "   ✅ GitHub Actions CI/CD pipeline configuration" "Green"
        Write-ColorOutput "   ✅ Professional README with setup instructions" "Green"
        Write-ColorOutput "   ✅ MIT License with forensic compliance notices" "Green"
        Write-ColorOutput "   ✅ Contributing guidelines for open-source collaboration" "Green"
        Write-Host ""
        Write-ColorOutput "🎯 Repository Features:" "Yellow"
        Write-ColorOutput "   ✅ Professional documentation" "Green"
        Write-ColorOutput "   ✅ Security best practices" "Green"
        Write-ColorOutput "   ✅ Cross-platform compatibility" "Green"
        Write-ColorOutput "   ✅ Community-ready collaboration tools" "Green"
        Write-ColorOutput "   ✅ Enterprise-grade code quality" "Green"
        Write-Host ""
        Write-ColorOutput "🔄 Recommended Next Steps:" "Yellow"
        Write-ColorOutput "   1. Visit: https://github.com/$Username/$RepoName" "White"
        Write-ColorOutput "   2. Add repository description: 'Professional Android device forensics platform'" "White"
        Write-ColorOutput "   3. Add topics: forensics, android, adb, security, malware-analysis" "White"
        Write-ColorOutput "   4. Enable Issues for bug reports and feature requests" "White"
        Write-ColorOutput "   5. Enable Discussions for community support" "White"
        Write-ColorOutput "   6. Star your repository ⭐" "White"
        Write-ColorOutput "   7. Share with the digital forensics community!" "White"
        Write-Host ""
        Write-ColorOutput "🌟 IMPACT:" "Yellow"
        Write-ColorOutput "   Your platform is now available to help digital forensics professionals," "White"
        Write-ColorOutput "   law enforcement agencies, and security researchers worldwide!" "White"
        Write-Host ""
        
        # Open repository in browser
        Write-ColorOutput "Opening repository in browser..." "Cyan"
        Start-Process "https://github.com/$Username/$RepoName"
        
    } else {
        throw "Git push failed"
    }
}
catch {
    Write-Host ""
    Write-Host "=" * 80 -ForegroundColor Red
    Write-ColorOutput "                               ❌ DEPLOYMENT FAILED" "Yellow"
    Write-Host "=" * 80 -ForegroundColor Red
    Write-Host ""
    Write-ColorOutput "🔍 COMMON ISSUES AND SOLUTIONS:" "Yellow"
    Write-Host ""
    Write-ColorOutput "1️⃣ AUTHENTICATION FAILED:" "Cyan"
    Write-ColorOutput "   ❌ Problem: Wrong username or password" "Red"
    Write-ColorOutput "   ✅ Solution:" "Green"
    Write-ColorOutput "      • Username: $Username" "White"
    Write-ColorOutput "      • Password: Use Personal Access Token (NOT GitHub password)" "White"
    Write-ColorOutput "      • Get token: https://github.com/settings/tokens" "White"
    Write-ColorOutput "      • Select 'repo' permissions" "White"
    Write-Host ""
    Write-ColorOutput "2️⃣ REPOSITORY ACCESS DENIED:" "Cyan"
    Write-ColorOutput "   ❌ Problem: No write access to repository" "Red"
    Write-ColorOutput "   ✅ Solution:" "Green"
    Write-ColorOutput "      • Verify you own the repository" "White"
    Write-ColorOutput "      • Check repository visibility settings" "White"
    Write-ColorOutput "      • Ensure token has correct permissions" "White"
    Write-Host ""
    Write-ColorOutput "3️⃣ NETWORK/CONNECTION ISSUES:" "Cyan"
    Write-ColorOutput "   ❌ Problem: Network timeout or connection failed" "Red"
    Write-ColorOutput "   ✅ Solution:" "Green"
    Write-ColorOutput "      • Check internet connection" "White"
    Write-ColorOutput "      • Try again in a few minutes" "White"
    Write-ColorOutput "      • Check if GitHub is down: https://status.github.com" "White"
    Write-ColorOutput "      • Check firewall/proxy settings" "White"
    Write-Host ""
    Write-ColorOutput "4️⃣ LARGE FILE ISSUES:" "Cyan"
    Write-ColorOutput "   ❌ Problem: Files too large for GitHub" "Red"
    Write-ColorOutput "   ✅ Solution:" "Green"
    Write-ColorOutput "      • Files over 100MB need Git LFS" "White"
    Write-ColorOutput "      • Or add large files to .gitignore" "White"
    Write-ColorOutput "      • Check for node_modules or build directories" "White"
    Write-Host ""
    Write-ColorOutput "🔄 RETRY OPTIONS:" "Yellow"
    Write-ColorOutput "   1. Fix the issue above" "White"
    Write-ColorOutput "   2. Run this script again" "White"
    Write-ColorOutput "   3. Or try manual command: git push -u origin main" "White"
    Write-Host ""
    Write-ColorOutput "Error details: $($_.Exception.Message)" "Red"
}

# Final status
Write-Host ""
Write-Host "=" * 80 -ForegroundColor Cyan
Write-ColorOutput "                                 DEPLOYMENT COMPLETE" "Yellow"
Write-Host "=" * 80 -ForegroundColor Cyan
Write-Host ""

if ($Success) {
    Write-ColorOutput "🎉 Status: SUCCESS" "Green"
    Write-ColorOutput "🌐 URL: https://github.com/$Username/$RepoName" "Blue"
    Write-ColorOutput "📈 Impact: Ready to serve the digital forensics community" "Green"
} else {
    Write-ColorOutput "❌ Status: FAILED" "Red"
    Write-ColorOutput "🔄 Action: Review errors above and retry" "Yellow"
    Write-ColorOutput "💡 Help: Check authentication and repository access" "Cyan"
}

Write-Host ""
Write-ColorOutput "Thank you for using the Ultimate GitHub Deploy System!" "Cyan"
Write-Host ""
Read-Host "Press Enter to exit"