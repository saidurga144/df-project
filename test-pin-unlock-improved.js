#!/usr/bin/env node

import { exec } from 'child_process';

console.log('🔓 Testing Improved PIN Unlock System...\n');

const deviceId = 'V4CEZ9VGPVJNCQN7'; // Replace with your device ID
const testPin = '1234'; // Replace with actual PIN for testing

async function testUnlockAPI() {
  console.log('1️⃣ Testing ADB server connection...');
  
  try {
    const response = await fetch('http://localhost:3001/api/adb/status');
    const status = await response.json();
    
    if (!status.available) {
      console.error('❌ ADB server not available');
      return;
    }
    
    console.log('✅ ADB server is available');
    
    console.log('\n2️⃣ Checking connected devices...');
    const devicesResponse = await fetch('http://localhost:3001/api/adb/devices');
    const devicesData = await devicesResponse.json();
    
    if (devicesData.devices.length === 0) {
      console.error('❌ No devices connected');
      return;
    }
    
    console.log(`✅ Found ${devicesData.devices.length} device(s):`);
    devicesData.devices.forEach(device => {
      console.log(`   📱 ${device.id} (${device.model})`);
    });
    
    const targetDevice = devicesData.devices.find(d => d.id === deviceId) || devicesData.devices[0];
    console.log(`\n3️⃣ Testing unlock on device: ${targetDevice.id}`);
    
    // Test screen state first
    console.log('\n📱 Checking screen state...');
    try {
      const screenResponse = await fetch(`http://localhost:3001/api/adb/device/${targetDevice.id}/screen`);
      const screenData = await screenResponse.json();
      console.log('Screen state:', screenData.screenOn ? 'ON' : 'OFF');
    } catch (error) {
      console.warn('Could not check screen state:', error.message);
    }
    
    // Test battery info
    console.log('\n🔋 Checking battery info...');
    try {
      const batteryResponse = await fetch(`http://localhost:3001/api/adb/device/${targetDevice.id}/battery`);
      const batteryData = await batteryResponse.json();
      console.log('Battery level:', batteryData.batteryInfo.level);
      console.log('Charging status:', batteryData.batteryInfo.chargingStatus);
    } catch (error) {
      console.warn('Could not check battery info:', error.message);
    }
    
    // Test file system access
    console.log('\n📁 Testing file system access...');
    try {
      const filesResponse = await fetch(`http://localhost:3001/api/adb/device/${targetDevice.id}/files?path=/sdcard`);
      const filesData = await filesResponse.json();
      console.log(`Found ${filesData.files?.length || 0} files in /sdcard`);
    } catch (error) {
      console.warn('Could not access file system:', error.message);
    }
    
    // Test PIN unlock (commented out for safety)
    console.log('\n🔓 PIN unlock test (DISABLED for safety)');
    console.log('To test PIN unlock, uncomment the code below and set the correct PIN');
    console.log('⚠️  WARNING: Only test on devices you own!');
    
    /*
    console.log(`\n🔓 Testing PIN unlock with PIN: ${testPin}`);
    console.log('⚠️  Make sure this is the correct PIN for your device!');
    
    const unlockResponse = await fetch(`http://localhost:3001/api/adb/device/${targetDevice.id}/unlock`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ pin: testPin }),
    });
    
    const unlockResult = await unlockResponse.json();
    
    if (unlockResult.success) {
      console.log('✅ Device unlocked successfully!');
      console.log('Method:', unlockResult.method);
      console.log('Details:', unlockResult.details);
    } else {
      console.log('❌ Unlock failed:', unlockResult.message);
      if (unlockResult.reason) {
        console.log('Reason:', unlockResult.reason);
      }
    }
    */
    
    console.log('\n🎉 All API tests completed!');
    console.log('\n💡 To test PIN unlock:');
    console.log('1. Uncomment the PIN unlock test code above');
    console.log('2. Set the correct PIN for your device');
    console.log('3. Ensure you have legal authorization to unlock the device');
    console.log('4. Run the test again');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the test
testUnlockAPI();