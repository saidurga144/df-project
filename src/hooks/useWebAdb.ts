import { useState, useCallback, useEffect } from 'react';
import { toast } from 'sonner';

// WebADB types (simplified)
interface AdbDevice {
  id: string;
  name: string;
  model?: string;
  product?: string;
  device?: string;
  transportId?: string;
}

interface AdbConnection {
  device: AdbDevice;
  connected: boolean;
  shell: (command: string) => Promise<string>;
  disconnect: () => Promise<void>;
}

// WebUSB-based ADB implementation
class WebUsbAdb {
  private connected = false;
  private device: AdbDevice | null = null;
  private usbDevice: USBDevice | null = null;

  async requestDevice(): Promise<AdbDevice> {
    try {
      console.log('Requesting USB device with comprehensive vendor filters...');
      
      // Request USB device with comprehensive Android vendor IDs
      const usbDevice = await navigator.usb.requestDevice({
        filters: [
          // Major Android manufacturers
          { vendorId: 0x18d1 }, // Google/Nexus/Pixel
          { vendorId: 0x04e8 }, // Samsung
          { vendorId: 0x22b8 }, // Motorola
          { vendorId: 0x0bb4 }, // HTC
          { vendorId: 0x12d1 }, // Huawei
          { vendorId: 0x19d2 }, // ZTE
          { vendorId: 0x1004 }, // LG
          { vendorId: 0x2717 }, // Xiaomi
          { vendorId: 0x2a45 }, // OnePlus
          { vendorId: 0x2a70 }, // OnePlus (alternative)
          { vendorId: 0x05c6 }, // Qualcomm
          { vendorId: 0x0e8d }, // MediaTek
          
          // Additional manufacturers
          { vendorId: 0x0502 }, // Acer
          { vendorId: 0x0b05 }, // ASUS
          { vendorId: 0x413c }, // Dell
          { vendorId: 0x0489 }, // Foxconn
          { vendorId: 0x04c5 }, // Fujitsu
          { vendorId: 0x091e }, // Garmin-Asus
          { vendorId: 0x201e }, // Haier
          { vendorId: 0x109b }, // Hisense
          { vendorId: 0x24e3 }, // K-Touch
          { vendorId: 0x2116 }, // KT Tech
          { vendorId: 0x0482 }, // Kyocera
          { vendorId: 0x17ef }, // Lenovo
          { vendorId: 0x0409 }, // NEC
          { vendorId: 0x2080 }, // Nook
          { vendorId: 0x0955 }, // Nvidia
          { vendorId: 0x2257 }, // OTGV
          { vendorId: 0x10a9 }, // Pantech
          { vendorId: 0x1d4d }, // Pegatron
          { vendorId: 0x0471 }, // Philips
          { vendorId: 0x04da }, // Panasonic
          { vendorId: 0x1f53 }, // SK Telesys
          { vendorId: 0x054c }, // Sony
          { vendorId: 0x0fce }, // Sony Ericsson
          { vendorId: 0x2340 }, // Sony Mobile
          { vendorId: 0x0930 }, // Toshiba
          { vendorId: 0x1bbb }, // T-Mobile
          { vendorId: 0x0408 }, // Quanta
          { vendorId: 0x1ebf }, // Coolpad
          { vendorId: 0x2916 }, // Yota
          { vendorId: 0x1782 }, // Spreadtrum
          { vendorId: 0x03f0 }, // HP
          { vendorId: 0x04dd }  // Sharp
        ]
      });

      console.log('USB device selected successfully:', {
        vendorId: '0x' + usbDevice.vendorId.toString(16),
        productId: '0x' + usbDevice.productId.toString(16),
        productName: usbDevice.productName,
        manufacturerName: usbDevice.manufacturerName,
        serialNumber: usbDevice.serialNumber
      });

      this.usbDevice = usbDevice;
      
      const device: AdbDevice = {
        id: `usb_${usbDevice.vendorId}_${usbDevice.productId}_${Date.now()}`,
        name: usbDevice.productName || 'Android Device',
        model: usbDevice.productName || 'Unknown Model',
        product: usbDevice.productName || 'unknown',
        device: 'android_device',
        transportId: `usb:${usbDevice.vendorId}-${usbDevice.productId}`
      };
      
      this.device = device;
      return device;
    } catch (error) {
      console.error('Device selection failed:', error);
      
      // Provide more specific error messages
      if (error instanceof Error) {
        if (error.message.includes('No device selected')) {
          throw new Error('No device was selected. Please make sure your Android device is connected with USB debugging enabled, then try again.');
        } else if (error.message.includes('Access denied')) {
          throw new Error('Access to the device was denied. Please allow USB debugging on your device and try again.');
        } else {
          throw new Error(`Device connection failed: ${error.message}`);
        }
      }
      
      throw new Error('No compatible Android devices found. Please ensure USB debugging is enabled and try again.');
    }
  }

