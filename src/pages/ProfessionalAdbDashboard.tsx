import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAdb } from '@/hooks/useAdb';
import ForensicDashboard from '@/components/ForensicDashboard';
import { 
  Smartphone, 
  Wifi, 
  WifiOff, 
  Terminal, 
  RefreshCw, 
  Battery,
  Package,
  FolderOpen,
  Info,
  Download,
  Upload,
  Play,
  Square,
  AlertTriangle,
  CheckCircle,
  Server,
  Activity,
  Search
} from 'lucide-react';
import { toast } from 'sonner';

export default function ProfessionalAdbDashboard() {
  const {
    status,
    isLoading,
    isConnected,
    devices,
    selectedDevice,
    deviceInfo,
    checkAdbStatus,
    loadDevices,
    selectDevice,
    executeCommand,
    installApk,
    pullFile,
    pushFile,
    connectWebSocket,
    disconnectWebSocket,
    startLogcat,
    stopLogcat,
    onLogcatData,
    isAdbAvailable,
    hasDevices,
    isDeviceSelected
  } = useAdb();

  const [command, setCommand] = useState('');
  const [output, setOutput] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [logcatOutput, setLogcatOutput] = useState('');
  const [isLogcatRunning, setIsLogcatRunning] = useState(false);
  const [logcatFilters, setLogcatFilters] = useState('');
  const [apkPath, setApkPath] = useState('');
  const [remotePath, setRemotePath] = useState('/sdcard/');
  const [localPath, setLocalPath] = useState('');

  // Setup logcat data handler
  useEffect(() => {
    if (isConnected) {
      onLogcatData((data) => {
        setLogcatOutput(prev => prev + data);
      });
    }
  }, [isConnected, onLogcatData]);

  const runCommand = async () => {
    if (!command.trim() || !isDeviceSelected) return;

    setIsExecuting(true);
    try {
      const result = await executeCommand(command.trim());
      setOutput(prev => `$ ${command}\n${result}\n\n${prev}`);
      setCommand('');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Command failed';
      setOutput(prev => `$ ${command}\nError: ${message}\n\n${prev}`);
    } finally {
      setIsExecuting(false);
    }
  };

  const runQuickCommand = async (cmd: string, description: string) => {
    if (!isDeviceSelected) return;

    setIsExecuting(true);
    try {
      const result = await executeCommand(cmd);
      setOutput(prev => `$ ${cmd} # ${description}\n${result}\n\n${prev}`);
      toast.success(`${description} completed`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Command failed';
      setOutput(prev => `$ ${cmd} # ${description}\nError: ${message}\n\n${prev}`);
    } finally {
      setIsExecuting(false);
    }
  };

  const handleInstallApk = async () => {
    if (!apkPath.trim()) {
      toast.error('Please enter APK path');
      return;
    }

    try {
      await installApk(apkPath);
      setApkPath('');
    } catch (error) {
      // Error already handled in hook
    }
  };

  const handlePullFile = async () => {
    if (!remotePath.trim() || !localPath.trim()) {
      toast.error('Please enter both remote and local paths');
      return;
    }

    try {
      await pullFile(remotePath, localPath);
    } catch (error) {
      // Error already handled in hook
    }
  };

  const handlePushFile = async () => {
    if (!localPath.trim() || !remotePath.trim()) {
      toast.error('Please enter both local and remote paths');
      return;
    }

    try {
      await pushFile(localPath, remotePath);
    } catch (error) {
      // Error already handled in hook
    }
  };

  const handleStartLogcat = async () => {
    if (!isConnected) {
      await connectWebSocket();
    }
    
    try {
      startLogcat(logcatFilters);
      setIsLogcatRunning(true);
      setLogcatOutput('');
      toast.success('Logcat started');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to start logcat';
      toast.error(message);
    }
  };

  const handleStopLogcat = () => {
    try {
      stopLogcat();
      setIsLogcatRunning(false);
      toast.success('Logcat stopped');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to stop logcat';
      toast.error(message);
    }
  };

  const clearOutput = () => {
    setOutput('');
  };

  const clearLogcat = () => {
    setLogcatOutput('');
  };

  // Show ADB not available message
  if (!isAdbAvailable && status) {
    return (
      <div className="container mx-auto p-6">
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              ADB Not Available
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <h3 className="font-semibold text-red-800 dark:text-red-200 mb-2">
                  Android Debug Bridge (ADB) Required
                </h3>
                <p className="text-red-700 dark:text-red-300 text-sm mb-3">
                  {status.message}
                </p>
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold">Installation Instructions:</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">
                      Option 1: Android Studio
                    </h4>
                    <ol className="text-blue-700 dark:text-blue-300 text-sm space-y-1">
                      <li>1. Install Android Studio</li>
                      <li>2. Open SDK Manager</li>
                      <li>3. Install "Android SDK Platform-Tools"</li>
                      <li>4. Add to system PATH</li>
                    </ol>
                  </div>
                  
                  <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                    <h4 className="font-semibold text-green-800 dark:text-green-200 mb-2">
                      Option 2: Standalone Tools
                    </h4>
                    <ol className="text-green-700 dark:text-green-300 text-sm space-y-1">
                      <li>1. Download Platform Tools</li>
                      <li>2. Extract to folder</li>
                      <li>3. Add folder to PATH</li>
                      <li>4. Restart application</li>
                    </ol>
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button onClick={checkAdbStatus} disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Checking...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Check Again
                      </>
                    )}
                  </Button>
                  
                  <Button 
                    variant="outline"
                    onClick={() => window.open('https://developer.android.com/studio/releases/platform-tools', '_blank')}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download Platform Tools
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Professional ADB Dashboard</h1>
        <div className="flex items-center gap-2">
          <Badge variant={isAdbAvailable ? "default" : "destructive"}>
            <Server className="w-3 h-3 mr-1" />
            {isAdbAvailable ? "ADB Available" : "ADB Unavailable"}
          </Badge>
          <Badge variant={isConnected ? "default" : "secondary"}>
            <Activity className="w-3 h-3 mr-1" />
            {isConnected ? "WebSocket Connected" : "WebSocket Disconnected"}
          </Badge>
        </div>
      </div>      {/* S
erver Status & Connection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Server className="w-5 h-5" />
            Server Status & Device Management
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span className="text-sm font-medium">ADB Status</span>
              </div>
              <p className="text-sm">{status?.message || 'Checking...'}</p>
            </div>
            
            <div className="p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <Smartphone className="w-4 h-4" />
                <span className="text-sm font-medium">Devices</span>
              </div>
              <p className="text-sm">{devices.length} connected</p>
            </div>
            
            <div className="p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <Activity className="w-4 h-4" />
                <span className="text-sm font-medium">WebSocket</span>
              </div>
              <p className="text-sm">{isConnected ? 'Connected' : 'Disconnected'}</p>
            </div>
          </div>

          <div className="flex gap-2">
            <Button onClick={loadDevices} disabled={isLoading}>
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Refreshing...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Refresh Devices
                </>
              )}
            </Button>
            
            {!isConnected ? (
              <Button onClick={connectWebSocket} variant="outline">
                <Wifi className="w-4 h-4 mr-2" />
                Connect WebSocket
              </Button>
            ) : (
              <Button onClick={disconnectWebSocket} variant="outline">
                <WifiOff className="w-4 h-4 mr-2" />
                Disconnect WebSocket
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Device Selection */}
      {hasDevices && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Smartphone className="w-5 h-5" />
              Device Selection
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select 
              value={selectedDevice?.id || ''} 
              onValueChange={(value) => {
                const device = devices.find(d => d.id === value);
                if (device) selectDevice(device);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a device" />
              </SelectTrigger>
              <SelectContent>
                {devices.map((device) => (
                  <SelectItem key={device.id} value={device.id}>
                    {device.model} ({device.id})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {selectedDevice && deviceInfo && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-3 bg-muted rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <Info className="w-4 h-4" />
                    <span className="text-sm font-medium">Model</span>
                  </div>
                  <p className="text-sm">{deviceInfo.model}</p>
                </div>
                <div className="p-3 bg-muted rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <Package className="w-4 h-4" />
                    <span className="text-sm font-medium">Android</span>
                  </div>
                  <p className="text-sm">{deviceInfo.androidVersion}</p>
                </div>
                <div className="p-3 bg-muted rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <Info className="w-4 h-4" />
                    <span className="text-sm font-medium">Manufacturer</span>
                  </div>
                  <p className="text-sm">{deviceInfo.manufacturer}</p>
                </div>
                <div className="p-3 bg-muted rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <Info className="w-4 h-4" />
                    <span className="text-sm font-medium">API Level</span>
                  </div>
                  <p className="text-sm">{deviceInfo.apiLevel}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      {isDeviceSelected && (
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Button
                variant="outline"
                onClick={() => runQuickCommand('pm list packages', 'List installed packages')}
                disabled={isExecuting}
                className="h-auto p-4 flex flex-col items-center gap-2"
              >
                <Package className="w-5 h-5" />
                <span className="text-xs">Packages</span>
              </Button>
              <Button
                variant="outline"
                onClick={() => runQuickCommand('dumpsys battery', 'Battery information')}
                disabled={isExecuting}
                className="h-auto p-4 flex flex-col items-center gap-2"
              >
                <Battery className="w-5 h-5" />
                <span className="text-xs">Battery</span>
              </Button>
              <Button
                variant="outline"
                onClick={() => runQuickCommand('ls /sdcard/', 'List SD card contents')}
                disabled={isExecuting}
                className="h-auto p-4 flex flex-col items-center gap-2"
              >
                <FolderOpen className="w-5 h-5" />
                <span className="text-xs">Files</span>
              </Button>
              <Button
                variant="outline"
                onClick={() => runQuickCommand('getprop', 'System properties')}
                disabled={isExecuting}
                className="h-auto p-4 flex flex-col items-center gap-2"
              >
                <Info className="w-5 h-5" />
                <span className="text-xs">Properties</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* File Operations */}
      {isDeviceSelected && (
        <Card>
          <CardHeader>
            <CardTitle>File Operations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* APK Installation */}
              <div className="space-y-3">
                <h4 className="font-medium">Install APK</h4>
                <div className="flex gap-2">
                  <Input
                    placeholder="Path to APK file"
                    value={apkPath}
                    onChange={(e) => setApkPath(e.target.value)}
                  />
                  <Button onClick={handleInstallApk} disabled={!apkPath.trim()}>
                    <Package className="w-4 h-4 mr-2" />
                    Install
                  </Button>
                </div>
              </div>

              {/* File Transfer */}
              <div className="space-y-3">
                <h4 className="font-medium">File Transfer</h4>
                <div className="space-y-2">
                  <Input
                    placeholder="Remote path (e.g., /sdcard/file.txt)"
                    value={remotePath}
                    onChange={(e) => setRemotePath(e.target.value)}
                  />
                  <Input
                    placeholder="Local path (e.g., ./downloads/file.txt)"
                    value={localPath}
                    onChange={(e) => setLocalPath(e.target.value)}
                  />
                  <div className="flex gap-2">
                    <Button onClick={handlePullFile} disabled={!remotePath.trim() || !localPath.trim()}>
                      <Download className="w-4 h-4 mr-2" />
                      Pull
                    </Button>
                    <Button onClick={handlePushFile} disabled={!localPath.trim() || !remotePath.trim()}>
                      <Upload className="w-4 h-4 mr-2" />
                      Push
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Terminal */}
      {isDeviceSelected && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Terminal className="w-5 h-5" />
              ADB Shell
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Enter ADB command (e.g., getprop ro.product.model)"
                value={command}
                onChange={(e) => setCommand(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && runCommand()}
                disabled={isExecuting}
              />
              <Button onClick={runCommand} disabled={!command.trim() || isExecuting}>
                {isExecuting ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  'Run'
                )}
              </Button>
              <Button variant="outline" onClick={clearOutput}>
                Clear
              </Button>
            </div>
            
            {output && (
              <Textarea
                value={output}
                readOnly
                className="font-mono text-sm min-h-[300px] bg-muted"
                placeholder="Command output will appear here..."
              />
            )}
          </CardContent>
        </Card>
      )}

      {/* Forensic Analysis Dashboard */}
      {isDeviceSelected && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="w-5 h-5" />
              Advanced Forensic Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ForensicDashboard 
              deviceId={selectedDevice.id} 
              deviceName={selectedDevice.model || selectedDevice.id}
            />
          </CardContent>
        </Card>
      )}

      {/* Logcat */}
      {isDeviceSelected && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Real-time Logcat
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Logcat filters (e.g., *:E or tag:V)"
                value={logcatFilters}
                onChange={(e) => setLogcatFilters(e.target.value)}
                disabled={isLogcatRunning}
              />
              {!isLogcatRunning ? (
                <Button onClick={handleStartLogcat}>
                  <Play className="w-4 h-4 mr-2" />
                  Start
                </Button>
              ) : (
                <Button onClick={handleStopLogcat} variant="destructive">
                  <Square className="w-4 h-4 mr-2" />
                  Stop
                </Button>
              )}
              <Button variant="outline" onClick={clearLogcat}>
                Clear
              </Button>
            </div>
            
            <Textarea
              value={logcatOutput}
              readOnly
              className="font-mono text-xs min-h-[400px] bg-black text-green-400"
              placeholder="Logcat output will appear here when started..."
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}