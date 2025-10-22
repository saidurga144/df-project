import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Shield, 
  Lock, 
  Unlock, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  FileText,
  Eye,
  EyeOff,
  Smartphone,
  Scale
} from 'lucide-react';
import PinUnlockService, { PinUnlockRequest, UnlockProcedure, UnlockStep } from '@/services/pinUnlockService';

interface PinUnlockWorkflowProps {
  deviceId?: string;
  deviceModel?: string;
  onUnlockComplete?: (success: boolean, requestId: string) => void;
}

const PinUnlockWorkflow: React.FC<PinUnlockWorkflowProps> = ({
  deviceId = '',
  deviceModel = '',
  onUnlockComplete
}) => {
  const [currentStep, setCurrentStep] = useState<'authorization' | 'pin-entry' | 'procedure' | 'complete'>('authorization');
  const [pinUnlockService] = useState(() => PinUnlockService.getInstance());
  
  // Authorization step state
  const [operatorId, setOperatorId] = useState('');
  const [authorityReference, setAuthorityReference] = useState('');
  const [pinSource, setPinSource] = useState<'owner' | 'warrant' | 'legal_authority'>('warrant');
  const [legalConfirmation, setLegalConfirmation] = useState(false);
  
  // PIN entry step state
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [pinMismatch, setPinMismatch] = useState(false);
  
  // Procedure step state
  const [currentRequest, setCurrentRequest] = useState<PinUnlockRequest | null>(null);
  const [procedure, setProcedure] = useState<UnlockProcedure | null>(null);
  const [procedureSteps, setProcedureSteps] = useState<UnlockStep[]>([]);
  const [currentProcedureStep, setCurrentProcedureStep] = useState(0);
  const [stepNotes, setStepNotes] = useState('');
  
  // General state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (deviceModel) {
      // Determine device type and manufacturer from model
      const deviceType = deviceModel.toLowerCase().includes('iphone') || deviceModel.toLowerCase().includes('ipad') ? 'iOS' : 'Android';
      const manufacturer = deviceModel.toLowerCase().includes('samsung') ? 'Samsung' : 
                          deviceModel.toLowerCase().includes('iphone') || deviceModel.toLowerCase().includes('ipad') ? 'Apple' : 'Samsung';
      
      const unlockProcedure = pinUnlockService.getUnlockProcedure(deviceType, manufacturer);
      if (unlockProcedure) {
        setProcedure(unlockProcedure);
        setProcedureSteps([...unlockProcedure.steps]);
      }
    }
  }, [deviceModel, pinUnlockService]);

  const handleAuthorizationSubmit = () => {
    if (!operatorId || !authorityReference || !legalConfirmation) {
      setError('All authorization fields are required');
      return;
    }
    
    setError('');
    setCurrentStep('pin-entry');
  };

  const handlePinSubmit = async () => {
    if (!pin || pin !== confirmPin) {
      setPinMismatch(true);
      setError('PIN and confirmation must match');
      return;
    }

    if (pin.length < 4) {
      setError('PIN must be at least 4 digits');
      return;
    }

    setLoading(true);
    setError('');
    setPinMismatch(false);

    try {
      const requestId = await pinUnlockService.createUnlockRequest(
        deviceId,
        deviceModel,
        operatorId,
        authorityReference,
        pinSource,
        pin
      );

      const request = pinUnlockService.getUnlockRequest(requestId);
      setCurrentRequest(request);
      
      // Clear PIN from component state immediately
      setPin('');
      setConfirmPin('');
      
      setCurrentStep('procedure');
    } catch (err) {
      setError('Failed to create unlock request');
    } finally {
      setLoading(false);
    }
  };

  const handleStepComplete = (stepIndex: number, completed: boolean) => {
    if (!currentRequest) return;

    const updatedSteps = [...procedureSteps];
    updatedSteps[stepIndex].completed = completed;
    updatedSteps[stepIndex].completedBy = completed ? operatorId : undefined;
    updatedSteps[stepIndex].completedAt = completed ? new Date().toISOString() : undefined;
    updatedSteps[stepIndex].notes = stepNotes;

    setProcedureSteps(updatedSteps);
    
    pinUnlockService.updateProcedureStep(
      currentRequest.id,
      stepIndex + 1,
      completed,
      operatorId,
      stepNotes
    );

    setStepNotes('');

    // Check if all required steps are completed
    const allRequiredCompleted = updatedSteps
      .filter(step => step.required)
      .every(step => step.completed);

    if (allRequiredCompleted) {
      pinUnlockService.markPinUsed(currentRequest.id, operatorId);
      setCurrentStep('complete');
      onUnlockComplete?.(true, currentRequest.id);
    }
  };

  const getStepIcon = (step: UnlockStep) => {
    if (step.completed) return <CheckCircle className="h-5 w-5 text-green-600" />;
    if (step.type === 'verification') return <Shield className="h-5 w-5 text-blue-600" />;
    if (step.type === 'documentation') return <FileText className="h-5 w-5 text-purple-600" />;
    return <Smartphone className="h-5 w-5 text-gray-600" />;
  };

  const renderAuthorizationStep = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Scale className="h-6 w-6 text-blue-600" />
          <span>Legal Authorization Verification</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            This system is for lawful device unlocking only. Ensure you have proper legal authorization 
            before proceeding. All actions are logged and audited.
          </AlertDescription>
        </Alert>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="operatorId">Operator ID *</Label>
            <Input
              id="operatorId"
              value={operatorId}
              onChange={(e) => setOperatorId(e.target.value)}
              placeholder="Enter your operator ID"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="authorityReference">Legal Authority Reference *</Label>
            <Input
              id="authorityReference"
              value={authorityReference}
              onChange={(e) => setAuthorityReference(e.target.value)}
              placeholder="Warrant/Court Order #"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>PIN Source *</Label>
          <Select value={pinSource} onValueChange={(value: any) => setPinSource(value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="warrant">Court Warrant/Order</SelectItem>
              <SelectItem value="owner">Device Owner Provided</SelectItem>
              <SelectItem value="legal_authority">Legal Authority</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center space-x-2">
          <Checkbox
            id="legalConfirmation"
            checked={legalConfirmation}
            onCheckedChange={(checked) => setLegalConfirmation(checked as boolean)}
          />
          <Label htmlFor="legalConfirmation" className="text-sm">
            I confirm that I have proper legal authorization to unlock this device and that 
            the PIN was obtained through lawful means. *
          </Label>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Button 
          onClick={handleAuthorizationSubmit}
          className="w-full"
          disabled={!operatorId || !authorityReference || !legalConfirmation}
        >
          Proceed to PIN Entry
        </Button>
      </CardContent>
    </Card>
  );

  const renderPinEntryStep = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Lock className="h-6 w-6 text-orange-600" />
          <span>Secure PIN Entry</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <Alert>
          <Shield className="h-4 w-4" />
          <AlertDescription>
            PIN will be encrypted and stored temporarily (30 min TTL). It will be automatically 
            purged after use or expiration. Never share or store PINs outside this system.
          </AlertDescription>
        </Alert>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="pin">Device PIN *</Label>
            <div className="relative">
              <Input
                id="pin"
                type={showPin ? "text" : "password"}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Enter device PIN"
                className={pinMismatch ? "border-red-500" : ""}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-2 top-1/2 transform -translate-y-1/2"
                onClick={() => setShowPin(!showPin)}
              >
                {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPin">Confirm PIN *</Label>
            <Input
              id="confirmPin"
              type={showPin ? "text" : "password"}
              value={confirmPin}
              onChange={(e) => setConfirmPin(e.target.value)}
              placeholder="Confirm device PIN"
              className={pinMismatch ? "border-red-500" : ""}
            />
          </div>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="flex space-x-3">
          <Button 
            variant="outline" 
            onClick={() => setCurrentStep('authorization')}
            disabled={loading}
          >
            Back
          </Button>
          <Button 
            onClick={handlePinSubmit}
            disabled={loading || !pin || !confirmPin}
            className="flex-1"
          >
            {loading ? 'Creating Request...' : 'Create Unlock Request'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  const renderProcedureStep = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Unlock className="h-6 w-6 text-green-600" />
            <span>Device Unlock Procedure</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {procedure && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">Device Type:</span> {procedure.deviceType}
                </div>
                <div>
                  <span className="font-medium">Manufacturer:</span> {procedure.manufacturer}
                </div>
                <div>
                  <span className="font-medium">Estimated Time:</span> {procedure.estimatedTime}
                </div>
                <div>
                  <span className="font-medium">Vendor Assistance:</span> 
                  <Badge variant={procedure.requiresVendorAssistance ? "destructive" : "default"} className="ml-2">
                    {procedure.requiresVendorAssistance ? "Required" : "Not Required"}
                  </Badge>
                </div>
              </div>

              {procedure.securityNotes.length > 0 && (
                <Alert>
                  <Shield className="h-4 w-4" />
                  <AlertDescription>
                    <div className="font-medium mb-2">Security Notes:</div>
                    <ul className="list-disc list-inside space-y-1">
                      {procedure.securityNotes.map((note, index) => (
                        <li key={index} className="text-sm">{note}</li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Unlock Steps</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {procedureSteps.map((step, index) => (
              <div key={index} className="border rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  {getStepIcon(step)}
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">
                        Step {step.stepNumber}: {step.title}
                        {step.required && <span className="text-red-500 ml-1">*</span>}
                      </h4>
                      <Badge variant={step.completed ? "default" : "secondary"}>
                        {step.completed ? "Completed" : "Pending"}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{step.description}</p>
                    
                    {step.completed && step.completedBy && (
                      <div className="text-xs text-gray-500 mb-2">
                        Completed by {step.completedBy} at {new Date(step.completedAt!).toLocaleString()}
                        {step.notes && <div className="mt-1">Notes: {step.notes}</div>}
                      </div>
                    )}

                    {!step.completed && (
                      <div className="space-y-3">
                        <Textarea
                          placeholder="Add notes for this step (optional)"
                          value={stepNotes}
                          onChange={(e) => setStepNotes(e.target.value)}
                          className="text-sm"
                        />
                        <Button
                          size="sm"
                          onClick={() => handleStepComplete(index, true)}
                        >
                          Mark as Completed
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {currentRequest && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock className="h-5 w-5" />
              <span>Request Status</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium">Request ID:</span> {currentRequest.id}
              </div>
              <div>
                <span className="font-medium">Status:</span> 
                <Badge className="ml-2">{currentRequest.status}</Badge>
              </div>
              <div>
                <span className="font-medium">Expires:</span> {new Date(currentRequest.expiresAt).toLocaleString()}
              </div>
              <div>
                <span className="font-medium">PIN Source:</span> {currentRequest.pinSource}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );

  const renderCompleteStep = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <CheckCircle className="h-6 w-6 text-green-600" />
          <span>Unlock Procedure Complete</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>
            The unlock procedure has been completed successfully. The PIN has been purged from the system.
            All actions have been logged for audit purposes.
          </AlertDescription>
        </Alert>

        {currentRequest && (
          <div className="space-y-2">
            <div className="text-sm">
              <span className="font-medium">Request ID:</span> {currentRequest.id}
            </div>
            <div className="text-sm">
              <span className="font-medium">Completed by:</span> {operatorId}
            </div>
            <div className="text-sm">
              <span className="font-medium">Authority Reference:</span> {authorityReference}
            </div>
          </div>
        )}

        <Button 
          onClick={() => {
            setCurrentStep('authorization');
            setCurrentRequest(null);
            setProcedureSteps(procedure?.steps ? [...procedure.steps] : []);
          }}
          className="w-full"
        >
          Start New Unlock Request
        </Button>
      </CardContent>
    </Card>
  );

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2">Lawful PIN-Based Device Unlock</h1>
        <p className="text-gray-600">
          Secure, auditable workflow for authorized device unlocking procedures
        </p>
      </div>

      {currentStep === 'authorization' && renderAuthorizationStep()}
      {currentStep === 'pin-entry' && renderPinEntryStep()}
      {currentStep === 'procedure' && renderProcedureStep()}
      {currentStep === 'complete' && renderCompleteStep()}
    </div>
  );
};

export default PinUnlockWorkflow;