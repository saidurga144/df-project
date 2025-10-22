import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Wifi, 
  Router,
  Globe,
  Activity,
  MapPin,
  Signal,
  Clock,
  RefreshCw
} from 'lucide-react';

interface NetworkStats {
  localIP: string;
  gateway: string;
  subnet: string;
  ssid: string;
  signalStrength: number;
  connectedDevices: number;
  scanProgress: number;
  lastScanTime: Date;
  networkLoad: number;
  latency: number;
}

interface NetworkMonitorProps {
  isScanning: boolean;
  onScanComplete?: (stats: NetworkStats) => void;
}

export default function NetworkMonitor({ isScanning, onScanComplete }: NetworkMonitorProps) {
  const [networkStats, setNetworkStats] = useState<NetworkStats>({
    localIP: '192.168.1.100',
    gateway: '192.168.1.1',
    subnet: '192.168.1.0/24',
    ssid: 'HomeNetwork',
    signalStrength: 85,
    connectedDevices: 0,
    scanProgress: 0,
    lastScanTime: new Date(),
    networkLoad: 25,
    latency: 15
  });

  const [realTimeData, setRealTimeData] = useState({
    packetsPerSecond: 0,
    bandwidth: 0,
    activeConnections: 0
  });

  // Simulate real-time network monitoring
  useEffect(() => {
    const interval = setInterval(() => {
      setRealTimeData(prev => ({
        packetsPerSecond: Math.floor(Math.random() * 1000) + 100,
        bandwidth: Math.floor(Math.random() * 50) + 10, // MB/s
        activeConnections: Math.floor(Math.random() * 20) + 5
      }));

      // Update network stats periodically
      setNetworkStats(prev => ({
        ...prev,
        signalStrength: Math.max(60, Math.min(100, prev.signalStrength + (Math.random() - 0.5) * 10)),
        networkLoad: Math.max(10, Math.min(90, prev.networkLoad + (Math.random() - 0.5) * 20)),
        latency: Math.max(5, Math.min(50, prev.latency + (Math.random() - 0.5) * 10))
      }));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  // Simulate scanning progress
  useEffect(() => {
    if (isScanning) {
      const interval = setInterval(() => {
        setNetworkStats(prev => {
          const newProgress = Math.min(100, prev.scanProgress + Math.random() * 15);
          const newDeviceCount = Math.floor(newProgress / 20);
          
          if (newProgress >= 100) {
            const finalStats = {
              ...prev,
              scanProgress: 100,
              connectedDevices: newDeviceCount,
              lastScanTime: new Date()
            };
            onScanComplete?.(finalStats);
          }
          
          return {
            ...prev,
            scanProgress: newProgress,
            connectedDevices: newDeviceCount
          };
        });
      }, 500);

      return () => clearInterval(interval);
    } else {
      setNetworkStats(prev => ({ ...prev, scanProgress: 0 }));
    }
  }, [isScanning, onScanComplete]);

  const getSignalIcon = (strength: number) => {
    if (strength > 80) return <Signal className="w-4 h-4 text-green-500" />;
    if (strength > 60) return <Signal className="w-4 h-4 text-yellow-500" />;
    return <Signal className="w-4 h-4 text-red-500" />;
  };

  return (
    <div className="space-y-4">
      {/* Network Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Router className="w-5 h-5" />
            Network Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <Globe className="w-4 h-4 text-blue-500" />
                <span className="text-sm font-medium">Local IP</span>
              </div>
              <p className="font-mono text-sm">{networkStats.localIP}</p>
            </div>
            
            <div className="p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <Router className="w-4 h-4 text-green-500" />
                <span className="text-sm font-medium">Gateway</span>
              </div>
              <p className="font-mono text-sm">{networkStats.gateway}</p>
            </div>
            
            <div className="p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <Wifi className="w-4 h-4 text-purple-500" />
                <span className="text-sm font-medium">SSID</span>
              </div>
              <p className="text-sm">{networkStats.ssid}</p>
            </div>
            
            <div className="p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                {getSignalIcon(networkStats.signalStrength)}
                <span className="text-sm font-medium">Signal</span>
              </div>
              <p className="text-sm">{networkStats.signalStrength}%</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Scanning Progress */}
      {isScanning && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RefreshCw className="w-5 h-5 animate-spin" />
              Network Scanning in Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Scan Progress</span>
                  <span className="text-sm">{Math.round(networkStats.scanProgress)}%</span>
                </div>
                <Progress value={networkStats.scanProgress} className="h-2" />
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Subnet Range:</span>
                  <p className="font-mono">{networkStats.subnet}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Devices Found:</span>
                  <p className="font-semibold">{networkStats.connectedDevices}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Real-time Network Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Real-time Network Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Activity className="w-4 h-4 text-blue-500" />
                <span className="text-sm font-medium">Packets/sec</span>
              </div>
              <p className="text-lg font-semibold">{realTimeData.packetsPerSecond.toLocaleString()}</p>
            </div>
            
            <div className="p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Globe className="w-4 h-4 text-green-500" />
                <span className="text-sm font-medium">Bandwidth</span>
              </div>
              <p className="text-lg font-semibold">{realTimeData.bandwidth} MB/s</p>
            </div>
            
            <div className="p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Router className="w-4 h-4 text-purple-500" />
                <span className="text-sm font-medium">Active Connections</span>
              </div>
              <p className="text-lg font-semibold">{realTimeData.activeConnections}</p>
            </div>
          </div>
          
          <div className="mt-4 space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm">Network Load</span>
                <span className="text-sm">{Math.round(networkStats.networkLoad)}%</span>
              </div>
              <Progress value={networkStats.networkLoad} className="h-2" />
            </div>
            
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>Latency: {Math.round(networkStats.latency)}ms</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                <span>Last scan: {networkStats.lastScanTime.toLocaleTimeString()}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Network Topology */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Network Topology
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-2 border rounded">
              <div className="flex items-center gap-2">
                <Router className="w-4 h-4 text-blue-500" />
                <span className="font-medium">Router/Gateway</span>
              </div>
              <Badge variant="default">{networkStats.gateway}</Badge>
            </div>
            
            <div className="flex items-center justify-between p-2 border rounded">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-green-500" />
                <span className="font-medium">This Computer</span>
              </div>
              <Badge variant="outline">{networkStats.localIP}</Badge>
            </div>
            
            <div className="flex items-center justify-between p-2 border rounded">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-purple-500" />
                <span className="font-medium">Connected Devices</span>
              </div>
              <Badge variant="secondary">{networkStats.connectedDevices} found</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}