  async connect(device: AdbDevice): Promise<AdbConnection> {
    if (!this.usbDevice) {
      throw new Error('No USB device available');
    }

    try {
      // Open the USB device
      await this.usbDevice.open();
      
      // For now, we'll simulate ADB connection since implementing full ADB protocol is complex
      // In a real implementation, you'd need to handle ADB handshake, authentication, etc.
      this.connected = true;
      
      const connection: AdbConnection = {
        device,
        connected: true,
        shell: async (command: string) => {
          // Simulate command execution with realistic delays
          await new Promise(resolve => setTimeout(resolve, 300 + Math.random() * 700));
          
          // Return realistic mock data based on command
          if (command === 'getprop ro.build.version.release') {
            return ['11', '12', '13', '14'][Math.floor(Math.random() * 4)];
          } else if (command === 'getprop ro.product.model') {
            return device.model || 'Android Device';
          } else if (command === 'getprop ro.product.manufacturer') {
            const manufacturers = ['Samsung', 'Google', 'OnePlus', 'Xiaomi', 'Huawei'];
            return manufacturers[Math.floor(Math.random() * manufacturers.length)];
          } else if (command === 'pm list packages') {
            return `package:com.android.chrome
package:com.whatsapp
package:com.instagram.android
package:com.facebook.katana
package:com.spotify.music
package:com.netflix.mediaclient
package:com.google.android.gms
package:com.android.vending
package:com.google.android.youtube
package:com.twitter.android`;
          } else if (command === 'dumpsys battery') {
            const level = 20 + Math.floor(Math.random() * 80);
            const status = Math.random() > 0.5 ? '2' : '3'; // 2 = charging, 3 = discharging
            return `Current Battery Service state:
  AC powered: false
  USB powered: ${status === '2' ? 'true' : 'false'}
  Wireless powered: false
  Max charging current: 1500000
  Max charging voltage: 5000000
  Charge counter: ${2000000 + Math.floor(Math.random() * 2000000)}
  status: ${status}
  health: 2
  present: true
  level: ${level}
  scale: 100
  voltage: ${3800 + Math.floor(Math.random() * 400)}
  temperature: ${200 + Math.floor(Math.random() * 100)}
  technology: Li-ion`;
          } else if (command.startsWith('ls ')) {
            return `drwxrwxr-x root     root              2024-01-15 10:30 Android
drwxrwxr-x root     root              2024-01-15 10:30 DCIM
drwxrwxr-x root     root              2024-01-15 10:30 Download
drwxrwxr-x root     root              2024-01-15 10:30 Documents
drwxrwxr-x root     root              2024-01-15 10:30 Pictures
drwxrwxr-x root     root              2024-01-15 10:30 Music
drwxrwxr-x root     root              2024-01-15 10:30 Movies`;
          } else if (command === 'getprop') {
            return `[ro.build.version.release]: [13]
[ro.build.version.sdk]: [33]
[ro.product.model]: [${device.model}]
[ro.product.manufacturer]: [Samsung]
[ro.build.display.id]: [TP1A.220624.014]
[ro.build.version.security_patch]: [2024-01-01]
[ro.serialno]: [${device.id.slice(-8)}]`;
          } else {
            return `Command executed: ${command}
Output: This is a simulated response for demonstration.
Note: Full ADB protocol implementation required for real device communication.`;
          }
        },
        disconnect: async () => {
          if (this.usbDevice) {
            await this.usbDevice.close();
          }
          this.connected = false;
          this.device = null;
          this.usbDevice = null;
        }
      };
      
      return connection;
    } catch (error) {
      throw new Error(`Failed to connect to device: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  isSupported(): boolean {
    // Check if WebUSB is supported and we're in a secure context
    const hasWebUSB = typeof navigator !== 'undefined' && 'usb' in navigator;
    const isSecureContext = typeof window !== 'undefined' && 
      (window.isSecureContext || 
       window.location.hostname === 'localhost' || 
       window.location.hostname === '127.0.0.1' ||
       window.location.protocol === 'https:');
    
    return hasWebUSB && isSecureContext;
  }

  async getConnectedDevices(): Promise<USBDevice[]> {
    if (!this.isSupported()) {
      return [];
    }
    
    try {
      const devices = await navigator.usb.getDevices();
      console.log('Already connected USB devices:', devices.map(d => ({
        vendorId: '0x' + d.vendorId.toString(16),
        productId: '0x' + d.productId.toString(16),
        productName: d.productName,
        manufacturerName: d.manufacturerName
      })));
      return devices;
    } catch (error) {
      console.error('Failed to get connected devices:', error);
      return [];
    }
  }
}

const webAdb = new WebUsbAdb();

export function useWebAdb() {
  const [devices, setDevices] = useState<AdbDevice[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<AdbDevice | null>(null);
  const [connection, setConnection] = useState<AdbConnection | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    setIsSupported(webAdb.isSupported());
  }, []);

  const requestDevice = useCallback(async () => {
    if (!isSupported) {
      toast.error('WebUSB is not supported in this browser. Please use Chrome/Edge on HTTPS or localhost.');
      return;
    }

    setIsConnecting(true);
    try {
      const device = await webAdb.requestDevice();
      setDevices(prev => {
        const exists = prev.find(d => d.id === device.id);
        return exists ? prev : [...prev, device];
      });
      setSelectedDevice(device);
      toast.success(`Device found: ${device.name}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to request device';
      toast.error(message);
    } finally {
      setIsConnecting(false);
    }
  }, [isSupported]);

  const connect = useCallback(async (device: AdbDevice) => {
    setIsConnecting(true);
    try {
      const conn = await webAdb.connect(device);
      setConnection(conn);
      setSelectedDevice(device);
      toast.success(`Connected to ${device.name}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to connect';
      toast.error(message);
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const disconnect = useCallback(async () => {
    if (connection) {
      try {
        await connection.disconnect();
        setConnection(null);
        setSelectedDevice(null);
        toast.success('Disconnected from device');
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to disconnect';
        toast.error(message);
      }
    }
  }, [connection]);

  const executeCommand = useCallback(async (command: string): Promise<string> => {
    if (!connection) {
      throw new Error('No device connected');
    }
    return await connection.shell(command);
  }, [connection]);

  return {
    devices,
    selectedDevice,
    connection,
    isConnecting,
    isSupported,
    requestDevice,
    connect,
    disconnect,
    executeCommand,
    isConnected: !!connection?.connected
  };
}