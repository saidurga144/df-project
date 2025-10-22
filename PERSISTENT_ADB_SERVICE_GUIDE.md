# 🔄 Persistent ADB Service - Complete Guide

## ✅ Overview

The Persistent ADB Service ensures that the ADB server runs **constantly and permanently** in your Mobile Device Forensics application. It provides:

- **Auto-restart on failure** - Service automatically restarts if it crashes
- **Health monitoring** - Continuous monitoring with automatic recovery
- **System service integration** - Can run as Windows service for permanent operation
- **Graceful error handling** - Robust error recovery and logging
- **Multi-layer redundancy** - Multiple watchdog systems ensure uptime

## 🏗️ Architecture

```
┌─────────────────────────────────────────┐
│           Application Layer             │
├─────────────────────────────────────────┤
│      Persistent ADB Service            │
│      (persistent-adb-service.mjs)       │
├─────────────────────────────────────────┤
│       ADB Service Manager              │
│      (adb-service-manager.mjs)          │
├─────────────────────────────────────────┤
│       Enhanced ADB Server              │
│      (adb-server-enhanced.mjs)          │
├─────────────────────────────────────────┤
│           ADB Binary                    │
└─────────────────────────────────────────┘
```

### Layer Responsibilities:

1. **Persistent ADB Service** - Top-level service manager with system integration
2. **ADB Service Manager** - Process management, health checks, auto-restart
3. **Enhanced ADB Server** - Core ADB functionality and device management
4. **ADB Binary** - Android Debug Bridge executable

## 🚀 Quick Start

### Method 1: Development Mode (Recommended for testing)
```bash
npm start
# or
npm run dev
```

### Method 2: Standalone Persistent Service
```bash
node server/persistent-adb-service.mjs
```

### Method 3: Windows System Service (Permanent installation)
```bash
# Run as Administrator
install-adb-service.bat
```

## 📊 Service Features

### ✅ Auto-Restart Capabilities
- **Process monitoring** - Detects when ADB server crashes
- **Exponential backoff** - Intelligent restart delays
- **Maximum attempts** - Prevents infinite restart loops
- **Health verification** - Ensures service is actually working after restart

### ✅ Health Monitoring
- **HTTP health checks** - Verifies API endpoints are responding
- **Device connectivity** - Monitors ADB device connections
- **Performance metrics** - Tracks service uptime and performance
- **Automatic recovery** - Restarts unhealthy services

### ✅ Logging & Monitoring
- **Comprehensive logging** - All events logged to files
- **Status tracking** - Real-time service status
- **Error reporting** - Detailed error messages and stack traces
- **Performance metrics** - Uptime, restart counts, health status

### ✅ System Integration
- **Windows Service** - Can run as system service
- **Startup integration** - Automatically starts with system
- **Process management** - Proper PID tracking and cleanup
- **Graceful shutdown** - Clean service termination

## 🔧 Configuration

### Environment Variables
```bash
ADB_SERVER_PORT=3002          # Port for ADB server
NODE_ENV=production           # Environment mode
ADB_PATH=adb                  # Path to ADB binary
```

### Service Ports
- **ADB Server**: `http://localhost:3002/api/adb`
- **WiFi Server**: `http://localhost:3000`
- **VirusTotal Proxy**: `http://localhost:3001/api/virustotal`
- **Frontend**: `http://localhost:8000`

## 📁 File Structure

```
server/
├── persistent-adb-service.mjs     # Top-level persistent service
├── adb-service-manager.mjs        # Service manager with auto-restart
├── adb-server-enhanced.mjs        # Core ADB server
├── adb-server.pid                 # Process ID file
├── adb-service-status.json        # Service status file
├── persistent-adb.log             # Persistent service logs
└── adb-server.log                 # ADB server logs
```

## 🔍 Monitoring & Status

### Check Service Status
```bash
# HTTP API
curl http://localhost:3002/api/adb/status

# Status file
cat server/adb-service-status.json
```

### View Logs
```bash
# Persistent service logs
tail -f server/persistent-adb.log

# ADB server logs  
tail -f server/adb-server.log
```

