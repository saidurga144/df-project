import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Wifi, 
  WifiOff, 
  Smartphone, 
  Shield, 
  ShieldAlert, 
  Signal, 
  RefreshCw, 
  MapPin, 
  Clock,
  Network,
  Activity,
  AlertTriangle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { useWifiContext } from '@/hooks/useWifiContext';

interface WifiContextDashboardProps {
  authToken?: string;
}

export const WifiContextDashboard: React.FC<WifiContextDashboardProps> = ({ authToken }) => {
  const {
    networkState,
    isConnected,
    isLoading,
    error,
    connectionHistory,
    forceScan,
    getAdbDevices,
    getNetworkStats,
    clearHistory
  } = useWifiContext(authToken);

  const [adbDevices, setAdbDevices] = useState<any[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [lastScanTime, setLastScanTime] = useState<Date | null>(null);

  const networkStats = getNetworkStats();

  // Handle ADB device scanning
  const handleAdbScan = async () => {
    setIsScanning(true);
    try {
      const devices = await getAdbDevices();
      setAdbDevices(devices);
      setLastScanTime(new Date());
    } catch (error) {
      console.error('Error scanning ADB devices:', error);
    } finally {
      setIsScanning(false);
    }
  };

  // Auto-scan ADB devices when network changes
  useEffect(() => {
    if (networkState.connected && networkState.ipAddress) {
      handleAdbScan();
    }
  }, [networkState.connected, networkState.ipAddress]);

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

  if (!authToken) {
    return (
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          Authentication required to access WiFi context features.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {/* Connection Status Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {networkState.connected ? (
                <Wifi className="h-5 w-5 text-green-500" />
              ) : (
                <WifiOff className="h-5 w-5 text-red-500" />
              )}
              <CardTitle>WiFi Context Monitor</CardTitle>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant={isConnected ? 'default' : 'destructive'}>
                {isConnected ? 'Connected' : 'Disconnected'}
              </Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={forceScan}
                disabled={isLoading}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Scan
              </Button>
            </div>
          </div>
          <CardDescription>
            Real-time WiFi network monitoring and ADB device discovery
          </CardDescription>
        </CardHeader>
        
        {error && (
          <CardContent>
            <Alert variant="destructive">
              <XCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          </CardContent>
        )}
      </Card>

      <Tabs defaultValue="current" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="current">Current Network</TabsTrigger>
          <TabsTrigger value="nearby">Nearby Networks</TabsTrigger>
          <TabsTrigger value="adb">ADB Devices</TabsTrigger>
          <TabsTrigger value="history">Connection History</TabsTrigger>
        </TabsList>

        {/* Current Network Tab */}
        <TabsContent value="current" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Connection Status */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Connection Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Status</span>
                    <Badge variant={networkState.connected ? 'default' : 'destructive'}>
                      {networkState.connected ? 'Connected' : 'Disconnected'}
                    </Badge>
                  </div>
                  {networkState.ssid && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">SSID</span>
                      <span className="text-sm font-medium">{networkState.ssid}</span>
                    </div>
                  )}
                  {networkState.ipAddress && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">IP Address</span>
                      <span className="text-sm font-mono">{networkState.ipAddress}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Signal Strength */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Signal Strength</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Signal className={`h-4 w-4 ${getSignalInfo(networkState.signalLevel).color}`} />
                    <span className="text-sm font-medium">
                      {networkState.signalLevel} dBm
                    </span>
                  </div>
                  <Progress 
                    value={Math.max(0, Math.min(100, (networkState.signalLevel + 100) * 1.25))} 
                    className="h-2"
                  />
                  <div className="text-xs text-muted-foreground text-center">
                    {getSignalInfo(networkState.signalLevel).desc}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Network Stats */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Network Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Total Networks</span>
                    <span className="text-sm font-medium">{networkStats.totalNetworks}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Secure Networks</span>
                    <span className="text-sm font-medium">{networkStats.secureNetworks}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Open Networks</span>
                    <span className="text-sm font-medium text-red-500">{networkStats.openNetworks}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* WebRTC Peers */}
          {networkState.webrtcPeers.interfaces.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Network className="h-4 w-4" />
                  <span>Network Interfaces</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {networkState.webrtcPeers.interfaces.map((iface, index) => (
                    <div key={index} className="p-3 border rounded-lg">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{iface.name}</span>
                          <Badge variant="outline">{iface.type}</Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          IP: {iface.ip}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          MAC: {iface.mac}
                        </div>
                        {iface.speed && (
                          <div className="text-sm text-muted-foreground">
                            Speed: {iface.speed} Mbps
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Nearby Networks Tab */}
        <TabsContent value="nearby" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Nearby WiFi Networks</span>
                <Badge variant="outline">{networkState.nearbyNetworks.length} found</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96">
                <div className="space-y-3">
                  {networkState.nearbyNetworks.map((network, index) => {
                    const signalInfo = getSignalInfo(network.signalLevel);
                    return (
                      <div key={index} className="p-3 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <Wifi className={`h-4 w-4 ${signalInfo.color}`} />
                            <span className="font-medium">{network.ssid}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge variant={getSecurityColor(network.security)}>
                              {network.security === 'None' ? (
                                <ShieldAlert className="h-3 w-3 mr-1" />
                              ) : (
                                <Shield className="h-3 w-3 mr-1" />
                              )}
                              {network.security}
                            </Badge>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs text-muted-foreground">
                          <div>Signal: {network.signalLevel} dBm</div>
                          <div>Channel: {network.channel}</div>
                          <div>Frequency: {network.frequency} MHz</div>
                          <div>Mode: {network.mode}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ADB Devices Tab */}
        <TabsContent value="adb" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center space-x-2">
                  <Smartphone className="h-4 w-4" />
                  <span>ADB Devices on Subnet</span>
                </CardTitle>
                <div className="flex items-center space-x-2">
                  <Badge variant="outline">
                    {networkState.adbDevicesOnSubnet.length} devices
                  </Badge>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleAdbScan}
                    disabled={isScanning || !networkState.connected}
                  >
                    <RefreshCw className={`h-4 w-4 mr-2 ${isScanning ? 'animate-spin' : ''}`} />
                    Scan Subnet
                  </Button>
                </div>
              </div>
              <CardDescription>
                Scanning for Android devices with ADB enabled on port 5555
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!networkState.connected ? (
                <Alert>
                  <WifiOff className="h-4 w-4" />
                  <AlertDescription>
                    Connect to a WiFi network to scan for ADB devices
                  </AlertDescription>
                </Alert>
              ) : networkState.adbDevicesOnSubnet.length === 0 ? (
                <Alert>
                  <Smartphone className="h-4 w-4" />
                  <AlertDescription>
                    No ADB devices found on the current subnet. Make sure devices have wireless ADB enabled.
                  </AlertDescription>
                </Alert>
              ) : (
                <div className="space-y-3">
                  {networkState.adbDevicesOnSubnet.map((device, index) => (
                    <div key={index} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <Smartphone className="h-4 w-4 text-green-500" />
                          <span className="font-medium">{device.ip}:{device.port}</span>
                        </div>
                        <Badge variant={device.status === 'available' ? 'default' : 'destructive'}>
                          {device.status === 'available' ? (
                            <CheckCircle className="h-3 w-3 mr-1" />
                          ) : (
                            <XCircle className="h-3 w-3 mr-1" />
                          )}
                          {device.status}
                        </Badge>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Last seen: {new Date(device.lastSeen).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              {lastScanTime && (
                <div className="mt-4 text-xs text-muted-foreground text-center">
                  Last scan: {lastScanTime.toLocaleString()}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Connection History Tab */}
        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center space-x-2">
                  <Clock className="h-4 w-4" />
                  <span>Connection History</span>
                </CardTitle>
                <div className="flex items-center space-x-2">
                  <Badge variant="outline">{connectionHistory.length} events</Badge>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={clearHistory}
                    disabled={connectionHistory.length === 0}
                  >
                    Clear History
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96">
                {connectionHistory.length === 0 ? (
                  <div className="text-center text-muted-foreground py-8">
                    No connection events recorded yet
                  </div>
                ) : (
                  <div className="space-y-3">
                    {connectionHistory.map((event, index) => (
                      <div key={index} className="p-3 border rounded-lg">
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center space-x-2">
                            {event.event === 'connected' && <CheckCircle className="h-4 w-4 text-green-500" />}
                            {event.event === 'disconnected' && <XCircle className="h-4 w-4 text-red-500" />}
                            {event.event === 'ssid_changed' && <Activity className="h-4 w-4 text-blue-500" />}
                            <span className="font-medium capitalize">
                              {event.event.replace('_', ' ')}
                            </span>
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {new Date(event.timestamp).toLocaleString()}
                          </span>
                        </div>
                        {event.ssid && (
                          <div className="text-sm text-muted-foreground">
                            SSID: {event.ssid}
                            {event.previousSsid && ` (from ${event.previousSsid})`}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};