import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Timer, Plus, Trash2, Edit, Search, Loader2, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';

interface Bot {
  id: number;
  name: string;
}

interface SmartDelay {
  id: number;
  botId: number;
  name: string;
  delayType: string;
  minDelay: number;
  maxDelay: number;
  conditions: any;
  isActive: boolean;
}

export default function SmartDelaysManager() {
  const { toast } = useToast();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingDelay, setEditingDelay] = useState<SmartDelay | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBotId, setSelectedBotId] = useState<string>('');
  
  const [formData, setFormData] = useState({
    name: '',
    delayType: 'typing' as string,
    minDelay: 1000,
    maxDelay: 3000,
    conditions: {} as any,
  });

  const { data: bots } = useQuery<Bot[]>({
    queryKey: ['/api/bots'],
  });

  const { data: delays = [], isLoading } = useQuery<SmartDelay[]>({
    queryKey: ['/api/bots', selectedBotId, 'smart-delays'],
    enabled: !!selectedBotId,
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return apiRequest('POST', `/api/bots/${selectedBotId}/smart-delays`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'smart-delays'] });
      toast({ title: 'Smart delay created successfully!' });
      setShowCreateDialog(false);
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to create delay', variant: 'destructive' });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<typeof formData> }) => {
      return apiRequest('PATCH', `/api/smart-delays/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'smart-delays'] });
      toast({ title: 'Smart delay updated successfully!' });
      setEditingDelay(null);
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to update delay', variant: 'destructive' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest('DELETE', `/api/smart-delays/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'smart-delays'] });
      toast({ title: 'Smart delay deleted' });
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to delete delay', variant: 'destructive' });
    },
  });

  const filteredDelays = delays.filter(delay => 
    delay.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const resetForm = () => {
    setFormData({ name: '', delayType: 'typing', minDelay: 1000, maxDelay: 3000, conditions: {} });
  };

  const handleCreate = () => {
    if (!formData.name.trim()) {
      toast({ title: 'Please enter a name', variant: 'destructive' });
      return;
    }
    createMutation.mutate(formData);
  };

  const handleUpdate = () => {
    if (!editingDelay || !formData.name.trim()) {
      toast({ title: 'Please enter a name', variant: 'destructive' });
      return;
    }
    updateMutation.mutate({ id: editingDelay.id, data: formData });
  };

  const openEditDialog = (delay: SmartDelay) => {
    setEditingDelay(delay);
    setFormData({
      name: delay.name,
      delayType: delay.delayType,
      minDelay: delay.minDelay,
      maxDelay: delay.maxDelay,
      conditions: delay.conditions || {},
    });
  };

  const formatDelay = (ms: number) => {
    if (ms >= 1000) {
      return `${(ms / 1000).toFixed(1)}s`;
    }
    return `${ms}ms`;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-500/10">
                <Timer className="w-5 h-5 text-purple-500" />
              </div>
              <div>
                <h3 className="font-semibold">Smart Delays</h3>
                <p className="text-sm text-muted-foreground">Add intelligent timing between messages for natural conversations</p>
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
              <Button onClick={() => setShowCreateDialog(true)} disabled={!selectedBotId} data-testid="button-create-delay">
                <Plus className="w-4 h-4 mr-2" />
                Add Delay
              </Button>
            </div>
          </div>

          {selectedBotId && (
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search delays..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-delays"
              />
            </div>
          )}

          {!selectedBotId ? (
            <div className="text-center py-12 text-muted-foreground">
              <Timer className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Select a bot to manage smart delays</p>
            </div>
          ) : isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : filteredDelays.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Timer className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p className="mb-2">No smart delays configured</p>
              <p className="text-sm">Add delays to make your bot feel more natural</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredDelays.map(delay => (
                <Card key={delay.id} className="hover-elevate">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-purple-500/10">
                          <Clock className="w-4 h-4 text-purple-500" />
                        </div>
                        <div>
                          <h4 className="font-medium">{delay.name}</h4>
                          <p className="text-sm text-muted-foreground">
                            {formatDelay(delay.minDelay)} - {formatDelay(delay.maxDelay)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={delay.isActive ? 'default' : 'secondary'}>
                          {delay.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                        <Badge variant="outline">{delay.delayType}</Badge>
                        <Button size="icon" variant="ghost" onClick={() => openEditDialog(delay)} data-testid={`button-edit-delay-${delay.id}`}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button size="icon" variant="ghost" onClick={() => deleteMutation.mutate(delay.id)} data-testid={`button-delete-delay-${delay.id}`}>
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

      <Dialog open={showCreateDialog || !!editingDelay} onOpenChange={(open) => {
        if (!open) {
          setShowCreateDialog(false);
          setEditingDelay(null);
          resetForm();
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingDelay ? 'Edit Smart Delay' : 'Add Smart Delay'}</DialogTitle>
            <DialogDescription>
              {editingDelay ? 'Update the delay configuration' : 'Configure a new smart delay for natural conversations'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Typing indicator delay"
                data-testid="input-delay-name"
              />
            </div>
            <div className="space-y-2">
              <Label>Delay Type</Label>
              <Select value={formData.delayType} onValueChange={(v) => setFormData(prev => ({ ...prev, delayType: v }))}>
                <SelectTrigger data-testid="select-delay-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="typing">Typing Indicator</SelectItem>
                  <SelectItem value="reading">Reading Time</SelectItem>
                  <SelectItem value="fixed">Fixed Delay</SelectItem>
                  <SelectItem value="random">Random Delay</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Min Delay (ms)</Label>
                <Input
                  type="number"
                  value={formData.minDelay}
                  onChange={(e) => setFormData(prev => ({ ...prev, minDelay: parseInt(e.target.value) || 0 }))}
                  data-testid="input-min-delay"
                />
              </div>
              <div className="space-y-2">
                <Label>Max Delay (ms)</Label>
                <Input
                  type="number"
                  value={formData.maxDelay}
                  onChange={(e) => setFormData(prev => ({ ...prev, maxDelay: parseInt(e.target.value) || 0 }))}
                  data-testid="input-max-delay"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowCreateDialog(false); setEditingDelay(null); resetForm(); }}>
              Cancel
            </Button>
            <Button 
              onClick={editingDelay ? handleUpdate : handleCreate}
              disabled={createMutation.isPending || updateMutation.isPending}
              data-testid="button-save-delay"
            >
              {(createMutation.isPending || updateMutation.isPending) && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {editingDelay ? 'Update' : 'Add'} Delay
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
