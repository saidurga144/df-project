import { v4 as uuidv4 } from 'uuid';

export interface PinUnlockRequest {
  id: string;
  deviceId: string;
  deviceModel: string;
  operatorId: string;
  authorityReference: string; // Warrant/court order reference
  pinSource: 'owner' | 'warrant' | 'legal_authority';
  encryptedPin: string;
  timestamp: string;
  expiresAt: string;
  status: 'pending' | 'used' | 'expired' | 'cancelled';
  auditTrail: AuditEntry[];
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  action: string;
  operatorId: string;
  details: string;
  ipAddress?: string;
}

export interface UnlockProcedure {
  id: string;
  deviceType: string;
  manufacturer: string;
  steps: UnlockStep[];
  requiresVendorAssistance: boolean;
  estimatedTime: string;
  securityNotes: string[];
}

export interface UnlockStep {
  stepNumber: number;
  title: string;
  description: string;
  type: 'manual' | 'verification' | 'documentation';
  required: boolean;
  completed: boolean;
  completedBy?: string;
  completedAt?: string;
  notes?: string;
}

class PinUnlockService {
  private static instance: PinUnlockService;
  private requests: Map<string, PinUnlockRequest> = new Map();
  private procedures: Map<string, UnlockProcedure> = new Map();

  private constructor() {
    this.initializeProcedures();
    this.startCleanupTimer();
  }

  public static getInstance(): PinUnlockService {
    if (!PinUnlockService.instance) {
      PinUnlockService.instance = new PinUnlockService();
    }
    return PinUnlockService.instance;
  }

  private initializeProcedures() {
    // Android unlock procedures
    this.procedures.set('android-samsung', {
      id: 'android-samsung',
      deviceType: 'Android',
      manufacturer: 'Samsung',
      requiresVendorAssistance: false,
      estimatedTime: '5-10 minutes',
      securityNotes: [
        'Ensure device is in airplane mode during procedure',
        'Document all attempts and outcomes',
        'Never exceed manufacturer-recommended attempt limits'
      ],
      steps: [
        {
          stepNumber: 1,
          title: 'Pre-unlock Verification',
          description: 'Verify legal authorization and document chain of custody',
          type: 'verification',
          required: true,
          completed: false
        },
        {
          stepNumber: 2,
          title: 'Device Preparation',
          description: 'Power on device, ensure stable connection, enable airplane mode',
          type: 'manual',
          required: true,
          completed: false
        },
        {
          stepNumber: 3,
          title: 'PIN Entry',
          description: 'Manually enter the authorized PIN on the device screen',
          type: 'manual',
          required: true,
          completed: false
        },
        {
          stepNumber: 4,
          title: 'Unlock Verification',
          description: 'Verify successful unlock and document outcome',
          type: 'verification',
          required: true,
          completed: false
        },
        {
          stepNumber: 5,
          title: 'Post-unlock Documentation',
          description: 'Complete audit trail and secure device for analysis',
          type: 'documentation',
          required: true,
          completed: false
        }
      ]
    });

    // iOS unlock procedures
    this.procedures.set('ios-apple', {
      id: 'ios-apple',
      deviceType: 'iOS',
      manufacturer: 'Apple',
      requiresVendorAssistance: true,
      estimatedTime: '1-3 business days',
      securityNotes: [
        'Apple requires valid legal process for assistance',
        'Device must be in custody and properly documented',
        'Consider GrayKey or similar certified tools if available'
      ],
      steps: [
        {
          stepNumber: 1,
          title: 'Legal Process Verification',
          description: 'Ensure valid warrant or court order for Apple assistance',
          type: 'verification',
          required: true,
          completed: false
        },
        {
          stepNumber: 2,
          title: 'Apple Law Enforcement Request',
          description: 'Submit request through Apple Law Enforcement portal',
          type: 'documentation',
          required: true,
          completed: false
        },
        {
          stepNumber: 3,
          title: 'Device Preparation',
          description: 'Prepare device for vendor-assisted unlock procedure',
          type: 'manual',
          required: true,
          completed: false
        },
        {
          stepNumber: 4,
          title: 'Vendor-Assisted Unlock',
          description: 'Follow Apple-provided unlock procedure with authorized PIN',
          type: 'manual',
          required: true,
          completed: false
        },
        {
          stepNumber: 5,
          title: 'Unlock Verification',
          description: 'Verify successful unlock and complete documentation',
          type: 'verification',
          required: true,
          completed: false
        }
      ]
    });
  }