### Health Check Response
```json
{
  "available": true,
  "adbPath": "adb",
  "message": "ADB is available",
  "deviceCount": 2,
  "uptime": 3600,
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

## 🛠️ API Endpoints

### Core Endpoints
- `GET /api/adb/status` - Service health and status
- `GET /api/adb/devices` - List connected devices
- `GET /api/adb/device/:id/info` - Device information
- `POST /api/adb/device/:id/command` - Execute ADB command
- `POST /api/adb/device/:id/unlock` - PIN unlock functionality

### Device Management
- `GET /api/adb/device/:id/battery` - Battery information
- `GET /api/adb/device/:id/files` - File system access
- `GET /api/adb/device/:id/apps` - Installed applications
- `POST /api/adb/device/:id/install` - Install APK
- `POST /api/adb/device/:id/pull` - Pull files from device
- `POST /api/adb/device/:id/push` - Push files to device

## 🔄 Auto-Restart Behavior

### Restart Triggers
1. **Process crash** - ADB server process exits unexpectedly
2. **Health check failure** - HTTP endpoints not responding
3. **Device connectivity loss** - ADB daemon becomes unresponsive
4. **Resource exhaustion** - Memory or CPU issues

### Restart Strategy
```
Attempt 1: Immediate restart
Attempt 2: 5 second delay
Attempt 3: 10 second delay
Attempt 4: 20 second delay
...
Max attempts: 10
```

### Recovery Actions
1. **Graceful shutdown** - SIGTERM signal sent first
2. **Force kill** - SIGKILL if graceful shutdown fails
3. **Cleanup** - Remove PID files and temporary resources
4. **Health verification** - Ensure service is working after restart
5. **Status update** - Update monitoring systems

## 🖥️ Windows Service Installation

### Install as System Service
```bash
# Run as Administrator
install-adb-service.bat
```

### Service Configuration
- **Service Name**: `MobileForensicsADB`
- **Display Name**: `Mobile Device Forensics ADB Service`
- **Startup Type**: `Automatic`
- **Recovery**: `Auto-restart on failure`

### Manage Windows Service
```bash
# Start service
sc start MobileForensicsADB

# Stop service
sc stop MobileForensicsADB

# Check status
sc query MobileForensicsADB

# Uninstall service
uninstall-adb-service.bat
```

## 🔧 Troubleshooting

### Common Issues

#### Service Won't Start
```bash
# Check ADB installation
adb version

# Check port availability
netstat -an | findstr :3002

# Check logs
type server\persistent-adb.log
```

#### Service Keeps Restarting
```bash
# Check system resources
tasklist | findstr node

# Check ADB daemon
adb kill-server
adb start-server

# Review error logs
type server\adb-server.log
```

#### Devices Not Detected
```bash
# Manual ADB check
adb devices -l

# USB debugging enabled?
# Developer options enabled?
# Proper USB drivers installed?
```

### Log Analysis
```bash
# Filter error messages
findstr "ERROR" server\persistent-adb.log

# Check restart events
findstr "Restarting" server\persistent-adb.log

# Monitor health checks
findstr "Health check" server\persistent-adb.log
```

## 📈 Performance Monitoring

### Key Metrics
- **Uptime**: Total service running time
- **Restart Count**: Number of automatic restarts
- **Device Count**: Connected devices
- **Response Time**: API response latency
- **Memory Usage**: Service memory consumption

### Monitoring Commands
```bash
# Service uptime
curl http://localhost:3002/api/adb/status | jq .uptime

# Connected devices
curl http://localhost:3002/api/adb/devices | jq .count

# Process information
tasklist | findstr node
```

## 🔒 Security Considerations

### Access Control
- Service runs with current user privileges
- ADB requires USB debugging enabled on devices
- Network access limited to localhost by default

### Best Practices
1. **Regular updates** - Keep ADB tools updated
2. **Log rotation** - Prevent log files from growing too large
3. **Resource monitoring** - Monitor CPU and memory usage
4. **Access logging** - Log all device access attempts

## 🎯 Success Indicators

You'll know the persistent ADB service is working when:

1. ✅ **Service starts automatically** - No manual intervention needed
2. ✅ **Auto-restart works** - Service recovers from crashes
3. ✅ **Health checks pass** - HTTP endpoints respond correctly
4. ✅ **Devices detected** - Connected Android devices appear
5. ✅ **API functional** - All ADB operations work through API
6. ✅ **Logs generated** - Comprehensive logging active
7. ✅ **Status tracking** - Real-time status information available

## 🚀 Next Steps

1. **Test the service** - Connect devices and verify functionality
2. **Monitor performance** - Watch logs and health metrics
3. **Install as system service** - For permanent operation
4. **Integrate with application** - Use API endpoints in your app
5. **Set up monitoring** - Implement alerting for service issues

The Persistent ADB Service provides enterprise-grade reliability for your mobile device forensics operations! 🎉