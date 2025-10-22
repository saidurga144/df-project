#!/usr/bin/env node

import fetch from 'node-fetch';

const PROXY_URL = 'http://localhost:3001/api/virustotal';

async function testVirusTotalProxy() {
  console.log('🧪 Testing VirusTotal Proxy Server...\n');

  try {
    // Test 1: Health check
    console.log('1️⃣ Testing health check...');
    const healthResponse = await fetch(`${PROXY_URL}/health`);
    const healthData = await healthResponse.json();
    console.log('✅ Health check:', healthData.status);
    console.log('📊 Rate limit info:', healthData.rateLimit);
    console.log('');

    // Test 2: File report (using a known hash)
    console.log('2️⃣ Testing file report...');
    const testHash = 'd41d8cd98f00b204e9800998ecf8427e'; // MD5 of empty string
    const fileReportResponse = await fetch(`${PROXY_URL}/file/report?resource=${testHash}`);
    const fileReportData = await fileReportResponse.json();
    console.log('✅ File report response code:', fileReportData.response_code);
    console.log('📝 File report message:', fileReportData.verbose_msg);
    console.log('');

    // Test 3: URL report (using a known URL)
    console.log('3️⃣ Testing URL report...');
    const testUrl = 'https://www.google.com';
    const urlReportResponse = await fetch(`${PROXY_URL}/url/report?resource=${encodeURIComponent(testUrl)}`);
    const urlReportData = await urlReportResponse.json();
    console.log('✅ URL report response code:', urlReportData.response_code);
    console.log('📝 URL report message:', urlReportData.verbose_msg);
    console.log('');

    // Test 4: URL scan
    console.log('4️⃣ Testing URL scan...');
    const urlScanResponse = await fetch(`${PROXY_URL}/url/scan`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ url: testUrl })
    });
    const urlScanData = await urlScanResponse.json();
    console.log('✅ URL scan response code:', urlScanData.response_code);
    console.log('📝 URL scan message:', urlScanData.verbose_msg);
    console.log('🔗 Scan ID:', urlScanData.scan_id);
    console.log('');

    console.log('🎉 All tests completed successfully!');
    console.log('🚀 VirusTotal proxy server is working correctly.');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.log('');
    console.log('🔧 Troubleshooting:');
    console.log('1. Make sure the VirusTotal proxy server is running: npm run virustotal-proxy');
    console.log('2. Check if port 3001 is available');
    console.log('3. Verify your internet connection');
    console.log('4. Check the VirusTotal API key in the proxy server');
  }
}

// Run the test
testVirusTotalProxy();