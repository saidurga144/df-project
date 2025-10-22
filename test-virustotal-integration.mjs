#!/usr/bin/env node

import { virusTotalService } from './src/services/virusTotalService.ts';

console.log('🧪 Testing VirusTotal Integration...\n');

async function runTests() {
  try {
    console.log('1️⃣ Testing API key validation...');
    const isValid = await virusTotalService.validateApiKey();
    console.log(`✅ API validation: ${isValid ? 'PASSED' : 'FAILED'}\n`);

    console.log('2️⃣ Testing file hash lookup...');
    const testHash = 'd41d8cd98f00b204e9800998ecf8427e'; // MD5 of empty string
    const fileReport = await virusTotalService.getFileReport(testHash);
    console.log(`✅ File report response code: ${fileReport.response_code}`);
    console.log(`📝 File report message: ${fileReport.verbose_msg}\n`);

    console.log('3️⃣ Testing URL analysis...');
    const testUrl = 'https://www.google.com';
    const urlReport = await virusTotalService.getUrlReport(testUrl);
    console.log(`✅ URL report response code: ${urlReport.response_code}`);
    console.log(`📝 URL report message: ${urlReport.verbose_msg}\n`);

    console.log('4️⃣ Testing result formatting...');
    const formatted = virusTotalService.formatScanResults(fileReport);
    console.log(`✅ Threat level: ${formatted.threatLevel}`);
    console.log(`📊 Detection ratio: ${formatted.detectionRatio}`);
    console.log(`🔍 Summary: ${formatted.summary}`);
    console.log(`🛡️ Engines analyzed: ${formatted.engines.length}\n`);

    console.log('5️⃣ Testing malware simulation...');
    const malwareHash = 'malware-test-hash-with-detections';
    const malwareReport = await virusTotalService.getFileReport(malwareHash);
    const malwareFormatted = virusTotalService.formatScanResults(malwareReport);
    console.log(`🚨 Malware threat level: ${malwareFormatted.threatLevel}`);
    console.log(`⚠️ Malware detections: ${malwareFormatted.detectionRatio}`);
    
    const detectedEngines = malwareFormatted.engines.filter(e => e.detected);
    if (detectedEngines.length > 0) {
      console.log(`🔴 Detected by: ${detectedEngines.map(e => e.name).join(', ')}\n`);
    }

    console.log('🎉 All tests completed successfully!');
    console.log('🚀 VirusTotal integration is working in demo mode.');
    console.log('\n📋 Next steps:');
    console.log('1. Open the React app and navigate to the VirusTotal Analysis page');
    console.log('2. Try uploading files, analyzing URLs, or searching hashes');
    console.log('3. Test with both clean and "malware" content to see different results');
    console.log('4. Open test-virustotal-demo.html in your browser for a standalone test');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Make sure you\'re running this from the project root directory');
    console.log('2. Check that all dependencies are installed: npm install');
    console.log('3. Verify the VirusTotal service file exists and is properly configured');
  }
}

// Check if running in demo mode
console.log('🎭 Running in DEMO MODE');
console.log('📝 This uses simulated VirusTotal responses for testing');
console.log('🔗 For real API integration, set up the proxy server\n');

runTests();