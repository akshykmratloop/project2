import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Shield, FileText, Trash2, Download, UserX, Clock, AlertTriangle, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Bot {
  id: number;
  name: string;
}

interface GdprRequest {
  id: number;
  botId: number;
  requestType: string;
  email: string;
  status: string;
  requestedBy: string;
  requestedAt: string;
  processedAt?: string;
  notes?: string;
}

export default function GdprToolsManager() {
  const { toast } = useToast();
  const [selectedBotId, setSelectedBotId] = useState<number | null>(null);
  const [isConsentEnabled, setIsConsentEnabled] = useState(true);
  const [consentMessage, setConsentMessage] = useState('By chatting with us, you agree to our Privacy Policy and Terms of Service.');
  const [dataRetentionDays, setDataRetentionDays] = useState('365');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [requestEmail, setRequestEmail] = useState('');
  const [requestType, setRequestType] = useState<'access' | 'deletion' | 'export'>('access');

  const { data: bots } = useQuery<Bot[]>({
    queryKey: ['/api/bots'],
  });

  const { data: gdprRequests, isLoading } = useQuery<GdprRequest[]>({
    queryKey: ['/api/bots', selectedBotId, 'gdpr-requests'],
    enabled: !!selectedBotId,
  });

  const createRequestMutation = useMutation({
    mutationFn: async (data: { requestType: string; email: string }) => {
      return apiRequest('POST', `/api/bots/${selectedBotId}/gdpr-requests`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'gdpr-requests'] });
      toast({ title: 'Data request submitted successfully' });
      setIsDialogOpen(false);
      setRequestEmail('');
    },
    onError: () => {
      toast({ title: 'Failed to submit request', variant: 'destructive' });
    },
  });

  const processRequestMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest('PATCH', `/api/gdpr-requests/${id}`, { status: 'completed' });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'gdpr-requests'] });
      toast({ title: 'Request processed successfully' });
    },
  });

  const handleSubmitRequest = () => {
    if (!requestEmail.includes('@')) {
      toast({ title: 'Please enter a valid email', variant: 'destructive' });
      return;
    }
    createRequestMutation.mutate({ requestType, email: requestEmail });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-700"><Check className="w-3 h-3 mr-1" />Completed</Badge>;
      case 'processing':
        return <Badge className="bg-blue-100 text-blue-700"><Clock className="w-3 h-3 mr-1" />Processing</Badge>;
      default:
        return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'deletion':
        return <Trash2 className="w-4 h-4 text-red-500" />;
      case 'export':
        return <Download className="w-4 h-4 text-blue-500" />;
      default:
        return <FileText className="w-4 h-4 text-green-500" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Select
          value={selectedBotId?.toString() || ''}
          onValueChange={(v) => setSelectedBotId(parseInt(v))}
        >
          <SelectTrigger className="w-64" data-testid="select-bot-gdpr">
            <SelectValue placeholder="Select a bot" />
          </SelectTrigger>
          <SelectContent>
            {bots?.map((bot) => (
              <SelectItem key={bot.id} value={bot.id.toString()}>{bot.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {!selectedBotId ? (
        <p className="text-muted-foreground">Select a bot to manage GDPR settings</p>
      ) : (
        <Tabs defaultValue="settings">
          <TabsList>
            <TabsTrigger value="settings" data-testid="tab-gdpr-settings">
              <Shield className="w-4 h-4 mr-2" />
              Privacy Settings
            </TabsTrigger>
            <TabsTrigger value="requests" data-testid="tab-gdpr-requests">
              <FileText className="w-4 h-4 mr-2" />
              Data Requests
            </TabsTrigger>
          </TabsList>

          <TabsContent value="settings" className="mt-6 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Consent Collection</CardTitle>
                <CardDescription>Collect user consent before processing data</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Enable Consent Prompt</Label>
                    <p className="text-sm text-muted-foreground">
                      Show consent message to new users
                    </p>
                  </div>
                  <Switch 
                    checked={isConsentEnabled} 
                    onCheckedChange={setIsConsentEnabled}
                    data-testid="switch-consent-enabled"
                  />
                </div>
                {isConsentEnabled && (
                  <div>
                    <Label>Consent Message</Label>
                    <Textarea
                      value={consentMessage}
                      onChange={(e) => setConsentMessage(e.target.value)}
                      placeholder="Your consent message..."
                      rows={3}
                      data-testid="textarea-consent-message"
                    />
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Data Retention</CardTitle>
                <CardDescription>Configure how long user data is stored</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <Label>Retention Period</Label>
                    <Select value={dataRetentionDays} onValueChange={setDataRetentionDays}>
                      <SelectTrigger data-testid="select-retention-days">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="30">30 days</SelectItem>
                        <SelectItem value="90">90 days</SelectItem>
                        <SelectItem value="180">6 months</SelectItem>
                        <SelectItem value="365">1 year</SelectItem>
                        <SelectItem value="730">2 years</SelectItem>
                        <SelectItem value="0">Never delete</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="pt-6">
                    <Badge variant="outline">
                      {dataRetentionDays === '0' ? 'Indefinite' : `${dataRetentionDays} days`}
                    </Badge>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  User data will be automatically deleted after the retention period expires.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-3">
                <Button variant="outline" data-testid="button-export-all-data">
                  <Download className="w-4 h-4 mr-2" />
                  Export All Data
                </Button>
                <Button variant="outline" data-testid="button-anonymize-data">
                  <UserX className="w-4 h-4 mr-2" />
                  Anonymize Old Data
                </Button>
                <Button variant="destructive" data-testid="button-delete-all-data">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete All Data
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="requests" className="mt-6 space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">Data Subject Requests</h3>
              <Button onClick={() => setIsDialogOpen(true)} data-testid="button-new-request">
                New Request
              </Button>
            </div>

            <div className="space-y-4">
              {isLoading ? (
                <p className="text-muted-foreground">Loading requests...</p>
              ) : gdprRequests && gdprRequests.length > 0 ? (
                gdprRequests.map((request) => (
                  <Card key={request.id} data-testid={`card-request-${request.id}`}>
                    <CardContent className="py-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          {getTypeIcon(request.requestType)}
                          <div>
                            <p className="font-medium">{request.email}</p>
                            <p className="text-sm text-muted-foreground">
                              {request.requestType.charAt(0).toUpperCase() + request.requestType.slice(1)} Request 
                              - Submitted {new Date(request.requestedAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {getStatusBadge(request.status)}
                          {request.status === 'pending' && (
                            <Button 
                              size="sm" 
                              onClick={() => processRequestMutation.mutate(request.id)}
                              data-testid={`button-process-${request.id}`}
                            >
                              Process
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <p className="text-muted-foreground">No data requests yet. Create one using the button above.</p>
              )}
            </div>
          </TabsContent>
        </Tabs>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Data Request</DialogTitle>
            <DialogDescription>
              Submit a request on behalf of a user to access, export, or delete their data.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Request Type</Label>
              <Select value={requestType} onValueChange={(v) => setRequestType(v as typeof requestType)}>
                <SelectTrigger data-testid="select-request-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="access">Data Access (View)</SelectItem>
                  <SelectItem value="export">Data Export (Download)</SelectItem>
                  <SelectItem value="deletion">Data Deletion (Right to be Forgotten)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>User Email</Label>
              <Input
                value={requestEmail}
                onChange={(e) => setRequestEmail(e.target.value)}
                placeholder="user@example.com"
                type="email"
                data-testid="input-request-email"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmitRequest} data-testid="button-submit-request">
              Submit Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
