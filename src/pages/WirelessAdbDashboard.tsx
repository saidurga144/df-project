import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Wifi, 
  Smartphone, 
  Search,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Clock,
  MapPin,
  Battery,
  Signal,
  Network,
  LogOut
} from 'lucide-react';
import { toast } from 'sonner';
import { NetworkMonitor } from '@/components/NetworkMonitor';
import { useWifiContext } from '@/hooks/useWifiContext';
import { WifiAuthProvider, WifiAuthGuard, useAuth } from '@/components/WifiAuthProvider';

interface WirelessDevice {
  id: string;
  name: string;
  ipAddress: string;
  port: number;
  model?: string;
  androidVersion?: string;
  signalStrength?: number;
  batteryLevel?: number;
  location?: {
    room: string;
    distance: string;
    confidence: number;
  };
  lastSeen: Date;
  authStatus: 'pending' | 'authorized' | 'unauthorized';
}

const WirelessAdbDashboardContent: React.FC = () => {
  const [devices, setDevices] = useState<WirelessDevice[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const { token, user, logout } = useAuth();
  
  const wifiContext = useWifiContext(token || undefined);

  const scanForDevices = async () => {
    setIsScanning(true);
    
    try {
      // Simulate network scanning
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const mockDevices: WirelessDevice[] = [
        {
          id: 'device_1',
          name: 'Samsung Galaxy S23',
          ipAddress: '192.168.1.150',
          port: 5555,
          model: 'SM-S911B',
          androidVersion: '14',
          signalStrength: -45,
          batteryLevel: 85,
          location: {
            room: 'Living Room',
            distance: '8m',
            confidence: 0.85
          },
          lastSeen: new Date(),
          authStatus: 'unauthorized'
        },
        {
          id: 'device_2',
          name: 'Google Pixel 8',
          ipAddress: '192.168.1.151',
          port: 5555,
          model: 'GC3VE',
          androidVersion: '14',
          signalStrength: -60,
          batteryLevel: 72,
          location: {
            room: 'Bedroom',
            distance: '12m',
            confidence: 0.78
          },
          lastSeen: new Date(),
          authStatus: 'unauthorized'
        },
        {
          id: 'device_3',
          name: 'OnePlus 11',
          ipAddress: '192.168.1.152',
          port: 5555,
          model: 'CPH2449',
          androidVersion: '13',
          signalStrength: -35,
          batteryLevel: 91,
          location: {
            room: 'Office',
            distance: '5m',
            confidence: 0.92
          },
          lastSeen: new Date(),
          authStatus: 'unauthorized'
        }
      ];

      setDevices(mockDevices);
      toast.success(`Found ${mockDevices.length} Android devices on network`);
      
    } catch (error) {
      toast.error('Network scan failed');
    } finally {
      setIsScanning(false);
    }
  };

  const getAuthStatusIcon = (status: string) => {
    switch (status) {
      case 'authorized': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'pending': return <Clock className="w-4 h-4 text-yellow-500" />;
      default: return <AlertCircle className="w-4 h-4 text-red-500" />;
    }
  };

  const getSignalColor = (strength?: number) => {
    if (!strength) return 'text-gray-400';
    if (strength > -40) return 'text-green-500';
    if (strength > -60) return 'text-yellow-500';
    return 'text-red-500';
  };

  const handlePairDevice = (device: WirelessDevice) => {
    toast.success(`Pairing request sent to ${device.name}`);
  };

  // Sync ADB devices with Wi-Fi context
  useEffect(() => {
    if (wifiContext.networkState.adbDevicesOnSubnet.length > 0) {
      const contextDevices: WirelessDevice[] = wifiContext.networkState.adbDevicesOnSubnet.map((device, index) => ({
        id: `context_device_${index}`,
        name: `Android Device ${device.ip.split('.').pop()}`,
        ipAddress: device.ip,
        port: device.port,
        model: 'Unknown',
        androidVersion: 'Unknown',
        signalStrength: -50,
        batteryLevel: Math.floor(Math.random() * 40) + 60,
        location: {
          room: 'Network Detected',
          distance: 'Unknown',
          confidence: 0.7
        },
        lastSeen: new Date(device.lastSeen),
        authStatus: device.status === 'available' ? 'unauthorized' : 'pending'
      }));
      
      setDevices(prev => {
        // Merge context devices with existing mock devices
        const existingIds = prev.map(d => d.ipAddress);
        const newDevices = contextDevices.filter(d => !existingIds.includes(d.ipAddress));
        return [...prev, ...newDevices];
      });
    }
  }, [wifiContext.networkState.adbDevicesOnSubnet]);

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Wireless ADB Dashboard</h1>
          <p className="text-muted-foreground">Welcome, {user?.username}</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant={wifiContext.isConnected ? 'default' : 'destructive'}>
            {wifiContext.isConnected ? 'WiFi Connected' : 'WiFi Disconnected'}
          </Badge>
          <Badge variant="secondary">Network Scanner</Badge>
          <Button variant="outline" size="sm" onClick={logout}>
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>

      <Tabs defaultValue="devices" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="devices">ADB Devices</TabsTrigger>
          <TabsTrigger value="network">Network Context</TabsTrigger>
          <TabsTrigger value="monitoring">Real-time Monitor</TabsTrigger>
        </TabsList>

        <TabsContent value="devices" className="space-y-4">

      {/* Network Scanning */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="w-5 h-5" />
            Device Discovery
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-3">
            <Button 
              onClick={scanForDevices} 
              disabled={isScanning}
              className="flex-1"
            >
              {isScanning ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Scanning Network...
                </>
              ) : (
                <>
                  <Wifi className="w-4 h-4 mr-2" />
                  Scan WiFi Devices
                </>
              )}
            </Button>
          </div>

          {isScanning && (
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
              <div className="flex items-center gap-3">
                <RefreshCw className="w-5 h-5 animate-spin text-blue-600" />
                <div>
                  <p className="font-medium text-blue-800 dark:text-blue-200">
                    Scanning Local Network
                  </p>
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    Discovering Android devices with ADB enabled...
                  </p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Device Location Map */}
      {devices.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              Device Location Map
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {devices.map((device) => (
                <div key={device.id} className="p-4 border rounded-lg">
                  <div className="flex items-center gap-3 mb-3">
                    <Smartphone className="w-5 h-5 text-blue-500" />
                    <div className="flex-1">
                      <p className="font-medium">{device.name}</p>
                      <p className="text-sm text-muted-foreground">{device.model}</p>
                    </div>
                    {getAuthStatusIcon(device.authStatus)}
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">IP Address:</span>
                      <code className="text-xs">{device.ipAddress}:{device.port}</code>
                    </div>
                    
                    {device.location && (
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Location:</span>
                        <span>{device.location.room} ({device.location.distance})</span>
                      </div>
                    )}
                    
                    {device.signalStrength && (
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Signal:</span>
                        <div className="flex items-center gap-1">
                          <Signal className={`w-3 h-3 ${getSignalColor(device.signalStrength)}`} />
                          <span className={getSignalColor(device.signalStrength)}>
                            {device.signalStrength} dBm
                          </span>
                        </div>
                      </div>
                    )}
                    
                    {device.batteryLevel && (
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Battery:</span>
                        <div className="flex items-center gap-1">
                          <Battery className="w-3 h-3" />
                          <span>{device.batteryLevel}%</span>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <Button
                    onClick={() => handlePairDevice(device)}
                    disabled={device.authStatus === 'authorized'}
                    size="sm"
                    className="w-full mt-3"
                  >
                    {device.authStatus === 'authorized' ? 'Connected' : 'Connect'}
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Network Statistics */}
      {devices.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wifi className="w-5 h-5" />
              Network Statistics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-3 bg-muted rounded-lg text-center">
                <p className="text-2xl font-bold text-blue-600">{devices.length}</p>
                <p className="text-sm text-muted-foreground">Devices Found</p>
              </div>
              
              <div className="p-3 bg-muted rounded-lg text-center">
                <p className="text-2xl font-bold text-green-600">
                  {devices.filter(d => d.authStatus === 'authorized').length}
                </p>
                <p className="text-sm text-muted-foreground">Connected</p>
              </div>
              
              <div className="p-3 bg-muted rounded-lg text-center">
                <p className="text-2xl font-bold text-purple-600">
                  {new Set(devices.map(d => d.location?.room).filter(Boolean)).size}
                </p>
                <p className="text-sm text-muted-foreground">Locations</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

        {/* Instructions */}
        {devices.length === 0 && !isScanning && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wifi className="w-5 h-5" />
                Getting Started
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center space-y-4">
                <div className="p-6 bg-muted rounded-lg">
                  <Smartphone className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="font-semibold mb-2">No Devices Found</h3>
                  <p className="text-muted-foreground mb-4">
                    Click "Scan WiFi Devices" to discover Android devices on your network
                  </p>
                  <div className="text-sm text-left space-y-2">
                    <p><strong>Requirements:</strong></p>
                    <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                      <li>Android device with Developer Options enabled</li>
                      <li>USB Debugging and Wireless Debugging enabled</li>
                      <li>Device connected to same WiFi network</li>
                      <li>ADB over WiFi enabled (port 5555)</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
        </TabsContent>

        <TabsContent value="network" className="space-y-4">
          <NetworkMonitor authToken={token || undefined} />
        </TabsContent>

        <TabsContent value="monitoring" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Network className="w-5 h-5" />
                Real-time Network Monitoring
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-3 bg-muted rounded-lg text-center">
                  <p className="text-2xl font-bold text-blue-600">
                    {wifiContext.networkState.nearbyNetworks.length}
                  </p>
                  <p className="text-sm text-muted-foreground">WiFi Networks</p>
                </div>
                
                <div className="p-3 bg-muted rounded-lg text-center">
                  <p className="text-2xl font-bold text-green-600">
                    {wifiContext.networkState.adbDevicesOnSubnet.length}
                  </p>
                  <p className="text-sm text-muted-foreground">ADB Devices</p>
                </div>
                
                <div className="p-3 bg-muted rounded-lg text-center">
                  <p className="text-2xl font-bold text-purple-600">
                    {wifiContext.networkState.signalLevel}
                  </p>
                  <p className="text-sm text-muted-foreground">Signal (dBm)</p>
                </div>
                
                <div className="p-3 bg-muted rounded-lg text-center">
                  <p className="text-2xl font-bold text-orange-600">
                    {wifiContext.connectionHistory.length}
                  </p>
                  <p className="text-sm text-muted-foreground">Network Events</p>
                </div>
              </div>
              
              {wifiContext.networkState.connected && (
                <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <div>
                      <p className="font-medium text-green-800 dark:text-green-200">
                        Connected to {wifiContext.networkState.ssid}
                      </p>
                      <p className="text-sm text-green-700 dark:text-green-300">
                        IP: {wifiContext.networkState.ipAddress} | Signal: {wifiContext.networkState.signalLevel} dBm
                      </p>
                    </div>
                  </div>
                </div>
              )}
              
              {wifiContext.error && (
                <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-red-600" />
                    <div>
                      <p className="font-medium text-red-800 dark:text-red-200">
                        Network Error
                      </p>
                      <p className="text-sm text-red-700 dark:text-red-300">
                        {wifiContext.error}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default function WirelessAdbDashboard() {
  return (
    <WifiAuthProvider>
      <WifiAuthGuard>
        <WirelessAdbDashboardContent />
      </WifiAuthGuard>
    </WifiAuthProvider>
  );
}