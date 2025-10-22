interface AdbDevice {
  id: string;
  status: string;
  model: string;
  product: string;
  device: string;
  transport_id?: string;
}

interface AdbDeviceInfo {
  model: string;
  manufacturer: string;
  androidVersion: string;
  apiLevel: string;
  serialNumber: string;
  buildId: string;
  securityPatch: string;
  bootloader: string;
  hardware: string;
  brand: string;
  device: string;
  board: string;
  abi: string;
  density: string;
  resolution: string;
}

interface AdbStatus {
  available: boolean;
  adbPath: string;
  message: string;
}

class AdbService {
  private baseUrl: string;
  private wsUrl: string;
  private ws: WebSocket | null = null;

  constructor() {
    this.baseUrl = 'http://localhost:3001/api/adb';
    this.wsUrl = 'ws://localhost:3001';
  }

  async getStatus(): Promise<AdbStatus> {
    try {
      const response = await fetch(`${this.baseUrl}/status`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to get ADB status`);
      }
      const data = await response.json();
      console.log('🔧 ADB Status:', data);
      return data;
    } catch (error) {
      console.error('❌ Error fetching ADB status:', error);
      throw new Error('Failed to connect to ADB server. Make sure it is running.');
    }
  }

  async getDevices(): Promise<AdbDevice[]> {
    try {
      const response = await fetch(`${this.baseUrl}/devices`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to get devices`);
      }
      const data = await response.json();
      console.log('📱 Devices received:', data);
      return data.devices || [];
    } catch (error) {
      console.error('❌ Error fetching devices:', error);
      throw new Error('Failed to connect to ADB server. Make sure it is running.');
    }
  }

  async getDeviceInfo(deviceId: string): Promise<AdbDeviceInfo> {
    const response = await fetch(`${this.baseUrl}/device/${deviceId}/info`);
    if (!response.ok) {
      throw new Error('Failed to get device info');
    }
    const data = await response.json();
    return data.info;
  }

  async executeCommand(deviceId: string, command: string, timeout?: number): Promise<string> {
    const response = await fetch(`${this.baseUrl}/device/${deviceId}/command`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ command, timeout }),
    });

    if (!response.ok) {
      throw new Error('Failed to execute command');
    }

    const data = await response.json();
    return data.result;
  }

  async installApk(deviceId: string, apkPath: string): Promise<string> {
    const response = await fetch(`${this.baseUrl}/device/${deviceId}/install`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ apkPath }),
    });

    if (!response.ok) {
      throw new Error('Failed to install APK');
    }

    const data = await response.json();
    return data.result;
  }

  async pullFile(deviceId: string, remotePath: string, localPath: string): Promise<string> {
    const response = await fetch(`${this.baseUrl}/device/${deviceId}/pull`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ remotePath, localPath }),
    });

    if (!response.ok) {
      throw new Error('Failed to pull file');
    }

    const data = await response.json();
    return data.result;
  }

  async pushFile(deviceId: string, localPath: string, remotePath: string): Promise<string> {
    const response = await fetch(`${this.baseUrl}/device/${deviceId}/push`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ localPath, remotePath }),
    });

    if (!response.ok) {
      throw new Error('Failed to push file');
    }

    const data = await response.json();
    return data.result;
  }

  // WebSocket methods for real-time features
  connectWebSocket(): Promise<WebSocket> {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.wsUrl);
      
      this.ws.onopen = () => {
        resolve(this.ws!);
      };
      
      this.ws.onerror = (error) => {
        reject(error);
      };
    });
  }

  startLogcat(deviceId: string, filters: string = ''): void {
    if (!this.ws) {
      throw new Error('WebSocket not connected');
    }
    
    this.ws.send(JSON.stringify({
      type: 'start_logcat',
      deviceId,
      filters
    }));
  }

  stopLogcat(): void {
    if (!this.ws) {
      throw new Error('WebSocket not connected');
    }
    
    this.ws.send(JSON.stringify({
      type: 'stop_logcat'
    }));
  }

  onLogcatData(callback: (data: string) => void): void {
    if (!this.ws) {
      throw new Error('WebSocket not connected');
    }
    
    this.ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.type === 'logcat_data') {
        callback(message.data);
      }
    };
  }

  disconnectWebSocket(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  // Battery and charging status
  async getBatteryInfo(deviceId: string): Promise<any> {
    const response = await fetch(`${this.baseUrl}/device/${deviceId}/battery`);
    if (!response.ok) {
      throw new Error('Failed to get battery info');
    }
    const data = await response.json();
    return data.batteryInfo;
  }

  // File system access
  async getFileSystem(deviceId: string, path?: string): Promise<any> {
    const url = new URL(`${this.baseUrl}/device/${deviceId}/files`);
    if (path) {
      url.searchParams.set('path', path);
    }
    
    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error('Failed to get file system');
    }
    return response.json();
  }

  // PIN unlock functionality
  async unlockDevice(deviceId: string, pin: string): Promise<any> {
    const response = await fetch(`${this.baseUrl}/device/${deviceId}/unlock`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ pin }),
    });

    if (!response.ok) {
      throw new Error('Failed to unlock device');
    }
    return response.json();
  }

  // Screen state
  async getScreenState(deviceId: string): Promise<any> {
    const response = await fetch(`${this.baseUrl}/device/${deviceId}/screen`);
    if (!response.ok) {
      throw new Error('Failed to get screen state');
    }
    return response.json();
  }
}

export const adbService = new AdbService();
export type { AdbDevice, AdbDeviceInfo, AdbStatus };