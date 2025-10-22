import React, { useState, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Wifi, WifiOff, Signal, Shield, Clock } from 'lucide-react';

interface WifiNetwork {
  ssid: string;
  bssid: string;
  mac: string;
  channel: number;
  frequency: number;
  signal_level: number;
  quality: number;
  security: string;
}

interface WifiScanData {
  timestamp: string;
  results: WifiNetwork[];
}

const SimpleWifiScanner: React.FC = () => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [networks, setNetworks] = useState<WifiNetwork[]>([]);
  const [lastUpdate, setLastUpdate] = useState<string>('');
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Connect to Socket.IO server
    const newSocket = io('http://localhost:4100');
    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('Connected to WiFi server');
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from WiFi server');
      setIsConnected(false);
    });

    newSocket.on('wifiScan', (data: WifiScanData) => {
      console.log('Received WiFi scan data:', data);
      setNetworks(data.results);
      setLastUpdate(data.timestamp);
      setIsLoading(false);
    });

    return () => {
      newSocket.close();
    };
  }, []);

  const handleManualScan = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:4100/api/wifi/scan');
      const data = await response.json();
      if (data.success) {
        setNetworks(data.results);
        setLastUpdate(new Date().toISOString());
      }
    } catch (error) {
      console.error('Manual scan failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getSignalStrength = (signalLevel: number) => {
    if (signalLevel >= -30) return { strength: 'Excellent', color: 'bg-green-500' };
    if (signalLevel >= -50) return { strength: 'Good', color: 'bg-blue-500' };
    if (signalLevel >= -70) return { strength: 'Fair', color: 'bg-yellow-500' };
    return { strength: 'Poor', color: 'bg-red-500' };
  };

  const getSecurityColor = (security: string) => {
    if (security.includes('WPA3')) return 'bg-green-100 text-green-800';
    if (security.includes('WPA2')) return 'bg-blue-100 text-blue-800';
    if (security.includes('WPA')) return 'bg-yellow-100 text-yellow-800';
    if (security === 'None' || !security) return 'bg-red-100 text-red-800';
    return 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Wifi className="h-8 w-8 text-blue-600" />
          <h1 className="text-3xl font-bold">Simple WiFi Scanner</h1>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className="text-sm text-gray-600">
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
          <Button 
            onClick={handleManualScan} 
            disabled={isLoading}
            className="flex items-center space-x-2"
          >
            <Signal className="h-4 w-4" />
            <span>{isLoading ? 'Scanning...' : 'Manual Scan'}</span>
          </Button>
        </div>
      </div>

      {lastUpdate && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Clock className="h-4 w-4" />
              <span>Last updated: {new Date(lastUpdate).toLocaleString()}</span>
              <span className="ml-4">Networks found: {networks.length}</span>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {networks.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <WifiOff className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">
                  {isLoading ? 'Scanning for networks...' : 'No networks found'}
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          networks.map((network, index) => {
            const signal = getSignalStrength(network.signal_level);
            return (
              <Card key={`${network.bssid}-${index}`} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center space-x-2">
                      <Wifi className="h-5 w-5" />
                      <span>{network.ssid || 'Hidden Network'}</span>
                    </CardTitle>
                    <div className="flex items-center space-x-2">
                      <div className={`w-3 h-3 rounded-full ${signal.color}`} />
                      <span className="text-sm text-gray-600">{signal.strength}</span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-600">BSSID:</span>
                      <p className="font-mono text-xs">{network.bssid}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Channel:</span>
                      <p>{network.channel}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Frequency:</span>
                      <p>{network.frequency} MHz</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Signal:</span>
                      <p>{network.signal_level} dBm</p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Shield className="h-4 w-4 text-gray-500" />
                      <Badge className={getSecurityColor(network.security)}>
                        {network.security || 'Open'}
                      </Badge>
                    </div>
                    {network.quality && (
                      <div className="text-sm text-gray-600">
                        Quality: {network.quality}%
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
};

export default SimpleWifiScanner;