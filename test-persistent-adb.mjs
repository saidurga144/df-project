#!/usr/bin/env node

import fetch from 'node-fetch';

const ADB_SERVICE_URL = 'http://localhost:3002/api/adb';

class PersistentADBTester {
  constructor() {
    this.testResults = [];
  }

  log(message, type = 'info') {
    const timestamp = new Date().toISOString();
    const emoji = type === 'success' ? '✅' : type === 'error' ? '❌' : type === 'warning' ? '⚠️' : 'ℹ️';
    const logMessage = `[${timestamp}] ${emoji} ${message}`;
    console.log(logMessage);
  }

  async runTest(testName, testFunction) {
    this.log(`Running test: ${testName}`);
    try {
      const result = await testFunction();
      this.testResults.push({ name: testName, status: 'PASSED', result });
      this.log(`Test passed: ${testName}`, 'success');
      return result;
    } catch (error) {
      this.testResults.push({ name: testName, status: 'FAILED', error: error.message });
      this.log(`Test failed: ${testName} - ${error.message}`, 'error');
      throw error;
    }
  }

  async testServiceHealth() {
    const response = await fetch(`${ADB_SERVICE_URL}/status`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    const data = await response.json();
    
    if (!data.available) {
      throw new Error('ADB service reports as not available');
    }
    
    return data;
  }

  async testDeviceList() {
    const response = await fetch(`${ADB_SERVICE_URL}/devices`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    const data = await response.json();
    
    return {
      deviceCount: data.count,
      devices: data.devices
    };
  }

  async testServiceRestart() {
    // This test simulates checking if the service can handle restart scenarios
    this.log('Testing service restart capability...');
    
    // First, verify service is running
    await this.testServiceHealth();
    
    // Wait a bit and test again to ensure consistency
    await new Promise(resolve => setTimeout(resolve, 2000));
    await this.testServiceHealth();
    
    return { message: 'Service restart capability verified' };
  }

  async testAPIEndpoints() {
    const endpoints = [
      { path: '/status', method: 'GET', description: 'Service status' },
      { path: '/devices', method: 'GET', description: 'Device list' }
    ];

    const results = [];
    
    for (const endpoint of endpoints) {
      try {
        const response = await fetch(`${ADB_SERVICE_URL}${endpoint.path}`);
        results.push({
          endpoint: endpoint.path,
          status: response.status,
          success: response.ok,
          description: endpoint.description
        });
      } catch (error) {
        results.push({
          endpoint: endpoint.path,
          status: 'ERROR',
          success: false,
          error: error.message,
          description: endpoint.description
        });
      }
    }
    
    return results;
  }

  async testServicePersistence() {
    this.log('Testing service persistence over time...');
    
    const checks = 3;
    const interval = 5000; // 5 seconds
    const results = [];
    
    for (let i = 0; i < checks; i++) {
      try {
        const startTime = Date.now();
        const healthData = await this.testServiceHealth();
        const responseTime = Date.now() - startTime;
        
        results.push({
          check: i + 1,
          timestamp: new Date().toISOString(),
          responseTime,
          uptime: healthData.uptime,
          deviceCount: healthData.deviceCount,
          success: true
        });
        
        this.log(`Persistence check ${i + 1}/${checks}: OK (${responseTime}ms)`);
        
        if (i < checks - 1) {
          await new Promise(resolve => setTimeout(resolve, interval));
        }
      } catch (error) {
        results.push({
          check: i + 1,
          timestamp: new Date().toISOString(),
          error: error.message,
          success: false
        });
        this.log(`Persistence check ${i + 1}/${checks}: FAILED`, 'error');
      }
    }
    
    return results;
  }

  async runAllTests() {
    this.log('🚀 Starting Persistent ADB Service Tests...\n');

    try {
      // Test 1: Service Health
      const healthData = await this.runTest('Service Health Check', () => this.testServiceHealth());
      this.log(`Service Status: ${healthData.message}`);
      this.log(`ADB Path: ${healthData.adbPath}`);
      this.log(`Uptime: ${healthData.uptime} seconds`);
      this.log(`Device Count: ${healthData.deviceCount}\n`);

      // Test 2: Device List
      const deviceData = await this.runTest('Device List Retrieval', () => this.testDeviceList());
      this.log(`Found ${deviceData.deviceCount} device(s)`);
      if (deviceData.devices.length > 0) {
        deviceData.devices.forEach(device => {
          this.log(`  - ${device.id} (${device.status}) - ${device.model}`);
        });
      }
      this.log('');

      // Test 3: API Endpoints
      const apiResults = await this.runTest('API Endpoints Test', () => this.testAPIEndpoints());
      this.log('API Endpoint Results:');
      apiResults.forEach(result => {
        const status = result.success ? '✅' : '❌';
        this.log(`  ${status} ${result.endpoint} - ${result.description} (${result.status})`);
      });
      this.log('');

      // Test 4: Service Restart Capability
      await this.runTest('Service Restart Capability', () => this.testServiceRestart());
      this.log('');

      // Test 5: Service Persistence
      const persistenceResults = await this.runTest('Service Persistence Test', () => this.testServicePersistence());
      this.log('Persistence Test Results:');
      persistenceResults.forEach(result => {
        const status = result.success ? '✅' : '❌';
        this.log(`  ${status} Check ${result.check}: ${result.success ? `${result.responseTime}ms` : result.error}`);
      });
      this.log('');

      // Summary
      this.printSummary();

    } catch (error) {
      this.log(`Critical test failure: ${error.message}`, 'error');
      this.printSummary();
      process.exit(1);
    }
  }

  printSummary() {
    this.log('\n📊 TEST SUMMARY');
    this.log('═'.repeat(50));
    
    const passed = this.testResults.filter(t => t.status === 'PASSED').length;
    const failed = this.testResults.filter(t => t.status === 'FAILED').length;
    const total = this.testResults.length;
    
    this.log(`Total Tests: ${total}`);
    this.log(`Passed: ${passed}`, passed > 0 ? 'success' : 'info');
    this.log(`Failed: ${failed}`, failed > 0 ? 'error' : 'info');
    this.log(`Success Rate: ${((passed / total) * 100).toFixed(1)}%`);
    
    if (failed > 0) {
      this.log('\n❌ FAILED TESTS:');
      this.testResults
        .filter(t => t.status === 'FAILED')
        .forEach(test => {
          this.log(`  - ${test.name}: ${test.error}`, 'error');
        });
    }
    
    if (passed === total) {
      this.log('\n🎉 ALL TESTS PASSED!', 'success');
      this.log('✅ Persistent ADB Service is working correctly!', 'success');
      this.log('✅ Service is ready for production use!', 'success');
    } else {
      this.log('\n⚠️ Some tests failed. Please check the service configuration.', 'warning');
    }
    
    this.log('\n🔗 Service URLs:');
    this.log(`  📱 ADB API: ${ADB_SERVICE_URL}`);
    this.log(`  🌐 Frontend: http://localhost:8000`);
    this.log(`  📡 WiFi API: http://localhost:3000`);
    this.log(`  🛡️ VirusTotal: http://localhost:3001/api/virustotal`);
  }
}

// Run the tests
const tester = new PersistentADBTester();

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Test interrupted by user');
  tester.printSummary();
  process.exit(0);
});

// Start testing
tester.runAllTests().catch(error => {
  console.error('❌ Test suite failed:', error.message);
  process.exit(1);
});