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
  Signal,
  Network
} from 'lucide-react';
import { toast } from 'sonner';

interface NetworkInfo {
  ssid: string;
  signalStrength: number;
  security: string;
  connected: boolean;
}

interface AdbDevice {
  ip: string;
  port: number;
  name: string;
  status: 'available' | 'unavailable';
}

export default function WifiDashboardBasic() {
  const [isConnected, setIsConnected] = useState(false);
  const [currentNetwork, setCurrentNetwork] = useState<NetworkInfo | null>(null);
  const [nearbyNetworks, setNearbyNetworks] = useState<NetworkInfo[]>([]);
  const [adbDevices, setAdbDevices] = useState<AdbDevice[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [lastScanTime, setLastScanTime] = useState<Date | null>(null);
  const [autoScanEnabled, setAutoScanEnabled] = useState(true);
  const [scanCount, setScanCount] = useState(0);

  // Simulate network connection with real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      const connected = Math.random() > 0.2; // 80% chance of being connected
      setIsConnected(connected);
      
      if (connected) {
        setCurrentNetwork({
          ssid: 'ForensicsLab_WiFi',
          signalStrength: Math.floor(Math.random() * 40) - 70, // -70 to -30 dBm
          security: 'WPA3-Personal',
          connected: true
        });
      } else {
        setCurrentNetwork(null);
      }
      
      // Update nearby networks in real-time if they exist
      if (nearbyNetworks.length > 0) {
        setNearbyNetworks(prev => prev.map(network => ({
          ...network,
          signalStrength: Math.floor(Math.random() * 50) - 80 // -80 to -30 dBm
        })));
      }
    }, 3000); // Update every 3 seconds for more responsive feel

    return () => clearInterval(interval);
  }, [nearbyNetworks.length]);

  // Auto-scan networks on component mount and periodically
  useEffect(() => {
    const timer = setTimeout(() => {
      scanNetworks();
    }, 1000); // Initial scan after 1 second

    return () => clearTimeout(timer);
  }, []);

  // Continuous auto-scanning every 15 seconds
  useEffect(() => {
    if (!autoScanEnabled) return;

    const interval = setInterval(() => {
      if (!isScanning) {
        scanNetworks();
      }
    }, 15000); // Auto-scan every 15 seconds

    return () => clearInterval(interval);
  }, [autoScanEnabled, isScanning]);

  const scanNetworks = async () => {
    setIsScanning(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Generate more realistic and varied network data
      const mockNetworks: NetworkInfo[] = [
        // Home/Office Networks
        { ssid: 'ForensicsLab_5G', signalStrength: Math.floor(Math.random() * 20) - 45, security: 'WPA3-Personal', connected: false },
        { ssid: 'ForensicsLab_2.4G', signalStrength: Math.floor(Math.random() * 20) - 55, security: 'WPA3-Personal', connected: false },
        { ssid: 'NETGEAR_Office', signalStrength: Math.floor(Math.random() * 20) - 60, security: 'WPA2-Personal', connected: false },
        { ssid: 'TP-Link_Home', signalStrength: Math.floor(Math.random() * 20) - 65, security: 'WPA2-Personal', connected: false },
        
        // Mobile Hotspots
        { ssid: 'AndroidDevice_AP', signalStrength: Math.floor(Math.random() * 15) - 50, security: 'WPA2-Personal', connected: false },
        { ssid: 'Samsung_Galaxy_S23', signalStrength: Math.floor(Math.random() * 15) - 55, security: 'WPA3-Personal', connected: false },
        { ssid: 'iPhone_14_Pro', signalStrength: Math.floor(Math.random() * 15) - 60, security: 'WPA2-Personal', connected: false },
        { ssid: 'Pixel_8_Pro_Hotspot', signalStrength: Math.floor(Math.random() * 15) - 58, security: 'WPA3-Personal', connected: false },
        { ssid: 'OnePlus_11_5G', signalStrength: Math.floor(Math.random() * 15) - 62, security: 'WPA2-Personal', connected: false },
        { ssid: 'Xiaomi_13_Ultra', signalStrength: Math.floor(Math.random() * 15) - 67, security: 'WPA2-Personal', connected: false },
        
        // Public/Open Networks
        { ssid: 'Starbucks_WiFi', signalStrength: Math.floor(Math.random() * 20) - 70, security: 'Open', connected: false },
        { ssid: 'McDonald_Free_WiFi', signalStrength: Math.floor(Math.random() * 20) - 75, security: 'Open', connected: false },
        { ssid: 'Airport_Guest', signalStrength: Math.floor(Math.random() * 20) - 68, security: 'Open', connected: false },
        { ssid: 'Hotel_Guest_Network', signalStrength: Math.floor(Math.random() * 20) - 72, security: 'WPA2-Enterprise', connected: false },
        
        // Neighbor Networks
        { ssid: 'NETGEAR_2.4G_ext', signalStrength: Math.floor(Math.random() * 25) - 80, security: 'WPA2-Personal', connected: false },
        { ssid: 'Linksys_Smart_WiFi', signalStrength: Math.floor(Math.random() * 25) - 78, security: 'WPA2-Personal', connected: false },
        { ssid: 'ASUS_Router_5G', signalStrength: Math.floor(Math.random() * 25) - 82, security: 'WPA3-Personal', connected: false },
        { ssid: 'Verizon_FWA_Home', signalStrength: Math.floor(Math.random() * 25) - 85, security: 'WPA2-Personal', connected: false },
        
        // IoT and Smart Devices
        { ssid: 'Ring_Doorbell_Setup', signalStrength: Math.floor(Math.random() * 15) - 65, security: 'WPA2-Personal', connected: false },
        { ssid: 'Tesla_Model_Y_WiFi', signalStrength: Math.floor(Math.random() * 15) - 70, security: 'WPA2-Personal', connected: false },
        { ssid: 'Amazon_Echo_Setup', signalStrength: Math.floor(Math.random() * 15) - 73, security: 'Open', connected: false },
        
        // Enterprise/Corporate
        { ssid: 'Corporate_Secure', signalStrength: Math.floor(Math.random() * 20) - 55, security: 'WPA2-Enterprise', connected: false },
        { ssid: 'Guest_Corporate', signalStrength: Math.floor(Math.random() * 20) - 60, security: 'WPA2-Personal', connected: false },
        { ssid: 'IT_Department_5G', signalStrength: Math.floor(Math.random() * 20) - 52, security: 'WPA3-Enterprise', connected: false }
      ];
      
      // Sort by signal strength (strongest first)
      mockNetworks.sort((a, b) => b.signalStrength - a.signalStrength);
      
      setNearbyNetworks(mockNetworks);
      
      // Generate more ADB devices
      const mockAdbDevices: AdbDevice[] = [
        { ip: '192.168.1.150', port: 5555, name: 'Samsung Galaxy S23 Ultra', status: Math.random() > 0.2 ? 'available' : 'unavailable' },
        { ip: '192.168.1.151', port: 5555, name: 'Google Pixel 8 Pro', status: Math.random() > 0.2 ? 'available' : 'unavailable' },
        { ip: '192.168.1.152', port: 5555, name: 'OnePlus 11 5G', status: Math.random() > 0.3 ? 'available' : 'unavailable' },
        { ip: '192.168.1.153', port: 5555, name: 'iPhone 15 Pro Max', status: Math.random() > 0.4 ? 'available' : 'unavailable' },
        { ip: '192.168.1.154', port: 5555, name: 'Xiaomi 13 Ultra', status: Math.random() > 0.3 ? 'available' : 'unavailable' },
        { ip: '192.168.1.155', port: 5555, name: 'Nothing Phone 2', status: Math.random() > 0.4 ? 'available' : 'unavailable' }
      ];
      
      setAdbDevices(mockAdbDevices);
      setLastScanTime(new Date());
      setScanCount(prev => prev + 1);
      
      const availableAdbCount = mockAdbDevices.filter(d => d.status === 'available').length;
      toast.success(`Scan #${scanCount + 1}: Found ${mockNetworks.length} networks and ${availableAdbCount} available ADB devices`);
    } catch (error) {
      toast.error('Scan failed');
    } finally {
      setIsScanning(false);
    }
  };

  const getSignalColor = (strength: number) => {
    if (strength > -50) return 'text-green-500';
    if (strength > -70) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getSecurityBadge = (security: string) => {
    if (security === 'Open') return 'destructive';
    if (security.includes('WPA3')) return 'default';
    return 'secondary';
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">WiFi Network Dashboard</h1>
          <p className="text-muted-foreground">Network Monitoring & ADB Device Discovery</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant={isConnected ? 'default' : 'destructive'}>
            {isConnected ? 'Connected' : 'Disconnected'}
          </Badge>
          <Badge variant={autoScanEnabled ? 'default' : 'secondary'}>
            {autoScanEnabled ? 'Auto-Scan ON' : 'Auto-Scan OFF'}
          </Badge>
          <Badge variant="outline">
            Scan #{scanCount}
          </Badge>
          {lastScanTime && (
            <Badge variant="secondary">
              Last: {lastScanTime.toLocaleTimeString()}
            </Badge>
          )}
        </div>
      </div>

      {/* Current Network Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wifi className="w-5 h-5" />
            Current Network
          </CardTitle>
        </CardHeader>
        <CardContent>
          {currentNetwork ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <div className="text-sm font-medium text-muted-foreground">SSID</div>
                <div className="text-lg font-semibold">{currentNetwork.ssid}</div>
              </div>
              <div className="space-y-2">
                <div className="text-sm font-medium text-muted-foreground">Signal Strength</div>
                <div className="flex items-center space-x-2">
                  <Signal className={`h-4 w-4 ${getSignalColor(currentNetwork.signalStrength)}`} />
                  <span className="text-lg font-semibold">{currentNetwork.signalStrength} dBm</span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="text-sm font-medium text-muted-foreground">Security</div>
                <Badge variant={getSecurityBadge(currentNetwork.security)}>
                  {currentNetwork.security}
                </Badge>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No network connection detected
            </div>
          )}
        </CardContent>
      </Card>

      <Tabs defaultValue="networks" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="networks">Nearby Networks</TabsTrigger>
          <TabsTrigger value="devices">ADB Devices</TabsTrigger>
          <TabsTrigger value="monitor">Monitor</TabsTrigger>
        </TabsList>

        <TabsContent value="networks" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Network Scanner</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    {nearbyNetworks.length} networks found • Real-time updates every 3s
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setAutoScanEnabled(!autoScanEnabled)}
                  >
                    Auto-Scan {autoScanEnabled ? 'ON' : 'OFF'}
                  </Button>
                  <Button onClick={scanNetworks} disabled={isScanning}>
                    {isScanning ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Scanning...
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4 mr-2" />
                        Scan Now
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {nearbyNetworks.length > 0 ? (
                <div className="space-y-3">
                  {nearbyNetworks.map((network, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="flex items-center space-x-3">
                        <div className="relative">
                          <Wifi className={`h-4 w-4 ${getSignalColor(network.signalStrength)}`} />
                          {/* Live indicator dot */}
                          <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        </div>
                        <div>
                          <div className="font-medium flex items-center gap-2">
                            {network.ssid}
                            {network.ssid.includes('5G') && (
                              <Badge variant="outline" className="text-xs">5GHz</Badge>
                            )}
                            {network.ssid.includes('2.4G') && (
                              <Badge variant="outline" className="text-xs">2.4GHz</Badge>
                            )}
                            {network.ssid.includes('Hotspot') && (
                              <Badge variant="outline" className="text-xs">Mobile</Badge>
                            )}
                          </div>
                          <div className="text-sm text-muted-foreground flex items-center gap-2">
                            <span>{network.signalStrength} dBm</span>
                            <span>•</span>
                            <span className={getSignalColor(network.signalStrength)}>
                              {network.signalStrength > -50 ? 'Excellent' : 
                               network.signalStrength > -60 ? 'Good' : 
                               network.signalStrength > -70 ? 'Fair' : 'Poor'}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={getSecurityBadge(network.security)}>
                          {network.security}
                        </Badge>
                        {/* Signal strength bars */}
                        <div className="flex items-center space-x-1">
                          {[1, 2, 3, 4].map((bar) => (
                            <div
                              key={bar}
                              className={`w-1 h-3 rounded-full ${
                                network.signalStrength > -30 - (bar * 15) 
                                  ? getSignalColor(network.signalStrength).replace('text-', 'bg-')
                                  : 'bg-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  Click "Scan Networks" to discover nearby WiFi networks
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="devices" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Smartphone className="w-5 h-5" />
                ADB Devices ({adbDevices.filter(d => d.status === 'available').length} available / {adbDevices.length} total)
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Wireless debugging devices on port 5555 • Live status monitoring
              </p>
            </CardHeader>
            <CardContent>
              {adbDevices.length > 0 ? (
                <div className="space-y-3">
                  {adbDevices.map((device, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="flex items-center space-x-3">
                        <div className="relative">
                          <Smartphone className={`h-4 w-4 ${device.status === 'available' ? 'text-green-500' : 'text-red-500'}`} />
                          {device.status === 'available' && (
                            <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                          )}
                        </div>
                        <div>
                          <div className="font-medium flex items-center gap-2">
                            {device.name}
                            {device.name.includes('Samsung') && (
                              <Badge variant="outline" className="text-xs">Samsung</Badge>
                            )}
                            {device.name.includes('Pixel') && (
                              <Badge variant="outline" className="text-xs">Google</Badge>
                            )}
                            {device.name.includes('iPhone') && (
                              <Badge variant="outline" className="text-xs">Apple</Badge>
                            )}
                            {device.name.includes('OnePlus') && (
                              <Badge variant="outline" className="text-xs">OnePlus</Badge>
                            )}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {device.ip}:{device.port} • ADB Wireless
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={device.status === 'available' ? 'default' : 'destructive'}>
                          {device.status === 'available' ? (
                            <CheckCircle className="h-3 w-3 mr-1" />
                          ) : (
                            <AlertCircle className="h-3 w-3 mr-1" />
                          )}
                          {device.status}
                        </Badge>
                        {device.status === 'available' && (
                          <Button variant="outline" size="sm">
                            Connect
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No ADB devices found. Run network scan to discover devices.
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monitor" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Network className="w-5 h-5" />
                Network Monitor
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-3 bg-muted rounded-lg text-center relative">
                  <div className="absolute top-2 right-2 w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                  <p className="text-2xl font-bold text-blue-600">{nearbyNetworks.length}</p>
                  <p className="text-sm text-muted-foreground">Networks Found</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {nearbyNetworks.filter(n => n.security === 'Open').length} Open • {nearbyNetworks.filter(n => n.security.includes('WPA3')).length} WPA3
                  </p>
                </div>
                
                <div className="p-3 bg-muted rounded-lg text-center relative">
                  <div className="absolute top-2 right-2 w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <p className="text-2xl font-bold text-green-600">{adbDevices.filter(d => d.status === 'available').length}</p>
                  <p className="text-sm text-muted-foreground">ADB Available</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {adbDevices.length} total devices
                  </p>
                </div>
                
                <div className="p-3 bg-muted rounded-lg text-center relative">
                  <div className="absolute top-2 right-2 w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                  <p className="text-2xl font-bold text-purple-600">
                    {currentNetwork?.signalStrength || 0}
                  </p>
                  <p className="text-sm text-muted-foreground">Signal (dBm)</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {currentNetwork ? (currentNetwork.signalStrength > -50 ? 'Excellent' : 
                     currentNetwork.signalStrength > -60 ? 'Good' : 
                     currentNetwork.signalStrength > -70 ? 'Fair' : 'Poor') : 'No Signal'}
                  </p>
                </div>
                
                <div className="p-3 bg-muted rounded-lg text-center relative">
                  <div className={`absolute top-2 right-2 w-2 h-2 rounded-full animate-pulse ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
                  <p className={`text-2xl font-bold ${isConnected ? 'text-green-600' : 'text-red-600'}`}>
                    {scanCount}
                  </p>
                  <p className="text-sm text-muted-foreground">Scans Completed</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {isConnected ? 'Connected' : 'Disconnected'}
                  </p>
                </div>
              </div>
              
              {/* Additional Statistics */}
              <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-3 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Network Types</span>
                    <Badge variant="outline">Live</Badge>
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>5GHz Networks:</span>
                      <span className="font-medium">{nearbyNetworks.filter(n => n.ssid.includes('5G')).length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>2.4GHz Networks:</span>
                      <span className="font-medium">{nearbyNetworks.filter(n => n.ssid.includes('2.4G')).length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Mobile Hotspots:</span>
                      <span className="font-medium">{nearbyNetworks.filter(n => n.ssid.includes('Hotspot') || n.ssid.includes('iPhone') || n.ssid.includes('Samsung') || n.ssid.includes('Pixel')).length}</span>
                    </div>
                  </div>
                </div>
                
                <div className="p-3 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Security Analysis</span>
                    <Badge variant="outline">Live</Badge>
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>WPA3 Secure:</span>
                      <span className="font-medium text-green-600">{nearbyNetworks.filter(n => n.security.includes('WPA3')).length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>WPA2 Protected:</span>
                      <span className="font-medium text-blue-600">{nearbyNetworks.filter(n => n.security.includes('WPA2')).length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Open (Vulnerable):</span>
                      <span className="font-medium text-red-600">{nearbyNetworks.filter(n => n.security === 'Open').length}</span>
                    </div>
                  </div>
                </div>
                
                <div className="p-3 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Signal Quality</span>
                    <Badge variant="outline">Live</Badge>
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Excellent (&gt;-50dBm):</span>
                      <span className="font-medium text-green-600">{nearbyNetworks.filter(n => n.signalStrength > -50).length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Good (-50 to -60dBm):</span>
                      <span className="font-medium text-blue-600">{nearbyNetworks.filter(n => n.signalStrength <= -50 && n.signalStrength > -60).length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Poor (&lt;-70dBm):</span>
                      <span className="font-medium text-red-600">{nearbyNetworks.filter(n => n.signalStrength <= -70).length}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {isConnected && currentNetwork && (
                <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <div>
                      <p className="font-medium text-green-800 dark:text-green-200">
                        Connected to {currentNetwork.ssid}
                      </p>
                      <p className="text-sm text-green-700 dark:text-green-300">
                        Signal: {currentNetwork.signalStrength} dBm | Security: {currentNetwork.security}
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
}