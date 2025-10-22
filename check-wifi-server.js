// Simple script to check if WiFi server is running
async function checkWifiServer() {
  console.log('Checking WiFi server status...');
  
  try {
    const response = await fetch('http://localhost:4100/api/wifi/scan', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout ? AbortSignal.timeout(3000) : undefined
    });
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ WiFi server is running');
      console.log(`   Found ${data.results?.length || 0} networks`);
      return true;
    } else {
      console.log('❌ WiFi server responded with error:', response.status);
      return false;
    }
  } catch (error) {
    console.log('❌ WiFi server is not running:', error.message);
    console.log('   To start the server, run: npm run server');
    return false;
  }
}

// Run the check
checkWifiServer();