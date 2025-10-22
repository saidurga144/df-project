#!/usr/bin/env node

import { exec } from 'child_process';

console.log('🔍 Testing ADB Device Connection...\n');

// Test 1: Check ADB version
console.log('1️⃣ Checking ADB installation...');
exec('adb version', (error, stdout, stderr) => {
  if (error) {
    console.error('❌ ADB not found:', error.message);
    return;
  }
  console.log('✅ ADB found:', stdout.trim());
  
  // Test 2: Start ADB server
  console.log('\n2️⃣ Starting ADB server...');
  exec('adb start-server', (error, stdout, stderr) => {
    if (error) {
      console.error('❌ Failed to start ADB server:', error.message);
      return;
    }
    console.log('✅ ADB server started');
    
    // Test 3: List devices
    console.log('\n3️⃣ Checking for connected devices...');
    exec('adb devices -l', (error, stdout, stderr) => {
      if (error) {
        console.error('❌ Failed to list devices:', error.message);
        return;
      }
      
      console.log('📱 Raw ADB output:');
      console.log(stdout);
      
      const lines = stdout.split('\n').slice(1);
      const devices = [];
      
      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('*') && trimmed !== '') {
          const parts = trimmed.split(/\s+/);
          if (parts.length >= 2) {
            devices.push({
              id: parts[0],
              status: parts[1],
              raw: trimmed
            });
          }
        }
      }
      
      if (devices.length === 0) {
        console.log('📱 No devices found');
        console.log('\n💡 To connect a device:');
        console.log('   1. Enable Developer Options on your Android device');
        console.log('   2. Enable USB Debugging');
        console.log('   3. Connect via USB cable');
        console.log('   4. Accept the debugging authorization prompt');
        console.log('   5. Run this test again');
      } else {
        console.log(`✅ Found ${devices.length} device(s):`);
        devices.forEach(device => {
          console.log(`   📱 ${device.id} (${device.status})`);
        });
        
        // Test device communication
        if (devices.length > 0 && devices[0].status === 'device') {
          const deviceId = devices[0].id;
          console.log(`\n4️⃣ Testing communication with ${deviceId}...`);
          
          exec(`adb -s ${deviceId} shell "getprop ro.product.model"`, (error, stdout, stderr) => {
            if (error) {
              console.error('❌ Failed to communicate with device:', error.message);
              return;
            }
            
            const model = stdout.trim();
            console.log(`✅ Device model: ${model}`);
            console.log('\n🎉 Device connection test successful!');
          });
        }
      }
    });
  });
});

console.log('⏳ Running tests...');