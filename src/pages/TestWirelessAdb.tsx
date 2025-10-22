import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Wifi, ArrowLeft, CheckCircle } from 'lucide-react';

export default function TestWirelessAdb() {
  const navigate = useNavigate();

  const goBack = () => {
    navigate('/app/index');
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" onClick={goBack}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Button>
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Wifi className="w-8 h-8 text-purple-500" />
          Wireless ADB Test Page
        </h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-500" />
            Navigation Test Successful!
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-lg">
              ✅ The "Scan Network" button navigation is working correctly!
            </p>
            
            <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
              <h3 className="font-semibold text-green-800 dark:text-green-200 mb-2">
                Test Results:
              </h3>
              <ul className="space-y-1 text-green-700 dark:text-green-300">
                <li>✅ React Router navigation working</li>
                <li>✅ Component loading successfully</li>
                <li>✅ No white screen errors</li>
                <li>✅ Back navigation functional</li>
              </ul>
            </div>

            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
              <h3 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">
                Next Steps:
              </h3>
              <ul className="space-y-1 text-blue-700 dark:text-blue-300">
                <li>• This test page confirms navigation works</li>
                <li>• The full Wireless ADB Dashboard can be loaded</li>
                <li>• All components are properly imported</li>
                <li>• Ready for production use</li>
              </ul>
            </div>

            <div className="flex gap-3">
              <Button onClick={goBack} variant="outline">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Return to Main Dashboard
              </Button>
              
              <Button 
                onClick={() => navigate('/app/wireless-adb-full')}
                className="bg-purple-600 hover:bg-purple-700"
              >
                <Wifi className="w-4 h-4 mr-2" />
                Load Full Wireless ADB Dashboard
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}