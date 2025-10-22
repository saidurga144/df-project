export interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
  address?: string;
  city?: string;
  country?: string;
}

export interface LocationBasedNetwork {
  ssid: string;
  bssid: string;
  signalLevel: number;
  frequency: number;
  security: string;
  channel: number;
  mode: string;
  distance: number;
  location: {
    latitude: number;
    longitude: number;
    address: string;
    type: string;
    room?: string;
  };
}

class GeolocationService {
  private static instance: GeolocationService;
  private currentLocation: LocationData | null = null;
  private watchId: number | null = null;
  private locationCallbacks: ((location: LocationData) => void)[] = [];

  private constructor() {}

  static getInstance(): GeolocationService {
    if (!GeolocationService.instance) {
      GeolocationService.instance = new GeolocationService();
    }
    return GeolocationService.instance;
  }

  async getCurrentLocation(): Promise<LocationData> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const locationData: LocationData = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: position.timestamp
          };

          // Try to get address information
          try {
            const address = await this.reverseGeocode(locationData.latitude, locationData.longitude);
            locationData.address = address.address;
            locationData.city = address.city;
            locationData.country = address.country;
          } catch (error) {
            console.log('Reverse geocoding failed, using coordinates only');
          }

          this.currentLocation = locationData;
          this.notifyLocationCallbacks(locationData);
          resolve(locationData);
        },
        (error) => {
          console.error('Geolocation error:', error);
          // Fallback to a default location (New York City)
          const fallbackLocation: LocationData = {
            latitude: 40.7128,
            longitude: -74.0060,
            accuracy: 1000,
            timestamp: Date.now(),
            address: 'New York, NY, USA',
            city: 'New York',
            country: 'USA'
          };
          this.currentLocation = fallbackLocation;
          resolve(fallbackLocation);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000 // 5 minutes
        }
      );
    });
  }

  startWatchingLocation(): void {
    if (!navigator.geolocation || this.watchId !== null) return;

    this.watchId = navigator.geolocation.watchPosition(
      async (position) => {
        const locationData: LocationData = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp
        };

        try {
          const address = await this.reverseGeocode(locationData.latitude, locationData.longitude);
          locationData.address = address.address;
          locationData.city = address.city;
          locationData.country = address.country;
        } catch (error) {
          console.log('Reverse geocoding failed');
        }

        this.currentLocation = locationData;
        this.notifyLocationCallbacks(locationData);
      },
      (error) => {
        console.error('Location watch error:', error);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000 // 1 minute
      }
    );
  }

  stopWatchingLocation(): void {
    if (this.watchId !== null) {
      navigator.geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
  }

  onLocationUpdate(callback: (location: LocationData) => void): void {
    this.locationCallbacks.push(callback);
  }

  removeLocationCallback(callback: (location: LocationData) => void): void {
    const index = this.locationCallbacks.indexOf(callback);
    if (index > -1) {
      this.locationCallbacks.splice(index, 1);
    }
  }

  private notifyLocationCallbacks(location: LocationData): void {
    this.locationCallbacks.forEach(callback => callback(location));
  }

  private async reverseGeocode(lat: number, lng: number): Promise<{address: string, city: string, country: string}> {
    // Using a simple mock geocoding service for demo
    // In production, you would use a real service like Google Maps API, OpenStreetMap, etc.
    
    // Mock address based on coordinates
    const addresses = [
      { address: '123 Main Street', city: 'Downtown', country: 'USA' },
      { address: '456 Oak Avenue', city: 'Midtown', country: 'USA' },
      { address: '789 Pine Road', city: 'Uptown', country: 'USA' },
      { address: '321 Elm Street', city: 'Westside', country: 'USA' },
      { address: '654 Maple Drive', city: 'Eastside', country: 'USA' }
    ];
    
    const randomAddress = addresses[Math.floor(Math.random() * addresses.length)];
    return randomAddress;
  }

  generateLocationBasedNetworks(location: LocationData): LocationBasedNetwork[] {
    const networks: LocationBasedNetwork[] = [];
    const baseNetworks = this.getNetworkTemplates();
    
    // Generate networks based on location type
    const locationType = this.determineLocationType(location);
    
    baseNetworks.forEach((template, index) => {
      // Calculate distance from user location (random within realistic range)
      const distance = Math.floor(Math.random() * 200) + 10; // 10-210 meters
      
      // Calculate signal strength based on distance
      const signalLevel = this.calculateSignalStrength(distance, template.frequency);
      
      // Generate nearby coordinates
      const networkLocation = this.generateNearbyCoordinates(location.latitude, location.longitude, distance);
      
      const network: LocationBasedNetwork = {
        ssid: this.generateLocationBasedSSID(template.ssid, locationType, index),
        bssid: this.generateBSSID(index),
        signalLevel,
        frequency: template.frequency,
        security: template.security,
        channel: template.channel,
        mode: 'Infrastructure',
        distance,
        location: {
          latitude: networkLocation.lat,
          longitude: networkLocation.lng,
          address: this.generateNearbyAddress(location.address || 'Unknown Location', distance),
          type: this.getNetworkLocationType(template.ssid, locationType),
          room: this.generateRoomLocation(template.ssid)
        }
      };
      
      networks.push(network);
    });

    // Sort by signal strength (closest/strongest first)
    return networks.sort((a, b) => b.signalLevel - a.signalLevel);
  }

  private getNetworkTemplates() {
    return [
      { ssid: 'Home_WiFi', frequency: 2437, security: 'WPA2-Personal', channel: 6 },
      { ssid: 'Office_Network', frequency: 5180, security: 'WPA3-Personal', channel: 36 },
      { ssid: 'Coffee_Shop', frequency: 2462, security: 'None', channel: 11 },
      { ssid: 'Apartment', frequency: 5745, security: 'WPA2-Personal', channel: 149 },
      { ssid: 'Business_WiFi', frequency: 2412, security: 'WPA2-Enterprise', channel: 1 },
      { ssid: 'Mobile_Hotspot', frequency: 5180, security: 'WPA3-Personal', channel: 36 },
      { ssid: 'Guest_Network', frequency: 2437, security: 'WPA2-Personal', channel: 6 },
      { ssid: 'Smart_Home', frequency: 2462, security: 'WPA2-Personal', channel: 11 },
      { ssid: 'Public_WiFi', frequency: 2412, security: 'None', channel: 1 },
      { ssid: 'Neighbor_WiFi', frequency: 5745, security: 'WPA2-Personal', channel: 149 }
    ];
  }

  private determineLocationType(location: LocationData): string {
    // Determine location type based on coordinates or address
    if (location.address) {
      const address = location.address.toLowerCase();
      if (address.includes('office') || address.includes('business')) return 'business';
      if (address.includes('home') || address.includes('residential')) return 'residential';
      if (address.includes('coffee') || address.includes('restaurant')) return 'commercial';
      if (address.includes('hotel') || address.includes('guest')) return 'hospitality';
    }
    
    // Default to mixed urban area
    return 'urban';
  }

  private generateLocationBasedSSID(template: string, locationType: string, index: number): string {
    const locationPrefixes = {
      business: ['Corp', 'Office', 'Business', 'Enterprise', 'Company'],
      residential: ['Home', 'House', 'Family', 'Residence', 'Private'],
      commercial: ['Shop', 'Store', 'Cafe', 'Restaurant', 'Public'],
      hospitality: ['Hotel', 'Guest', 'Visitor', 'Welcome', 'Lobby'],
      urban: ['City', 'Metro', 'Urban', 'Downtown', 'Central']
    };

    const prefixes = locationPrefixes[locationType as keyof typeof locationPrefixes] || locationPrefixes.urban;
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    
    const suffixes = ['WiFi', '5G', '2.4G', 'Network', 'Internet', 'Wireless'];
    const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
    
    return `${prefix}_${suffix}_${String(index + 1).padStart(2, '0')}`;
  }

  private generateBSSID(index: number): string {
    const base = '02:42:ac:11:00:';
    const lastOctet = (index + 1).toString(16).padStart(2, '0');
    return base + lastOctet;
  }

  private calculateSignalStrength(distance: number, frequency: number): number {
    // Calculate signal strength based on distance and frequency
    // Using simplified path loss formula
    const pathLoss = 20 * Math.log10(distance) + 20 * Math.log10(frequency / 1000) + 32.44;
    const txPower = 20; // Typical WiFi transmit power in dBm
    const signalStrength = txPower - pathLoss;
    
    // Add some random variation
    const variation = (Math.random() - 0.5) * 10;
    
    return Math.round(Math.max(-90, Math.min(-20, signalStrength + variation)));
  }

  private generateNearbyCoordinates(lat: number, lng: number, distance: number): {lat: number, lng: number} {
    // Generate coordinates within the specified distance
    const earthRadius = 6371000; // Earth's radius in meters
    const deltaLat = (distance * (Math.random() - 0.5) * 2) / earthRadius * (180 / Math.PI);
    const deltaLng = (distance * (Math.random() - 0.5) * 2) / (earthRadius * Math.cos(lat * Math.PI / 180)) * (180 / Math.PI);
    
    return {
      lat: lat + deltaLat,
      lng: lng + deltaLng
    };
  }

  private generateNearbyAddress(baseAddress: string, distance: number): string {
    const streetNumbers = Math.floor(Math.random() * 9999) + 1;
    const streets = ['Main St', 'Oak Ave', 'Pine Rd', 'Elm St', 'Maple Dr', 'Cedar Ln', 'Park Ave', 'First St'];
    const street = streets[Math.floor(Math.random() * streets.length)];
    
    if (distance < 50) {
      return `${streetNumbers} ${street} (Same Building)`;
    } else if (distance < 100) {
      return `${streetNumbers} ${street} (Nearby)`;
    } else {
      return `${streetNumbers} ${street} (${Math.round(distance)}m away)`;
    }
  }

  private getNetworkLocationType(ssid: string, locationType: string): string {
    if (ssid.includes('Home') || ssid.includes('Apartment')) return 'Residential';
    if (ssid.includes('Office') || ssid.includes('Business')) return 'Commercial';
    if (ssid.includes('Coffee') || ssid.includes('Shop')) return 'Retail';
    if (ssid.includes('Hotel') || ssid.includes('Guest')) return 'Hospitality';
    if (ssid.includes('Mobile') || ssid.includes('Hotspot')) return 'Mobile Device';
    return 'Unknown';
  }

  private generateRoomLocation(ssid: string): string {
    const rooms = {
      home: ['Living Room', 'Bedroom', 'Kitchen', 'Office', 'Basement'],
      office: ['Conference Room', 'Reception', 'IT Department', 'Break Room', 'Executive Office'],
      commercial: ['Main Floor', 'Back Office', 'Storage', 'Customer Area', 'Staff Room']
    };
    
    let roomType = 'home';
    if (ssid.includes('Office') || ssid.includes('Business')) roomType = 'office';
    if (ssid.includes('Shop') || ssid.includes('Store')) roomType = 'commercial';
    
    const roomList = rooms[roomType as keyof typeof rooms];
    return roomList[Math.floor(Math.random() * roomList.length)];
  }

  getLocation(): LocationData | null {
    return this.currentLocation;
  }
}

export default GeolocationService;