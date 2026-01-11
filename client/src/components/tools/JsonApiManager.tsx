import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Plus, Code2, Trash2, Edit, Play } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface JsonApiConfig {
  id: number;
  botId: number;
  name: string;
  url: string;
  method: string;
  headers?: Record<string, string>;
  bodyTemplate?: string;
  responseMapping?: Record<string, string>;
  createdAt: string;
  lastCallAt?: string;
  lastResponse?: Record<string, unknown>;
}

interface Bot {
  id: number;
  name: string;
}

export default function JsonApiManager() {
  const { toast } = useToast();
  const [selectedBotId, setSelectedBotId] = useState<number | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingConfig, setEditingConfig] = useState<JsonApiConfig | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    url: '',
    method: 'GET',
    headers: '',
    bodyTemplate: '',
  });
  const [testResult, setTestResult] = useState<string | null>(null);

  const { data: bots } = useQuery<Bot[]>({
    queryKey: ['/api/bots'],
  });

  const { data: configs, isLoading } = useQuery<JsonApiConfig[]>({
    queryKey: ['/api/bots', selectedBotId, 'json-api'],
    enabled: !!selectedBotId,
  });

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      return apiRequest('POST', `/api/bots/${selectedBotId}/json-api`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'json-api'] });
      resetForm();
      toast({ title: 'JSON API config created successfully' });
    },
    onError: () => {
      toast({ title: 'Failed to create config', variant: 'destructive' });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Record<string, unknown> }) => {
      return apiRequest('PATCH', `/api/json-api/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'json-api'] });
      resetForm();
      toast({ title: 'Config updated successfully' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest('DELETE', `/api/json-api/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'json-api'] });
      toast({ title: 'Config deleted successfully' });
    },
  });

  const resetForm = () => {
    setIsDialogOpen(false);
    setEditingConfig(null);
    setFormData({
      name: '',
      url: '',
      method: 'GET',
      headers: '',
      bodyTemplate: '',
    });
  };

  const handleEdit = (config: JsonApiConfig) => {
    setEditingConfig(config);
    setFormData({
      name: config.name,
      url: config.url,
      method: config.method,
      headers: config.headers ? JSON.stringify(config.headers, null, 2) : '',
      bodyTemplate: config.bodyTemplate || '',
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.name.trim() || !formData.url.trim()) {
      toast({ title: 'Please fill required fields', variant: 'destructive' });
      return;
    }

    let headers: Record<string, string> | undefined;
    try {
      headers = formData.headers ? JSON.parse(formData.headers) : undefined;
    } catch {
      toast({ title: 'Invalid JSON for headers', variant: 'destructive' });
      return;
    }

    const data = {
      name: formData.name,
      url: formData.url,
      method: formData.method,
      headers,
      bodyTemplate: formData.bodyTemplate || undefined,
    };

    if (editingConfig) {
      updateMutation.mutate({ id: editingConfig.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const testApi = async (config: JsonApiConfig) => {
    try {
      setTestResult('Testing...');
      const response = await fetch(config.url, {
        method: config.method,
        headers: config.headers,
      });
      const data = await response.json();
      setTestResult(JSON.stringify(data, null, 2).slice(0, 500));
    } catch (error) {
      setTestResult(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
    setTimeout(() => setTestResult(null), 10000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Select
          value={selectedBotId?.toString() || ''}
          onValueChange={(v) => setSelectedBotId(parseInt(v))}
        >
          <SelectTrigger className="w-64" data-testid="select-bot-json-api">
            <SelectValue placeholder="Select a bot" />
          </SelectTrigger>
          <SelectContent>
            {bots?.map((bot) => (
              <SelectItem key={bot.id} value={bot.id.toString()}>{bot.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        <Button onClick={() => setIsDialogOpen(true)} disabled={!selectedBotId} data-testid="button-create-json-api">
          <Plus className="w-4 h-4 mr-2" />
          Add API Endpoint
        </Button>
      </div>

      {testResult && (
        <Card className="bg-muted">
          <CardHeader className="py-2">
            <CardTitle className="text-sm">API Test Result</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="text-xs overflow-auto max-h-40">{testResult}</pre>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <p className="text-muted-foreground">Loading API configs...</p>
      ) : !selectedBotId ? (
        <p className="text-muted-foreground">Select a bot to manage JSON API integrations</p>
      ) : configs?.length === 0 ? (
        <p className="text-muted-foreground">No API endpoints configured yet.</p>
      ) : (
        <div className="space-y-4">
          {configs?.map((config) => (
            <Card key={config.id} data-testid={`card-json-api-${config.id}`}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Code2 className="w-4 h-4" />
                    {config.name}
                  </CardTitle>
                  <Badge variant="outline">{config.method}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground font-mono truncate mb-3">{config.url}</p>
                {config.lastCallAt && (
                  <p className="text-xs text-muted-foreground mb-2">
                    Last called: {new Date(config.lastCallAt).toLocaleString()}
                  </p>
                )}
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => testApi(config)} data-testid={`button-test-json-api-${config.id}`}>
                    <Play className="w-3 h-3 mr-1" />
                    Test
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => handleEdit(config)} data-testid={`button-edit-json-api-${config.id}`}>
                    <Edit className="w-3 h-3" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => deleteMutation.mutate(config.id)} data-testid={`button-delete-json-api-${config.id}`}>
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingConfig ? 'Edit' : 'Add'} API Endpoint</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Endpoint Name</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Get Weather Data"
                data-testid="input-json-api-name"
              />
            </div>
            <div>
              <Label>URL</Label>
              <Input
                value={formData.url}
                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                placeholder="https://api.example.com/data"
                data-testid="input-json-api-url"
              />
            </div>
            <div>
              <Label>Method</Label>
              <Select value={formData.method} onValueChange={(v) => setFormData({ ...formData, method: v })}>
                <SelectTrigger data-testid="select-json-api-method">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="GET">GET</SelectItem>
                  <SelectItem value="POST">POST</SelectItem>
                  <SelectItem value="PUT">PUT</SelectItem>
                  <SelectItem value="DELETE">DELETE</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Headers (JSON)</Label>
              <Textarea
                value={formData.headers}
                onChange={(e) => setFormData({ ...formData, headers: e.target.value })}
                placeholder='{"Authorization": "Bearer token"}'
                rows={3}
                className="font-mono text-sm"
                data-testid="textarea-json-api-headers"
              />
            </div>
            <div>
              <Label>Body Template (for POST/PUT)</Label>
              <Textarea
                value={formData.bodyTemplate}
                onChange={(e) => setFormData({ ...formData, bodyTemplate: e.target.value })}
                placeholder='{"name": "{{contact.name}}"}'
                rows={3}
                className="font-mono text-sm"
                data-testid="textarea-json-api-body"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={resetForm}>Cancel</Button>
            <Button 
              onClick={handleSubmit} 
              disabled={createMutation.isPending || updateMutation.isPending}
              data-testid="button-save-json-api"
            >
              {editingConfig ? 'Update' : 'Add'} Endpoint
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
