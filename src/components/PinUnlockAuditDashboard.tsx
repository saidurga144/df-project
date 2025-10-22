import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { 
  FileText, 
  Eye, 
  Search, 
  Download, 
  Shield, 
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Pause
} from 'lucide-react';
import PinUnlockService, { PinUnlockRequest, AuditEntry } from '@/services/pinUnlockService';

interface PinUnlockAuditDashboardProps {
  operatorId: string;
}

const PinUnlockAuditDashboard: React.FC<PinUnlockAuditDashboardProps> = ({ operatorId }) => {
  const [pinUnlockService] = useState(() => PinUnlockService.getInstance());
  const [requests, setRequests] = useState<PinUnlockRequest[]>([]);
  const [filteredRequests, setFilteredRequests] = useState<PinUnlockRequest[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedRequest, setSelectedRequest] = useState<PinUnlockRequest | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRequests();
    const interval = setInterval(loadRequests, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    filterRequests();
  }, [requests, searchTerm, statusFilter]);

  const loadRequests = () => {
    try {
      const allRequests = pinUnlockService.getAllRequests(operatorId);
      setRequests(allRequests);
      setLoading(false);
    } catch (error) {
      console.error('Failed to load requests:', error);
      setLoading(false);
    }
  };

  const filterRequests = () => {
    let filtered = requests;

    if (searchTerm) {
      filtered = filtered.filter(request => 
        request.deviceId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.deviceModel.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.operatorId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.authorityReference.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(request => request.status === statusFilter);
    }

    setFilteredRequests(filtered);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Pause className="h-4 w-4 text-yellow-600" />;
      case 'used':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'expired':
        return <Clock className="h-4 w-4 text-red-600" />;
      case 'cancelled':
        return <XCircle className="h-4 w-4 text-gray-600" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'used':
        return 'bg-green-100 text-green-800';
      case 'expired':
        return 'bg-red-100 text-red-800';
      case 'cancelled':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const exportAuditLog = (request: PinUnlockRequest) => {
    const auditData = {
      requestId: request.id,
      deviceId: request.deviceId,
      deviceModel: request.deviceModel,
      operatorId: request.operatorId,
      authorityReference: request.authorityReference,
      pinSource: request.pinSource,
      timestamp: request.timestamp,
      expiresAt: request.expiresAt,
      status: request.status,
      auditTrail: request.auditTrail
    };

    const blob = new Blob([JSON.stringify(auditData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pin-unlock-audit-${request.id}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const cancelRequest = (requestId: string) => {
    const reason = prompt('Enter cancellation reason:');
    if (reason) {
      pinUnlockService.cancelRequest(requestId, operatorId, reason);
      loadRequests();
    }
  };

  const renderAuditTrail = (auditTrail: AuditEntry[]) => (
    <div className="space-y-3">
      <h4 className="font-medium">Audit Trail</h4>
      <div className="max-h-96 overflow-y-auto">
        {auditTrail.map((entry, index) => (
          <div key={entry.id} className="border-l-2 border-gray-200 pl-4 pb-3">
            <div className="flex items-center justify-between mb-1">
              <span className="font-medium text-sm">{entry.action}</span>
              <span className="text-xs text-gray-500">
                {new Date(entry.timestamp).toLocaleString()}
              </span>
            </div>
            <p className="text-sm text-gray-600 mb-1">{entry.details}</p>
            <div className="text-xs text-gray-500">
              Operator: {entry.operatorId}
              {entry.ipAddress && ` | IP: ${entry.ipAddress}`}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Clock className="h-8 w-8 animate-spin mx-auto mb-2" />
          <p>Loading audit data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">PIN Unlock Audit Dashboard</h2>
          <p className="text-gray-600">Monitor and audit all PIN unlock requests</p>
        </div>
        <Button onClick={loadRequests} variant="outline">
          <Search className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Search className="h-5 w-5" />
            <span>Filters</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="search">Search</Label>
              <Input
                id="search"
                placeholder="Search by device ID, model, operator, or authority reference"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status Filter</Label>
              <select
                id="status"
                className="w-full p-2 border rounded-md"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="used">Used</option>
                <option value="expired">Expired</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Requests</p>
                <p className="text-2xl font-bold">{requests.length}</p>
              </div>
              <FileText className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {requests.filter(r => r.status === 'pending').length}
                </p>
              </div>
              <Pause className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-green-600">
                  {requests.filter(r => r.status === 'used').length}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Expired</p>
                <p className="text-2xl font-bold text-red-600">
                  {requests.filter(r => r.status === 'expired').length}
                </p>
              </div>
              <Clock className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Requests Table */}
      <Card>
        <CardHeader>
          <CardTitle>Unlock Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Request ID</TableHead>
                <TableHead>Device</TableHead>
                <TableHead>Operator</TableHead>
                <TableHead>Authority Ref</TableHead>
                <TableHead>PIN Source</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRequests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell className="font-mono text-xs">
                    {request.id.substring(0, 8)}...
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{request.deviceId}</div>
                      <div className="text-sm text-gray-500">{request.deviceModel}</div>
                    </div>
                  </TableCell>
                  <TableCell>{request.operatorId}</TableCell>
                  <TableCell>{request.authorityReference}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{request.pinSource}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(request.status)}
                      <Badge className={getStatusColor(request.status)}>
                        {request.status}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">
                    {new Date(request.timestamp).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => setSelectedRequest(request)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Request Details</DialogTitle>
                          </DialogHeader>
                          {selectedRequest && (
                            <div className="space-y-4">
                              <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                  <span className="font-medium">Request ID:</span>
                                  <p className="font-mono">{selectedRequest.id}</p>
                                </div>
                                <div>
                                  <span className="font-medium">Status:</span>
                                  <Badge className={`ml-2 ${getStatusColor(selectedRequest.status)}`}>
                                    {selectedRequest.status}
                                  </Badge>
                                </div>
                                <div>
                                  <span className="font-medium">Device ID:</span>
                                  <p>{selectedRequest.deviceId}</p>
                                </div>
                                <div>
                                  <span className="font-medium">Device Model:</span>
                                  <p>{selectedRequest.deviceModel}</p>
                                </div>
                                <div>
                                  <span className="font-medium">Operator:</span>
                                  <p>{selectedRequest.operatorId}</p>
                                </div>
                                <div>
                                  <span className="font-medium">Authority Reference:</span>
                                  <p>{selectedRequest.authorityReference}</p>
                                </div>
                                <div>
                                  <span className="font-medium">PIN Source:</span>
                                  <p>{selectedRequest.pinSource}</p>
                                </div>
                                <div>
                                  <span className="font-medium">Created:</span>
                                  <p>{new Date(selectedRequest.timestamp).toLocaleString()}</p>
                                </div>
                                <div>
                                  <span className="font-medium">Expires:</span>
                                  <p>{new Date(selectedRequest.expiresAt).toLocaleString()}</p>
                                </div>
                                <div>
                                  <span className="font-medium">PIN Status:</span>
                                  <p>{selectedRequest.encryptedPin === '[PURGED]' ? 'Purged' : 'Encrypted'}</p>
                                </div>
                              </div>
                              {renderAuditTrail(selectedRequest.auditTrail)}
                            </div>
                          )}
                        </DialogContent>
                      </Dialog>
                      
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => exportAuditLog(request)}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                      
                      {request.status === 'pending' && (
                        <Button 
                          size="sm" 
                          variant="destructive"
                          onClick={() => cancelRequest(request.id)}
                        >
                          Cancel
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          
          {filteredRequests.length === 0 && (
            <div className="text-center py-8">
              <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No unlock requests found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PinUnlockAuditDashboard;