# ADB Installation Guide

This guide will help you install Android Debug Bridge (ADB) for use with the Mobile Device Forensics Application.

## What is ADB?

Android Debug Bridge (ADB) is a versatile command-line tool that lets you communicate with a device. The ADB command facilitates a variety of device actions, such as installing and debugging apps, and it provides access to a Unix shell that you can use to run a variety of commands on a device.

## Installation Methods

### Method 1: Android Studio (Recommended)

1. **Download Android Studio**
   - Visit: https://developer.android.com/studio
   - Download and install Android Studio

2. **Install SDK Platform Tools**
   - Open Android Studio
   - Go to `Tools` → `SDK Manager`
   - In the SDK Tools tab, check "Android SDK Platform-Tools"
   - Click "Apply" to install

3. **Add to System PATH**
   - **Windows:**
     - Add `C:\Users\[USERNAME]\AppData\Local\Android\Sdk\platform-tools` to PATH
     - Or wherever Android Studio installed the SDK
   
   - **macOS/Linux:**
     - Add `~/Library/Android/sdk/platform-tools` to PATH
     - Edit `~/.bashrc` or `~/.zshrc` and add:
       ```bash
       export PATH=$PATH:~/Library/Android/sdk/platform-tools
       ```

### Method 2: Standalone Platform Tools

1. **Download Platform Tools**
   - Visit: https://developer.android.com/studio/releases/platform-tools
   - Download the appropriate version for your OS

2. **Extract and Setup**
   - Extract the downloaded file to a folder (e.g., `C:\platform-tools` on Windows)
   - Add this folder to your system PATH

3. **Verify Installation**
   ```bash
   adb version
   ```

## Device Setup

### Enable Developer Options

1. Go to `Settings` → `About phone`
2. Tap `Build number` 7 times
3. Developer options will be enabled

### Enable USB Debugging

1. Go to `Settings` → `Developer options`
2. Enable `USB debugging`
3. Optionally enable `Wireless debugging` for WiFi ADB

### Connect Device

1. Connect your Android device via USB
2. Allow USB debugging when prompted on device
3. Verify connection:
   ```bash
   adb devices
   ```

## Application Integration

### Server Configuration

The Mobile Device Forensics Application includes an integrated ADB server that:

- Automatically detects ADB installation
- Provides REST API endpoints for device communication
- Supports WebSocket connections for real-time features
- Handles multiple device connections

### Starting the ADB Server

1. **Development Mode:**
   ```bash
   npm run dev
   ```
   This starts both the WiFi server and ADB server.

2. **ADB Server Only:**
   ```bash
   npm run adb-server
   ```

3. **Manual Start:**
   ```bash
   node server/adb-server.js
   ```

### Server Endpoints

The ADB server runs on port 3001 and provides:

- `GET /api/adb/status` - Check ADB availability
- `GET /api/adb/devices` - List connected devices
- `GET /api/adb/device/:id/info` - Get device information
- `POST /api/adb/device/:id/command` - Execute ADB commands
- `POST /api/adb/device/:id/install` - Install APK files
- `POST /api/adb/device/:id/pull` - Pull files from device
- `POST /api/adb/device/:id/push` - Push files to device
- WebSocket endpoint for real-time logcat

## Troubleshooting

### ADB Not Found

**Error:** `ADB is not available. Please install Android SDK Platform Tools.`

**Solutions:**
1. Verify ADB is installed: `adb version`
2. Check PATH environment variable
3. Restart terminal/command prompt after PATH changes
4. Restart the application

### Device Not Detected

**Error:** `No devices found`

**Solutions:**
1. Enable USB debugging on device
2. Accept USB debugging prompt on device
3. Try different USB cable
4. Check device manager (Windows) for driver issues
5. Run `adb devices` to verify connection

### Permission Denied

**Error:** `device unauthorized`

**Solutions:**
1. Check device screen for authorization prompt
2. Accept "Always allow from this computer"
3. Revoke USB debugging authorizations and reconnect
4. Restart ADB server: `adb kill-server && adb start-server`

### WebSocket Connection Failed

**Error:** `Failed to connect to ADB server`

**Solutions:**
1. Ensure ADB server is running on port 3001
2. Check firewall settings
3. Verify server logs for errors
4. Restart the ADB server

## Security Considerations

### USB Debugging Risks

- Only enable USB debugging when needed
- Only authorize trusted computers
- Disable USB debugging when not in use

### Network ADB (Wireless)

- Only use on trusted networks
- Disable wireless debugging after use
- Use strong pairing codes

### Application Security

- The application requires explicit device authorization
- All connections are logged
- Commands are executed with device user permissions
- No root access is required or attempted

## Advanced Features

### Wireless ADB Setup

1. Enable `Wireless debugging` in Developer options
2. Connect device and computer to same WiFi network
3. Use pairing code or QR code to establish connection
4. Device will appear in ADB devices list

### Logcat Monitoring

The application provides real-time logcat monitoring:
- Filter by log level or tags
- Real-time streaming via WebSocket
- Automatic reconnection on disconnection

### File Operations

- Pull files from device storage
- Push files to device
- Install APK files directly
- Browse device file system

## Support

For additional help:

1. Check the application logs in the browser console
2. Verify ADB server logs in the terminal
3. Test ADB connection manually: `adb devices`
4. Ensure device is in developer mode with USB debugging enabled

## Common ADB Commands

```bash
# List connected devices
adb devices

# Get device information
adb shell getprop ro.product.model

# Install APK
adb install app.apk

# Pull file from device
adb pull /sdcard/file.txt ./file.txt

# Push file to device
adb push ./file.txt /sdcard/file.txt

# Start shell session
adb shell

# View logcat
adb logcat

# Restart ADB server
adb kill-server && adb start-server
```