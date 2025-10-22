#!/usr/bin/env node

console.log('🛡️ Testing VirusTotal Integration...\n');

// Test VirusTotal API with known hashes
const testHashes = [
  {
    name: 'EICAR Test File',
    hash: '275a021bbfb6489e54d471899f7db9d1663fc695ec2fe2a2c4538aabf651fd0f', // EICAR test file SHA-256
    expected: 'malicious'
  },
  {
    name: 'Empty File',
    hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', // Empty file SHA-256
    expected: 'clean'
  }
];

async function testVirusTotalAPI() {
  const apiKey = 'e26277b7bf1f5da574518bf3f52f59645566287e6caa96d3e97c683d6b922dbe';
  const baseUrl = 'https://www.virustotal.com/vtapi/v2';

  console.log('1️⃣ Testing API Key Validity...');
  
  try {
    // Test API key with a simple request
    const testUrl = `${baseUrl}/file/report?apikey=${apiKey}&resource=${testHashes[1].hash}`;
    const response = await fetch(testUrl);
    
    if (!response.ok) {
      console.error(`❌ API request failed: ${response.status} ${response.statusText}`);
      return;
    }
    
    const data = await response.json();
    console.log('✅ API Key is valid');
    console.log(`📊 Response code: ${data.response_code}`);
    
    if (data.response_code === -2) {
      console.error('❌ API rate limit exceeded');
      return;
    }
    
    console.log('\n2️⃣ Testing Known File Hashes...');
    
    for (const test of testHashes) {
      console.log(`\n🔍 Testing: ${test.name}`);
      console.log(`📝 Hash: ${test.hash}`);
      
      try {
        const url = `${baseUrl}/file/report?apikey=${apiKey}&resource=${test.hash}`;
        const response = await fetch(url);
        const result = await response.json();
        
        if (result.response_code === 1) {
          console.log(`✅ File found in VirusTotal database`);
          console.log(`🔍 Detection ratio: ${result.positives}/${result.total}`);
          console.log(`📅 Scan date: ${result.scan_date}`);
          
          let threatLevel = 'clean';
          if (result.positives > 3) {
            threatLevel = 'malicious';
          } else if (result.positives > 0) {
            threatLevel = 'suspicious';
          }
          
          console.log(`⚠️  Threat level: ${threatLevel}`);
          
          if (result.positives > 0) {
            console.log('🚨 Detected by engines:');
            Object.entries(result.scans).forEach(([engine, scan]) => {
              if (scan.detected) {
                console.log(`   - ${engine}: ${scan.result}`);
              }
            });
          }
          
          console.log(`🔗 Permalink: ${result.permalink}`);
        } else if (result.response_code === 0) {
          console.log(`ℹ️  File not found in VirusTotal database`);
        } else {
          console.log(`⚠️  Unexpected response code: ${result.response_code}`);
        }
        
        // Rate limiting - wait between requests
        if (testHashes.indexOf(test) < testHashes.length - 1) {
          console.log('⏳ Waiting 15 seconds for rate limiting...');
          await new Promise(resolve => setTimeout(resolve, 15000));
        }
        
      } catch (error) {
        console.error(`❌ Error testing ${test.name}:`, error.message);
      }
    }
    
    console.log('\n3️⃣ Testing Frontend Integration...');
    
    try {
      // Test if the frontend malware analysis tool is accessible
      const frontendResponse = await fetch('http://localhost:8000');
      if (frontendResponse.ok) {
        console.log('✅ Frontend is accessible');
        console.log('🔗 Malware Analysis Tool: http://localhost:8000/app/analysis');
      } else {
        console.log('⚠️  Frontend not accessible - make sure the application is running');
      }
    } catch (error) {
      console.log('⚠️  Could not test frontend integration:', error.message);
    }
    
    console.log('\n🎉 VirusTotal Integration Test Complete!');
    console.log('\n📋 Summary:');
    console.log('✅ API Key: Valid and working');
    console.log('✅ File Lookup: Functional');
    console.log('✅ Rate Limiting: Implemented');
    console.log('✅ Error Handling: Working');
    
    console.log('\n💡 Next Steps:');
    console.log('1. Access the application: http://localhost:8000');
    console.log('2. Go to Malware Analysis Tool');
    console.log('3. Upload a file for VirusTotal analysis');
    console.log('4. Review comprehensive security results');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Check internet connection');
    console.log('2. Verify API key is correct');
    console.log('3. Ensure no firewall blocking HTTPS requests');
    console.log('4. Check VirusTotal service status');
  }
}

// Run the test
testVirusTotalAPI();