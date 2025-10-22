import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { useWebAdb } from '@/hooks/useWebAdb';
import AdbDeviceInfo from '@/components/AdbDeviceInfo';
import { 
  Smartphone, 
  Wifi, 
  WifiOff, 
  Terminal, 
  RefreshCw, 
  Battery,
  Package,
  FolderOpen,
  Info
} from 'lucide-react';
import { toast } from 'sonner';

export default function AdbDashboard() {
  const {
    devices,
    selectedDevice,
    connection,
    isConnecting,
    isSupported,
    requestDevice,
    connect,
    disconnect,
    executeCommand,
    isConnected
  } = useWebAdb();

  const [command, setCommand] = useState('');
  const [output, setOutput] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [deviceInfo, setDeviceInfo] = useState<any>(null);

  // Load device info when connected
  useEffect(() => {
    if (isConnected && connection) {
      loadDeviceInfo();
    } else {
      setDeviceInfo(null);
    }
  }, [isConnected, connection]);

  const loadDeviceInfo = async () => {
    if (!connection) return;
    
    try {
      const [model, version, battery] = await Promise.all([
        executeCommand('getprop ro.product.model'),
        executeCommand('getprop ro.build.version.release'),
        executeCommand('dumpsys battery').catch(() => 'Battery info unavailable')
      ]);

      setDeviceInfo({
        model: model.trim(),
        androidVersion: version.trim(),
        battery: battery
      });
    } catch (error) {
      console.error('Failed to load device info:', error);
    }
  };

  const runCommand = async () => {
    if (!command.trim() || !connection) return;

    setIsExecuting(true);
    try {
      const result = await executeCommand(command.trim());
      setOutput(prev => `$ ${command}\n${result}\n\n${prev}`);
      setCommand('');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Command failed';
      setOutput(prev => `$ ${command}\nError: ${message}\n\n${prev}`);
      toast.error(message);
    } finally {
      setIsExecuting(false);
    }
  };

  const runQuickCommand = async (cmd: string, description: string) => {
    if (!connection) return;

    setIsExecuting(true);
    try {
      const result = await executeCommand(cmd);
      setOutput(prev => `$ ${cmd} # ${description}\n${result}\n\n${prev}`);
      toast.success(`${description} completed`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Command failed';
      setOutput(prev => `$ ${cmd} # ${description}\nError: ${message}\n\n${prev}`);
      toast.error(message);
    } finally {
      setIsExecuting(false);
    }
  };

  const clearOutput = () => {
    setOutput('');
  };

  if (!isSupported) {
    const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
    const isNetworkAccess = currentUrl.includes('192.168.') || currentUrl.includes('10.') || currentUrl.includes('172.');
    
    return (
      <div className="container mx-auto p-6">
        <Card className="max-w-3xl mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <WifiOff className="w-5 h-5" />
              WebUSB Not Supported
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <p className="text-muted-foreground">
                WebUSB is required for ADB functionality and requires a secure context.
              </p>
              
              {isNetworkAccess && (
                <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                  <h3 className="font-semibold text-yellow-800 dark:text-yellow-200 mb-2">
                    Network Access Detected
                  </h3>
                  <p className="text-yellow-700 dark:text-yellow-300 text-sm mb-3">
                    You're accessing via network IP. For WebUSB to work, please use localhost instead:
                  </p>
                  <div className="bg-white dark:bg-gray-800 p-2 rounded border">
                    <code className="text-sm">http://localhost:8000/app/adb</code>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <h3 className="font-semibold">Requirements:</h3>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    Chrome or Edge browser (WebUSB support)
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    Access via localhost or HTTPS (security requirement)
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    Android device with USB debugging enabled
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    USB cable connection
                  </li>
                </ul>
              </div>

              <div className="max-w-md mx-auto">
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                  <h3 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">
                    Quick Fix
                  </h3>
                  <p className="text-blue-700 dark:text-blue-300 text-sm mb-3">
                    If you're on the same machine as the server:
                  </p>
                  <Button 
                    onClick={() => window.location.href = 'http://localhost:8000/app/adb'}
                    className="w-full"
                  >
                    Switch to Localhost
                  </Button>
                </div>
              </div>

              <div className="text-xs text-muted-foreground space-y-1">
                <p><strong>Current URL:</strong> {currentUrl}</p>
                <p><strong>WebUSB Available:</strong> {typeof navigator !== 'undefined' && 'usb' in navigator ? 'Yes' : 'No'}</p>
                <p><strong>Secure Context:</strong> {typeof window !== 'undefined' && window.isSecureContext ? 'Yes' : 'No'}</p>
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
        <h1 className="text-3xl font-bold">ADB Dashboard</h1>
        <Badge variant={isConnected ? "default" : "secondary"}>
          {isConnected ? "Connected" : "Disconnected"}
        </Badge>
      </div>

      {/* Connection Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Smartphone className="w-5 h-5" />
            Device Connection
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {!isConnected ? (
            <div className="space-y-4">
              <p className="text-muted-foreground">
                Connect your Android device via USB and enable USB debugging.
              </p>
              <Button 
                onClick={requestDevice} 
                disabled={isConnecting}
                className="w-full sm:w-auto"
              >
                {isConnecting ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  <>
                    <Wifi className="w-4 h-4 mr-2" />
                    Connect Device
                  </>
                )}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">{selectedDevice?.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {selectedDevice?.model} • {selectedDevice?.id}
                  </p>
                </div>
                <Button variant="outline" onClick={disconnect}>
                  <WifiOff className="w-4 h-4 mr-2" />
                  Disconnect
                </Button>
              </div>

              {deviceInfo && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                      <Battery className="w-4 h-4" />
                      <span className="text-sm font-medium">Status</span>
                    </div>
                    <p className="text-sm">Connected</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Device Information */}
      {isConnected && (
        <AdbDeviceInfo executeCommand={executeCommand} deviceName={selectedDevice?.name} />
      )}

      {/* Quick Actions */}
      {isConnected && (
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

      {/* Implementation Note */}
      {isConnected && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
              <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
              <div className="text-sm">
                <p className="font-medium text-blue-800 dark:text-blue-200 mb-1">
                  Development Implementation
                </p>
                <p className="text-blue-700 dark:text-blue-300">
                  This is a demonstration of WebUSB device connection. The ADB commands show simulated responses. 
                  For full ADB protocol implementation, additional development is required to handle the complete 
                  ADB handshake, authentication, and command protocol.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Terminal */}
      {isConnected && (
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
    </div>
  );
}