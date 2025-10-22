import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Wifi, 
  Smartphone, 
  Play,
  Pause,
  RotateCcw,
  CheckCircle,
  Clock,
  Zap
} from 'lucide-react';

interface DemoStep {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'running' | 'completed';
  duration: number;
}

export default function WirelessAdbDemo() {
  const [isRunning, setIsRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);

  const demoSteps: DemoStep[] = [
    {
      id: 'scan',
      title: 'Network Scanning',
      description: 'Scanning local network for Android devices with ADB enabled',
      status: 'pending',
      duration: 3000
    },
    {
      id: 'discover',
      title: 'Device Discovery',
      description: 'Found Samsung Galaxy S21 at 192.168.1.100:5555',
      status: 'pending',
      duration: 2000
    },
    {
      id: 'pair',
      title: 'Pairing Request',
      description: 'Sending secure pairing request to device',
      status: 'pending',
      duration: 2500
    },
    {
      id: 'auth',
      title: 'Authentication',
      description: 'Verifying pairing code and establishing secure connection',
      status: 'pending',
      duration: 3000
    },
    {
      id: 'connect',
      title: 'Connection Established',
      description: 'Successfully connected to device via WiFi',
      status: 'pending',
      duration: 1500
    },
    {
      id: 'info',
      title: 'Device Information',
      description: 'Retrieving device status and system information',
      status: 'pending',
      duration: 2000
    }
  ];

  const [steps, setSteps] = useState(demoSteps);

  const runDemo = async () => {
    setIsRunning(true);
    setProgress(0);
    
    // Reset all steps
    setSteps(demoSteps.map(step => ({ ...step, status: 'pending' })));
    
    for (let i = 0; i < demoSteps.length; i++) {
      setCurrentStep(i);
      
      // Update current step to running
      setSteps(prev => prev.map((step, index) => 
        index === i ? { ...step, status: 'running' } : step
      ));
      
      // Simulate step execution
      await new Promise(resolve => setTimeout(resolve, demoSteps[i].duration));
      
      // Update current step to completed
      setSteps(prev => prev.map((step, index) => 
        index === i ? { ...step, status: 'completed' } : step
      ));
      
      // Update progress
      setProgress(((i + 1) / demoSteps.length) * 100);
    }
    
    setIsRunning(false);
  };

  const resetDemo = () => {
    setSteps(demoSteps.map(step => ({ ...step, status: 'pending' })));
    setCurrentStep(0);
    setProgress(0);
    setIsRunning(false);
  };

  const getStepIcon = (status: string) => {
    switch (status) {
      case 'running': return <Zap className="w-4 h-4 text-blue-500 animate-pulse" />;
      case 'completed': return <CheckCircle className="w-4 h-4 text-green-500" />;
      default: return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wifi className="w-5 h-5" />
          Wireless ADB Connection Demo
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Demo Controls */}
        <div className="flex items-center gap-3">
          <Button 
            onClick={runDemo} 
            disabled={isRunning}
            className="flex items-center gap-2"
          >
            <Play className="w-4 h-4" />
            {isRunning ? 'Running Demo...' : 'Start Demo'}
          </Button>
          
          <Button 
            onClick={resetDemo} 
            variant="outline"
            disabled={isRunning}
            className="flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </Button>
          
          <Badge variant={isRunning ? "default" : "secondary"}>
            {isRunning ? 'In Progress' : 'Ready'}
          </Badge>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span>Demo Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Demo Steps */}
        <div className="space-y-3">
          {steps.map((step, index) => (
            <div 
              key={step.id}
              className={`p-4 border rounded-lg transition-all ${
                step.status === 'running' ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' :
                step.status === 'completed' ? 'border-green-500 bg-green-50 dark:bg-green-900/20' :
                'border-gray-200 dark:border-gray-700'
              }`}
            >
              <div className="flex items-start gap-3">
                {getStepIcon(step.status)}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium">{step.title}</span>
                    {step.status === 'running' && (
                      <Badge variant="outline" className="text-xs">
                        Running
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Demo Results */}
        {progress === 100 && !isRunning && (
          <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
            <div className="flex items-center gap-3">
              <Smartphone className="w-5 h-5 text-green-600 dark:text-green-400" />
              <div>
                <p className="font-medium text-green-800 dark:text-green-200">
                  Demo Completed Successfully!
                </p>
                <p className="text-green-700 dark:text-green-300 text-sm">
                  Wireless ADB connection established. Device is ready for remote management.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Info Note */}
        <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
          <p className="text-blue-700 dark:text-blue-300 text-sm">
            <strong>Note:</strong> This is a demonstration of the wireless ADB connection process. 
            In actual use, you would need a real Android device with wireless debugging enabled 
            on the same network.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}