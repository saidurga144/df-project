import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Activity, 
  Wifi,
  Globe,
  Zap,
  Clock,
  TrendingUp,
  TrendingDown,
  Minus
} from 'lucide-react';

interface NetworkStats {
  packetsPerSecond: number;
  bytesPerSecond: number;
  activeConnections: number;
  signalQuality: number;
  latency: number;
  jitter: number;
  packetLoss: number;
  bandwidth: number;
  connectedDevices: number;
}

interface RealTimeNetworkStatsProps {
  isActive: boolean;
}

export default function RealTimeNetworkStats({ isActive }: RealTimeNetworkStatsProps) {
  const [stats, setStats] = useState<NetworkStats>({
    packetsPerSecond: 0,
    bytesPerSecond: 0,
    activeConnections: 0,
    signalQuality: 85,
    latency: 15,
    jitter: 2,
    packetLoss: 0.1,
    bandwidth: 100,
    connectedDevices: 0
  });

  const [trends, setTrends] = useState<Record<string, 'up' | 'down' | 'stable'>>({
    packetsPerSecond: 'stable',
    latency: 'stable',
    signalQuality: 'stable',
    bandwidth: 'stable'
  });

  const [history, setHistory] = useState<NetworkStats[]>([]);

  // Simulate real-time network statistics
  useEffect(() => {
    if (!isActive) return;

    const interval = setInterval(() => {
      setStats(prev => {
        const newStats = {
          packetsPerSecond: Math.max(0, prev.packetsPerSecond + (Math.random() - 0.5) * 200),
          bytesPerSecond: Math.max(0, prev.bytesPerSecond + (Math.random() - 0.5) * 1000000),
          activeConnections: Math.max(0, Math.min(50, prev.activeConnections + Math.floor((Math.random() - 0.5) * 5))),
          signalQuality: Math.max(20, Math.min(100, prev.signalQuality + (Math.random() - 0.5) * 10)),
          latency: Math.max(1, Math.min(100, prev.latency + (Math.random() - 0.5) * 5)),
          jitter: Math.max(0, Math.min(20, prev.jitter + (Math.random() - 0.5) * 2)),
          packetLoss: Math.max(0, Math.min(5, prev.packetLoss + (Math.random() - 0.5) * 0.5)),
          bandwidth: Math.max(10, Math.min(1000, prev.bandwidth + (Math.random() - 0.5) * 20)),
          connectedDevices: Math.max(0, Math.min(20, prev.connectedDevices + Math.floor((Math.random() - 0.5) * 2)))
        };

        // Update trends
        setTrends({
          packetsPerSecond: newStats.packetsPerSecond > prev.packetsPerSecond ? 'up' : 
                           newStats.packetsPerSecond < prev.packetsPerSecond ? 'down' : 'stable',
          latency: newStats.latency > prev.latency ? 'up' : 
                  newStats.latency < prev.latency ? 'down' : 'stable',
          signalQuality: newStats.signalQuality > prev.signalQuality ? 'up' : 
                        newStats.signalQuality < prev.signalQuality ? 'down' : 'stable',
          bandwidth: newStats.bandwidth > prev.bandwidth ? 'up' : 
                    newStats.bandwidth < prev.bandwidth ? 'down' : 'stable'
        });

        // Keep history for trends
        setHistory(prev => [...prev.slice(-19), newStats]);

        return newStats;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isActive]);

  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-3 h-3 text-green-500" />;
      case 'down': return <TrendingDown className="w-3 h-3 text-red-500" />;
      default: return <Minus className="w-3 h-3 text-gray-500" />;
    }
  };

  const getQualityColor = (value: number, reverse = false) => {
    if (reverse) {
      if (value < 30) return 'text-green-500';
      if (value < 70) return 'text-yellow-500';
      return 'text-red-500';
    } else {
      if (value > 70) return 'text-green-500';
      if (value > 40) return 'text-yellow-500';
      return 'text-red-500';
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes.toFixed(0)} B/s`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB/s`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB/s`;
  };

  if (!isActive) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-gray-400" />
            Real-time Network Statistics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>Start a network scan to view real-time statistics</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-green-500" />
          Real-time Network Statistics
          <Badge variant="default" className="ml-auto">Live</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Packets Per Second */}
          <div className="p-3 bg-muted rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-blue-500" />
                <span className="text-sm font-medium">Packets/sec</span>
              </div>
              {getTrendIcon(trends.packetsPerSecond)}
            </div>
            <p className="text-lg font-semibold">{Math.round(stats.packetsPerSecond).toLocaleString()}</p>
          </div>

          {/* Data Transfer */}
          <div className="p-3 bg-muted rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-green-500" />
                <span className="text-sm font-medium">Data Rate</span>
              </div>
              {getTrendIcon(trends.bandwidth)}
            </div>
            <p className="text-lg font-semibold">{formatBytes(stats.bytesPerSecond)}</p>
          </div>

          {/* Signal Quality */}
          <div className="p-3 bg-muted rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Wifi className="w-4 h-4 text-purple-500" />
                <span className="text-sm font-medium">Signal Quality</span>
              </div>
              {getTrendIcon(trends.signalQuality)}
            </div>
            <div className="space-y-1">
              <p className={`text-lg font-semibold ${getQualityColor(stats.signalQuality)}`}>
                {Math.round(stats.signalQuality)}%
              </p>
              <Progress value={stats.signalQuality} className="h-1" />
            </div>
          </div>

          {/* Latency */}
          <div className="p-3 bg-muted rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-orange-500" />
                <span className="text-sm font-medium">Latency</span>
              </div>
              {getTrendIcon(trends.latency)}
            </div>
            <p className={`text-lg font-semibold ${getQualityColor(stats.latency, true)}`}>
              {Math.round(stats.latency)}ms
            </p>
          </div>
        </div>

        {/* Additional Metrics */}
        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div className="text-center">
            <p className="text-muted-foreground">Active Connections</p>
            <p className="font-semibold">{stats.activeConnections}</p>
          </div>
          
          <div className="text-center">
            <p className="text-muted-foreground">Jitter</p>
            <p className={`font-semibold ${getQualityColor(stats.jitter, true)}`}>
              {stats.jitter.toFixed(1)}ms
            </p>
          </div>
          
          <div className="text-center">
            <p className="text-muted-foreground">Packet Loss</p>
            <p className={`font-semibold ${getQualityColor(stats.packetLoss, true)}`}>
              {stats.packetLoss.toFixed(2)}%
            </p>
          </div>
          
          <div className="text-center">
            <p className="text-muted-foreground">Connected Devices</p>
            <p className="font-semibold">{stats.connectedDevices}</p>
          </div>
        </div>

        {/* Network Health Indicator */}
        <div className="mt-4 p-3 bg-muted rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Network Health</span>
            <Badge variant={
              stats.signalQuality > 70 && stats.latency < 30 && stats.packetLoss < 1 ? "default" :
              stats.signalQuality > 50 && stats.latency < 50 && stats.packetLoss < 2 ? "secondary" :
              "destructive"
            }>
              {stats.signalQuality > 70 && stats.latency < 30 && stats.packetLoss < 1 ? "Excellent" :
               stats.signalQuality > 50 && stats.latency < 50 && stats.packetLoss < 2 ? "Good" :
               "Poor"}
            </Badge>
          </div>
          <div className="text-xs text-muted-foreground">
            Based on signal quality, latency, and packet loss metrics
          </div>
        </div>
      </CardContent>
    </Card>
  );
}