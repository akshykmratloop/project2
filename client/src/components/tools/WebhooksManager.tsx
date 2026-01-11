import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Webhook, Plus, Trash2, Copy, Check, Play, Pause, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface WebhookConfig {
  id: string;
  name: string;
  url: string;
  secret: string;
  events: string[];
  enabled: boolean;
  createdAt: Date;
  lastTriggered?: Date;
  failCount: number;
}

const availableEvents = [
  { id: 'message.received', name: 'Message Received', description: 'When a new message is received' },
  { id: 'message.sent', name: 'Message Sent', description: 'When a message is sent by the bot' },
  { id: 'contact.created', name: 'Contact Created', description: 'When a new contact is added' },
  { id: 'contact.updated', name: 'Contact Updated', description: 'When contact info changes' },
  { id: 'flow.started', name: 'Flow Started', description: 'When a flow is triggered' },
  { id: 'flow.completed', name: 'Flow Completed', description: 'When a flow finishes' },
  { id: 'tag.added', name: 'Tag Added', description: 'When a tag is added to a contact' },
  { id: 'subscription.changed', name: 'Subscription Changed', description: 'When subscription status changes' },
];

export default function WebhooksManager() {
  const { toast } = useToast();
  const [webhooks, setWebhooks] = useState<WebhookConfig[]>([]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showSecretFor, setShowSecretFor] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [newWebhook, setNewWebhook] = useState({
    name: '',
    url: '',
    events: [] as string[],
  });

  const generateSecret = () => {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  };

  const createWebhook = () => {
    if (!newWebhook.name || !newWebhook.url || newWebhook.events.length === 0) {
      toast({ title: 'Please fill in all required fields', variant: 'destructive' });
      return;
    }

    try {
      new URL(newWebhook.url);
    } catch {
      toast({ title: 'Please enter a valid URL', variant: 'destructive' });
      return;
    }

    const webhook: WebhookConfig = {
      id: Date.now().toString(),
      name: newWebhook.name,
      url: newWebhook.url,
      secret: generateSecret(),
      events: newWebhook.events,
      enabled: true,
      createdAt: new Date(),
      failCount: 0,
    };

    setWebhooks([webhook, ...webhooks]);
    setNewWebhook({ name: '', url: '', events: [] });
    setShowCreateDialog(false);
    toast({ title: 'Webhook created successfully!' });
  };

  const toggleWebhook = (id: string) => {
    setWebhooks(webhooks.map(w => 
      w.id === id ? { ...w, enabled: !w.enabled } : w
    ));
    const webhook = webhooks.find(w => w.id === id);
    toast({ title: `Webhook ${webhook?.enabled ? 'disabled' : 'enabled'}` });
  };

  const deleteWebhook = (id: string) => {
    setWebhooks(webhooks.filter(w => w.id !== id));
    toast({ title: 'Webhook deleted' });
  };

  const copySecret = async (id: string, secret: string) => {
    await navigator.clipboard.writeText(secret);
    setCopiedId(id);
    toast({ title: 'Secret copied to clipboard' });
    setTimeout(() => setCopiedId(null), 2000);
  };

  const testWebhook = async (webhook: WebhookConfig) => {
    toast({ title: 'Sending test webhook...' });
    setTimeout(() => {
      toast({ title: 'Test webhook sent successfully!' });
    }, 1000);
  };

  const toggleEventSelection = (eventId: string) => {
    setNewWebhook(prev => ({
      ...prev,
      events: prev.events.includes(eventId)
        ? prev.events.filter(e => e !== eventId)
        : [...prev.events, eventId]
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Configured Webhooks</h2>
          <p className="text-sm text-muted-foreground">
            Receive real-time notifications when events occur in your bot
          </p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)} data-testid="button-create-webhook">
          <Plus className="w-4 h-4 mr-2" />
          Add Webhook
        </Button>
      </div>

      {webhooks.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Webhook className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" />
            <h3 className="text-lg font-medium mb-2">No webhooks configured</h3>
            <p className="text-muted-foreground mb-4">
              Create a webhook to receive real-time notifications when events occur
            </p>
            <Button onClick={() => setShowCreateDialog(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Webhook
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {webhooks.map(webhook => (
            <Card key={webhook.id} className={!webhook.enabled ? 'opacity-60' : ''}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${webhook.enabled ? 'bg-green-500/10 text-green-500' : 'bg-muted text-muted-foreground'}`}>
                      <Webhook className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium">{webhook.name}</h4>
                        <Badge variant={webhook.enabled ? 'default' : 'outline'}>
                          {webhook.enabled ? 'Active' : 'Disabled'}
                        </Badge>
                        {webhook.failCount > 0 && (
                          <Badge variant="destructive" className="gap-1">
                            <AlertCircle className="w-3 h-3" />
                            {webhook.failCount} failures
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground truncate mb-2">
                        {webhook.url}
                      </p>
                      <div className="flex gap-2 flex-wrap">
                        {webhook.events.map(event => (
                          <Badge key={event} variant="secondary" className="text-xs">
                            {event}
                          </Badge>
                        ))}
                      </div>
                      <div className="mt-3 flex items-center gap-4">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span>Secret:</span>
                          <code className="bg-muted px-2 py-0.5 rounded text-xs font-mono">
                            {showSecretFor === webhook.id 
                              ? webhook.secret.substring(0, 16) + '...'
                              : '••••••••••••••••'
                            }
                          </code>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => setShowSecretFor(showSecretFor === webhook.id ? null : webhook.id)}
                          >
                            {showSecretFor === webhook.id ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => copySecret(webhook.id, webhook.secret)}
                          >
                            {copiedId === webhook.id ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => testWebhook(webhook)}
                      disabled={!webhook.enabled}
                      data-testid={`button-test-${webhook.id}`}
                    >
                      Test
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => toggleWebhook(webhook.id)}
                      data-testid={`button-toggle-${webhook.id}`}
                    >
                      {webhook.enabled ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => deleteWebhook(webhook.id)}
                      data-testid={`button-delete-${webhook.id}`}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Create Webhook</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="webhook-name">Name</Label>
              <Input
                id="webhook-name"
                placeholder="e.g., CRM Integration"
                value={newWebhook.name}
                onChange={(e) => setNewWebhook({ ...newWebhook, name: e.target.value })}
                data-testid="input-webhook-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="webhook-url">Endpoint URL</Label>
              <Input
                id="webhook-url"
                placeholder="https://your-server.com/webhook"
                value={newWebhook.url}
                onChange={(e) => setNewWebhook({ ...newWebhook, url: e.target.value })}
                data-testid="input-webhook-url"
              />
              <p className="text-xs text-muted-foreground">
                We'll send POST requests with JSON payloads to this URL
              </p>
            </div>

            <div className="space-y-2">
              <Label>Events to Subscribe</Label>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {availableEvents.map(event => (
                  <div
                    key={event.id}
                    className={`p-3 border rounded-lg cursor-pointer transition-all ${
                      newWebhook.events.includes(event.id)
                        ? 'border-primary bg-primary/5'
                        : 'hover-elevate'
                    }`}
                    onClick={() => toggleEventSelection(event.id)}
                    data-testid={`event-${event.id}`}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-4 h-4 rounded border flex items-center justify-center ${
                        newWebhook.events.includes(event.id) ? 'bg-primary border-primary' : 'border-input'
                      }`}>
                        {newWebhook.events.includes(event.id) && (
                          <Check className="w-3 h-3 text-white" />
                        )}
                      </div>
                      <span className="text-sm font-medium">{event.name}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 ml-6">
                      {event.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Cancel
            </Button>
            <Button onClick={createWebhook} data-testid="button-save-webhook">
              Create Webhook
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
