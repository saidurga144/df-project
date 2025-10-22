import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Wifi, 
  MapPin, 
  Search,
  RefreshCw,
  Signal,
  Activity,
  Navigation,
  Shield,
  ShieldAlert,
  AlertTriangle,
  CheckCircle,
  Clock,
  Zap,
  Globe
} from 'lucide-react';
import { toast } from 'sonner';
import { io, Socket } from 'socket.io-client';

interface WifiNetwork {
  ssid: string;
  bssid: string;
  signalLevel: number;
  frequency: number;
  security: string;
  channel: number;
  mode: string;
}

interface CurrentConnection {
  connected: boolean;
  ssid: string | null;
  bssid: string | null;
  signalLevel: number;
  frequency: number;
  security: string | null;
  ipAddress: string | null;
  mac: string | null;
  speed: number | null;
}

interface ScanResults {
  currentConnection: CurrentConnection;
  networks: WifiNetwork[];
  timestamp: string;
  totalNetworks: number;
  connectedNetwork: string | null;
}

const API_BASE_URL = 'http://localhost:3002/api';
const SOCKET_URL = 'http://localhost:3002';

export default function RealWifiScanner() {
  const [scanResults, setScanResults] = useState<ScanResults | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<string>('Disconnected');
  const [lastScanTime, setLastScanTime] = useState<Date | null>(null);

  // Authenticate with the server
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
      toast.success('Connected to real WiFi scanner');
      return authData.token;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Authentication failed';
      setError(errorMessage);
      toast.error(errorMessage);
      return null;
    }
  }, []);

  // Initialize Socket.IO connection
  const initializeSocket = useCallback((token: string) => {
    const newSocket = io(SOCKET_URL, {
      transports: ['websocket', 'polling']
    });

    newSocket.on('connect', () => {
      console.log('Connected to WiFi scanner server');
      setIsConnected(true);
      setConnectionStatus('Connected');
      
      // Authenticate the socket connection
      newSocket.emit('authenticate', { token });
    });

    newSocket.on('authenticated', (data) => {
      console.log('Socket authenticated:', data);
      setIsAuthenticated(true);
      setConnectionStatus('Authenticated');
      toast.success(`Authenticated as ${data.user}`);
    });

    newSocket.on('authError', (data) => {
      console.error('Socket authentication error:', data);
      setError('Socket authentication failed');
      toast.error('Socket authentication failed');
    });

    newSocket.on('wifiScanResults', (data: ScanResults) => {
      console.log('Received WiFi scan results:', data);
      setScanResults(data);
      setLastScanTime(new Date(data.timestamp));
      setIsScanning(false);
      
      toast.success(`Found ${data.networks.length} WiFi networks`);
    });

    newSocket.on('scanStarted', (data) => {
      console.log('Scan started:', data);
      setIsScanning(true);
      setError(null);
    });

    newSocket.on('scanCompleted', (data) => {
      console.log('Scan completed:', data);
      setIsScanning(false);
    });

    newSocket.on('scanError', (data) => {
      console.error('Scan error:', data);
      setIsScanning(false);
      setError(data.error);
      toast.error(`Scan failed: ${data.error}`);
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from WiFi scanner server');
      setIsConnected(false);
      setIsAuthenticated(false);
      setConnectionStatus('Disconnected');
    });

    newSocket.on('error', (data) => {
      console.error('Socket error:', data);
      setError(data.message);
    });

    setSocket(newSocket);
    return newSocket;
  }, []);

  // Request WiFi scan
  const requestScan = useCallback(() => {
    if (socket && isAuthenticated) {
      console.log('Requesting WiFi scan...');
      socket.emit('requestScan');
    } else {
      toast.error('Not connected to WiFi scanner');
    }
  }, [socket, isAuthenticated]);

  // Initialize connection on component mount
  useEffect(() => {
    const initConnection = async () => {
      const token = await authenticate();
      if (token) {
        initializeSocket(token);
      }
    };

    initConnection();

    return () => {
      if (socket) {
        socket.disconnect();
      }
    };
  }, [authenticate, initializeSocket]);

  // Get signal strength info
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

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Real WiFi Network Scanner</h1>
          <p className="text-muted-foreground">
            Live WiFi scanning using node-wifi and Socket.IO
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant={isConnected ? 'default' : 'destructive'}>
            <Activity className="w-3 h-3 mr-1" />
            {connectionStatus}
          </Badge>
          <Badge variant={isScanning ? 'secondary' : 'outline'}>
            <Zap className="w-3 h-3 mr-1" />
            {isScanning ? 'Scanning...' : 'Ready'}
          </Badge>
          {scanResults && (
            <Badge variant="outline">
              <Globe className="w-3 h-3 mr-1" />
              {scanResults.networks.length} Networks
            </Badge>
          )}
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Connection Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wifi className="w-5 h-5 text-blue-500" />
            Scanner Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <div className="text-sm font-medium text-muted-foreground">Connection</div>
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'} animate-pulse`}></div>
                <span className="text-sm font-medium">{connectionStatus}</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="text-sm font-medium text-muted-foreground">Authentication</div>
              <div className="flex items-center space-x-2">
                {isAuthenticated ? (
                  <CheckCircle className="w-4 h-4 text-green-500" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-red-500" />
                )}
                <span className="text-sm">{isAuthenticated ? 'Authenticated' : 'Not Authenticated'}</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="text-sm font-medium text-muted-foreground">Networks Found</div>
              <div className="text-2xl font-bold text-blue-600">
                {scanResults ? scanResults.networks.length : 0}
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="text-sm font-medium text-muted-foreground">Last Scan</div>
              <div className="text-sm">
                {lastScanTime ? lastScanTime.toLocaleTimeString() : 'Never'}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Current Connection */}
      {scanResults?.currentConnection && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Navigation className="w-5 h-5 text-green-500" />
              Current WiFi Connection
            </CardTitle>
          </CardHeader>
          <CardContent>
            {scanResults.currentConnection.connected ? (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <div className="text-sm font-medium text-muted-foreground">SSID</div>
                  <div className="text-lg font-semibold">{scanResults.currentConnection.ssid}</div>
                </div>
                
                <div className="space-y-2">
                  <div className="text-sm font-medium text-muted-foreground">Signal Strength</div>
                  <div className="flex items-center space-x-2">
                    <Signal className={`h-4 w-4 ${getSignalInfo(scanResults.currentConnection.signalLevel).color}`} />
                    <span className="text-lg font-semibold">
                      {scanResults.currentConnection.signalLevel} dBm
                    </span>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="text-sm font-medium text-muted-foreground">Security</div>
                  <Badge variant={getSecurityColor(scanResults.currentConnection.security || 'Unknown')}>
                    {scanResults.currentConnection.security || 'Unknown'}
                  </Badge>
                </div>
                
                <div className="space-y-2">
                  <div className="text-sm font-medium text-muted-foreground">IP Address</div>
                  <div className="text-sm font-mono">
                    {scanResults.currentConnection.ipAddress || 'Unknown'}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                Not connected to any WiFi network
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Scanning Progress */}
      {isScanning && (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Scanning for WiFi networks...</span>
                <Activity className="w-4 h-4 text-blue-500 animate-pulse" />
              </div>
              <Progress value={undefined} className="h-2" />
              <div className="text-xs text-muted-foreground text-center">
                Using real WiFi adapter to discover nearby networks
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* WiFi Networks */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Nearby WiFi Networks</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                {scanResults ? `${scanResults.networks.length} networks discovered` : 'No scan results yet'}
              </p>
            </div>
            <Button onClick={requestScan} disabled={isScanning || !isAuthenticated}>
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
          {scanResults && scanResults.networks.length > 0 ? (
            <div className="space-y-3">
              {scanResults.networks.map((network, index) => {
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
                            
                            <div className="flex items-center space-x-1">
                              <Activity className="h-3 w-3 text-purple-500" />
                              <span>{network.frequency} MHz</span>
                            </div>
                            
                            <div className="flex items-center space-x-1">
                              <Globe className="h-3 w-3 text-blue-500" />
                              <span>{network.mode}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-end space-y-2">
                        <Badge variant={getSecurityColor(network.security)}>
                          {network.security === 'None' ? (
                            <ShieldAlert className="h-3 w-3 mr-1" />
                          ) : (
                            <Shield className="h-3 w-3 mr-1" />
                          )}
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
                {!isAuthenticated 
                  ? 'Connect to the WiFi scanner to start discovering networks'
                  : 'Click "Scan Now" to discover nearby WiFi networks'
                }
              </p>
              <Button onClick={requestScan} disabled={isScanning || !isAuthenticated}>
                <Search className="w-4 h-4 mr-2" />
                {!isAuthenticated ? 'Connecting...' : 'Start Scanning'}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Statistics */}
      {scanResults && scanResults.networks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Network Statistics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="p-3 bg-muted rounded-lg text-center">
                <p className="text-2xl font-bold text-blue-600">{scanResults.networks.length}</p>
                <p className="text-sm text-muted-foreground">Total Networks</p>
              </div>
              
              <div className="p-3 bg-muted rounded-lg text-center">
                <p className="text-2xl font-bold text-green-600">
                  {scanResults.networks.filter(n => n.security !== 'None').length}
                </p>
                <p className="text-sm text-muted-foreground">Secure Networks</p>
              </div>
              
              <div className="p-3 bg-muted rounded-lg text-center">
                <p className="text-2xl font-bold text-red-600">
                  {scanResults.networks.filter(n => n.security === 'None').length}
                </p>
                <p className="text-sm text-muted-foreground">Open Networks</p>
              </div>
              
              <div className="p-3 bg-muted rounded-lg text-center">
                <p className="text-2xl font-bold text-purple-600">
                  {scanResults.networks.length > 0 
                    ? Math.round(scanResults.networks.reduce((sum, n) => sum + n.signalLevel, 0) / scanResults.networks.length)
                    : 0
                  }
                </p>
                <p className="text-sm text-muted-foreground">Avg Signal (dBm)</p>
              </div>
            </div>
            
            {lastScanTime && (
              <div className="mt-4 text-center text-sm text-muted-foreground">
                <Clock className="w-4 h-4 inline mr-1" />
                Last scan: {lastScanTime.toLocaleString()}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}