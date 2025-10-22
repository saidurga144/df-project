import express from 'express';
import { exec, spawn } from 'child_process';
import cors from 'cors';
import http from 'http';
import { WebSocketServer } from 'ws';

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

// Middleware
app.use(cors());
app.use(express.json());

// Enhanced ADB Server Class
class EnhancedADBServer {
  constructor() {
    this.adbPath = 'adb';
    this.isAdbAvailable = false;
    this.devices = new Map();
    this.deviceCheckInterval = null;
    this.init();
  }

  async init() {
    console.log('🚀 Initializing Enhanced ADB Server...');
    await this.checkAdbAvailability();
    if (this.isAdbAvailable) {
      await this.startAdbServer();
      await this.refreshDevices();
      this.startDeviceMonitoring();
    }
  }

  async checkAdbAvailability() {
    return new Promise((resolve) => {
      exec(`${this.adbPath} version`, (error, stdout) => {
        if (error) {
          console.error('❌ ADB not found in PATH. Please install Android SDK Platform Tools.');
          console.error('📥 Download from: https://developer.android.com/studio/releases/platform-tools');
          this.isAdbAvailable = false;
        } else {
          console.log('✅ ADB found:', stdout.trim());
          this.isAdbAvailable = true;
        }
        resolve(this.isAdbAvailable);
      });
    });
  }

  async startAdbServer() {
    return new Promise((resolve) => {
      exec(`${this.adbPath} start-server`, (error, stdout, stderr) => {
        if (error) {
          console.error('⚠️ Failed to start ADB server:', error.message);
        } else {
          console.log('🔧 ADB server started successfully');
        }
        resolve();
      });
    });
  }

