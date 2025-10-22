#!/usr/bin/env node

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🚀 Starting Mobile Device Forensics Application...');

// Array to store all child processes
const processes = [];

// Function to spawn a process and track it
function spawnProcess(command, args, name, color = '\x1b[36m', critical = false) {
  console.log(`${color}🔧 Starting ${name}...\x1b[0m`);
  
  const process = spawn(command, args, {
    cwd: __dirname,
    stdio: 'inherit',
    shell: true
  });

  process.on('error', (error) => {
    console.error(`❌ ${name} failed to start:`, error.message);
    
    // Restart critical services
    if (critical) {
      console.log(`${color}🔄 Restarting critical service: ${name}\x1b[0m`);
      setTimeout(() => {
        spawnProcess(command, args, name, color, critical);
      }, 5000);
    }
  });

  process.on('exit', (code, signal) => {
    if (signal) {
      console.log(`🛑 ${name} was killed with signal ${signal}`);
    } else {
      console.log(`🛑 ${name} exited with code ${code}`);
      
      // Restart critical services if they exit unexpectedly
      if (critical && code !== 0 && signal !== 'SIGTERM' && signal !== 'SIGINT') {
        console.log(`${color}🔄 Restarting critical service: ${name}\x1b[0m`);
        setTimeout(() => {
          spawnProcess(command, args, name, color, critical);
        }, 5000);
      }
    }
  });

  processes.push({ process, name, critical });
  return process;
}

// Start all services
const services = [
  {
    command: 'node',
    args: ['server/persistent-adb-service.mjs'],
    name: 'Persistent ADB Service',
    color: '\x1b[31m', // Red (critical service)
    critical: true
  },
  {
    command: 'node',
    args: ['server/wifi-server.js'],
    name: 'WiFi Server',
    color: '\x1b[32m' // Green
  },
  {
    command: 'node',
    args: ['server/simple-virustotal-proxy.mjs'],
    name: 'VirusTotal Proxy',
    color: '\x1b[34m' // Blue
  },
  {
    command: 'npx',
    args: ['vite', '--port', '8000'],
    name: 'Frontend Server',
    color: '\x1b[35m' // Magenta
  }
];

// Start all services
services.forEach(service => {
  spawnProcess(service.command, service.args, service.name, service.color, service.critical);
});

console.log('\n🎉 All services started!');
console.log('📱 Frontend: http://localhost:8000');
console.log('🔧 Persistent ADB Service: http://localhost:3002/api/adb');
console.log('📡 WiFi API: http://localhost:3000');
console.log('🛡️ VirusTotal Proxy: http://localhost:3001/api/virustotal');
console.log('\n📊 Service Status:');
console.log('  🔴 Persistent ADB Service: CRITICAL - Auto-restart enabled');
console.log('  🟢 WiFi Server: Standard service');
console.log('  🔵 VirusTotal Proxy: Standard service');
console.log('  🟣 Frontend Server: Development server');
console.log('\n💡 Press Ctrl+C to stop all services\n');

// Health monitoring for critical services
setTimeout(() => {
  console.log('🏥 Starting health monitoring for critical services...');
  
  setInterval(() => {
    // Check ADB service health
    fetch('http://localhost:3002/api/adb/status')
      .then(response => {
        if (response.ok) {
          console.log('💚 ADB Service: Healthy');
        } else {
          console.log('💔 ADB Service: Unhealthy');
        }
      })
      .catch(() => {
        console.log('💔 ADB Service: Not responding');
      });
  }, 60000); // Check every minute
}, 10000); // Start monitoring after 10 seconds

// Graceful shutdown
function gracefulShutdown(signal) {
  console.log(`\n🛑 Received ${signal}. Shutting down gracefully...`);
  
  processes.forEach(({ process, name }) => {
    console.log(`🛑 Stopping ${name}...`);
    process.kill('SIGTERM');
  });

  // Force exit after 5 seconds
  setTimeout(() => {
    console.log('🔥 Force exiting...');
    process.exit(1);
  }, 5000);
}

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

// Keep the main process alive
process.stdin.resume();