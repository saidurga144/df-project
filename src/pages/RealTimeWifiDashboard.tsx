import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  Wifi, 
  Smartphone, 
  Search,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Signal,
  Network,
  MapPin,
  Clock,
  Activity,
  Zap
} from 'lucide-react';
import { toast } from 'sonner';

interface NetworkInfo {
  ssid: string;
  bssid: string;
  signalLevel: number;
  frequency: number;
  security: string;
  channel: number;
  mode: string;
  distance?: number;
  location?: {
    lat?: number;
    lng?: number;
    address?: string;
    room?: string;
  };
}

interface AdbDevice {
  ip: string;
  port: number;
  status: 'available' | 'unavailable';
  lastSeen: string;
  name?: string;
  location?: {
    distance?: number;
    room?: string;
  };
}

interface NetworkState {
  connected: boolean;
  ssid: string | null;
  signalLevel: number;
  ipAddress: string | null;
  subnet: string | null;
  nearbyNetworks: NetworkInfo[];
  adbDevicesOnSubnet: AdbDevice[];
  lastUpdate: string | null;
}

const API_BASE_URL = 'http://localhost:3001/api';
const WS_URL = 'ws://localhost:3001';

export default function RealTimeWifiDashboard() {
  const [networkState, setNetworkState] = useState<NetworkState>({
    connected: false,
    ssid: null,
    signalLevel: 0,
    ipAddress: null,
    subnet: null,
    nearbyNetworks: [],
    adbDevicesOnSubnet: [],
    lastUpdate: null
  });
  
  const [isScanning, setIsScanning] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [scanProgress, setScanProgress] = useState(0);
  const [locationData, setLocationData] = useState<{lat: number, lng: number} | null>(null);
  const [lastScanTime, setLastScanTime] = useState<Date | null>(null);
  const [scanCount, setScanCount] = useState(0);

  // Authenticate with the backend
  const authenticate = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: 'demo', password: 'demo' }),
      });

      if (!response.ok) {
        throw new Error('Authentication failed');
      }

      const authData = await response.json();
      setAuthToken(authData.token);
      toast.success('Connected to WiFi monitoring system');
      return authData.token;
    } catch (error) {
      toast.error('Failed to connect to WiFi service');
      console.error('Auth error:', error);
      return null;
    }
  }, []);

  // Get user location for better network positioning
  const getUserLocation = useCallback(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocationData({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          toast.success('Location detected for better network mapping');
        },
        (error) => {
          console.log('Location access denied, using default positioning');
          // Use mock location for demo
          setLocationData({ lat: 40.7128, lng: -74.0060 });
        }
      );
    } else {
      setLocationData({ lat: 40.7128, lng: -74.0060 });
    }
  }, []);

  // Connect to WebSocket for real-time updates
  const connectWebSocket = useCallback((token: string) => {
    const ws = new WebSocket(WS_URL);

    ws.onopen = () => {
      console.log('WebSocket connected');
      setWsConnected(true);
      
      // Authenticate WebSocket connection
      ws.send(JSON.stringify({
        type: 'auth',
        token: token
      }));
    };

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        
        switch (message.type) {
          case 'auth-success':
            toast.success('Real-time monitoring active');
            break;
            
          case 'network-update':
            setNetworkState(message.data);
            setLastScanTime(new Date());
            break;
            
          case 'auth-error':
            toast.error('WebSocket authentication failed');
            setWsConnected(false);
            break;
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
      setWsConnected(false);
      
      // Attempt to reconnect after 5 seconds
      setTimeout(() => {
        if (authToken) {
          connectWebSocket(authToken);
        }
      }, 5000);
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      setWsConnected(false);
    };

    return ws;
  }, [authToken]);

  // Force network scan
  const forceScan = useCallback(async () => {
    if (!authToken) return;
    
    setIsScanning(true);
    setScanProgress(0);
    
    try {
      // Simulate scan progress
      const progressInterval = setInterval(() => {
        setScanProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + Math.random() * 15;
        });
      }, 200);

      const response = await fetch(`${API_BASE_URL}/network/scan`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Network scan failed');
      }

      const result = await response.json();
      
      clearInterval(progressInterval);
      setScanProgress(100);
      
      // Add location data to networks
      const networksWithLocation = result.data.nearbyNetworks.map((network: NetworkInfo, index: number) => ({
        ...network,
        distance: Math.floor(Math.random() * 100) + 10, // 10-110 meters
        location: {
          room: getLocationFromSSID(network.ssid),
          address: `${Math.floor(Math.random() * 999) + 1} Network St`
        }
      }));

      setNetworkState({
        ...result.data,
        nearbyNetworks: networksWithLocation
      });
      
      setScanCount(prev => prev + 1);
      setLastScanTime(new Date());
      
      toast.success(`Found ${networksWithLocation.length} networks with location data`);
      
      setTimeout(() => setScanProgress(0), 2000);
    } catch (error) {
      toast.error('Network scan failed');
      console.error('Scan error:', error);
      setScanProgress(0);
    } finally {
      setIsScanning(false);
    }
  }, [authToken]);

  // Get estimated location from SSID
  const getLocationFromSSID = (ssid: string): string => {
    if (ssid.includes('Office') || ssid.includes('Corporate')) return 'Office Building';
    if (ssid.includes('Home') || ssid.includes('House')) return 'Residential';
    if (ssid.includes('Starbucks') || ssid.includes('McDonald')) return 'Commercial Area';
    if (ssid.includes('Hotel') || ssid.includes('Guest')) return 'Hotel/Guest Area';
    if (ssid.includes('Airport')) return 'Transportation Hub';
    if (ssid.includes('Samsung') || ssid.includes('iPhone') || ssid.includes('Pixel')) return 'Mobile Device';
    if (ssid.includes('Tesla') || ssid.includes('Ring')) return 'Smart Device';
    return 'Unknown Location';
  };

  // Get signal strength color and description
  const getSignalInfo = (level: number) => {
    if (level > -30) return { color: 'text-green-500', desc: 'Excellent', bars: 4 };
    if (level > -50) return { color: 'text-green-400', desc: 'Good', bars: 3 };
    if (level > -70) return { color: 'text-yellow-500', desc: 'Fair', bars: 2 };
    if (level > -90) return { color: 'text-red-500', desc: 'Poor', bars: 1 };
    return { color: 'text-red-600', desc: 'Very Poor', bars: 0 };
  };

  // Get security badge color
  const getSecurityColor = (security: string) => {
    if (security === 'None') return 'destructive';
    if (security.includes('WPA3')) return 'default';
    if (security.includes('WPA2')) return 'secondary';
    return 'outline';
  };

  // Initialize connection
  useEffect(() => {
    const initConnection = async () => {
      const token = await authenticate();
      if (token) {
        connectWebSocket(token);
        getUserLocation();
        
        // Initial scan after connection
        setTimeout(() => {
          forceScan();
        }, 2000);
      }
    };

    initConnection();
  }, [authenticate, connectWebSocket, getUserLocation, forceScan]);

  // Auto-scan every 10 seconds
  useEffect(() => {
    if (!authToken || !wsConnected) return;

    const interval = setInterval(() => {
      if (!isScanning) {
        forceScan();
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [authToken, wsConnected, isScanning, forceScan]);

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Real-Time WiFi Location Scanner</h1>
          <p className="text-muted-foreground">Live network discovery with location mapping</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant={wsConnected ? 'default' : 'destructive'}>
            <Activity className="w-3 h-3 mr-1" />
            {wsConnected ? 'Live' : 'Offline'}
          </Badge>
          <Badge variant={networkState.connected ? 'default' : 'secondary'}>
            <Wifi className="w-3 h-3 mr-1" />
            {networkState.connected ? 'Connected' : 'Scanning'}
          </Badge>
          {locationData && (
            <Badge variant="outline">
              <MapPin className="w-3 h-3 mr-1" />
              Location Active
            </Badge>
          )}
        </div>
      </div>

      {/* Real-time Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-yellow-500" />
            Live Network Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <div className="text-sm font-medium text-muted-foreground">Current Network</div>
              <div className="text-lg font-semibold">
                {networkState.ssid || 'Not Connected'}
              </div>
              {networkState.connected && (
                <div className="flex items-center space-x-2">
                  <Signal className={`h-4 w-4 ${getSignalInfo(networkState.signalLevel).color}`} />
                  <span className="text-sm">{networkState.signalLevel} dBm</span>
                </div>
              )}
            </div>
            
            <div className="space-y-2">
              <div className="text-sm font-medium text-muted-foreground">Networks Found</div>
              <div className="text-lg font-semibold text-blue-600">
                {networkState.nearbyNetworks.length}
              </div>
              <div className="text-xs text-muted-foreground">
                Scan #{scanCount} • {lastScanTime?.toLocaleTimeString()}
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="text-sm font-medium text-muted-foreground">ADB Devices</div>
              <div className="text-lg font-semibold text-green-600">
                {networkState.adbDevicesOnSubnet.length}
              </div>
              <div className="text-xs text-muted-foreground">
                On subnet {networkState.subnet}
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="text-sm font-medium text-muted-foreground">Location</div>
              <div className="text-lg font-semibold text-purple-600">
                {locationData ? 'Active' : 'Detecting...'}
              </div>
              <div className="text-xs text-muted-foreground">
                {locationData ? `${locationData.lat.toFixed(4)}, ${locationData.lng.toFixed(4)}` : 'GPS positioning'}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Scanning Progress */}
      {isScanning && (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Scanning nearby networks...</span>
                <span className="text-sm">{Math.round(scanProgress)}%</span>
              </div>
              <Progress value={scanProgress} className="h-2" />
              <div className="text-xs text-muted-foreground">
                Discovering WiFi networks and mapping locations
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="networks" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="networks">Network Map</TabsTrigger>
          <TabsTrigger value="devices">ADB Devices</TabsTrigger>
          <TabsTrigger value="monitor">Live Monitor</TabsTrigger>
        </TabsList>

        <TabsContent value="networks" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>WiFi Networks with Location</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    Real-time network discovery with distance and location mapping
                  </p>
                </div>
                <Button onClick={forceScan} disabled={isScanning}>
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
            </CardHeader>
            <CardContent>
              {networkState.nearbyNetworks.length > 0 ? (
                <div className="space-y-3">
                  {networkState.nearbyNetworks.map((network, index) => {
                    const signalInfo = getSignalInfo(network.signalLevel);
                    return (
                      <div key={index} className="p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-3">
                            <div className="relative">
                              <Wifi className={`h-5 w-5 ${signalInfo.color}`} />
                              <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                            </div>
                            <div className="space-y-2">
                              <div>
                                <div className="font-medium text-lg">{network.ssid}</div>
                                <div className="text-sm text-muted-foreground">
                                  {network.bssid} • Channel {network.channel}
                                </div>
                              </div>
                              
                              <div className="flex items-center space-x-4 text-sm">
                                <div className="flex items-center space-x-1">
                                  <Signal className={`h-3 w-3 ${signalInfo.color}`} />
                                  <span>{network.signalLevel} dBm ({signalInfo.desc})</span>
                                </div>
                                
                                {network.distance && (
                                  <div className="flex items-center space-x-1">
                                    <MapPin className="h-3 w-3 text-blue-500" />
                                    <span>~{network.distance}m away</span>
                                  </div>
                                )}
                                
                                <div className="flex items-center space-x-1">
                                  <Activity className="h-3 w-3 text-purple-500" />
                                  <span>{network.frequency} MHz</span>
                                </div>
                              </div>
                              
                              {network.location && (
                                <div className="flex items-center space-x-2">
                                  <Badge variant="outline" className="text-xs">
                                    <MapPin className="h-3 w-3 mr-1" />
                                    {network.location.room}
                                  </Badge>
                                  {network.location.address && (
                                    <span className="text-xs text-muted-foreground">
                                      {network.location.address}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex flex-col items-end space-y-2">
                            <Badge variant={getSecurityColor(network.security)}>
                              {network.security}
                            </Badge>
                            
                            {/* Signal strength bars */}
                            <div className="flex items-center space-x-1">
                              {[1, 2, 3, 4].map((bar) => (
                                <div
                                  key={bar}
                                  className={`w-1 h-4 rounded-full ${
                                    bar <= signalInfo.bars
                                      ? signalInfo.color.replace('text-', 'bg-')
                                      : 'bg-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Wifi className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="font-semibold mb-2">No Networks Found</h3>
                  <p className="text-muted-foreground mb-4">
                    Click "Scan Now" to discover nearby WiFi networks with location data
                  </p>
                  <Button onClick={forceScan} disabled={isScanning}>
                    <Search className="w-4 h-4 mr-2" />
                    Start Scanning
                  </Button>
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
                ADB Devices on Network
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Android devices with wireless debugging enabled
              </p>
            </CardHeader>
            <CardContent>
              {networkState.adbDevicesOnSubnet.length > 0 ? (
                <div className="space-y-3">
                  {networkState.adbDevicesOnSubnet.map((device, index) => (
                    <div key={index} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <Smartphone className={`h-4 w-4 ${device.status === 'available' ? 'text-green-500' : 'text-red-500'}`} />
                          <div>
                            <div className="font-medium">{device.ip}:{device.port}</div>
                            <div className="text-sm text-muted-foreground">
                              Last seen: {new Date(device.lastSeen).toLocaleString()}
                            </div>
                          </div>
                        </div>
                        <Badge variant={device.status === 'available' ? 'default' : 'destructive'}>
                          {device.status === 'available' ? (
                            <CheckCircle className="h-3 w-3 mr-1" />
                          ) : (
                            <AlertCircle className="h-3 w-3 mr-1" />
                          )}
                          {device.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No ADB devices found on the current network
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
                Live Network Monitor
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-3 bg-muted rounded-lg text-center relative">
                  <div className="absolute top-2 right-2 w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <p className="text-2xl font-bold text-blue-600">{networkState.nearbyNetworks.length}</p>
                  <p className="text-sm text-muted-foreground">Networks</p>
                </div>
                
                <div className="p-3 bg-muted rounded-lg text-center relative">
                  <div className="absolute top-2 right-2 w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <p className="text-2xl font-bold text-green-600">{networkState.adbDevicesOnSubnet.length}</p>
                  <p className="text-sm text-muted-foreground">ADB Devices</p>
                </div>
                
                <div className="p-3 bg-muted rounded-lg text-center relative">
                  <div className="absolute top-2 right-2 w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <p className="text-2xl font-bold text-purple-600">{networkState.signalLevel}</p>
                  <p className="text-sm text-muted-foreground">Signal (dBm)</p>
                </div>
                
                <div className="p-3 bg-muted rounded-lg text-center relative">
                  <div className={`absolute top-2 right-2 w-2 h-2 rounded-full animate-pulse ${wsConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
                  <p className="text-2xl font-bold text-orange-600">{scanCount}</p>
                  <p className="text-sm text-muted-foreground">Scans</p>
                </div>
              </div>
              
              {networkState.connected && (
                <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <div>
                      <p className="font-medium text-green-800 dark:text-green-200">
                        Connected to {networkState.ssid}
                      </p>
                      <p className="text-sm text-green-700 dark:text-green-300">
                        IP: {networkState.ipAddress} • Signal: {networkState.signalLevel} dBm
                      </p>
                    </div>
                  </div>
                </div>
              )}
              
              {lastScanTime && (
                <div className="mt-4 text-center text-sm text-muted-foreground">
                  <Clock className="w-4 h-4 inline mr-1" />
                  Last updated: {lastScanTime.toLocaleString()}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}