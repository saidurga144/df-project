// Simple test script to verify the WiFi server is working
import { io } from 'socket.io-client';

console.log('Testing Simple WiFi Server...');

// Test REST API
async function testRestAPI() {
  try {
    console.log('\n1. Testing REST API...');
    const response = await fetch('http://localhost:4100/api/wifi/scan');
    const data = await response.json();
    
    if (data.success) {
      console.log(`✅ REST API working - Found ${data.results.length} networks`);
      if (data.results.length > 0) {
        console.log(`   Sample network: ${data.results[0].ssid || 'Hidden'}`);
      }
    } else {
      console.log('❌ REST API failed');
    }
  } catch (error) {
    console.log('❌ REST API error:', error.message);
  }
}

// Test WebSocket
function testWebSocket() {
  return new Promise((resolve) => {
    console.log('\n2. Testing WebSocket...');
    
    const socket = io('http://localhost:4100');
    let receivedData = false;
    
    socket.on('connect', () => {
      console.log('✅ WebSocket connected');
    });
    
    socket.on('wifiScan', (data) => {
      if (!receivedData) {
        receivedData = true;
        console.log(`✅ WebSocket data received - Found ${data.results.length} networks`);
        console.log(`   Timestamp: ${data.timestamp}`);
        socket.close();
        resolve();
      }
    });
    
    socket.on('disconnect', () => {
      console.log('✅ WebSocket disconnected');
    });
    
    socket.on('connect_error', (error) => {
      console.log('❌ WebSocket connection error:', error.message);
      resolve();
    });
    
    // Timeout after 15 seconds
    setTimeout(() => {
      if (!receivedData) {
        console.log('❌ WebSocket timeout - no data received');
        socket.close();
        resolve();
      }
    }, 15000);
  });
}

// Run tests
async function runTests() {
  await testRestAPI();
  await testWebSocket();
  console.log('\n✅ Test completed!');
  process.exit(0);
}

runTests().catch(console.error);