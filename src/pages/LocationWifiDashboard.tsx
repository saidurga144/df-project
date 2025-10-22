import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Wifi, 
  MapPin, 
  Search,
  RefreshCw,
  Signal,
  Network,
  Activity,
  Clock,
  Navigation,
  Zap,
  Shield,
  ShieldAlert,
  AlertTriangle,
  CheckCircle,
  Globe
} from 'lucide-react';
import { toast } from 'sonner';
import { useLocationWifiScanner } from '@/hooks/useLocationWifiScanner';

export default function LocationWifiDashboard() {
  const {
    isScanning,
    networks,
    location,
    error,
    lastScanTime,
    scanCount,
    forceScan,
    getNetworksWithinDistance,
    getNetworksBySecurity,
    getStrongestNetworks,
    totalNetworks,
    openNetworks,
    secureNetworks,
    averageSignalStrength,
    closestNetwork
  } = useLocationWifiScanner();

  const [selectedDistance, setSelectedDistance] = useState<number>(200);
  const [showLocationDetails, setShowLocationDetails] = useState(false);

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

  // Handle scan button click
  const handleScan = async () => {
    try {
      await forceScan();
      toast.success(`Found ${networks.length} networks near your location`);
    } catch (error) {
      toast.error('Failed to scan networks');
    }
  };

  // Filter networks by selected distance
  const filteredNetworks = getNetworksWithinDistance(selectedDistance);

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Location-Based WiFi Scanner</h1>
          <p className="text-muted-foreground">
            Real-time WiFi discovery based on your current location
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant={location ? 'default' : 'destructive'}>
            <Navigation className="w-3 h-3 mr-1" />
            {location ? 'GPS Active' : 'No Location'}
          </Badge>
          <Badge variant={isScanning ? 'secondary' : 'outline'}>
            <Activity className="w-3 h-3 mr-1" />
            {isScanning ? 'Scanning...' : 'Ready'}
          </Badge>
          <Badge variant="outline">
            Scan #{scanCount}
          </Badge>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Location Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-blue-500" />
            Current Location
          </CardTitle>
        </CardHeader>
        <CardContent>
          {location ? (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <div className="text-sm font-medium text-muted-foreground">Coordinates</div>
                <div className="text-sm font-mono">
                  {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
                </div>
                <div className="text-xs text-muted-foreground">
                  Accuracy: ±{Math.round(location.accuracy)}m
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="text-sm font-medium text-muted-foreground">Address</div>
                <div className="text-sm">
                  {location.address || 'Address not available'}
                </div>
                <div className="text-xs text-muted-foreground">
                  {location.city}, {location.country}
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="text-sm font-medium text-muted-foreground">Networks Found</div>
                <div className="text-2xl font-bold text-blue-600">{totalNetworks}</div>
                <div className="text-xs text-muted-foreground">
                  Within {selectedDistance}m radius
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="text-sm font-medium text-muted-foreground">Last Updated</div>
                <div className="text-sm">
                  {lastScanTime ? lastScanTime.toLocaleTimeString() : 'Never'}
                </div>
                <div className="text-xs text-muted-foreground">
                  {lastScanTime ? `${Math.round((Date.now() - lastScanTime.getTime()) / 1000)}s ago` : ''}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <Navigation className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-semibold mb-2">Getting Your Location</h3>
              <p className="text-muted-foreground mb-4">
                Please allow location access to discover nearby WiFi networks
              </p>
              {isScanning && (
                <div className="w-full max-w-xs mx-auto">
                  <Progress value={undefined} className="h-2" />
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Scanning Progress */}
      {isScanning && (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Scanning nearby networks...</span>
                <Zap className="w-4 h-4 text-yellow-500 animate-pulse" />
              </div>
              <Progress value={undefined} className="h-2" />
              <div className="text-xs text-muted-foreground text-center">
                Discovering WiFi networks within {selectedDistance}m of your location
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="networks" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="networks">Nearby Networks</TabsTrigger>
          <TabsTrigger value="map">Location Map</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="networks" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>WiFi Networks Near You</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    {filteredNetworks.length} networks within {selectedDistance}m
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <select 
                    value={selectedDistance} 
                    onChange={(e) => setSelectedDistance(Number(e.target.value))}
                    className="px-3 py-1 border rounded text-sm"
                  >
                    <option value={50}>50m</option>
                    <option value={100}>100m</option>
                    <option value={200}>200m</option>
                    <option value={500}>500m</option>
                  </select>
                  <Button onClick={handleScan} disabled={isScanning}>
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
              {filteredNetworks.length > 0 ? (
                <div className="space-y-3">
                  {filteredNetworks.map((network, index) => {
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
                                  <MapPin className="h-3 w-3 text-blue-500" />
                                  <span>{network.distance}m away</span>
                                </div>
                                
                                <div className="flex items-center space-x-1">
                                  <Activity className="h-3 w-3 text-purple-500" />
                                  <span>{network.frequency} MHz</span>
                                </div>
                              </div>
                              
                              <div className="flex items-center space-x-2">
                                <Badge variant="outline" className="text-xs">
                                  <Globe className="h-3 w-3 mr-1" />
                                  {network.location.type}
                                </Badge>
                                <span className="text-xs text-muted-foreground">
                                  {network.location.address}
                                </span>
                                {network.location.room && (
                                  <Badge variant="outline" className="text-xs">
                                    {network.location.room}
                                  </Badge>
                                )}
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
                    {location 
                      ? `No WiFi networks found within ${selectedDistance}m of your location`
                      : 'Location access required to discover nearby networks'
                    }
                  </p>
                  <Button onClick={handleScan} disabled={isScanning || !location}>
                    <Search className="w-4 h-4 mr-2" />
                    {location ? 'Scan for Networks' : 'Enable Location'}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="map" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Network Location Map
              </CardTitle>
            </CardHeader>
            <CardContent>
              {location && networks.length > 0 ? (
                <div className="space-y-4">
                  <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Navigation className="w-5 h-5 text-blue-600" />
                      <div>
                        <p className="font-medium text-blue-800 dark:text-blue-200">
                          Your Location
                        </p>
                        <p className="text-sm text-blue-700 dark:text-blue-300">
                          {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {getStrongestNetworks(6).map((network, index) => (
                      <div key={index} className="p-3 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-medium">{network.ssid}</div>
                          <Badge variant="outline" className="text-xs">
                            {network.distance}m
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          <div>📍 {network.location.type}</div>
                          <div>🏠 {network.location.room}</div>
                          <div>📶 {getSignalInfo(network.signalLevel).desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <MapPin className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="font-semibold mb-2">Location Map Unavailable</h3>
                  <p className="text-muted-foreground">
                    Enable location access and scan for networks to see the location map
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Network className="w-5 h-5" />
                Network Analytics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-3 bg-muted rounded-lg text-center">
                  <p className="text-2xl font-bold text-blue-600">{totalNetworks}</p>
                  <p className="text-sm text-muted-foreground">Total Networks</p>
                </div>
                
                <div className="p-3 bg-muted rounded-lg text-center">
                  <p className="text-2xl font-bold text-green-600">{secureNetworks}</p>
                  <p className="text-sm text-muted-foreground">Secure Networks</p>
                </div>
                
                <div className="p-3 bg-muted rounded-lg text-center">
                  <p className="text-2xl font-bold text-red-600">{openNetworks}</p>
                  <p className="text-sm text-muted-foreground">Open Networks</p>
                </div>
                
                <div className="p-3 bg-muted rounded-lg text-center">
                  <p className="text-2xl font-bold text-purple-600">{averageSignalStrength}</p>
                  <p className="text-sm text-muted-foreground">Avg Signal (dBm)</p>
                </div>
              </div>
              
              {closestNetwork && (
                <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <div>
                      <p className="font-medium text-green-800 dark:text-green-200">
                        Closest Network: {closestNetwork.ssid}
                      </p>
                      <p className="text-sm text-green-700 dark:text-green-300">
                        {closestNetwork.distance}m away • {closestNetwork.signalLevel} dBm • {closestNetwork.security}
                      </p>
                    </div>
                  </div>
                </div>
              )}
              
              {lastScanTime && (
                <div className="mt-4 text-center text-sm text-muted-foreground">
                  <Clock className="w-4 h-4 inline mr-1" />
                  Last scan: {lastScanTime.toLocaleString()}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}