// Simple test script to verify Wi-Fi server functionality
import fetch from 'node-fetch';

const API_BASE_URL = 'http://localhost:3001/api';

async function testWifiServer() {
  console.log('Testing Wi-Fi Detection Server...\n');

  try {
    // Test authentication
    console.log('1. Testing authentication...');
    const authResponse = await fetch(`${API_BASE_URL}/auth`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username: 'demo', password: 'demo' }),
    });

    if (!authResponse.ok) {
      throw new Error(`Auth failed: ${authResponse.status}`);
    }

    const authData = await authResponse.json();
    console.log('✅ Authentication successful');
    console.log(`   Token: ${authData.token.substring(0, 20)}...`);
    console.log(`   User: ${authData.user.username}\n`);

    // Test network status
    console.log('2. Testing network status...');
    const statusResponse = await fetch(`${API_BASE_URL}/network/status`, {
      headers: {
        'Authorization': `Bearer ${authData.token}`,
      },
    });

    if (!statusResponse.ok) {
      throw new Error(`Status failed: ${statusResponse.status}`);
    }

    const statusData = await statusResponse.json();
    console.log('✅ Network status retrieved');
    console.log(`   Connected: ${statusData.connected}`);
    console.log(`   SSID: ${statusData.ssid || 'N/A'}`);
    console.log(`   IP Address: ${statusData.ipAddress || 'N/A'}`);
    console.log(`   Nearby Networks: ${statusData.nearbyNetworks.length}`);
    console.log(`   ADB Devices: ${statusData.adbDevicesOnSubnet.length}\n`);

    // Test network scan
    console.log('3. Testing network scan...');
    const scanResponse = await fetch(`${API_BASE_URL}/network/scan`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authData.token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!scanResponse.ok) {
      throw new Error(`Scan failed: ${scanResponse.status}`);
    }

    const scanData = await scanResponse.json();
    console.log('✅ Network scan completed');
    console.log(`   Success: ${scanData.success}`);
    console.log(`   Networks found: ${scanData.data.nearbyNetworks.length}`);
    console.log(`   ADB devices found: ${scanData.data.adbDevicesOnSubnet.length}\n`);

    console.log('🎉 All Wi-Fi server tests passed!');
    console.log('\nServer is ready for frontend integration.');
    console.log('Access the application at: http://localhost:8000/app/wireless-adb');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.log('\nMake sure the Wi-Fi server is running on port 3001');
  }
}

// Run the test
testWifiServer();