import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  MapPin, 
  Smartphone, 
  Wifi,
  Signal,
  Battery,
  Clock
} from 'lucide-react';

interface DeviceLocation {
  room: string;
  distance: string;
  confidence: number;
}

interface WirelessDevice {
  id: string;
  name: string;
  ipAddress: string;
  model?: string;
  signalStrength?: number;
  batteryLevel?: number;
  location?: DeviceLocation;
  lastSeen: Date;
  isReachable?: boolean;
}

interface DeviceLocationMapProps {
  devices: WirelessDevice[];
}

export default function DeviceLocationMap({ devices }: DeviceLocationMapProps) {
  const getSignalColor = (strength?: number) => {
    if (!strength) return 'bg-gray-400';
    if (strength > -40) return 'bg-green-500';
    if (strength > -60) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence > 0.8) return 'text-green-600';
    if (confidence > 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  // Group devices by location
  const devicesByLocation = devices.reduce((acc, device) => {
    const location = device.location?.room || 'Unknown';
    if (!acc[location]) acc[location] = [];
    acc[location].push(device);
    return acc;
  }, {} as Record<string, WirelessDevice[]>);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="w-5 h-5" />
          Device Location Map
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Location Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(devicesByLocation).map(([location, locationDevices]) => (
              <div key={location} className="p-4 border rounded-lg">
                <div className="flex items-center gap-2 mb-3">
                  <MapPin className="w-4 h-4 text-blue-500" />
                  <h3 className="font-semibold">{location}</h3>
                  <Badge variant="outline">{locationDevices.length}</Badge>
                </div>
                
                <div className="space-y-2">
                  {locationDevices.map((device) => (
                    <div key={device.id} className="flex items-center justify-between p-2 bg-muted rounded">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${getSignalColor(device.signalStrength)}`} />
                        <div>
                          <p className="text-sm font-medium truncate max-w-[120px]">{device.name}</p>
                          <p className="text-xs text-muted-foreground">{device.model}</p>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        {device.location && (
                          <p className="text-xs text-muted-foreground">{device.location.distance}</p>
                        )}
                        {device.batteryLevel && (
                          <div className="flex items-center gap-1">
                            <Battery className="w-3 h-3" />
                            <span className="text-xs">{device.batteryLevel}%</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Detailed Device List */}
          <div className="space-y-3">
            <h3 className="font-semibold">Device Details</h3>
            {devices.map((device) => (
              <div key={device.id} className="p-3 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <Smartphone className="w-4 h-4 text-blue-500" />
                    <div>
                      <p className="font-medium">{device.name}</p>
                      <p className="text-sm text-muted-foreground">{device.ipAddress}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {device.isReachable ? (
                      <Badge variant="default">Online</Badge>
                    ) : (
                      <Badge variant="secondary">Offline</Badge>
                    )}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                  {device.location && (
                    <div>
                      <span className="text-muted-foreground">Location:</span>
                      <p className="font-medium">{device.location.room}</p>
                      <p className="text-xs text-muted-foreground">
                        {device.location.distance} • 
                        <span className={getConfidenceColor(device.location.confidence)}>
                          {Math.round(device.location.confidence * 100)}% confidence
                        </span>
                      </p>
                    </div>
                  )}
                  
                  {device.signalStrength && (
                    <div>
                      <span className="text-muted-foreground">Signal:</span>
                      <div className="flex items-center gap-1">
                        <Signal className="w-3 h-3" />
                        <span className="font-medium">{device.signalStrength} dBm</span>
                      </div>
                    </div>
                  )}
                  
                  {device.batteryLevel && (
                    <div>
                      <span className="text-muted-foreground">Battery:</span>
                      <div className="flex items-center gap-1">
                        <Battery className="w-3 h-3" />
                        <span className="font-medium">{device.batteryLevel}%</span>
                      </div>
                    </div>
                  )}
                  
                  <div>
                    <span className="text-muted-foreground">Last Seen:</span>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span className="font-medium">{device.lastSeen.toLocaleTimeString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {devices.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <MapPin className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No devices found. Start a network scan to discover devices.</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}