import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Battery, 
  Folder, 
  Lock, 
  Unlock, 
  Monitor, 
  RefreshCw,
  File,
  Download,
  Eye,
  EyeOff,
  Smartphone,
  Zap,
  HardDrive,
  Shield
} from 'lucide-react';
import { adbService } from '@/services/adbService';
import { toast } from 'sonner';

interface ForensicDashboardProps {
  deviceId: string;
  deviceName: string;
}

interface BatteryInfo {
  level: string;
  status: string;
  health: string;
  present: string;
  plugged: string;
  voltage: string;
  temperature: string;
  technology: string;
  chargingStatus: string;
}

interface FileItem {
  name: string;
  permissions: string;
  size: string;
  date: string;
  type: 'file' | 'directory';
  path: string;
}

export default function ForensicDashboard({ deviceId, deviceName }: ForensicDashboardProps) {
  const [batteryInfo, setBatteryInfo] = useState<BatteryInfo | null>(null);
  const [files, setFiles] = useState<FileItem[]>([]);
  const [currentPath, setCurrentPath] = useState('/sdcard');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [screenState, setScreenState] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [unlockResult, setUnlockResult] = useState<any>(null);

  useEffect(() => {
    if (deviceId) {
      loadBatteryInfo();
      loadFileSystem();
      loadScreenState();
    }
  }, [deviceId]);

  const loadBatteryInfo = async () => {
    try {
      const battery = await adbService.getBatteryInfo(deviceId);
      setBatteryInfo(battery);
    } catch (error) {
      console.error('Failed to load battery info:', error);
      toast.error('Failed to load battery information');
    }
  };

  const loadFileSystem = async (path?: string) => {
    try {
      setIsLoading(true);
      const targetPath = path || currentPath;
      const fileSystem = await adbService.getFileSystem(deviceId, targetPath);
      setFiles(fileSystem.files || []);
      setCurrentPath(fileSystem.currentPath || targetPath);
    } catch (error) {
      console.error('Failed to load file system:', error);
      toast.error('Failed to load file system');
    } finally {
      setIsLoading(false);
    }
  };

  const loadScreenState = async () => {
    try {
      const screen = await adbService.getScreenState(deviceId);
      setScreenState(screen);
    } catch (error) {
      console.error('Failed to load screen state:', error);
    }
  };

  const handleUnlockDevice = async () => {
    if (!pin.trim()) {
      toast.error('Please enter a PIN');
      return;
    }

    // Validate PIN format
    if (!/^\d{4,8}$/.test(pin)) {
      toast.error('PIN must be 4-8 digits');
      return;
    }

    try {
      setIsLoading(true);
      setUnlockResult(null); // Clear previous result
      
      toast.info('Attempting to unlock device...', { duration: 2000 });
      
      const result = await adbService.unlockDevice(deviceId, pin);
      setUnlockResult(result);
      
      if (result.success) {
        toast.success(`Device unlocked successfully! (Method: ${result.method})`);
        setPin('');
        
        // Refresh screen state and file system after successful unlock
        setTimeout(() => {
          loadScreenState();
          loadFileSystem();
          loadBatteryInfo(); // Also refresh battery info
        }, 2000);
      } else {
        // More specific error messages
        if (result.message.includes('verify PIN is correct')) {
          toast.error('Unlock failed - Please check if the PIN is correct');
        } else if (result.message.includes('verification methods')) {
          toast.warning('Partial unlock detected - Some features may be limited');
        } else {
          toast.error(result.message || 'Failed to unlock device');
        }
      }
    } catch (error) {
      console.error('Unlock failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      toast.error(`Unlock process failed: ${errorMessage}`);
      setUnlockResult({
        success: false,
        message: `Connection error: ${errorMessage}`
      });
    } finally {
      setIsLoading(false);
    }
  };

  const navigateToFolder = (folderPath: string) => {
    loadFileSystem(folderPath);
  };

  const goBack = () => {
    const parentPath = currentPath.split('/').slice(0, -1).join('/') || '/';
    loadFileSystem(parentPath);
  };

  const getBatteryLevel = () => {
    if (!batteryInfo?.level) return 0;
    return parseInt(batteryInfo.level.replace('%', ''));
  };

  const getBatteryColor = () => {
    const level = getBatteryLevel();
    if (level > 60) return 'bg-green-500';
    if (level > 30) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="space-y-6">
      {/* Device Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Smartphone className="w-5 h-5" />
            Forensic Analysis - {deviceName}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Badge variant="default">Device ID: {deviceId}</Badge>
            <Badge variant={screenState?.screenOn ? "default" : "secondary"}>
              <Monitor className="w-3 h-3 mr-1" />
              Screen: {screenState?.screenOn ? 'On' : 'Off'}
            </Badge>
            <Button onClick={loadScreenState} size="sm" variant="outline">
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Battery & Charging Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Battery className="w-5 h-5" />
              Battery & Charging Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {batteryInfo ? (
              <>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Battery Level</span>
                    <span className="text-sm">{batteryInfo.level}</span>
                  </div>
                  <Progress value={getBatteryLevel()} className="h-2" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4" />
                      <span className="text-sm font-medium">Status</span>
                    </div>
                    <Badge variant={batteryInfo.chargingStatus === 'Charging' ? 'default' : 'secondary'}>
                      {batteryInfo.chargingStatus}
                    </Badge>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Shield className="w-4 h-4" />
                      <span className="text-sm font-medium">Health</span>
                    </div>
                    <Badge variant={batteryInfo.health === 'Good' ? 'default' : 'destructive'}>
                      {batteryInfo.health}
                    </Badge>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Voltage:</span> {batteryInfo.voltage}
                  </div>
                  <div>
                    <span className="font-medium">Temperature:</span> {batteryInfo.temperature}
                  </div>
                  <div>
                    <span className="font-medium">Technology:</span> {batteryInfo.technology}
                  </div>
                  <div>
                    <span className="font-medium">Plugged:</span> {batteryInfo.plugged}
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-4">
                <Button onClick={loadBatteryInfo} disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Loading...
                    </>
                  ) : (
                    <>
                      <Battery className="w-4 h-4 mr-2" />
                      Load Battery Info
                    </>
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* PIN Unlock */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5" />
              Device PIN Unlock
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Enter Device PIN</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Input
                    type={showPin ? "text" : "password"}
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder="Enter PIN (e.g., 1234)"
                    className="pr-10"
                    maxLength={10}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin(!showPin)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <Button onClick={handleUnlockDevice} disabled={isLoading || !pin.trim()}>
                  {isLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Unlocking...
                    </>
                  ) : (
                    <>
                      <Unlock className="w-4 h-4 mr-2" />
                      Unlock
                    </>
                  )}
                </Button>
              </div>
            </div>

            {unlockResult && (
              <div className={`p-3 rounded-lg ${unlockResult.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                <div className="flex items-center gap-2 mb-2">
                  {unlockResult.success ? (
                    <Unlock className="w-4 h-4 text-green-600" />
                  ) : (
                    <Lock className="w-4 h-4 text-red-600" />
                  )}
                  <span className={`text-sm font-medium ${unlockResult.success ? 'text-green-800' : 'text-red-800'}`}>
                    {unlockResult.message}
                  </span>
                </div>
                
                {unlockResult.success && unlockResult.details && (
                  <div className="text-xs text-green-700 mt-1">
                    <div>Verification method: {unlockResult.method}</div>
                    <div>Tests passed: {unlockResult.details.successCount}/{unlockResult.details.totalTests}</div>
                  </div>
                )}
                
                {!unlockResult.success && unlockResult.attempts && (
                  <div className="text-xs text-red-700 mt-1">
                    <div>Verification attempts: {unlockResult.attempts}</div>
                    {unlockResult.reason && <div>Reason: {unlockResult.reason}</div>}
                  </div>
                )}
              </div>
            )}

            <div className="text-xs text-gray-500 space-y-1">
              <p><strong>⚠️ Legal Notice:</strong> Only use on devices you own or have explicit authorization to access.</p>
              <p><strong>🔒 Security:</strong> This feature attempts to unlock the device using the provided PIN.</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* File System Browser */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HardDrive className="w-5 h-5" />
            File System Browser
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <Button onClick={goBack} size="sm" variant="outline" disabled={currentPath === '/'}>
              ← Back
            </Button>
            <span className="text-sm text-gray-600">Current Path: {currentPath}</span>
            <Button onClick={() => loadFileSystem()} size="sm" variant="outline">
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>

          <div className="border rounded-lg max-h-96 overflow-y-auto">
            {isLoading ? (
              <div className="p-4 text-center">
                <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
                <p className="text-sm text-gray-600">Loading files...</p>
              </div>
            ) : files.length > 0 ? (
              <div className="divide-y">
                {files.map((file, index) => (
                  <div key={index} className="p-3 hover:bg-gray-50 flex items-center gap-3">
                    <div className="flex-shrink-0">
                      {file.type === 'directory' ? (
                        <Folder className="w-5 h-5 text-blue-500" />
                      ) : (
                        <File className="w-5 h-5 text-gray-500" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        {file.type === 'directory' ? (
                          <button
                            onClick={() => navigateToFolder(file.path)}
                            className="text-blue-600 hover:text-blue-800 font-medium truncate"
                          >
                            {file.name}
                          </button>
                        ) : (
                          <span className="font-medium truncate">{file.name}</span>
                        )}
                      </div>
                      <div className="text-xs text-gray-500 flex gap-4">
                        <span>{file.size}</span>
                        <span>{file.date}</span>
                        <span>{file.permissions}</span>
                      </div>
                    </div>
                    {file.type === 'file' && (
                      <Button size="sm" variant="outline">
                        <Download className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 text-center text-gray-500">
                <Folder className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No files found or access denied</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}