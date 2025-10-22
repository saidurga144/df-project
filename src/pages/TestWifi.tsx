import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Wifi } from 'lucide-react';

export default function TestWifi() {
  return (
    <div className="container mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wifi className="w-5 h-5" />
            WiFi Test Page
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p>This is a simple test page to verify the WiFi integration is working.</p>
          <Button className="mt-4">Test Button</Button>
        </CardContent>
      </Card>
    </div>
  );
}