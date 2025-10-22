# ADB Server Integration

## Overview

This application now includes a complete ADB (Android Debug Bridge) server integration that provides professional-grade Android device forensics capabilities.

## Features

### ✅ Real ADB Integration
- **Native ADB Communication**: Direct integration with system ADB installation
- **Multi-Device Support**: Handle multiple connected Android devices simultaneously
- **Real-time Operations**: WebSocket-based real-time logcat and device monitoring
- **File Operations**: Pull/push files, install APKs, browse device storage

### ✅ Professional Dashboard
- **Device Management**: Auto-detection and selection of connected devices
- **System Information**: Comprehensive device details (model, Android version, etc.)
- **Command Terminal**: Execute any ADB shell command with real-time output
- **Quick Actions**: Pre-configured buttons for common forensic operations

### ✅ Advanced Features
- **Logcat Streaming**: Real-time log monitoring with filtering
- **APK Installation**: Direct APK installation to connected devices
- **File Transfer**: Bidirectional file transfer between computer and device
- **Battery Monitoring**: Real-time battery status and system information

## Architecture

```
Frontend (React)          Backend (Node.js)         System
┌─────────────────┐       ┌──────────────────┐      ┌─────────────┐
│ ADB Dashboard   │◄─────►│ ADB Server       │◄────►│ ADB Binary  │
│ - Device List   │ HTTP  │ - REST API       │ exec │ - Commands  │
│ - Commands      │ WS    │ - WebSocket      │      │ - Devices   │
│ - File Ops      │       │ - Device Mgmt    │      │ - Shell     │
└─────────────────┘       └──────────────────┘      └─────────────┘
```

## Quick Start

### 1. Install ADB
```bash
# Download Android SDK Platform Tools
# Add to system PATH
adb version  # Verify installation
```

### 2. Start Application
```bash
npm run dev  # Starts both WiFi and ADB servers
```

### 3. Connect Device
1. Enable USB debugging on Android device
2. Connect via USB cable
3. Accept debugging authorization
4. Open Professional ADB Dashboard

### 4. Access Dashboard
Navigate to: `http://localhost:8000/app/adb-pro`

## API Endpoints

### Device Management
- `GET /api/adb/status` - Check ADB availability
- `GET /api/adb/devices` - List connected devices
- `GET /api/adb/device/:id/info` - Get device details

### Command Execution
- `POST /api/adb/device/:id/command` - Execute shell command
- `POST /api/adb/device/:id/install` - Install APK
- `POST /api/adb/device/:id/pull` - Pull file from device
- `POST /api/adb/device/:id/push` - Push file to device

### Real-time Features
- WebSocket endpoint: `ws://localhost:3001`
- Logcat streaming with filters
- Real-time device monitoring

## Usage Examples

### Execute Commands
```javascript
// Get device model
await executeCommand('getprop ro.product.model');

// List installed packages
await executeCommand('pm list packages');

// Check battery status
await executeCommand('dumpsys battery');
```

### File Operations
```javascript
// Pull file from device
await pullFile('/sdcard/photo.jpg', './downloads/photo.jpg');

// Push file to device
await pushFile('./app.apk', '/sdcard/app.apk');

// Install APK
await installApk('./forensic-tool.apk');
```

### Real-time Monitoring
```javascript
// Start logcat with filters
startLogcat('*:E');  // Error level only

// Listen for log data
onLogcatData((data) => {
  console.log('Log:', data);
});
```

## Security Features

### Device Authorization
- Requires explicit user consent on target device
- "Always allow" option for trusted computers
- Revocable authorization system

### Network Security
- Local server only (localhost:3001)
- No external network exposure
- WebSocket secure connections

### Command Validation
- Input sanitization for shell commands
- Timeout protection for long-running commands
- Error handling and logging

## Troubleshooting

### ADB Not Found
1. Install Android SDK Platform Tools
2. Add ADB to system PATH
3. Restart application
4. Check server logs

### Device Not Detected
1. Enable USB debugging
2. Accept authorization prompt
3. Try different USB cable
4. Check device drivers

### Connection Issues
1. Verify ADB server is running (port 3001)
2. Check firewall settings
3. Restart ADB server
4. Clear device authorizations

## Development

### Server Structure
```
server/
├── adb-server.js          # Main ADB server
├── wifi-server.js         # WiFi scanning server
└── ...

src/
├── services/
│   └── adbService.ts      # ADB API client
├── hooks/
│   └── useAdb.ts          # React ADB hook
└── pages/
    └── ProfessionalAdbDashboard.tsx
```

### Adding New Features
1. Add API endpoint in `server/adb-server.js`
2. Add service method in `src/services/adbService.ts`
3. Update hook in `src/hooks/useAdb.ts`
4. Implement UI in dashboard component

## Performance

### Optimizations
- Async command execution
- WebSocket for real-time data
- Connection pooling for multiple devices
- Efficient error handling

### Limitations
- Requires ADB installation
- USB debugging must be enabled
- Limited by ADB protocol capabilities
- Device-specific command variations

## Future Enhancements

### Planned Features
- [ ] Wireless ADB support
- [ ] Device screenshot capture
- [ ] App data extraction
- [ ] System backup/restore
- [ ] Advanced forensic analysis
- [ ] Multi-device operations
- [ ] Command history and favorites
- [ ] Automated forensic workflows

### Integration Opportunities
- [ ] Evidence management system
- [ ] Report generation
- [ ] Chain of custody tracking
- [ ] Integration with other forensic tools

## Support

For issues or questions:
1. Check ADB installation guide
2. Review server logs
3. Test manual ADB connection
4. Verify device authorization

The ADB integration provides a solid foundation for professional Android device forensics with room for extensive customization and enhancement.