#!/usr/bin/env node

import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class PersistentADBService {
  constructor() {
    this.serviceName = 'Mobile-Forensics-ADB-Service';
    this.serviceManager = null;
    this.isServiceRunning = false;
    this.watchdogInterval = null;
    this.watchdogFrequency = 10000; // 10 seconds
    this.logFile = path.join(__dirname, 'persistent-adb.log');
    this.statusFile = path.join(__dirname, 'adb-service-status.json');
    
    this.init();
  }

  log(message) {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] [PERSISTENT-ADB] ${message}`;
    
    console.log(logMessage);
    
    try {
      fs.appendFileSync(this.logFile, logMessage + '\n');
    } catch (error) {
      console.error('Failed to write to log file:', error.message);
    }
  }

  async init() {
    this.log('🚀 Initializing Persistent ADB Service...');
    
    // Set up signal handlers
    process.on('SIGINT', this.shutdown.bind(this));
    process.on('SIGTERM', this.shutdown.bind(this));
    
    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      this.log(`❌ Uncaught exception: ${error.message}`);
      this.restartService();
    });
    
    process.on('unhandledRejection', (reason) => {
      this.log(`❌ Unhandled rejection: ${reason}`);
      this.restartService();
    });
    
    // Start the service
    await this.startService();
    
    // Start watchdog
    this.startWatchdog();
    
    // Update status
    this.updateStatus();
  }

  async startService() {
    if (this.isServiceRunning) {
      this.log('⚠️ Service is already running');
      return;
    }

    try {
      this.log('🚀 Starting ADB Service Manager...');
      
      const serviceManagerPath = path.join(__dirname, 'adb-service-manager.mjs');
      
      this.serviceManager = spawn('node', [serviceManagerPath], {
        detached: false,
        stdio: ['pipe', 'pipe', 'pipe'],
        env: {
          ...process.env,
          ADB_SERVER_PORT: '3002', // Fixed port for ADB server
          NODE_ENV: 'production'
        }
      });

      this.serviceManager.stdout.on('data', (data) => {
        const message = data.toString().trim();
        if (message) {
          this.log(`📡 Service Manager: ${message}`);
        }
      });

      this.serviceManager.stderr.on('data', (data) => {
        const message = data.toString().trim();
        if (message) {
          this.log(`⚠️ Service Manager Error: ${message}`);
        }
      });

      this.serviceManager.on('spawn', () => {
        this.log('✅ ADB Service Manager spawned successfully');
        this.isServiceRunning = true;
        this.updateStatus();
      });

      this.serviceManager.on('error', (error) => {
        this.log(`❌ Service Manager error: ${error.message}`);
        this.isServiceRunning = false;
        this.updateStatus();
        setTimeout(() => this.restartService(), 5000);
      });

      this.serviceManager.on('exit', (code, signal) => {
        this.log(`🛑 Service Manager exited with code ${code} and signal ${signal}`);
        this.isServiceRunning = false;
        this.updateStatus();
        
        if (code !== 0 && signal !== 'SIGTERM' && signal !== 'SIGINT') {
          setTimeout(() => this.restartService(), 5000);
        }
      });

      // Wait for service to initialize
      await new Promise(resolve => setTimeout(resolve, 5000));
      
      this.log('✅ Persistent ADB Service started successfully');
      
    } catch (error) {
      this.log(`❌ Failed to start service: ${error.message}`);
      this.isServiceRunning = false;
      this.updateStatus();
      setTimeout(() => this.restartService(), 5000);
    }
  }

  async stopService() {
    if (!this.isServiceRunning || !this.serviceManager) {
      this.log('⚠️ Service is not running');
      return;
    }

    try {
      this.log('🛑 Stopping ADB Service Manager...');
      
      this.serviceManager.kill('SIGTERM');
      
      await new Promise((resolve) => {
        const timeout = setTimeout(() => {
          this.log('⚠️ Graceful shutdown timeout, forcing kill...');
          if (this.serviceManager) {
            this.serviceManager.kill('SIGKILL');
          }
          resolve();
        }, 15000);
        
        this.serviceManager.on('exit', () => {
          clearTimeout(timeout);
          resolve();
        });
      });
      
      this.serviceManager = null;
      this.isServiceRunning = false;
      this.updateStatus();
      
      this.log('✅ ADB Service Manager stopped');
      
    } catch (error) {
      this.log(`❌ Error stopping service: ${error.message}`);
    }
  }

  async restartService() {
    this.log('🔄 Restarting ADB Service...');
    await this.stopService();
    await new Promise(resolve => setTimeout(resolve, 3000));
    await this.startService();
  }

  startWatchdog() {
    this.log('🐕 Starting service watchdog...');
    
    this.watchdogInterval = setInterval(async () => {
      if (!this.isServiceRunning) {
        this.log('🐕 Watchdog detected service is down, restarting...');
        await this.restartService();
        return;
      }

      // Health check the ADB server through the service manager
      try {
        const response = await fetch('http://localhost:3002/api/adb/status');
        if (!response.ok) {
          this.log('🐕 Watchdog detected unhealthy ADB server, restarting service...');
          await this.restartService();
        } else {
          // Service is healthy, update status
          this.updateStatus();
        }
      } catch (error) {
        this.log(`🐕 Watchdog health check failed: ${error.message}`);
        await this.restartService();
      }
    }, this.watchdogFrequency);
  }

  stopWatchdog() {
    if (this.watchdogInterval) {
      clearInterval(this.watchdogInterval);
      this.watchdogInterval = null;
      this.log('🐕 Service watchdog stopped');
    }
  }

  updateStatus() {
    const status = {
      serviceName: this.serviceName,
      isRunning: this.isServiceRunning,
      pid: this.serviceManager ? this.serviceManager.pid : null,
      startTime: new Date().toISOString(),
      uptime: process.uptime(),
      port: 3002,
      logFile: this.logFile,
      statusFile: this.statusFile,
      lastUpdate: new Date().toISOString()
    };

    try {
      fs.writeFileSync(this.statusFile, JSON.stringify(status, null, 2));
    } catch (error) {
      this.log(`⚠️ Failed to update status file: ${error.message}`);
    }
  }

  async shutdown() {
    this.log('🛑 Persistent ADB Service shutdown initiated...');
    
    this.stopWatchdog();
    await this.stopService();
    
    // Clean up status file
    try {
      if (fs.existsSync(this.statusFile)) {
        fs.unlinkSync(this.statusFile);
      }
    } catch (error) {
      this.log(`⚠️ Error cleaning up status file: ${error.message}`);
    }
    
    this.log('✅ Persistent ADB Service shutdown completed');
    process.exit(0);
  }

  // Public API
  getStatus() {
    try {
      if (fs.existsSync(this.statusFile)) {
        const status = JSON.parse(fs.readFileSync(this.statusFile, 'utf8'));
        return status;
      }
    } catch (error) {
      this.log(`⚠️ Error reading status: ${error.message}`);
    }
    
    return {
      serviceName: this.serviceName,
      isRunning: this.isServiceRunning,
      error: 'Status file not available'
    };
  }

  getLogs(lines = 100) {
    try {
      if (fs.existsSync(this.logFile)) {
        const content = fs.readFileSync(this.logFile, 'utf8');
        const logLines = content.split('\n').filter(line => line.trim());
        return logLines.slice(-lines).join('\n');
      }
      return 'No logs available';
    } catch (error) {
      return `Error reading logs: ${error.message}`;
    }
  }
}

// Create the persistent service
const persistentADBService = new PersistentADBService();

// Export for use in other modules
export default persistentADBService;

// If this file is run directly, keep the process alive
if (import.meta.url === `file://${process.argv[1]}`) {
  console.log('🔄 Persistent ADB Service running...');
  console.log('📝 Logs are written to:', persistentADBService.logFile);
  console.log('📊 Status file location:', persistentADBService.statusFile);
  console.log('🌐 ADB Server will be available at: http://localhost:3002');
  console.log('🛑 Press Ctrl+C to stop');
  
  // Keep the process alive
  process.stdin.resume();
}