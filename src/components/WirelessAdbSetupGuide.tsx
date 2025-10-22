import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Wifi, 
  Smartphone, 
  Shield, 
  Settings, 
  Terminal,
  CheckCircle,
  AlertTriangle,
  Info
} from 'lucide-react';

export default function WirelessAdbSetupGuide() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="w-5 h-5" />
            Wireless ADB Setup Guide
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Android Device Setup */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Smartphone className="w-4 h-4" />
              1. Android Device Setup
            </h3>
            <div className="space-y-3 ml-6">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                <div>
                  <p className="font-medium">Enable Developer Options</p>
                  <p className="text-sm text-muted-foreground">
                    Go to Settings → About Phone → Tap "Build Number" 7 times
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                <div>
                  <p className="font-medium">Enable USB Debugging</p>
                  <p className="text-sm text-muted-foreground">
                    Settings → Developer Options → USB Debugging (ON)
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                <div>
                  <p className="font-medium">Enable Wireless ADB</p>
                  <p className="text-sm text-muted-foreground">
                    Settings → Developer Options → Wireless Debugging (ON)
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-4 h-4 text-yellow-500 mt-0.5" />
                <div>
                  <p className="font-medium">Connect to Same Network</p>
                  <p className="text-sm text-muted-foreground">
                    Ensure your device and computer are on the same WiFi network
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Security Setup */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Shield className="w-4 h-4" />
              2. Security Configuration
            </h3>
            <div className="space-y-3 ml-6">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                <div>
                  <p className="font-medium">Pairing Authentication</p>
                  <p className="text-sm text-muted-foreground">
                    Each device requires one-time pairing with verification code
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                <div>
                  <p className="font-medium">Encrypted Communication</p>
                  <p className="text-sm text-muted-foreground">
                    All data is encrypted using device-specific keys
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                <div>
                  <p className="font-medium">Consent-Based Access</p>
                  <p className="text-sm text-muted-foreground">
                    User must approve each connection attempt on device
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Network Requirements */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Wifi className="w-4 h-4" />
              3. Network Requirements
            </h3>
            <div className="space-y-3 ml-6">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                <div>
                  <p className="font-medium">Same WiFi Network</p>
                  <p className="text-sm text-muted-foreground">
                    Both device and computer must be on the same local network
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-4 h-4 text-yellow-500 mt-0.5" />
                <div>
                  <p className="font-medium">Firewall Configuration</p>
                  <p className="text-sm text-muted-foreground">
                    May need to allow ADB ports (5555-5585) through firewall
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <Info className="w-4 h-4 text-blue-500 mt-0.5" />
                <div>
                  <p className="font-medium">Port Range</p>
                  <p className="text-sm text-muted-foreground">
                    ADB typically uses ports 5555-5585 for wireless connections
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Available Features */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Terminal className="w-4 h-4" />
              4. Available Features
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 ml-6">
              <div className="p-3 border rounded-lg">
                <p className="font-medium text-sm">Device Information</p>
                <p className="text-xs text-muted-foreground">Model, OS version, battery status</p>
              </div>
              
              <div className="p-3 border rounded-lg">
                <p className="font-medium text-sm">Shell Commands</p>
                <p className="text-xs text-muted-foreground">Execute ADB commands remotely</p>
              </div>
              
              <div className="p-3 border rounded-lg">
                <p className="font-medium text-sm">APK Installation</p>
                <p className="text-xs text-muted-foreground">Install applications remotely</p>
              </div>
              
              <div className="p-3 border rounded-lg">
                <p className="font-medium text-sm">System Monitoring</p>
                <p className="text-xs text-muted-foreground">CPU, memory, storage usage</p>
              </div>
            </div>
          </div>

          {/* Security Notice */}
          <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
              <div>
                <p className="font-medium text-yellow-800 dark:text-yellow-200 mb-1">
                  Security Notice
                </p>
                <p className="text-yellow-700 dark:text-yellow-300 text-sm">
                  This implementation respects all Android security mechanisms. It does not bypass 
                  device locks, root requirements, or user permissions. All connections require 
                  explicit user consent on the target device.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}