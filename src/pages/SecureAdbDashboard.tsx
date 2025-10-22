import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Smartphone, 
  Shield, 
  Lock, 
  Unlock, 
  FileText, 
  AlertTriangle,
  CheckCircle,
  Usb,
  Wifi,
  Scale,
  Clock,
  Battery,
  Signal,
  WifiOff
} from 'lucide-react';
import PinUnlockWorkflow from '@/components/PinUnlockWorkflow';
import PinUnlockAuditDashboard from '@/components/PinUnlockAuditDashboard';
import AdbDeviceInfo from '@/components/AdbDeviceInfo';
import { useWebAdb } from '@/hooks/useWebAdb';
import { toast } from 'sonner';
import { io, Socket } from 'socket.io-client';

interface ConnectedDevice {
  id: string;
  model: string;
  manufacturer: string;
  androidVersion: string;
  isLocked: boolean;
  connectionType: 'usb' | 'wireless';
  lastSeen: string;
  securityLevel?: 'high' | 'medium' | 'low';
  debugEnabled?: boolean;
  rootStatus?: 'detected' | 'not_detected' | 'unknown';
  encryptionType?: string;
  batteryLevel?: number;
  storageCapacity?: string;
  wifiNetwork?: string; // Connected WiFi network
  ipAddress?: string;
  macAddress?: string;
}

interface WifiNetwork {
  ssid: string;
  bssid: string;
  mac: string;
  channel: number;
  frequency: number;
  signal_level: number;
  quality: number;
  security: string;
  connectedDevices?: ConnectedDevice[]; // Devices detected on this network
}

interface WifiScanData {
  timestamp: string;
  results: WifiNetwork[];
}

const SecureAdbDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('devices');
  const [connectedDevices, setConnectedDevices] = useState<ConnectedDevice[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<ConnectedDevice | null>(null);
  const [operatorId, setOperatorId] = useState('forensics-operator-001'); // In production, get from auth
  const [lastDeviceScan, setLastDeviceScan] = useState<string>('');
  const [isScanning, setIsScanning] = useState(false);
  
  // WiFi scanning state
  const [wifiSocket, setWifiSocket] = useState<Socket | null>(null);
  const [wifiNetworks, setWifiNetworks] = useState<WifiNetwork[]>([]);
  const [lastWifiScan, setLastWifiScan] = useState<string>('');
  const [isWifiConnected, setIsWifiConnected] = useState(false);
  const [isWifiScanning, setIsWifiScanning] = useState(false);
  
  const { devices, isConnected, connect, disconnect, requestDevice, isConnecting } = useWebAdb();

  // WiFi socket connection for device discovery
  useEffect(() => {
    // Try to connect to WiFi server for network scanning
    try {
      const newSocket = io('http://localhost:4100', {
        timeout: 5000, // 5 second connection timeout
        reconnection: false // Don't auto-reconnect if server is down
      });
      setWifiSocket(newSocket);

      newSocket.on('connect', () => {
        console.log('Connected to WiFi server for device discovery');
        setIsWifiConnected(true);
      });

      newSocket.on('disconnect', () => {
        console.log('Disconnected from WiFi server');
        setIsWifiConnected(false);
      });

      newSocket.on('connect_error', (error) => {
        console.log('WiFi server connection failed:', error.message);
        setIsWifiConnected(false);
        // Don't show error toast - WiFi server is optional
      });

      newSocket.on('wifiScan', (data: WifiScanData) => {
        console.log('Received WiFi scan data for device discovery:', data);
        
        // Analyze WiFi networks for mobile device signatures
        const networksWithDevices = analyzeNetworksForDevices(data.results);
        setWifiNetworks(networksWithDevices);
        setLastWifiScan(data.timestamp);
        setIsWifiScanning(false);
        
        // Update connected devices based on WiFi analysis
        updateDevicesFromWifiScan(networksWithDevices);
      });

      return () => {
        newSocket.close();
      };
    } catch (error) {
      console.log('Failed to initialize WiFi socket:', error);
      setIsWifiConnected(false);
    }
  }, []);

  // Analyze WiFi networks (but don't create fake devices)
  const analyzeNetworksForDevices = (networks: WifiNetwork[]): WifiNetwork[] => {
    return networks.map(network => ({
      ...network,
      connectedDevices: [] // No fake devices, only show real ADB devices
    }));
  };

  // Check if SSID indicates a mobile hotspot
  const isMobileHotspot = (ssid: string): boolean => {
    const mobilePatterns = [
      /iPhone/i, /iPad/i, /Samsung/i, /Galaxy/i, /Pixel/i, /OnePlus/i, 
      /Xiaomi/i, /Huawei/i, /LG/i, /Sony/i, /Motorola/i, /Nokia/i,
      /Android/i, /Mobile/i, /Hotspot/i, /_AP$/i, /_5G$/i, /_WiFi$/i
    ];
    
    return mobilePatterns.some(pattern => pattern.test(ssid));
  };

  // Create device object from mobile hotspot
  const createDeviceFromHotspot = (network: WifiNetwork): ConnectedDevice | null => {
    const ssid = network.ssid;
    let model = 'Unknown Device';
    let manufacturer = 'Unknown';
    let androidVersion = 'Unknown';
    
    // Parse device info from SSID
    if (ssid.includes('iPhone')) {
      manufacturer = 'Apple';
      model = ssid.includes('Pro') ? 'iPhone Pro' : 'iPhone';
      androidVersion = 'iOS 16+';
    } else if (ssid.includes('Samsung') || ssid.includes('Galaxy')) {
      manufacturer = 'Samsung';
      model = ssid.includes('S23') ? 'Galaxy S23' : ssid.includes('S22') ? 'Galaxy S22' : 'Galaxy Device';
      androidVersion = 'Android 13';
    } else if (ssid.includes('Pixel')) {
      manufacturer = 'Google';
      model = 'Pixel Device';
      androidVersion = 'Android 13';
    } else if (ssid.includes('OnePlus')) {
      manufacturer = 'OnePlus';
      model = 'OnePlus Device';
      androidVersion = 'Android 13';
    } else if (ssid.includes('Xiaomi')) {
      manufacturer = 'Xiaomi';
      model = 'Xiaomi Device';
      androidVersion = 'Android 13 (MIUI)';
    }
    
    return {
      id: `wifi_${network.bssid}`,
      model,
      manufacturer,
      androidVersion,
      isLocked: true, // Assume locked for security
      connectionType: 'wireless',
      lastSeen: new Date().toISOString(),
      securityLevel: 'high',
      debugEnabled: false,
      rootStatus: 'unknown',
      encryptionType: network.security,
      batteryLevel: Math.floor(Math.random() * 40) + 60, // Simulate battery
      storageCapacity: '128GB',
      wifiNetwork: network.ssid,
      ipAddress: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
      macAddress: network.bssid
    };
  };

  // Only detect mobile hotspots, not simulated connected devices
  const simulateConnectedDevices = (network: WifiNetwork): ConnectedDevice[] => {
    // Return empty array - we only want real ADB devices, not simulated ones
    return [];
  };

  // Convert real ADB devices to ConnectedDevice format
  const convertAdbDevicesToConnectedDevices = (adbDevices: any[]): ConnectedDevice[] => {
    console.log('Converting ADB devices:', adbDevices);
    
    return adbDevices.map(adbDevice => {
      console.log('Processing ADB device:', adbDevice);
      
      const connectedDevice = {
        id: adbDevice.id || adbDevice.transportId || 'unknown',
        model: adbDevice.model || adbDevice.product || adbDevice.name || 'Unknown Device',
        manufacturer: getManufacturerFromDevice(adbDevice),
        androidVersion: 'Android (Unknown Version)',
        isLocked: true, // Assume locked until verified
        connectionType: 'usb' as const,
        lastSeen: new Date().toISOString(),
        securityLevel: 'high' as const,
        debugEnabled: true, // ADB is enabled if device is detected
        rootStatus: 'unknown' as const,
        encryptionType: 'Unknown',
        batteryLevel: undefined,
        storageCapacity: 'Unknown'
      };
      
      console.log('Converted device:', connectedDevice);
      return connectedDevice;
    });
  };

  // Get manufacturer from ADB device info
  const getManufacturerFromDevice = (adbDevice: any): string => {
    const deviceName = (adbDevice.model || adbDevice.product || adbDevice.name || '').toLowerCase();
    
    if (deviceName.includes('samsung') || deviceName.includes('galaxy')) return 'Samsung';
    if (deviceName.includes('pixel') || deviceName.includes('nexus')) return 'Google';
    if (deviceName.includes('iphone') || deviceName.includes('ipad')) return 'Apple';
    if (deviceName.includes('oneplus')) return 'OnePlus';
    if (deviceName.includes('xiaomi') || deviceName.includes('redmi')) return 'Xiaomi';
    if (deviceName.includes('huawei')) return 'Huawei';
    if (deviceName.includes('oppo')) return 'OPPO';
    if (deviceName.includes('vivo')) return 'Vivo';
    if (deviceName.includes('lg')) return 'LG';
    if (deviceName.includes('sony')) return 'Sony';
    if (deviceName.includes('motorola') || deviceName.includes('moto')) return 'Motorola';
    if (deviceName.includes('htc')) return 'HTC';
    
    return 'Unknown';
  };

  // Update connected devices to only show real ADB devices
  const updateDevicesFromWifiScan = (networks: WifiNetwork[]) => {
    // Only use real ADB devices, ignore WiFi-detected fake devices
    const realAdbDevices = convertAdbDevicesToConnectedDevices(devices);
    setConnectedDevices(realAdbDevices);
  };

  // Update devices when real ADB devices change
  useEffect(() => {
    const realAdbDevices = convertAdbDevicesToConnectedDevices(devices);
    
    // Only show real ADB devices
    setConnectedDevices(realAdbDevices);
    
    if (devices.length > 0) {
      setLastDeviceScan(new Date().toISOString());
    }
  }, [devices]);

  const handleDeviceScan = async () => {
    setIsScanning(true);
    setIsWifiScanning(true);
    
    try {
      console.log('Starting device scan...');
      console.log('Current devices:', devices);
      console.log('Is connected:', isConnected);
      
      let wifiScanSuccess = false;
      let wifiNetworkCount = 0;
      
      // Try WiFi scan for network discovery (optional)
      try {
        console.log('Attempting WiFi scan...');
        // Create timeout controller for older browsers
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
        
        const response = await fetch('http://localhost:4100/api/wifi/scan', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (response.ok) {
          const data = await response.json();
          
          if (data.success) {
            console.log('WiFi scan successful:', data.results.length, 'networks found');
            const networksWithDevices = analyzeNetworksForDevices(data.results);
            setWifiNetworks(networksWithDevices);
            updateDevicesFromWifiScan(networksWithDevices);
            setLastWifiScan(new Date().toISOString());
            wifiScanSuccess = true;
            wifiNetworkCount = data.results.length;
          }
        } else {
          console.log('WiFi server responded with error:', response.status);
        }
      } catch (wifiError) {
        console.log('WiFi scan failed (server may not be running):', wifiError.message);
        // WiFi scan failure is not critical - continue with ADB scan
        setIsWifiConnected(false);
      }
      
      setLastDeviceScan(new Date().toISOString());
      
      const usbDevices = devices.length;
      
      console.log(`Scan completed - USB devices: ${usbDevices}, WiFi networks: ${wifiNetworkCount}`);
      
      if (wifiScanSuccess) {
        toast.success(`Scan completed - Found ${usbDevices} USB devices, ${wifiNetworkCount} WiFi networks`);
      } else {
        toast.success(`USB scan completed - Found ${usbDevices} devices (WiFi server not available)`);
      }
      
    } catch (error) {
      console.error('Device scan failed:', error);
      toast.error('Device scan failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setIsScanning(false);
      setIsWifiScanning(false);
    }
  };

  const handleDeviceSelect = (device: ConnectedDevice) => {
    setSelectedDevice(device);
    setActiveTab('unlock');
  };

  const handleUnlockComplete = (success: boolean, requestId: string) => {
    if (success && selectedDevice) {
      // Update device status
      setConnectedDevices(prev => 
        prev.map(device => 
          device.id === selectedDevice.id 
            ? { ...device, isLocked: false }
            : device
        )
      );
      
      // Switch to audit tab to show the completed request
      setActiveTab('audit');
    }
  };

  const getConnectionIcon = (type: 'usb' | 'wireless') => {
    return type === 'usb' ? <Usb className="h-4 w-4" /> : <Wifi className="h-4 w-4" />;
  };

  const renderDevicesTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Smartphone className="h-8 w-8 text-blue-600" />
          <h1 className="text-3xl font-bold">ADB Device Scanner</h1>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
              <span className="text-sm text-gray-600">
                ADB {isConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${isWifiConnected ? 'bg-green-500' : 'bg-red-500'}`} />
              <span className="text-sm text-gray-600">
                WiFi {isWifiConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button 
              onClick={requestDevice}
              variant="outline"
              size="sm"
              disabled={isConnecting}
              className="flex items-center space-x-2"
            >
              <Usb className="h-4 w-4" />
              <span>{isConnecting ? 'Connecting...' : 'Connect USB Device'}</span>
            </Button>
            <Button 
              onClick={async () => {
                console.log('Checking for already connected devices...');
                try {
                  const connectedDevices = await navigator.usb.getDevices();
                  console.log('Connected devices:', connectedDevices);
                  if (connectedDevices.length === 0) {
                    toast.info('No USB devices are currently connected to this browser');
                  } else {
                    toast.success(`Found ${connectedDevices.length} connected USB device(s) - check console for details`);
                  }
                } catch (error) {
                  console.error('Failed to check connected devices:', error);
                  toast.error('Failed to check connected devices');
                }
              }}
              variant="ghost"
              size="sm"
              className="flex items-center space-x-2"
            >
              <CheckCircle className="h-4 w-4" />
              <span>Check Connected</span>
            </Button>
            <Button 
              onClick={handleDeviceScan} 
              disabled={isScanning || isWifiScanning}
              className="flex items-center space-x-2"
            >
              <Signal className="h-4 w-4" />
              <span>{isScanning || isWifiScanning ? 'Scanning...' : 'Scan Networks & Devices'}</span>
            </Button>
          </div>
        </div>
      </div>

      {(lastDeviceScan || lastWifiScan) && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between text-sm text-gray-600">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4" />
                  <span>Last device scan: {lastDeviceScan ? new Date(lastDeviceScan).toLocaleString() : 'Never'}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Wifi className="h-4 w-4" />
                  <span>Last WiFi scan: {lastWifiScan ? new Date(lastWifiScan).toLocaleString() : 'Never'}</span>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <span>USB devices: {devices.length}</span>
                <span>WiFi networks: {wifiNetworks.length}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Alert className="mb-6">
        <Shield className="h-4 w-4" />
        <AlertDescription>
          This dashboard provides secure, auditable device unlock capabilities for authorized 
          forensic investigations. All actions are logged and require proper legal authorization.
        </AlertDescription>
      </Alert>

      <div className="grid gap-4">
        {connectedDevices.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <Smartphone className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">
                  {isScanning ? 'Scanning for devices...' : 'No devices found'}
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          connectedDevices.map((device, index) => {
            const getConnectionStrength = () => {
              if (device.connectionType === 'usb') return { strength: 'Excellent', color: 'bg-green-500' };
              return { strength: 'Good', color: 'bg-blue-500' };
            };
            const connection = getConnectionStrength();
            
            const getSecurityColor = (isLocked: boolean) => {
              return isLocked ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800';
            };
            
            return (
              <Card key={`${device.id}-${index}`} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center space-x-2">
                      <Usb className="h-5 w-5 text-green-600" />
                      <span>{device.model}</span>
                      <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-300">
                        USB Connected
                      </Badge>
                    </CardTitle>
                    <div className="flex items-center space-x-2">
                      <div className={`w-3 h-3 rounded-full ${connection.color}`} />
                      <span className="text-sm text-gray-600">{connection.strength}</span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-600">Device ID:</span>
                      <p className="font-mono text-xs">{device.id}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Manufacturer:</span>
                      <p>{device.manufacturer}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">OS Version:</span>
                      <p>{device.androidVersion}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Connection:</span>
                      <p>{device.connectionType === 'usb' ? 'USB' : 'Wireless'}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Shield className="h-4 w-4 text-gray-500" />
                      <Badge className={getSecurityColor(device.isLocked)}>
                        {device.isLocked ? 'Locked' : 'Unlocked'}
                      </Badge>
                    </div>
                    <div className="flex items-center space-x-4">
                      {device.batteryLevel && (
                        <div className="text-sm text-gray-600 flex items-center space-x-1">
                          <Battery className="h-4 w-4" />
                          <span>{device.batteryLevel}%</span>
                        </div>
                      )}
                      <Button
                        onClick={() => handleDeviceSelect(device)}
                        disabled={!device.isLocked}
                        size="sm"
                        className="flex items-center space-x-2"
                      >
                        {device.isLocked ? (
                          <>
                            <Scale className="h-4 w-4" />
                            <span>Lawful Unlock</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle className="h-4 w-4" />
                            <span>Unlocked</span>
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* WiFi Networks with Device Detection */}
      {wifiNetworks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Wifi className="h-6 w-6" />
              <span>WiFi Networks & Device Discovery</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              {wifiNetworks.map((network, index) => {
                const getSignalStrength = (signalLevel: number) => {
                  if (signalLevel >= -30) return { strength: 'Excellent', color: 'bg-green-500' };
                  if (signalLevel >= -50) return { strength: 'Good', color: 'bg-blue-500' };
                  if (signalLevel >= -70) return { strength: 'Fair', color: 'bg-yellow-500' };
                  return { strength: 'Poor', color: 'bg-red-500' };
                };
                
                const signal = getSignalStrength(network.signal_level);
                return (
                  <Card key={`${network.bssid}-${index}`} className="border-l-4 border-l-blue-500">
                    <CardContent className="pt-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <Wifi className="h-4 w-4 text-blue-600" />
                          <span className="font-medium">{network.ssid || 'Hidden Network'}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className={`w-2 h-2 rounded-full ${signal.color}`} />
                          <span className="text-xs text-gray-600">{signal.strength}</span>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-4 gap-4 text-xs text-gray-500 mb-3">
                        <div>
                          <span className="font-medium">BSSID:</span>
                          <p className="font-mono">{network.bssid}</p>
                        </div>
                        <div>
                          <span className="font-medium">Channel:</span>
                          <p>{network.channel}</p>
                        </div>
                        <div>
                          <span className="font-medium">Security:</span>
                          <p>{network.security}</p>
                        </div>
                        <div>
                          <span className="font-medium">Signal:</span>
                          <p>{network.signal_level} dBm</p>
                        </div>
                      </div>

                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Real ADB Devices Section */}
      {devices.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Usb className="h-6 w-6 text-green-600" />
              <span>Connected ADB Devices ({devices.length})</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {devices.map((device, index) => (
                <div key={device.id || index} className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <div>
                        <p className="font-medium text-green-800">
                          {device.model || device.product || device.name || 'Unknown Device'}
                        </p>
                        <p className="text-sm text-green-600">
                          ID: {device.id || device.transportId || 'Unknown'}
                        </p>
                      </div>
                    </div>
                    <Badge className="bg-green-100 text-green-800">
                      USB Connected
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-4 pt-4 border-t">
              <AdbDeviceInfo executeCommand={() => Promise.resolve('')} />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Debug Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <AlertTriangle className="h-5 w-5 text-yellow-600" />
            <span>Connection Status & Troubleshooting</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium">WebUSB Support:</span>
              <p className={navigator.usb ? 'text-green-600' : 'text-red-600'}>
                {navigator.usb ? '✅ Supported' : '❌ Not Supported'}
              </p>
            </div>
            <div>
              <span className="font-medium">Connection Status:</span>
              <p className={isConnected ? 'text-green-600' : 'text-gray-600'}>
                {isConnected ? '✅ Connected' : '⏸️ Not Connected'}
              </p>
            </div>
            <div>
              <span className="font-medium">Devices Found:</span>
              <p className={devices.length > 0 ? 'text-green-600' : 'text-gray-600'}>
                {devices.length} device{devices.length !== 1 ? 's' : ''}
              </p>
            </div>
            <div>
              <span className="font-medium">WiFi Server:</span>
              <p className={isWifiConnected ? 'text-green-600' : 'text-yellow-600'}>
                {isWifiConnected ? '✅ Connected' : '⚠️ Not Available'}
              </p>
            </div>
          </div>
          
          {!navigator.usb && (
            <Alert className="mt-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                WebUSB is not supported. Please use Chrome or Edge browser on HTTPS or localhost.
              </AlertDescription>
            </Alert>
          )}
          
          {navigator.usb && devices.length === 0 && (
            <Alert className="mt-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <div className="space-y-3">
                  <p className="font-medium">If you see "No compatible devices found":</p>
                  
                  <div className="space-y-2">
                    <p className="font-medium text-sm">1. Enable Developer Options:</p>
                    <ul className="list-disc list-inside space-y-1 text-xs ml-4">
                      <li>Go to Settings → About Phone</li>
                      <li>Tap "Build Number" 7 times</li>
                      <li>Developer Options will appear in Settings</li>
                    </ul>
                  </div>
                  
                  <div className="space-y-2">
                    <p className="font-medium text-sm">2. Enable USB Debugging:</p>
                    <ul className="list-disc list-inside space-y-1 text-xs ml-4">
                      <li>Go to Settings → Developer Options</li>
                      <li>Turn on "USB Debugging"</li>
                      <li>Also enable "USB Debugging (Security Settings)" if available</li>
                    </ul>
                  </div>
                  
                  <div className="space-y-2">
                    <p className="font-medium text-sm">3. Connection Settings:</p>
                    <ul className="list-disc list-inside space-y-1 text-xs ml-4">
                      <li>Connect via USB cable (not just charging)</li>
                      <li>Set USB mode to "File Transfer" or "MTP"</li>
                      <li>Allow USB debugging when prompted on device</li>
                      <li>Try different USB ports/cables if needed</li>
                    </ul>
                  </div>
                  
                  <div className="space-y-2">
                    <p className="font-medium text-sm">4. Browser Requirements:</p>
                    <ul className="list-disc list-inside space-y-1 text-xs ml-4">
                      <li>Use Chrome or Edge browser</li>
                      <li>Must be on HTTPS or localhost</li>
                      <li>Click "Check Connected" to see if device is detected</li>
                    </ul>
                  </div>
                </div>
              </AlertDescription>
            </Alert>
          )}
          
          {!isWifiConnected && (
            <Alert className="mt-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <div className="space-y-2">
                  <p className="font-medium">WiFi Server Not Available:</p>
                  <p className="text-sm">The WiFi scanning server is not running. This is optional - ADB device detection will still work.</p>
                  <p className="text-sm">To enable WiFi scanning, start the server with: <code className="bg-gray-100 px-1 rounded">npm run server</code></p>
                </div>
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* No ADB Devices Message */}
      {devices.length === 0 && isConnected && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-6">
              <Usb className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No ADB Devices Found</h3>
              <p className="text-gray-600 mb-4">
                Make sure USB debugging is enabled on your device and it's properly connected.
              </p>
              <div className="text-sm text-gray-500">
                <p>• Enable Developer Options on your device</p>
                <p>• Turn on USB Debugging</p>
                <p>• Connect via USB cable</p>
                <p>• Allow USB debugging when prompted</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );

  const renderUnlockTab = () => (
    <div>
      {selectedDevice ? (
        <PinUnlockWorkflow
          deviceId={selectedDevice.id}
          deviceModel={selectedDevice.model}
          onUnlockComplete={handleUnlockComplete}
        />
      ) : (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <Lock className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Device Selected</h3>
              <p className="text-gray-600 mb-4">
                Select a locked device from the Devices tab to begin the unlock procedure.
              </p>
              <Button onClick={() => setActiveTab('devices')}>
                View Devices
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );

  const renderAuditTab = () => (
    <PinUnlockAuditDashboard operatorId={operatorId} />
  );

  return (
    <div className="container mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Secure ADB & Device Unlock Dashboard</h1>
        <p className="text-gray-600">
          Lawful device unlocking and forensic analysis with comprehensive audit trails
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="devices" className="flex items-center space-x-2">
            <Smartphone className="h-4 w-4" />
            <span>Devices</span>
          </TabsTrigger>
          <TabsTrigger value="unlock" className="flex items-center space-x-2">
            <Scale className="h-4 w-4" />
            <span>Lawful Unlock</span>
          </TabsTrigger>
          <TabsTrigger value="audit" className="flex items-center space-x-2">
            <FileText className="h-4 w-4" />
            <span>Audit Trail</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="devices">
          {renderDevicesTab()}
        </TabsContent>

        <TabsContent value="unlock">
          {renderUnlockTab()}
        </TabsContent>

        <TabsContent value="audit">
          {renderAuditTab()}
        </TabsContent>
      </Tabs>

      {/* Legal Disclaimer */}
      <Card className="mt-8 border-yellow-200 bg-yellow-50">
        <CardContent className="pt-6">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-yellow-800 mb-1">Legal Notice</p>
              <p className="text-yellow-700">
                This system is designed for lawful forensic investigations only. Users must have 
                proper legal authorization (warrant, court order, or device owner consent) before 
                attempting to unlock any device. All activities are logged and audited. Misuse 
                may result in legal consequences.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SecureAdbDashboard;