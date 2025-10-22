import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Wifi, 
  Smartphone, 
  Search,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  MapPin,
  Battery,
  Signal,
  ArrowLeft
} from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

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
  };
  lastSeen: Date;
  status: 'available' | 'connected' | 'pairing';
}

export default function WirelessAdbDashboardSimple() {
  const navigate = useNavigate();
  const [devices, setDevices] = useState<WirelessDevice[]>([]);
  const [isScanning, setIsScanning] = useState(false);

  const scanForDevices = async () => {
    setIsScanning(true);
    
    try {
      toast.info('🔍 Scanning network for Android devices...', { duration: 2000 });
      
      // Simulate network scanning
      await new Promise(resolve => setTimeout(resolve, 3000));
      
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
            distance: '8m'
          },
          lastSeen: new Date(),
          status: 'available'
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
            distance: '12m'
          },
          lastSeen: new Date(),
          status: 'available'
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
            distance: '5m'
          },
          lastSeen: new Date(),
          status: 'available'
        }
      ];

      setDevices(mockDevices);
      toast.success(`✅ Found ${mockDevices.length} Android devices on network!`);
      
    } catch (error) {
      toast.error('❌ Network scan failed');
    } finally {
      setIsScanning(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'pairing': return <RefreshCw className="w-4 h-4 text-yellow-500 animate-spin" />;
      default: return <AlertCircle className="w-4 h-4 text-blue-500" />;
    }
  };

  const getSignalColor = (strength?: number) => {
    if (!strength) return 'text-gray-400';
    if (strength > -40) return 'text-green-500';
    if (strength > -60) return 'text-yellow-500';
    return 'text-red-500';
  };

  const handleConnectDevice = (device: WirelessDevice) => {
    toast.success(`🔗 Connecting to ${device.name}...`);
    // Update device status to pairing
    setDevices(prev => prev.map(d => 
      d.id === device.id ? { ...d, status: 'pairing' as const } : d
    ));
    
    // Simulate connection process
    setTimeout(() => {
      setDevices(prev => prev.map(d => 
        d.id === device.id ? { ...d, status: 'connected' as const } : d
      ));
      toast.success(`✅ Connected to ${device.name}!`);
    }, 3000);
  };

  const goBack = () => {
    navigate('/app/index');
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={goBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Wifi className="w-8 h-8 text-purple-500" />
              Wireless ADB Dashboard
            </h1>
            <p className="text-muted-foreground">Discover and connect to Android devices over WiFi</p>
          </div>
        </div>
        <Badge variant="secondary" className="text-sm">
          Network Scanner Active
        </Badge>
      </div>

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
              size="lg"
            >
              {isScanning ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Scanning Network...
                </>
              ) : (
                <>
                  <Wifi className="w-4 h-4 mr-2" />
                  Scan WiFi Network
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

      {/* Device Results */}
      {devices.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Smartphone className="w-5 h-5" />
              Discovered Devices ({devices.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {devices.map((device) => (
                <div key={device.id} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3 mb-3">
                    <Smartphone className="w-5 h-5 text-blue-500" />
                    <div className="flex-1">
                      <p className="font-medium">{device.name}</p>
                      <p className="text-sm text-muted-foreground">{device.model}</p>
                    </div>
                    {getStatusIcon(device.status)}
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">IP Address:</span>
                      <code className="text-xs bg-muted px-2 py-1 rounded">
                        {device.ipAddress}:{device.port}
                      </code>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Android:</span>
                      <span>{device.androidVersion}</span>
                    </div>
                    
                    {device.location && (
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Location:</span>
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          <span>{device.location.room} ({device.location.distance})</span>
                        </div>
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
                    onClick={() => handleConnectDevice(device)}
                    disabled={device.status === 'connected' || device.status === 'pairing'}
                    size="sm"
                    className="w-full mt-3"
                    variant={device.status === 'connected' ? 'default' : 'outline'}
                  >
                    {device.status === 'connected' && '✅ Connected'}
                    {device.status === 'pairing' && '🔄 Connecting...'}
                    {device.status === 'available' && '🔗 Connect'}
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
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="p-3 bg-muted rounded-lg text-center">
                <p className="text-2xl font-bold text-blue-600">{devices.length}</p>
                <p className="text-sm text-muted-foreground">Devices Found</p>
              </div>
              
              <div className="p-3 bg-muted rounded-lg text-center">
                <p className="text-2xl font-bold text-green-600">
                  {devices.filter(d => d.status === 'connected').length}
                </p>
                <p className="text-sm text-muted-foreground">Connected</p>
              </div>
              
              <div className="p-3 bg-muted rounded-lg text-center">
                <p className="text-2xl font-bold text-yellow-600">
                  {devices.filter(d => d.status === 'pairing').length}
                </p>
                <p className="text-sm text-muted-foreground">Connecting</p>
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
                <h3 className="font-semibold mb-2">Ready to Scan</h3>
                <p className="text-muted-foreground mb-4">
                  Click "Scan WiFi Network" to discover Android devices on your network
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
    </div>
  );
}