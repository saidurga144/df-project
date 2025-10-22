// Simple test for PIN unlock service
import PinUnlockService from './src/services/pinUnlockService.ts';

console.log('Testing PIN Unlock Service...');

async function testPinUnlockService() {
  const service = PinUnlockService.getInstance();
  
  console.log('\n1. Creating unlock request...');
  const requestId = await service.createUnlockRequest(
    'test-device-001',
    'Samsung Galaxy S23',
    'forensics-operator-001',
    'WARRANT-2024-001',
    'warrant',
    '1234'
  );
  
  console.log(`✅ Request created: ${requestId}`);
  
  console.log('\n2. Retrieving request...');
  const request = service.getUnlockRequest(requestId);
  if (request) {
    console.log(`✅ Request found - Status: ${request.status}`);
    console.log(`   Device: ${request.deviceModel}`);
    console.log(`   Operator: ${request.operatorId}`);
    console.log(`   Authority: ${request.authorityReference}`);
    console.log(`   Audit entries: ${request.auditTrail.length}`);
  } else {
    console.log('❌ Request not found');
  }
  
  console.log('\n3. Testing unlock procedure...');
  const procedure = service.getUnlockProcedure('Android', 'Samsung');
  if (procedure) {
    console.log(`✅ Procedure found: ${procedure.id}`);
    console.log(`   Steps: ${procedure.steps.length}`);
    console.log(`   Vendor assistance required: ${procedure.requiresVendorAssistance}`);
  } else {
    console.log('❌ Procedure not found');
  }
  
  console.log('\n4. Testing PIN access...');
  const decryptedPin = service.getDecryptedPin(requestId, 'forensics-operator-001');
  if (decryptedPin === '1234') {
    console.log('✅ PIN decryption successful');
  } else {
    console.log('❌ PIN decryption failed');
  }
  
  console.log('\n5. Marking PIN as used...');
  service.markPinUsed(requestId, 'forensics-operator-001');
  const updatedRequest = service.getUnlockRequest(requestId);
  if (updatedRequest && updatedRequest.status === 'used') {
    console.log('✅ PIN marked as used');
    console.log(`   Encrypted PIN: ${updatedRequest.encryptedPin}`);
  } else {
    console.log('❌ Failed to mark PIN as used');
  }
  
  console.log('\n6. Testing audit trail...');
  if (updatedRequest && updatedRequest.auditTrail.length > 0) {
    console.log(`✅ Audit trail has ${updatedRequest.auditTrail.length} entries`);
    updatedRequest.auditTrail.forEach((entry, index) => {
      console.log(`   ${index + 1}. ${entry.action} - ${entry.details}`);
    });
  } else {
    console.log('❌ No audit trail found');
  }
  
  console.log('\n✅ PIN Unlock Service test completed!');
}

testPinUnlockService().catch(console.error);