import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Smartphone, 
  Battery, 
  Wifi, 
  HardDrive, 
  Cpu, 
  RefreshCw,
  Shield,
  Package
} from 'lucide-react';

interface DeviceInfoProps {
  executeCommand: (command: string) => Promise<string>;
  deviceName?: string;
}

interface DeviceDetails {
  model: string;
  manufacturer: string;
  androidVersion: string;
  apiLevel: string;
  buildNumber: string;
  serialNumber: string;
  batteryLevel: string;
  batteryStatus: string;
  storageTotal: string;
  storageUsed: string;
  wifiStatus: string;
  securityPatch: string;
  rootStatus: string;
}

export default function AdbDeviceInfo({ executeCommand, deviceName }: DeviceInfoProps) {
  const [deviceDetails, setDeviceDetails] = useState<Partial<DeviceDetails>>({});
  const [isLoading, setIsLoading] = useState(false);

  const loadDeviceInfo = async () => {
    setIsLoading(true);
    try {
      const commands = [
        { key: 'model', cmd: 'getprop ro.product.model' },
        { key: 'manufacturer', cmd: 'getprop ro.product.manufacturer' },
        { key: 'androidVersion', cmd: 'getprop ro.build.version.release' },
        { key: 'apiLevel', cmd: 'getprop ro.build.version.sdk' },
        { key: 'buildNumber', cmd: 'getprop ro.build.display.id' },
        { key: 'serialNumber', cmd: 'getprop ro.serialno' },
        { key: 'securityPatch', cmd: 'getprop ro.build.version.security_patch' },
      ];

      const results: Partial<DeviceDetails> = {};
      
      for (const { key, cmd } of commands) {
        try {
          const result = await executeCommand(cmd);
          results[key as keyof DeviceDetails] = result.trim();
        } catch (error) {
          results[key as keyof DeviceDetails] = 'N/A';
        }
      }

      // Get battery info
      try {
        const batteryInfo = await executeCommand('dumpsys battery');
        const levelMatch = batteryInfo.match(/level: (\d+)/);
        const statusMatch = batteryInfo.match(/status: (\d+)/);
        results.batteryLevel = levelMatch ? `${levelMatch[1]}%` : 'N/A';
        results.batteryStatus = statusMatch ? (statusMatch[1] === '2' ? 'Charging' : 'Not Charging') : 'N/A';
      } catch (error) {
        results.batteryLevel = 'N/A';
        results.batteryStatus = 'N/A';
      }

      // Check root status
      try {
        await executeCommand('su -c "echo test"');
        results.rootStatus = 'Rooted';
      } catch (error) {
        results.rootStatus = 'Not Rooted';
      }

      setDeviceDetails(results);
    } catch (error) {
      console.error('Failed to load device info:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDeviceInfo();
  }, []);

  const InfoCard = ({ icon: Icon, title, value, variant = "default" }: { 
    icon: any, 
    title: string, 
    value: string, 
    variant?: "default" | "success" | "warning" | "destructive" 
  }) => (
    <div className="p-4 border rounded-lg space-y-2">
      <div className="flex items-center gap-2">
        <Icon className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm font-medium text-muted-foreground">{title}</span>
      </div>
      <div className="flex items-center justify-between">
        <span className="font-semibold">{value || 'Loading...'}</span>
        {variant !== "default" && (
          <Badge variant={variant === "success" ? "default" : variant === "warning" ? "secondary" : "destructive"}>
            {variant === "success" ? "Good" : variant === "warning" ? "Warning" : "Error"}
          </Badge>
        )}
      </div>
    </div>
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Smartphone className="w-5 h-5" />
            Device Information
          </CardTitle>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={loadDeviceInfo}
            disabled={isLoading}
          >
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <InfoCard
            icon={Smartphone}
            title="Model"
            value={`${deviceDetails.manufacturer || ''} ${deviceDetails.model || ''}`.trim()}
          />
          <InfoCard
            icon={Package}
            title="Android Version"
            value={`${deviceDetails.androidVersion || ''} (API ${deviceDetails.apiLevel || ''})`}
          />
          <InfoCard
            icon={Battery}
            title="Battery"
            value={`${deviceDetails.batteryLevel || ''} - ${deviceDetails.batteryStatus || ''}`}
            variant={
              deviceDetails.batteryLevel && parseInt(deviceDetails.batteryLevel) > 50 
                ? "success" 
                : deviceDetails.batteryLevel && parseInt(deviceDetails.batteryLevel) > 20 
                ? "warning" 
                : "destructive"
            }
          />
          <InfoCard
            icon={Shield}
            title="Security Patch"
            value={deviceDetails.securityPatch || 'N/A'}
          />
          <InfoCard
            icon={Cpu}
            title="Build Number"
            value={deviceDetails.buildNumber || 'N/A'}
          />
          <InfoCard
            icon={Shield}
            title="Root Status"
            value={deviceDetails.rootStatus || 'Checking...'}
            variant={deviceDetails.rootStatus === 'Rooted' ? "warning" : "success"}
          />
        </div>
        
        {deviceDetails.serialNumber && (
          <div className="mt-4 p-3 bg-muted rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <Smartphone className="w-4 h-4" />
              <span className="text-sm font-medium">Serial Number</span>
            </div>
            <code className="text-sm font-mono">{deviceDetails.serialNumber}</code>
          </div>
        )}
      </CardContent>
    </Card>
  );
}