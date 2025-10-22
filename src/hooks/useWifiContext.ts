import { useState, useEffect, useCallback, useRef } from 'react';

export interface WifiNetwork {
  ssid: string;
  bssid: string;
  signalLevel: number;
  frequency: number;
  security: string;
  channel: number;
  mode: string;
}

export interface AdbDevice {
  ip: string;
  port: number;
  status: 'available' | 'unavailable';
  lastSeen: string;
}

export interface WebRTCPeer {
  interfaces: Array<{
    name: string;
    ip: string;
    mac: string;
    type: string;
    speed: number;
  }>;
  stats: Array<{
    iface: string;
    rx_bytes: number;
    tx_bytes: number;
    rx_sec: number;
    tx_sec: number;
  }>;
}

export interface NetworkState {
  connected: boolean;
  ssid: string | null;
  signalLevel: number;
  ipAddress: string | null;
  subnet: string | null;
  mac: string | null;
  speed: number | null;
  nearbyNetworks: WifiNetwork[];
  webrtcPeers: WebRTCPeer;
  adbDevicesOnSubnet: AdbDevice[];
  lastUpdate: string | null;
}

export interface WifiContextState {
  networkState: NetworkState;
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;
  connectionHistory: Array<{
    timestamp: string;
    event: 'connected' | 'disconnected' | 'ssid_changed';
    ssid?: string;
    previousSsid?: string;
  }>;
}

const WEBSOCKET_URL = 'ws://localhost:3001';
const API_BASE_URL = 'http://localhost:3001/api';

