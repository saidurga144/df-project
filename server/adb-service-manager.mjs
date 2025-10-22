#!/usr/bin/env node

import { spawn, exec } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class ADBServiceManager {
  constructor() {
    this.adbServerProcess = null;
    this.isRunning = false;
    this.restartAttempts = 0;
    this.maxRestartAttempts = 10;
    this.restartDelay = 5000; // 5 seconds
    this.pidFile = path.join(__dirname, 'adb-server.pid');
    this.logFile = path.join(__dirname, 'adb-server.log');
    this.healthCheckInterval = null;
    this.healthCheckFrequency = 30000; // 30 seconds
    
    // Bind methods to preserve context
    this.startADBServer = this.startADBServer.bind(this);
    this.stopADBServer = this.stopADBServer.bind(this);
    this.restartADBServer = this.restartADBServer.bind(this);
    this.healthCheck = this.healthCheck.bind(this);
    
    this.init();
  }

  init() {
    console.log('🚀 Initializing ADB Service Manager...');
    
    // Clean up any existing PID file on startup
    this.cleanupPidFile();
    
    // Set up signal handlers for graceful shutdown
    process.on('SIGINT', this.gracefulShutdown.bind(this));
    process.on('SIGTERM', this.gracefulShutdown.bind(this));
    process.on('SIGHUP', this.restartADBServer.bind(this));
    
    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      this.log(`❌ Uncaught exception: ${error.message}`);
      this.log(error.stack);
      this.gracefulShutdown();
    });
    
    process.on('unhandledRejection', (reason, promise) => {
      this.log(`❌ Unhandled rejection at: ${promise}, reason: ${reason}`);
      this.gracefulShutdown();
    });
    
    // Start the ADB server
    this.startADBServer();
    
    // Start health monitoring
    this.startHealthMonitoring();
  }

  log(message) {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] ${message}`;
    
    console.log(logMessage);
    
    // Also write to log file
    try {
      fs.appendFileSync(this.logFile, logMessage + '\n');
    } catch (error) {
      console.error('Failed to write to log file:', error.message);
    }
  }

  cleanupPidFile() {
    try {
      if (fs.existsSync(this.pidFile)) {
        const pid = fs.readFileSync(this.pidFile, 'utf8').trim();
        this.log(`🧹 Cleaning up old PID file (PID: ${pid})`);
        fs.unlinkSync(this.pidFile);
      }
    } catch (error) {
      this.log(`⚠️ Error cleaning up PID file: ${error.message}`);
    }
  }

  writePidFile() {
    try {
      if (this.adbServerProcess && this.adbServerProcess.pid) {
        fs.writeFileSync(this.pidFile, this.adbServerProcess.pid.toString());
        this.log(`📝 PID file written: ${this.adbServerProcess.pid}`);
      }
    } catch (error) {
      this.log(`⚠️ Error writing PID file: ${error.message}`);
    }
  }

  async startADBServer() {
    if (this.isRunning) {
      this.log('⚠️ ADB server is already running');
      return;
    }

    try {
      this.log('🚀 Starting ADB server...');
      
      // Check if ADB is available
      const adbAvailable = await this.checkADBAvailability();
      if (!adbAvailable) {
        this.log('❌ ADB not available. Please install Android SDK Platform Tools.');
        return;
      }

      // Start the ADB server process
      const serverPath = path.join(__dirname, 'adb-server-enhanced.mjs');
      
      this.adbServerProcess = spawn('node', [serverPath], {
        detached: false, // Keep attached to parent process
        stdio: ['pipe', 'pipe', 'pipe'],
        env: {
          ...process.env,
          ADB_SERVER_PORT: process.env.ADB_SERVER_PORT || '3002',
          NODE_ENV: process.env.NODE_ENV || 'production'
        }
      });

      this.adbServerProcess.stdout.on('data', (data) => {
        const message = data.toString().trim();
        if (message) {
          this.log(`📡 ADB Server: ${message}`);
        }
      });

      this.adbServerProcess.stderr.on('data', (data) => {
        const message = data.toString().trim();
        if (message) {
          this.log(`⚠️ ADB Server Error: ${message}`);
        }
      });

      this.adbServerProcess.on('spawn', () => {
        this.log('✅ ADB server process spawned successfully');
        this.isRunning = true;
        this.restartAttempts = 0;
        this.writePidFile();
      });

      this.adbServerProcess.on('error', (error) => {
        this.log(`❌ ADB server process error: ${error.message}`);
        this.isRunning = false;
        this.handleServerCrash();
      });

      this.adbServerProcess.on('exit', (code, signal) => {
        this.log(`🛑 ADB server process exited with code ${code} and signal ${signal}`);
        this.isRunning = false;
        this.cleanupPidFile();
        
        if (code !== 0 && signal !== 'SIGTERM' && signal !== 'SIGINT') {
          this.handleServerCrash();
        }
      });

      // Give the server time to start
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Verify the server is responding
      const isHealthy = await this.healthCheck();
      if (isHealthy) {
        this.log('✅ ADB server started successfully and is healthy');
      } else {
        this.log('⚠️ ADB server started but health check failed');
      }

    } catch (error) {
      this.log(`❌ Failed to start ADB server: ${error.message}`);
      this.isRunning = false;
      this.handleServerCrash();
    }
  }

  async stopADBServer() {
    if (!this.isRunning || !this.adbServerProcess) {
      this.log('⚠️ ADB server is not running');
      return;
    }

    try {
      this.log('🛑 Stopping ADB server...');
      
      // Send SIGTERM for graceful shutdown
      this.adbServerProcess.kill('SIGTERM');
      
      // Wait for graceful shutdown
      await new Promise((resolve) => {
        const timeout = setTimeout(() => {
          this.log('⚠️ Graceful shutdown timeout, forcing kill...');
          if (this.adbServerProcess) {
            this.adbServerProcess.kill('SIGKILL');
          }
          resolve();
        }, 10000); // 10 second timeout
        
        this.adbServerProcess.on('exit', () => {
          clearTimeout(timeout);
          resolve();
        });
      });
      
      this.adbServerProcess = null;
      this.isRunning = false;
      this.cleanupPidFile();
      
      this.log('✅ ADB server stopped successfully');
      
    } catch (error) {
      this.log(`❌ Error stopping ADB server: ${error.message}`);
    }
  }

  async restartADBServer() {
    this.log('🔄 Restarting ADB server...');
    await this.stopADBServer();
    await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds
    await this.startADBServer();
  }

  async handleServerCrash() {
    if (this.restartAttempts >= this.maxRestartAttempts) {
      this.log(`❌ Maximum restart attempts (${this.maxRestartAttempts}) reached. Giving up.`);
      return;
    }

    this.restartAttempts++;
    const delay = this.restartDelay * this.restartAttempts; // Exponential backoff
    
    this.log(`🔄 Server crashed. Attempting restart ${this.restartAttempts}/${this.maxRestartAttempts} in ${delay}ms...`);
    
    setTimeout(() => {
      this.startADBServer();
    }, delay);
  }

  async checkADBAvailability() {
    return new Promise((resolve) => {
      exec('adb version', (error, stdout) => {
        if (error) {
          this.log('❌ ADB not found in PATH');
          resolve(false);
        } else {
          this.log(`✅ ADB found: ${stdout.trim()}`);
          resolve(true);
        }
      });
    });
  }

  async healthCheck() {
    try {
      const port = process.env.ADB_SERVER_PORT || '3002';
      const response = await fetch(`http://localhost:${port}/api/adb/status`);
      
      if (response.ok) {
        const data = await response.json();
        this.log(`💚 Health check passed: ${data.message}`);
        return true;
      } else {
        this.log(`💔 Health check failed: HTTP ${response.status}`);
        return false;
      }
    } catch (error) {
      this.log(`💔 Health check failed: ${error.message}`);
      return false;
    }
  }

  startHealthMonitoring() {
    this.log('🏥 Starting health monitoring...');
    
    this.healthCheckInterval = setInterval(async () => {
      if (this.isRunning) {
        const isHealthy = await this.healthCheck();
        
        if (!isHealthy) {
          this.log('💔 Health check failed, restarting server...');
          this.handleServerCrash();
        }
      }
    }, this.healthCheckFrequency);
  }

  stopHealthMonitoring() {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
      this.healthCheckInterval = null;
      this.log('🏥 Health monitoring stopped');
    }
  }

  async gracefulShutdown() {
    this.log('🛑 Graceful shutdown initiated...');
    
    this.stopHealthMonitoring();
    await this.stopADBServer();
    
    this.log('✅ Graceful shutdown completed');
    process.exit(0);
  }

  // Public API methods
  getStatus() {
    return {
      isRunning: this.isRunning,
      pid: this.adbServerProcess ? this.adbServerProcess.pid : null,
      restartAttempts: this.restartAttempts,
      uptime: this.isRunning ? process.uptime() : 0,
      logFile: this.logFile,
      pidFile: this.pidFile
    };
  }

  async forceRestart() {
    this.restartAttempts = 0; // Reset restart attempts
    await this.restartADBServer();
  }

  getLogs(lines = 50) {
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

// Create and export the service manager
const adbServiceManager = new ADBServiceManager();

// Export for use in other modules
export default adbServiceManager;

// If this file is run directly, keep the process alive
if (import.meta.url === `file://${process.argv[1]}`) {
  console.log('🔄 ADB Service Manager running in standalone mode...');
  console.log('📝 Logs are written to:', adbServiceManager.logFile);
  console.log('🆔 PID file location:', adbServiceManager.pidFile);
  console.log('🛑 Press Ctrl+C to stop');
  
  // Keep the process alive
  process.stdin.resume();
}