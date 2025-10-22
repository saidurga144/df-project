import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Wifi, CheckCircle } from 'lucide-react';

interface SimpleWifiAuthProps {
  onAuthenticated: (token: string) => void;
}

export const SimpleWifiAuth: React.FC<SimpleWifiAuthProps> = ({ onAuthenticated }) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleDemoAuth = async () => {
    setIsLoading(true);
    
    // Simulate authentication delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Generate a simple demo token
    const demoToken = 'demo-token-' + Date.now();
    
    setIsLoading(false);
    onAuthenticated(demoToken);
  };

  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-full">
              <Wifi className="h-8 w-8 text-blue-600" />
            </div>
          </div>
          <CardTitle className="text-2xl">WiFi Context Access</CardTitle>
          <CardDescription>
            Access network monitoring and ADB device discovery
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            onClick={handleDemoAuth}
            disabled={isLoading}
            className="w-full"
          >
            {isLoading ? (
              <>
                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Connecting...
              </>
            ) : (
              <>
                <CheckCircle className="mr-2 h-4 w-4" />
                Access WiFi Dashboard
              </>
            )}
          </Button>
          
          <div className="text-center text-sm text-muted-foreground">
            <p>Demo access for testing WiFi monitoring features</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};