export const useWifiContext = (authToken?: string) => {
  const [state, setState] = useState<WifiContextState>({
    networkState: {
      connected: false,
      ssid: null,
      signalLevel: 0,
      ipAddress: null,
      subnet: null,
      mac: null,
      speed: null,
      nearbyNetworks: [],
      webrtcPeers: { interfaces: [], stats: [] },
      adbDevicesOnSubnet: [],
      lastUpdate: null
    },
    isConnected: false,
    isLoading: true,
    error: null,
    connectionHistory: []
  });

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;

  // Add connection event to history
  const addConnectionEvent = useCallback((
    event: 'connected' | 'disconnected' | 'ssid_changed',
    ssid?: string,
    previousSsid?: string
  ) => {
    setState(prev => ({
      ...prev,
      connectionHistory: [
        {
          timestamp: new Date().toISOString(),
          event,
          ssid,
          previousSsid
        },
        ...prev.connectionHistory.slice(0, 49) // Keep last 50 events
      ]
    }));
  }, []);

  // Connect to WebSocket
  const connectWebSocket = useCallback(() => {
    if (!authToken) {
      setState(prev => ({ ...prev, error: 'Authentication token required' }));
      return;
    }

    try {
      wsRef.current = new WebSocket(WEBSOCKET_URL);

      wsRef.current.onopen = () => {
        console.log('WiFi WebSocket connected');
        reconnectAttempts.current = 0;
        
        // Authenticate
        wsRef.current?.send(JSON.stringify({
          type: 'auth',
          token: authToken
        }));
      };

      wsRef.current.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          
          switch (message.type) {
            case 'auth-success':
              setState(prev => ({
                ...prev,
                isConnected: true,
                isLoading: false,
                error: null
              }));
              break;
              
            case 'auth-error':
              setState(prev => ({
                ...prev,
                isConnected: false,
                isLoading: false,
                error: 'Authentication failed'
              }));
              break;
              
            case 'network-update':
              setState(prev => {
                const newNetworkState = message.data;
                
                // Check for connection state changes
                if (prev.networkState.connected !== newNetworkState.connected) {
                  addConnectionEvent(
                    newNetworkState.connected ? 'connected' : 'disconnected',
                    newNetworkState.ssid
                  );
                }
                
                // Check for SSID changes
                if (prev.networkState.ssid !== newNetworkState.ssid && 
                    prev.networkState.ssid !== null && 
                    newNetworkState.ssid !== null) {
                  addConnectionEvent(
                    'ssid_changed',
                    newNetworkState.ssid,
                    prev.networkState.ssid
                  );
                }
                
                return {
                  ...prev,
                  networkState: newNetworkState,
                  isLoading: false,
                  error: null
                };
              });
              break;
              
            default:
              console.log('Unknown message type:', message.type);
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      wsRef.current.onclose = () => {
        console.log('WiFi WebSocket disconnected');
        setState(prev => ({ ...prev, isConnected: false }));
        
        // Attempt to reconnect
        if (reconnectAttempts.current < maxReconnectAttempts) {
          reconnectAttempts.current++;
          const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 30000);
          
          reconnectTimeoutRef.current = setTimeout(() => {
            console.log(`Attempting to reconnect (${reconnectAttempts.current}/${maxReconnectAttempts})...`);
            connectWebSocket();
          }, delay);
        } else {
          setState(prev => ({
            ...prev,
            error: 'Failed to connect to WiFi service after multiple attempts'
          }));
        }
      };

      wsRef.current.onerror = (error) => {
        console.error('WiFi WebSocket error:', error);
        setState(prev => ({
          ...prev,
          error: 'WebSocket connection error'
        }));
      };
    } catch (error) {
      console.error('Error creating WebSocket connection:', error);
      setState(prev => ({
        ...prev,
        error: 'Failed to create WebSocket connection'
      }));
    }
  }, [authToken, addConnectionEvent]);

  // Disconnect WebSocket
  const disconnectWebSocket = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    
    setState(prev => ({ ...prev, isConnected: false }));
  }, []);

  // Force network scan
  const forceScan = useCallback(async () => {
    if (!authToken) return;
    
    try {
      setState(prev => ({ ...prev, isLoading: true }));
      
      const response = await fetch(`${API_BASE_URL}/network/scan`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to scan networks');
      }
      
      const result = await response.json();
      
      setState(prev => ({
        ...prev,
        networkState: result.data,
        isLoading: false,
        error: null
      }));
    } catch (error) {
      console.error('Error forcing network scan:', error);
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to scan networks'
      }));
    }
  }, [authToken]);

  // Get ADB devices on current subnet
  const getAdbDevices = useCallback(async () => {
    if (!authToken) return [];
    
    try {
      const response = await fetch(`${API_BASE_URL}/network/adb-devices`, {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to get ADB devices');
      }
      
      const result = await response.json();
      return result.devices;
    } catch (error) {
      console.error('Error getting ADB devices:', error);
      return [];
    }
  }, [authToken]);

  // Get network statistics
  const getNetworkStats = useCallback(() => {
    const { networkState } = state;
    
    return {
      totalNetworks: networkState.nearbyNetworks.length,
      secureNetworks: networkState.nearbyNetworks.filter(n => 
        n.security !== 'None' && n.security !== 'Unknown'
      ).length,
      openNetworks: networkState.nearbyNetworks.filter(n => 
        n.security === 'None'
      ).length,
      strongSignals: networkState.nearbyNetworks.filter(n => 
        n.signalLevel > -50
      ).length,
      adbDevicesCount: networkState.adbDevicesOnSubnet.length,
      currentSignalStrength: networkState.signalLevel,
      connectionUptime: networkState.lastUpdate ? 
        Date.now() - new Date(networkState.lastUpdate).getTime() : 0
    };
  }, [state.networkState]);

  // Initialize connection
  useEffect(() => {
    if (authToken) {
      connectWebSocket();
    }
    
    return () => {
      disconnectWebSocket();
    };
  }, [authToken, connectWebSocket, disconnectWebSocket]);

  return {
    ...state,
    connectWebSocket,
    disconnectWebSocket,
    forceScan,
    getAdbDevices,
    getNetworkStats,
    clearHistory: () => setState(prev => ({ ...prev, connectionHistory: [] }))
  };
};