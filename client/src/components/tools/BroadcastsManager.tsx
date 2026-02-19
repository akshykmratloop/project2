import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Megaphone, Plus, Trash2, Edit, Search, Loader2, Send, Calendar } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
interface Bot {
  id: string;
  name: string;
}

interface Broadcast {
  id: string;
  botId: string;
  name: string;
  content: any;
  status: string;
  channel: string | null;
  targetSegmentId: number | null;
  scheduledAt: string | null;
  sentAt: string | null;
  sentCount: number;
}

export default function BroadcastsManager() {
  const { toast } = useToast();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingBroadcast, setEditingBroadcast] = useState<Broadcast | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBotId, setSelectedBotId] = useState<string>('');
  
  const [formData, setFormData] = useState({
    name: '',
    content: {} as any,
    targetSegmentId: null as number | null,
    scheduledAt: '',
    channel: 'messenger' as string,
  });

  const { data: bots } = useQuery<Bot[]>({
    queryKey: ['/api/bots'],
  });

  const { data: broadcasts = [], isLoading } = useQuery<Broadcast[]>({
    queryKey: ['/api/bots', selectedBotId, 'broadcasts'],
    enabled: !!selectedBotId,
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return apiRequest('POST', `/api/bots/${selectedBotId}/broadcasts`, {
        ...data,
        scheduledAt: data.scheduledAt || undefined,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'broadcasts'] });
      toast({ title: 'Broadcast created successfully!' });
      setShowCreateDialog(false);
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to create broadcast', variant: 'destructive' });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<typeof formData> }) => {
      return apiRequest('PATCH', `/api/broadcasts/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'broadcasts'] });
      toast({ title: 'Broadcast updated successfully!' });
      setEditingBroadcast(null);
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to update broadcast', variant: 'destructive' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('DELETE', `/api/broadcasts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'broadcasts'] });
      toast({ title: 'Broadcast deleted' });
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to delete broadcast', variant: 'destructive' });
    },
  });

  const sendMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('POST', `/api/broadcasts/${id}/send`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'broadcasts'] });
      toast({ title: 'Broadcast sent!' });
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to send broadcast', variant: 'destructive' });
    },
  });

  const filteredBroadcasts = broadcasts.filter(broadcast => 
    broadcast.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const resetForm = () => {
    setFormData({ name: '', content: {}, targetSegmentId: null, scheduledAt: '', channel: 'messenger' });
  };

  const handleCreate = () => {
    if (!formData.name.trim()) {
      toast({ title: 'Please enter a broadcast name', variant: 'destructive' });
      return;
    }
    createMutation.mutate(formData);
  };

  const handleUpdate = () => {
    if (!editingBroadcast || !formData.name.trim()) {
      toast({ title: 'Please enter a broadcast name', variant: 'destructive' });
      return;
    }
    updateMutation.mutate({ id: editingBroadcast.id, data: formData });
  };

  const openEditDialog = (broadcast: Broadcast) => {
    setEditingBroadcast(broadcast);
    setFormData({
      name: broadcast.name,
      content: broadcast.content || {},
      targetSegmentId: broadcast.targetSegmentId,
      scheduledAt: broadcast.scheduledAt ? new Date(broadcast.scheduledAt).toISOString().slice(0, 16) : '',
      channel: broadcast.channel || 'messenger',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'sent': return 'bg-green-500';
      case 'sending': return 'bg-blue-500';
      case 'scheduled': return 'bg-yellow-500';
      case 'failed': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-orange-500/10">
                <Megaphone className="w-5 h-5 text-orange-500" />
              </div>
              <div>
                <h3 className="font-semibold">Broadcasts</h3>
                <p className="text-sm text-muted-foreground">Send messages to all or segmented contacts</p>
              </div>
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <Select value={selectedBotId} onValueChange={setSelectedBotId}>
                <SelectTrigger className="w-[180px]" data-testid="select-bot">
                  <SelectValue placeholder="Select a bot" />
                </SelectTrigger>
                <SelectContent>
                  {bots?.map(bot => (
                    <SelectItem key={bot.id} value={String(bot.id)}>{bot.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button onClick={() => setShowCreateDialog(true)} disabled={!selectedBotId} data-testid="button-create-broadcast">
                <Plus className="w-4 h-4 mr-2" />
                Create Broadcast
              </Button>
            </div>
          </div>

          {selectedBotId && (
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search broadcasts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-broadcasts"
              />
            </div>
          )}

          {!selectedBotId ? (
            <div className="text-center py-12 text-muted-foreground">
              <Megaphone className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Select a bot to manage broadcasts</p>
            </div>
          ) : isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : filteredBroadcasts.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Megaphone className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p className="mb-2">No broadcasts found</p>
              <p className="text-sm">Create your first broadcast to reach your audience</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredBroadcasts.map(broadcast => (
                <Card key={broadcast.id} className="hover-elevate">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-orange-500/10">
                          {broadcast.scheduledAt ? <Calendar className="w-4 h-4 text-orange-500" /> : <Send className="w-4 h-4 text-orange-500" />}
                        </div>
                        <div>
                          <h4 className="font-medium">{broadcast.name}</h4>
                          <p className="text-sm text-muted-foreground">
                            {broadcast.scheduledAt 
                              ? `Scheduled for ${new Date(broadcast.scheduledAt).toLocaleString()}`
                              : broadcast.sentAt 
                                ? `Sent ${new Date(broadcast.sentAt).toLocaleString()}`
                                : 'Draft'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={getStatusColor(broadcast.status)}>
                          {broadcast.status}
                        </Badge>
                        <Badge variant="outline">{broadcast.sentCount || 0} sent</Badge>
                        {broadcast.status === 'draft' && (
                          <Button size="sm" variant="outline" onClick={() => sendMutation.mutate(broadcast.id)} data-testid={`button-send-broadcast-${broadcast.id}`}>
                            <Send className="w-4 h-4 mr-1" />
                            Send Now
                          </Button>
                        )}
                        <Button size="icon" variant="ghost" onClick={() => openEditDialog(broadcast)} data-testid={`button-edit-broadcast-${broadcast.id}`}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button size="icon" variant="ghost" onClick={() => deleteMutation.mutate(broadcast.id)} data-testid={`button-delete-broadcast-${broadcast.id}`}>
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={showCreateDialog || !!editingBroadcast} onOpenChange={(open) => {
        if (!open) {
          setShowCreateDialog(false);
          setEditingBroadcast(null);
          resetForm();
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingBroadcast ? 'Edit Broadcast' : 'Create New Broadcast'}</DialogTitle>
            <DialogDescription>
              {editingBroadcast ? 'Update the broadcast details below' : 'Create a new broadcast to send to your contacts'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Holiday Sale Announcement"
                data-testid="input-broadcast-name"
              />
            </div>
            <div className="space-y-2">
              <Label>Channel</Label>
              <Select value={formData.channel} onValueChange={(v) => setFormData(prev => ({ ...prev, channel: v }))}>
                <SelectTrigger data-testid="select-channel">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="messenger">Messenger</SelectItem>
                  <SelectItem value="whatsapp">WhatsApp</SelectItem>
                  <SelectItem value="telegram">Telegram</SelectItem>
                  <SelectItem value="instagram">Instagram</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Schedule (Optional)</Label>
              <Input
                type="datetime-local"
                value={formData.scheduledAt}
                onChange={(e) => setFormData(prev => ({ ...prev, scheduledAt: e.target.value }))}
                data-testid="input-broadcast-schedule"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowCreateDialog(false); setEditingBroadcast(null); resetForm(); }}>
              Cancel
            </Button>
            <Button 
              onClick={editingBroadcast ? handleUpdate : handleCreate}
              disabled={createMutation.isPending || updateMutation.isPending}
              data-testid="button-save-broadcast"
            >
              {(createMutation.isPending || updateMutation.isPending) && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {editingBroadcast ? 'Update' : 'Create'} Broadcast
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
