import { useState, useEffect, useCallback } from 'react';
import GeolocationService, { LocationData, LocationBasedNetwork } from '@/services/geolocationService';

interface ScanState {
  isScanning: boolean;
  networks: LocationBasedNetwork[];
  location: LocationData | null;
  error: string | null;
  lastScanTime: Date | null;
  scanCount: number;
}

export const useLocationWifiScanner = () => {
  const [state, setState] = useState<ScanState>({
    isScanning: false,
    networks: [],
    location: null,
    error: null,
    lastScanTime: null,
    scanCount: 0
  });

  const geolocationService = GeolocationService.getInstance();

  // Initialize location services
  const initializeLocation = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isScanning: true, error: null }));
      
      const location = await geolocationService.getCurrentLocation();
      
      setState(prev => ({ 
        ...prev, 
        location,
        error: null
      }));

      // Start watching for location changes
      geolocationService.startWatchingLocation();
      
      // Set up location update callback
      const locationCallback = (newLocation: LocationData) => {
        setState(prev => ({ ...prev, location: newLocation }));
        // Trigger a new scan when location changes significantly
        setState(prevState => {
          if (prevState.location) {
            const distance = calculateDistance(
              prevState.location.latitude, prevState.location.longitude,
              newLocation.latitude, newLocation.longitude
            );
            
            // If moved more than 100 meters, trigger new scan
            if (distance > 100) {
              scanNearbyNetworks(newLocation);
            }
          }
          return prevState;
        });
      };

      geolocationService.onLocationUpdate(locationCallback);
      
      return location;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Location access failed';
      setState(prev => ({ 
        ...prev, 
        error: errorMessage,
        isScanning: false
      }));
      throw error;
    }
  }, []);

  // Scan for nearby networks based on current location
  const scanNearbyNetworks = useCallback(async (location?: LocationData) => {
    const currentLocation = location || state.location;
    
    if (!currentLocation) {
      setState(prev => ({ 
        ...prev, 
        error: 'Location not available for scanning'
      }));
      return;
    }

    setState(prev => ({ ...prev, isScanning: true, error: null }));

    try {
      // Simulate scanning delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Generate location-based networks
      const networks = geolocationService.generateLocationBasedNetworks(currentLocation);
      
      setState(prev => ({
        ...prev,
        networks,
        isScanning: false,
        lastScanTime: new Date(),
        scanCount: prev.scanCount + 1
      }));

      return networks;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Network scan failed';
      setState(prev => ({
        ...prev,
        error: errorMessage,
        isScanning: false
      }));
      throw error;
    }
  }, [state.location]);

  // Force a new scan
  const forceScan = useCallback(async () => {
    if (state.location) {
      return await scanNearbyNetworks(state.location);
    } else {
      // Try to get location first
      try {
        const location = await initializeLocation();
        return await scanNearbyNetworks(location);
      } catch (error) {
        console.error('Failed to get location for scanning:', error);
        throw error;
      }
    }
  }, [state.location, scanNearbyNetworks, initializeLocation]);

  // Get networks within a specific distance
  const getNetworksWithinDistance = useCallback((maxDistance: number) => {
    return state.networks.filter(network => network.distance <= maxDistance);
  }, [state.networks]);

  // Get networks by security type
  const getNetworksBySecurity = useCallback((securityType: string) => {
    return state.networks.filter(network => 
      network.security.toLowerCase().includes(securityType.toLowerCase())
    );
  }, [state.networks]);

  // Get strongest networks
  const getStrongestNetworks = useCallback((count: number = 5) => {
    return state.networks
      .sort((a, b) => b.signalLevel - a.signalLevel)
      .slice(0, count);
  }, [state.networks]);

  // Calculate distance between two coordinates
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371000; // Earth's radius in meters
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  // Auto-scan when location changes or on interval
  useEffect(() => {
    let scanInterval: NodeJS.Timeout;

    const startAutoScan = async () => {
      try {
        // Initialize location on first load
        const location = await initializeLocation();
        
        // Perform initial scan
        await scanNearbyNetworks(location);
        
        // Set up periodic scanning every 30 seconds
        scanInterval = setInterval(() => {
          if (!state.isScanning && state.location) {
            scanNearbyNetworks(state.location);
          }
        }, 30000);
        
      } catch (error) {
        console.error('Failed to initialize location scanning:', error);
      }
    };

    startAutoScan();

    return () => {
      if (scanInterval) {
        clearInterval(scanInterval);
      }
      geolocationService.stopWatchingLocation();
    };
  }, []); // Empty dependency array for initialization only

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      geolocationService.stopWatchingLocation();
    };
  }, []);

  return {
    // State
    isScanning: state.isScanning,
    networks: state.networks,
    location: state.location,
    error: state.error,
    lastScanTime: state.lastScanTime,
    scanCount: state.scanCount,
    
    // Actions
    forceScan,
    initializeLocation,
    scanNearbyNetworks,
    
    // Utilities
    getNetworksWithinDistance,
    getNetworksBySecurity,
    getStrongestNetworks,
    
    // Statistics
    totalNetworks: state.networks.length,
    openNetworks: state.networks.filter(n => n.security === 'None').length,
    secureNetworks: state.networks.filter(n => n.security !== 'None').length,
    averageSignalStrength: state.networks.length > 0 
      ? Math.round(state.networks.reduce((sum, n) => sum + n.signalLevel, 0) / state.networks.length)
      : 0,
    closestNetwork: state.networks.length > 0 
      ? state.networks.reduce((closest, network) => 
          network.distance < closest.distance ? network : closest
        )
      : null
  };
};