  public async createUnlockRequest(
    deviceId: string,
    deviceModel: string,
    operatorId: string,
    authorityReference: string,
    pinSource: 'owner' | 'warrant' | 'legal_authority',
    pin: string
  ): Promise<string> {
    const requestId = uuidv4();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 30 * 60 * 1000); // 30 minutes TTL

    // Encrypt PIN (in production, use proper KMS)
    const encryptedPin = this.encryptPin(pin);

    const request: PinUnlockRequest = {
      id: requestId,
      deviceId,
      deviceModel,
      operatorId,
      authorityReference,
      pinSource,
      encryptedPin,
      timestamp: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
      status: 'pending',
      auditTrail: [
        {
          id: uuidv4(),
          timestamp: now.toISOString(),
          action: 'PIN_REQUEST_CREATED',
          operatorId,
          details: `PIN unlock request created for device ${deviceId}`,
          ipAddress: 'localhost' // In production, get real IP
        }
      ]
    };

    this.requests.set(requestId, request);
    
    // Clear PIN from memory immediately
    pin = '';
    
    return requestId;
  }

  public getUnlockRequest(requestId: string): PinUnlockRequest | null {
    const request = this.requests.get(requestId);
    if (!request) return null;

    // Check if expired
    if (new Date() > new Date(request.expiresAt)) {
      request.status = 'expired';
      this.addAuditEntry(requestId, 'PIN_REQUEST_EXPIRED', 'system', 'Request expired due to TTL');
    }

    return request;
  }

  public getUnlockProcedure(deviceType: string, manufacturer: string): UnlockProcedure | null {
    const key = `${deviceType.toLowerCase()}-${manufacturer.toLowerCase()}`;
    return this.procedures.get(key) || null;
  }

  public addAuditEntry(
    requestId: string,
    action: string,
    operatorId: string,
    details: string
  ): void {
    const request = this.requests.get(requestId);
    if (!request) return;

    const auditEntry: AuditEntry = {
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      action,
      operatorId,
      details,
      ipAddress: 'localhost' // In production, get real IP
    };

    request.auditTrail.push(auditEntry);
  }

  public markPinUsed(requestId: string, operatorId: string): void {
    const request = this.requests.get(requestId);
    if (!request) return;

    request.status = 'used';
    this.addAuditEntry(requestId, 'PIN_USED', operatorId, 'PIN was used for device unlock attempt');
    
    // Clear encrypted PIN after use
    request.encryptedPin = '[PURGED]';
  }

  public updateProcedureStep(
    requestId: string,
    stepNumber: number,
    completed: boolean,
    operatorId: string,
    notes?: string
  ): void {
    const request = this.requests.get(requestId);
    if (!request) return;

    this.addAuditEntry(
      requestId,
      completed ? 'STEP_COMPLETED' : 'STEP_UPDATED',
      operatorId,
      `Step ${stepNumber} ${completed ? 'completed' : 'updated'}${notes ? ': ' + notes : ''}`
    );
  }

  public getDecryptedPin(requestId: string, operatorId: string): string | null {
    const request = this.requests.get(requestId);
    if (!request || request.status !== 'pending') return null;

    this.addAuditEntry(requestId, 'PIN_ACCESSED', operatorId, 'PIN was accessed for unlock procedure');
    
    return this.decryptPin(request.encryptedPin);
  }

  private encryptPin(pin: string): string {
    // In production, use proper encryption with KMS
    // This is a simple base64 encoding for demonstration
    return Buffer.from(pin).toString('base64');
  }

  private decryptPin(encryptedPin: string): string {
    if (encryptedPin === '[PURGED]') return '';
    // In production, use proper decryption with KMS
    return Buffer.from(encryptedPin, 'base64').toString();
  }

  private startCleanupTimer(): void {
    // Clean up expired requests every 5 minutes
    setInterval(() => {
      const now = new Date();
      for (const [id, request] of this.requests.entries()) {
        if (now > new Date(request.expiresAt) && request.status === 'pending') {
          request.status = 'expired';
          request.encryptedPin = '[PURGED]';
          this.addAuditEntry(id, 'PIN_REQUEST_EXPIRED', 'system', 'Request expired and PIN purged');
        }
      }
    }, 5 * 60 * 1000);
  }

  public getAllRequests(operatorId: string): PinUnlockRequest[] {
    // In production, implement proper access control
    return Array.from(this.requests.values());
  }

  public cancelRequest(requestId: string, operatorId: string, reason: string): void {
    const request = this.requests.get(requestId);
    if (!request) return;

    request.status = 'cancelled';
    request.encryptedPin = '[PURGED]';
    this.addAuditEntry(requestId, 'PIN_REQUEST_CANCELLED', operatorId, `Request cancelled: ${reason}`);
  }
}

export default PinUnlockService;