  async refreshDevices() {
    if (!this.isAdbAvailable) {
      return [];
    }

    return new Promise((resolve) => {
      exec(`${this.adbPath} devices -l`, (error, stdout) => {
        if (error) {
          console.error('❌ Failed to get devices:', error.message);
          resolve([]);
          return;
        }

        const devices = [];
        const lines = stdout.split('\n').slice(1); // Skip header
        
        console.log('📱 Raw ADB output:', stdout);
        
        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed && !trimmed.startsWith('*') && trimmed !== '') {
            const parts = trimmed.split(/\s+/);
            if (parts.length >= 2) {
              const deviceId = parts[0];
              const status = parts[1];
              
              // Parse additional device info from the line
              const deviceInfo = this.parseDeviceInfo(trimmed);
              
              const device = {
                id: deviceId,
                status: status,
                model: deviceInfo.model || 'Unknown Device',
                product: deviceInfo.product || 'unknown',
                device: deviceInfo.device || 'unknown',
                transport_id: deviceInfo.transport_id || null,
                lastSeen: new Date().toISOString()
              };
              
              devices.push(device);
              this.devices.set(deviceId, device);
              
              console.log(`📱 Device found: ${deviceId} (${status}) - ${device.model}`);
            }
          }
        }
        
        console.log(`📊 Total devices found: ${devices.length}`);
        resolve(devices);
      });
    });
  }

  parseDeviceInfo(deviceLine) {
    const info = {
      model: null,
      product: null,
      device: null,
      transport_id: null
    };

    // Parse device info from adb devices -l output
    const modelMatch = deviceLine.match(/model:([^\s]+)/);
    const productMatch = deviceLine.match(/product:([^\s]+)/);
    const deviceMatch = deviceLine.match(/device:([^\s]+)/);
    const transportMatch = deviceLine.match(/transport_id:([^\s]+)/);

    if (modelMatch) info.model = modelMatch[1].replace(/_/g, ' ');
    if (productMatch) info.product = productMatch[1];
    if (deviceMatch) info.device = deviceMatch[1];
    if (transportMatch) info.transport_id = transportMatch[1];

    return info;
  }

  startDeviceMonitoring() {
    console.log('🔄 Starting device monitoring...');
    
    // Check for devices every 5 seconds
    this.deviceCheckInterval = setInterval(async () => {
      try {
        await this.refreshDevices();
      } catch (error) {
        console.error('⚠️ Error during device monitoring:', error.message);
      }
    }, 5000);
  }

  async getDevices() {
    if (!this.isAdbAvailable) {
      throw new Error('ADB is not available. Please install Android SDK Platform Tools.');
    }

    // Always refresh devices when requested
    const devices = await this.refreshDevices();
    return devices;
  }

  async executeCommand(deviceId, command, timeout = 30000) {
    if (!this.isAdbAvailable) {
      throw new Error('ADB is not available');
    }

    return new Promise((resolve, reject) => {
      const fullCommand = deviceId 
        ? `${this.adbPath} -s ${deviceId} shell "${command}"`
        : `${this.adbPath} ${command}`;

      console.log(`🔧 Executing: ${fullCommand}`);

      const process = exec(fullCommand, { timeout }, (error, stdout, stderr) => {
        if (error) {
          if (error.code === 'TIMEOUT') {
            reject(new Error(`Command timed out after ${timeout}ms`));
          } else {
            reject(new Error(`Command failed: ${error.message}`));
          }
          return;
        }

        const result = stdout || stderr || '';
        console.log(`✅ Command result: ${result.substring(0, 100)}...`);
        resolve(result);
      });

      process.on('error', (error) => {
        reject(new Error(`Process error: ${error.message}`));
      });
    });
  }

  async getDeviceInfo(deviceId) {
    const commands = {
      model: 'getprop ro.product.model',
      manufacturer: 'getprop ro.product.manufacturer',
      androidVersion: 'getprop ro.build.version.release',
      apiLevel: 'getprop ro.build.version.sdk',
      serialNumber: 'getprop ro.serialno',
      buildId: 'getprop ro.build.display.id',
      securityPatch: 'getprop ro.build.version.security_patch',
      brand: 'getprop ro.product.brand',
      device: 'getprop ro.product.device',
      board: 'getprop ro.product.board',
      hardware: 'getprop ro.hardware',
      bootloader: 'getprop ro.bootloader'
    };

    const info = {};
    
    console.log(`📱 Getting device info for: ${deviceId}`);
    
    for (const [key, command] of Object.entries(commands)) {
      try {
        const result = await this.executeCommand(deviceId, command, 10000);
        info[key] = result.trim() || 'Unknown';
      } catch (error) {
        console.warn(`⚠️ Failed to get ${key}:`, error.message);
        info[key] = 'Unknown';
      }
    }

    return info;
  }

  async getBatteryInfo(deviceId) {
    try {
      const batteryOutput = await this.executeCommand(deviceId, 'dumpsys battery', 15000);
      const batteryInfo = this.parseBatteryInfo(batteryOutput);
      return batteryInfo;
    } catch (error) {
      console.error('Failed to get battery info:', error.message);
      return { error: error.message };
    }
  }

  parseBatteryInfo(batteryOutput) {
    const info = {
      level: 'Unknown',
      status: 'Unknown',
      health: 'Unknown',
      present: 'Unknown',
      plugged: 'Unknown',
      voltage: 'Unknown',
      temperature: 'Unknown',
      technology: 'Unknown',
      chargingStatus: 'Unknown'
    };

    const lines = batteryOutput.split('\n');
    
    for (const line of lines) {
      const trimmed = line.trim();
      
      if (trimmed.includes('level:')) {
        info.level = trimmed.split(':')[1]?.trim() + '%';
      } else if (trimmed.includes('status:')) {
        const status = trimmed.split(':')[1]?.trim();
        info.status = this.getBatteryStatusText(status);
        info.chargingStatus = status === '2' ? 'Charging' : status === '5' ? 'Full' : 'Not Charging';
      } else if (trimmed.includes('health:')) {
        const health = trimmed.split(':')[1]?.trim();
        info.health = this.getBatteryHealthText(health);
      } else if (trimmed.includes('present:')) {
        info.present = trimmed.split(':')[1]?.trim() === 'true' ? 'Yes' : 'No';
      } else if (trimmed.includes('AC powered:') || trimmed.includes('USB powered:') || trimmed.includes('Wireless powered:')) {
        if (trimmed.includes('true')) {
          info.plugged = trimmed.includes('AC') ? 'AC Adapter' : 
                        trimmed.includes('USB') ? 'USB' : 'Wireless';
        }
      } else if (trimmed.includes('voltage:')) {
        const voltage = parseInt(trimmed.split(':')[1]?.trim()) / 1000;
        info.voltage = voltage.toFixed(2) + 'V';
      } else if (trimmed.includes('temperature:')) {
        const temp = parseInt(trimmed.split(':')[1]?.trim()) / 10;
        info.temperature = temp.toFixed(1) + '°C';
      } else if (trimmed.includes('technology:')) {
        info.technology = trimmed.split(':')[1]?.trim();
      }
    }

    return info;
  }

  getBatteryStatusText(status) {
    const statusMap = {
      '1': 'Unknown',
      '2': 'Charging',
      '3': 'Discharging',
      '4': 'Not Charging',
      '5': 'Full'
    };
    return statusMap[status] || 'Unknown';
  }

  getBatteryHealthText(health) {
    const healthMap = {
      '1': 'Unknown',
      '2': 'Good',
      '3': 'Overheat',
      '4': 'Dead',
      '5': 'Over Voltage',
      '6': 'Unspecified Failure',
      '7': 'Cold'
    };
    return healthMap[health] || 'Unknown';
  }

  async getFileSystem(deviceId, path = '/sdcard') {
    try {
      const output = await this.executeCommand(deviceId, `ls -la "${path}"`, 15000);
      return this.parseFileSystemOutput(output, path);
    } catch (error) {
      console.error('Failed to get file system:', error.message);
      return { error: error.message, files: [] };
    }
  }

  parseFileSystemOutput(output, currentPath) {
    const files = [];
    const lines = output.split('\n');
    
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('total') && trimmed !== '') {
        const parts = trimmed.split(/\s+/);
        if (parts.length >= 8) {
          const permissions = parts[0];
          const size = parts[4];
          const date = `${parts[5]} ${parts[6]} ${parts[7]}`;
          const name = parts.slice(8).join(' ');
          
          if (name !== '.' && name !== '..') {
            files.push({
              name,
              permissions,
              size: this.formatFileSize(size),
              date,
              type: permissions.startsWith('d') ? 'directory' : 'file',
              path: `${currentPath}/${name}`
            });
          }
        }
      }
    }
    
    return { files, currentPath };
  }

  formatFileSize(bytes) {
    if (isNaN(bytes)) return bytes;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 B';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  }

  async unlockDevice(deviceId, pin) {
    try {
      console.log(`🔓 Attempting to unlock device ${deviceId} with PIN`);
      
      // Check initial lock state
      const initialLockState = await this.checkLockState(deviceId);
      console.log('Initial lock state:', initialLockState);
      
      // Wake up the device
      await this.executeCommand(deviceId, 'input keyevent KEYCODE_WAKEUP');
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Swipe up to show lock screen (try multiple swipe patterns)
      await this.executeCommand(deviceId, 'input swipe 500 1500 500 500');
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Alternative swipe if first doesn't work
      await this.executeCommand(deviceId, 'input keyevent KEYCODE_MENU');
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Enter PIN digit by digit
      console.log(`Entering PIN: ${pin}`);
      for (const digit of pin) {
        await this.executeCommand(deviceId, `input text ${digit}`);
        await new Promise(resolve => setTimeout(resolve, 300));
      }
      
      // Press enter/confirm
      await this.executeCommand(deviceId, 'input keyevent KEYCODE_ENTER');
      await new Promise(resolve => setTimeout(resolve, 3000)); // Wait longer for unlock
      
      // Multiple verification methods
      const verificationResults = await this.verifyUnlock(deviceId);
      
      if (verificationResults.isUnlocked) {
        console.log('✅ Device successfully unlocked');
        return { 
          success: true, 
          message: 'Device unlocked successfully',
          method: verificationResults.method,
          details: verificationResults.details
        };
      } else {
        console.log('❌ Device unlock failed');
        return { 
          success: false, 
          message: verificationResults.reason || 'PIN unlock failed - please verify PIN is correct',
          attempts: verificationResults.attempts
        };
      }
      
    } catch (error) {
      console.error('PIN unlock error:', error.message);
      return { success: false, message: `Unlock process failed: ${error.message}` };
    }
  }

  async checkLockState(deviceId) {
    try {
      // Check if keyguard is active
      const keyguardState = await this.executeCommand(deviceId, 'dumpsys window | grep "mDreamingLockscreen\\|mShowingLockscreen\\|isStatusBarKeyguard"');
      
      // Check if device is secured
      const securityState = await this.executeCommand(deviceId, 'dumpsys trust');
      
      return {
        keyguard: keyguardState,
        security: securityState,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.warn('Could not check lock state:', error.message);
      return { error: error.message };
    }
  }

  async verifyUnlock(deviceId) {
    const verificationMethods = [
      {
        name: 'homescreen_access',
        test: async () => {
          try {
            // Try to access home screen
            await this.executeCommand(deviceId, 'input keyevent KEYCODE_HOME');
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Check current activity
            const activity = await this.executeCommand(deviceId, 'dumpsys activity activities | grep "mResumedActivity"');
            return {
              success: !activity.includes('Keyguard') && !activity.includes('LockScreen'),
              details: activity
            };
          } catch (error) {
            return { success: false, error: error.message };
          }
        }
      },
      {
        name: 'settings_access',
        test: async () => {
          try {
            // Try to open settings
            const result = await this.executeCommand(deviceId, 'am start -a android.settings.SETTINGS');
            return {
              success: !result.includes('Error') && !result.includes('Permission'),
              details: result
            };
          } catch (error) {
            return { success: false, error: error.message };
          }
        }
      },
      {
        name: 'window_state',
        test: async () => {
          try {
            // Check window state
            const windowState = await this.executeCommand(deviceId, 'dumpsys window | grep "mCurrentFocus\\|mFocusedApp"');
            return {
              success: !windowState.includes('Keyguard') && !windowState.includes('LockScreen'),
              details: windowState
            };
          } catch (error) {
            return { success: false, error: error.message };
          }
        }
      },
      {
        name: 'package_manager',
        test: async () => {
          try {
            // Try to list packages (requires unlocked state for some devices)
            const packages = await this.executeCommand(deviceId, 'pm list packages | head -5');
            return {
              success: packages.includes('package:') && packages.length > 10,
              details: `Found ${packages.split('\n').length} packages`
            };
          } catch (error) {
            return { success: false, error: error.message };
          }
        }
      }
    ];

    let successfulMethods = [];
    let failedMethods = [];

    for (const method of verificationMethods) {
      try {
        console.log(`Testing unlock verification: ${method.name}`);
        const result = await method.test();
        
        if (result.success) {
          successfulMethods.push({
            method: method.name,
            details: result.details
          });
        } else {
          failedMethods.push({
            method: method.name,
            error: result.error || result.details
          });
        }
      } catch (error) {
        failedMethods.push({
          method: method.name,
          error: error.message
        });
      }
    }

    // Consider unlocked if at least 2 methods succeed
    const isUnlocked = successfulMethods.length >= 2;
    
    return {
      isUnlocked,
      method: successfulMethods.length > 0 ? successfulMethods[0].method : null,
      details: {
        successful: successfulMethods,
        failed: failedMethods,
        successCount: successfulMethods.length,
        totalTests: verificationMethods.length
      },
      reason: !isUnlocked ? `Only ${successfulMethods.length}/${verificationMethods.length} verification methods succeeded` : null,
      attempts: verificationMethods.length
    };
  }

  async getScreenState(deviceId) {
    try {
      const output = await this.executeCommand(deviceId, 'dumpsys power | grep "Display Power"');
      const isScreenOn = output.includes('ON');
      return { screenOn: isScreenOn, output };
    } catch (error) {
      return { screenOn: false, error: error.message };
    }
  }

  async getInstalledApps(deviceId) {
    try {
      const output = await this.executeCommand(deviceId, 'pm list packages -f', 15000);
      const apps = [];
      const lines = output.split('\n');
      
      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('package:')) {
          const match = trimmed.match(/package:(.+?)=(.+)/);
          if (match) {
            const apkPath = match[1];
            const packageName = match[2];
            
            // Get app info
            try {
              const appInfo = await this.executeCommand(deviceId, `dumpsys package ${packageName} | grep "versionName\\|versionCode"`, 5000);
              const versionMatch = appInfo.match(/versionName=([^\s]+)/);
              const codeMatch = appInfo.match(/versionCode=([^\s]+)/);
              
              apps.push({
                packageName,
                apkPath,
                versionName: versionMatch ? versionMatch[1] : 'Unknown',
                versionCode: codeMatch ? codeMatch[1] : 'Unknown'
              });
            } catch (error) {
              apps.push({
                packageName,
                apkPath,
                versionName: 'Unknown',
                versionCode: 'Unknown'
              });
            }
          }
        }
      }
      
      return apps;
    } catch (error) {
      console.error('Failed to get installed apps:', error.message);
      return [];
    }
  }

  async extractApk(deviceId, packageName) {
    try {
      // Get APK path
      const pathOutput = await this.executeCommand(deviceId, `pm path ${packageName}`);
      const pathMatch = pathOutput.match(/package:(.+)/);
      
      if (!pathMatch) {
        throw new Error('APK path not found');
      }
      
      const apkPath = pathMatch[1].trim();
      const localPath = `./extracted_apks/${packageName}.apk`;
      
      // Create directory if it doesn't exist
      const fs = await import('fs');
      const path = await import('path');
      const dir = path.dirname(localPath);
      
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      
      // Pull APK from device
      await this.executeCommand(null, `pull "${apkPath}" "${localPath}"`);
      
      return localPath;
    } catch (error) {
      throw new Error(`Failed to extract APK: ${error.message}`);
    }
  }

  async installApk(deviceId, apkPath) {
    if (!this.isAdbAvailable) {
      throw new Error('ADB is not available');
    }

    return new Promise((resolve, reject) => {
      const command = `${this.adbPath} -s ${deviceId} install "${apkPath}"`;
      
      exec(command, (error, stdout, stderr) => {
        if (error) {
          reject(new Error(`APK installation failed: ${error.message}`));
          return;
        }

        if (stdout.includes('Success')) {
          resolve('APK installed successfully');
        } else {
          reject(new Error(`Installation failed: ${stdout || stderr}`));
        }
      });
    });
  }

  async pullFile(deviceId, remotePath, localPath) {
    const command = `${this.adbPath} -s ${deviceId} pull "${remotePath}" "${localPath}"`;
    return this.executeCommand(null, command.replace(`${this.adbPath} `, ''));
  }

  async pushFile(deviceId, localPath, remotePath) {
    const command = `${this.adbPath} -s ${deviceId} push "${localPath}" "${remotePath}"`;
    return this.executeCommand(null, command.replace(`${this.adbPath} `, ''));
  }

  // Cleanup method
  cleanup() {
    if (this.deviceCheckInterval) {
      clearInterval(this.deviceCheckInterval);
      console.log('🛑 Device monitoring stopped');
    }
  }
}

