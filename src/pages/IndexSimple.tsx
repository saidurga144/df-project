import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Smartphone, 
  Shield, 
  Wifi,
  CheckCircle,
  Search,
  ArrowRight
} from 'lucide-react';

export default function IndexSimple() {
  const navigate = useNavigate();

  const handleScanNetwork = () => {
    navigate('/app/wireless-adb');
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold">Mobile Device Forensics</h1>
        <p className="text-xl text-muted-foreground">
          Professional Android device analysis and management platform
        </p>
        <Badge variant="default" className="text-sm">
          ✅ Application Running Successfully
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-blue-500" />
              Security Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Comprehensive malware detection and security assessment tools.
            </p>
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => window.location.href = '/app/analysis'}
            >
              Start Analysis
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-green-500" />
              Professional ADB
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Full ADB server integration with real device communication.
            </p>
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => window.location.href = '/app/adb-pro'}
            >
              Open ADB Dashboard
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wifi className="w-5 h-5 text-purple-500" />
              Wireless ADB
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Discover and connect to Android devices wirelessly. Scan your network for ADB-enabled devices.
            </p>
            <Button 
              variant="outline" 
              className="w-full group hover:bg-purple-50 hover:border-purple-300 transition-colors"
              onClick={handleScanNetwork}
            >
              <Search className="w-4 h-4 mr-2" />
              Scan Network
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </CardContent>
        </Card>



        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-teal-500" />
              Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm">React App</span>
                <Badge variant="default">✅ Running</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">UI Components</span>
                <Badge variant="default">✅ Loaded</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Navigation</span>
                <Badge variant="default">✅ Active</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="text-center space-y-4">
        <h2 className="text-2xl font-semibold">Application Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
          <div className="p-4 bg-muted rounded-lg">
            <h3 className="font-semibold mb-2">🔌 USB & Wireless ADB</h3>
            <p className="text-sm text-muted-foreground">
              Connect to Android devices via USB or WiFi with secure pairing and authentication.
            </p>
          </div>
          <div className="p-4 bg-muted rounded-lg">
            <h3 className="font-semibold mb-2">🔍 Malware Analysis</h3>
            <p className="text-sm text-muted-foreground">
              Client-side file analysis with hash generation and security assessment.
            </p>
          </div>
          <div className="p-4 bg-muted rounded-lg">
            <h3 className="font-semibold mb-2">📱 Device Management</h3>
            <p className="text-sm text-muted-foreground">
              Remote shell commands, APK installation, and system monitoring.
            </p>
          </div>
          <div className="p-4 bg-muted rounded-lg">
            <h3 className="font-semibold mb-2">🔒 Security First</h3>
            <p className="text-sm text-muted-foreground">
              All connections are encrypted and require user consent on target devices.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}