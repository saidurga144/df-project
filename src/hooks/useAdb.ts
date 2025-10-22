import { useState, useEffect, useCallback } from 'react';
import { adbService, AdbDevice, AdbDeviceInfo, AdbStatus } from '@/services/adbService';
import { toast } from 'sonner';

export function useAdb() {
  const [status, setStatus] = useState<AdbStatus | null>(null);
  const [devices, setDevices] = useState<AdbDevice[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<AdbDevice | null>(null);
  const [deviceInfo, setDeviceInfo] = useState<AdbDeviceInfo | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [ws, setWs] = useState<WebSocket | null>(null);

  // Check ADB status on mount
  useEffect(() => {
    checkAdbStatus();
  }, []);

  // Load devices when ADB is available
  useEffect(() => {
    if (status?.available) {
      loadDevices();
    }
  }, [status]);

  // Load device info when device is selected
  useEffect(() => {
    if (selectedDevice) {
      loadDeviceInfo(selectedDevice.id);
    } else {
      setDeviceInfo(null);
    }
  }, [selectedDevice]);

  const checkAdbStatus = useCallback(async (retryCount = 0) => {
    setIsLoading(true);
    try {
      const adbStatus = await adbService.getStatus();
      setStatus(adbStatus);
      if (!adbStatus.available) {
        toast.error('ADB is not available. Please install Android SDK Platform Tools.');
      } else {
        console.log('✅ ADB Server connected successfully');
      }
    } catch (error) {
      console.error('Failed to check ADB status:', error);
      
      // Retry up to 3 times with increasing delay
      if (retryCount < 3) {
        console.log(`🔄 Retrying ADB connection... (${retryCount + 1}/3)`);
        setTimeout(() => {
          checkAdbStatus(retryCount + 1);
        }, (retryCount + 1) * 2000); // 2s, 4s, 6s delays
        return;
      }
      
      toast.error('Failed to connect to ADB server. Make sure the server is running.');
      setStatus({
        available: false,
        adbPath: '',
        message: 'ADB server not available'
      });
    } finally {
      if (retryCount === 0) { // Only set loading false on the initial call
        setIsLoading(false);
      }
    }
  }, []);

  const loadDevices = useCallback(async () => {
    if (!status?.available) return;
    
    setIsLoading(true);
    try {
      const deviceList = await adbService.getDevices();
      console.log('📱 Loaded devices:', deviceList);
      setDevices(deviceList);
      
      // Auto-select first device if available and none is currently selected
      if (deviceList.length > 0 && !selectedDevice) {
        setSelectedDevice(deviceList[0]);
        console.log('📱 Auto-selected device:', deviceList[0].id);
      }
      
      if (deviceList.length === 0) {
        console.log('📱 No devices found');
        toast.info('No devices found. Make sure USB debugging is enabled and device is connected.');
      } else {
        console.log(`📱 Found ${deviceList.length} device(s)`);
      }
    } catch (error) {
      console.error('Failed to load devices:', error);
      toast.error('Failed to load devices. Check ADB server connection.');
      setDevices([]);
    } finally {
      setIsLoading(false);
    }
  }, [status, selectedDevice]);

  const loadDeviceInfo = useCallback(async (deviceId: string) => {
    setIsLoading(true);
    try {
      const info = await adbService.getDeviceInfo(deviceId);
      setDeviceInfo(info);
    } catch (error) {
      console.error('Failed to load device info:', error);
      toast.error('Failed to load device information');
      setDeviceInfo(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const selectDevice = useCallback((device: AdbDevice) => {
    setSelectedDevice(device);
  }, []);

  const executeCommand = useCallback(async (command: string, timeout?: number): Promise<string> => {
    if (!selectedDevice) {
      throw new Error('No device selected');
    }

    try {
      const result = await adbService.executeCommand(selectedDevice.id, command, timeout);
      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Command execution failed';
      toast.error(message);
      throw error;
    }
  }, [selectedDevice]);

  const installApk = useCallback(async (apkPath: string): Promise<string> => {
    if (!selectedDevice) {
      throw new Error('No device selected');
    }

    try {
      const result = await adbService.installApk(selectedDevice.id, apkPath);
      toast.success('APK installed successfully');
      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'APK installation failed';
      toast.error(message);
      throw error;
    }
  }, [selectedDevice]);

  const pullFile = useCallback(async (remotePath: string, localPath: string): Promise<string> => {
    if (!selectedDevice) {
      throw new Error('No device selected');
    }

    try {
      const result = await adbService.pullFile(selectedDevice.id, remotePath, localPath);
      toast.success('File pulled successfully');
      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'File pull failed';
      toast.error(message);
      throw error;
    }
  }, [selectedDevice]);

  const pushFile = useCallback(async (localPath: string, remotePath: string): Promise<string> => {
    if (!selectedDevice) {
      throw new Error('No device selected');
    }

    try {
      const result = await adbService.pushFile(selectedDevice.id, localPath, remotePath);
      toast.success('File pushed successfully');
      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'File push failed';
      toast.error(message);
      throw error;
    }
  }, [selectedDevice]);

  const connectWebSocket = useCallback(async () => {
    try {
      const websocket = await adbService.connectWebSocket();
      setWs(websocket);
      setIsConnected(true);
      toast.success('Connected to ADB server');
    } catch (error) {
      console.error('Failed to connect WebSocket:', error);
      toast.error('Failed to connect to ADB server');
    }
  }, []);

  const disconnectWebSocket = useCallback(() => {
    if (ws) {
      adbService.disconnectWebSocket();
      setWs(null);
      setIsConnected(false);
      toast.info('Disconnected from ADB server');
    }
  }, [ws]);

  const startLogcat = useCallback((filters: string = '') => {
    if (!selectedDevice) {
      throw new Error('No device selected');
    }
    
    if (!ws) {
      throw new Error('WebSocket not connected');
    }

    adbService.startLogcat(selectedDevice.id, filters);
  }, [selectedDevice, ws]);

  const stopLogcat = useCallback(() => {
    if (ws) {
      adbService.stopLogcat();
    }
  }, [ws]);

  const onLogcatData = useCallback((callback: (data: string) => void) => {
    if (ws) {
      adbService.onLogcatData(callback);
    }
  }, [ws]);

  return {
    // Status
    status,
    isLoading,
    isConnected,
    
    // Devices
    devices,
    selectedDevice,
    deviceInfo,
    
    // Actions
    checkAdbStatus,
    loadDevices,
    selectDevice,
    executeCommand,
    installApk,
    pullFile,
    pushFile,
    
    // WebSocket
    connectWebSocket,
    disconnectWebSocket,
    startLogcat,
    stopLogcat,
    onLogcatData,
    
    // Computed
    isAdbAvailable: status?.available || false,
    hasDevices: devices.length > 0,
    isDeviceSelected: !!selectedDevice
  };
}