const adbServer = new EnhancedADBServer();

// Enhanced API Routes
app.get('/api/adb/status', async (req, res) => {
  try {
    const deviceCount = adbServer.devices.size;
    res.json({
      available: adbServer.isAdbAvailable,
      adbPath: adbServer.adbPath,
      message: adbServer.isAdbAvailable ? 'ADB is available' : 'ADB server not available',
      deviceCount: deviceCount,
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/adb/devices', async (req, res) => {
  try {
    const devices = await adbServer.getDevices();
    res.json({ 
      devices,
      count: devices.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('❌ Error getting devices:', error.message);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/adb/device/:deviceId/info', async (req, res) => {
  try {
    const { deviceId } = req.params;
    const info = await adbServer.getDeviceInfo(deviceId);
    res.json({ info });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/adb/device/:deviceId/command', async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { command, timeout } = req.body;
    
    if (!command) {
      return res.status(400).json({ error: 'Command is required' });
    }

    const result = await adbServer.executeCommand(deviceId, command, timeout);
    res.json({ result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/adb/device/:deviceId/install', async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { apkPath } = req.body;
    
    if (!apkPath) {
      return res.status(400).json({ error: 'APK path is required' });
    }

    const result = await adbServer.installApk(deviceId, apkPath);
    res.json({ result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/adb/device/:deviceId/pull', async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { remotePath, localPath } = req.body;
    
    if (!remotePath || !localPath) {
      return res.status(400).json({ error: 'Remote path and local path are required' });
    }

    const result = await adbServer.pullFile(deviceId, remotePath, localPath);
    res.json({ result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/adb/device/:deviceId/push', async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { localPath, remotePath } = req.body;
    
    if (!localPath || !remotePath) {
      return res.status(400).json({ error: 'Local path and remote path are required' });
    }

    const result = await adbServer.pushFile(deviceId, localPath, remotePath);
    res.json({ result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Battery and charging status
app.get('/api/adb/device/:deviceId/battery', async (req, res) => {
  try {
    const { deviceId } = req.params;
    const batteryInfo = await adbServer.getBatteryInfo(deviceId);
    res.json({ batteryInfo });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// File system access
app.get('/api/adb/device/:deviceId/files', async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { path } = req.query;
    const fileSystem = await adbServer.getFileSystem(deviceId, path || '/sdcard');
    res.json(fileSystem);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PIN unlock functionality
app.post('/api/adb/device/:deviceId/unlock', async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { pin } = req.body;
    
    if (!pin) {
      return res.status(400).json({ error: 'PIN is required' });
    }

    const result = await adbServer.unlockDevice(deviceId, pin);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Screen state
app.get('/api/adb/device/:deviceId/screen', async (req, res) => {
  try {
    const { deviceId } = req.params;
    const screenState = await adbServer.getScreenState(deviceId);
    res.json(screenState);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get installed apps for malware analysis
app.get('/api/adb/device/:deviceId/apps', async (req, res) => {
  try {
    const { deviceId } = req.params;
    const apps = await adbServer.getInstalledApps(deviceId);
    res.json({ apps });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Extract APK for analysis
app.post('/api/adb/device/:deviceId/extract-apk', async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { packageName } = req.body;
    
    if (!packageName) {
      return res.status(400).json({ error: 'Package name is required' });
    }

    const apkPath = await adbServer.extractApk(deviceId, packageName);
    res.json({ apkPath });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// WebSocket for real-time updates
wss.on('connection', (ws) => {
  console.log('🔌 Client connected to ADB WebSocket');
  
  // Send current device list immediately
  ws.send(JSON.stringify({
    type: 'device_list',
    devices: Array.from(adbServer.devices.values())
  }));
  
  ws.on('close', () => {
    console.log('🔌 Client disconnected from ADB WebSocket');
  });
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('🛑 Shutting down ADB server...');
  adbServer.cleanup();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('🛑 Shutting down ADB server...');
  adbServer.cleanup();
  process.exit(0);
});

// Start server
const PORT = process.env.ADB_SERVER_PORT || 3001;
server.listen(PORT, () => {
  console.log(`🚀 Enhanced ADB Server running on port ${PORT}`);
  console.log(`📡 HTTP API endpoint: http://localhost:${PORT}/api/adb`);
  console.log(`🔌 WebSocket endpoint: ws://localhost:${PORT}`);
});

export { adbServer, app, server };