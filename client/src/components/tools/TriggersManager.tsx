import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Zap, Plus, Trash2, Edit, Play, Pause, Search, Loader2, ArrowRight, MessageCircle, Tag, Database, Send } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import type { Trigger } from '@shared/schema';

interface Bot {
  id: number;
  name: string;
}

const triggerTypes = [
  { id: 'keyword', name: 'Keyword Match', icon: <MessageCircle className="w-4 h-4" />, description: 'When message contains specific keywords' },
  { id: 'message_received', name: 'Any Message', icon: <MessageCircle className="w-4 h-4" />, description: 'When any message is received' },
  { id: 'button_click', name: 'Button Click', icon: <Zap className="w-4 h-4" />, description: 'When a button is clicked' },
  { id: 'tag_added', name: 'Tag Added', icon: <Tag className="w-4 h-4" />, description: 'When a tag is added to contact' },
  { id: 'first_contact', name: 'First Contact', icon: <MessageCircle className="w-4 h-4" />, description: 'When contact messages for the first time' },
  { id: 'subscription', name: 'Subscription Change', icon: <Database className="w-4 h-4" />, description: 'When subscription status changes' },
];

const actionTypes = [
  { id: 'send_message', name: 'Send Message', icon: <Send className="w-4 h-4" /> },
  { id: 'start_flow', name: 'Start Flow', icon: <Play className="w-4 h-4" /> },
  { id: 'add_tag', name: 'Add Tag', icon: <Tag className="w-4 h-4" /> },
  { id: 'set_field', name: 'Set Custom Field', icon: <Database className="w-4 h-4" /> },
  { id: 'notify_admin', name: 'Notify Admin', icon: <MessageCircle className="w-4 h-4" /> },
];

export default function TriggersManager() {
  const { toast } = useToast();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingTrigger, setEditingTrigger] = useState<Trigger | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBotId, setSelectedBotId] = useState<string>('');
  
  const [newTrigger, setNewTrigger] = useState({
    name: '',
    description: '',
    triggerType: 'keyword',
    triggerConfig: {} as Record<string, any>,
    actionType: 'send_message',
    actionConfig: {} as Record<string, any>,
  });

  const { data: bots } = useQuery<Bot[]>({
    queryKey: ['/api/bots'],
  });

  const { data: triggers = [], isLoading } = useQuery<Trigger[]>({
    queryKey: ['/api/bots', selectedBotId, 'triggers'],
    enabled: !!selectedBotId,
  });

  const createTriggerMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest('POST', `/api/bots/${selectedBotId}/triggers`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'triggers'] });
      toast({ title: 'Trigger created successfully!' });
      setShowCreateDialog(false);
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to create trigger', variant: 'destructive' });
    },
  });

  const updateTriggerMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<Trigger> }) => {
      return apiRequest('PATCH', `/api/triggers/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'triggers'] });
      toast({ title: 'Trigger updated!' });
      setEditingTrigger(null);
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to update trigger', variant: 'destructive' });
    },
  });

  const deleteTriggerMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest('DELETE', `/api/triggers/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'triggers'] });
      toast({ title: 'Trigger deleted' });
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to delete trigger', variant: 'destructive' });
    },
  });

  const filteredTriggers = triggers.filter(t => 
    t.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const createTrigger = () => {
    if (!newTrigger.name.trim()) {
      toast({ title: 'Please enter a trigger name', variant: 'destructive' });
      return;
    }
    createTriggerMutation.mutate({
      name: newTrigger.name.trim(),
      description: newTrigger.description || undefined,
      triggerType: newTrigger.triggerType,
      triggerConfig: newTrigger.triggerConfig,
      actionType: newTrigger.actionType,
      actionConfig: newTrigger.actionConfig,
    });
  };

  const updateTrigger = () => {
    if (!editingTrigger || !newTrigger.name.trim()) return;
    updateTriggerMutation.mutate({
      id: editingTrigger.id,
      data: {
        name: newTrigger.name.trim(),
        description: newTrigger.description || undefined,
        triggerType: newTrigger.triggerType,
        triggerConfig: newTrigger.triggerConfig,
        actionType: newTrigger.actionType,
        actionConfig: newTrigger.actionConfig,
      },
    });
  };

  const toggleTrigger = (trigger: Trigger) => {
    updateTriggerMutation.mutate({
      id: trigger.id,
      data: { enabled: !trigger.enabled },
    });
  };

  const deleteTrigger = (id: number) => {
    deleteTriggerMutation.mutate(id);
  };

  const openEditDialog = (trigger: Trigger) => {
    setEditingTrigger(trigger);
    setNewTrigger({
      name: trigger.name,
      description: trigger.description || '',
      triggerType: trigger.triggerType,
      triggerConfig: (trigger.triggerConfig as Record<string, any>) || {},
      actionType: trigger.actionType,
      actionConfig: (trigger.actionConfig as Record<string, any>) || {},
    });
  };

  const resetForm = () => {
    setNewTrigger({
      name: '',
      description: '',
      triggerType: 'keyword',
      triggerConfig: {},
      actionType: 'send_message',
      actionConfig: {},
    });
  };

  const closeDialog = () => {
    setShowCreateDialog(false);
    setEditingTrigger(null);
    resetForm();
  };

  if (!selectedBotId && bots?.length) {
    setSelectedBotId(bots[0].id.toString());
  }

  const getTriggerTypeInfo = (type: string) => triggerTypes.find(t => t.id === type);
  const getActionTypeInfo = (type: string) => actionTypes.find(a => a.id === type);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4 flex-1">
          <Select value={selectedBotId} onValueChange={setSelectedBotId}>
            <SelectTrigger className="w-48" data-testid="select-bot">
              <SelectValue placeholder="Select a bot" />
            </SelectTrigger>
            <SelectContent>
              {bots?.map(bot => (
                <SelectItem key={bot.id} value={bot.id.toString()}>
                  {bot.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search triggers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-search-triggers"
            />
          </div>
        </div>
        <Button 
          onClick={() => setShowCreateDialog(true)} 
          disabled={!selectedBotId}
          data-testid="button-create-trigger"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Trigger
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      ) : filteredTriggers.length === 0 ? (
        <div className="text-center py-12">
          <Zap className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" />
          <h3 className="text-lg font-medium mb-2">
            {searchQuery ? 'No triggers found' : 'No triggers yet'}
          </h3>
          <p className="text-muted-foreground mb-4">
            {searchQuery 
              ? 'Try a different search term' 
              : 'Create triggers to automate actions when events happen'}
          </p>
          {!searchQuery && selectedBotId && (
            <Button onClick={() => setShowCreateDialog(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Trigger
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTriggers.map(trigger => {
            const triggerInfo = getTriggerTypeInfo(trigger.triggerType);
            const actionInfo = getActionTypeInfo(trigger.actionType);
            
            return (
              <Card key={trigger.id} className={`hover-elevate ${!trigger.enabled ? 'opacity-60' : ''}`}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${trigger.enabled ? 'bg-amber-500/10 text-amber-500' : 'bg-muted text-muted-foreground'}`}>
                        <Zap className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium">{trigger.name}</h4>
                          <Badge variant={trigger.enabled ? 'default' : 'outline'}>
                            {trigger.enabled ? 'Active' : 'Disabled'}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Badge variant="secondary" className="text-xs">
                            {triggerInfo?.name || trigger.triggerType}
                          </Badge>
                          <ArrowRight className="w-3 h-3" />
                          <Badge variant="secondary" className="text-xs">
                            {actionInfo?.name || trigger.actionType}
                          </Badge>
                          <span className="ml-2">
                            {trigger.executionCount || 0} executions
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => toggleTrigger(trigger)}
                        disabled={updateTriggerMutation.isPending}
                        data-testid={`button-toggle-${trigger.id}`}
                      >
                        {trigger.enabled ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(trigger)}
                        data-testid={`button-edit-${trigger.id}`}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteTrigger(trigger.id)}
                        disabled={deleteTriggerMutation.isPending}
                        data-testid={`button-delete-${trigger.id}`}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={showCreateDialog || !!editingTrigger} onOpenChange={closeDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingTrigger ? 'Edit Trigger' : 'Create Trigger'}</DialogTitle>
            <DialogDescription>
              Set up an automated action when a specific event happens
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="trigger-name">Name</Label>
              <Input
                id="trigger-name"
                placeholder="e.g., Welcome New Users"
                value={newTrigger.name}
                onChange={(e) => setNewTrigger({ ...newTrigger, name: e.target.value })}
                data-testid="input-trigger-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="trigger-description">Description (optional)</Label>
              <Input
                id="trigger-description"
                placeholder="Describe what this trigger does"
                value={newTrigger.description}
                onChange={(e) => setNewTrigger({ ...newTrigger, description: e.target.value })}
                data-testid="input-trigger-description"
              />
            </div>

            <div className="space-y-2">
              <Label>When this happens...</Label>
              <Select 
                value={newTrigger.triggerType} 
                onValueChange={(v) => setNewTrigger({ ...newTrigger, triggerType: v })}
              >
                <SelectTrigger data-testid="select-trigger-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {triggerTypes.map(t => (
                    <SelectItem key={t.id} value={t.id}>
                      <div className="flex items-center gap-2">
                        {t.icon}
                        <span>{t.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {getTriggerTypeInfo(newTrigger.triggerType)?.description}
              </p>
            </div>

            {newTrigger.triggerType === 'keyword' && (
              <div className="space-y-2">
                <Label htmlFor="keywords">Keywords (comma-separated)</Label>
                <Input
                  id="keywords"
                  placeholder="hello, hi, hey"
                  value={newTrigger.triggerConfig.keywords || ''}
                  onChange={(e) => setNewTrigger({ 
                    ...newTrigger, 
                    triggerConfig: { ...newTrigger.triggerConfig, keywords: e.target.value }
                  })}
                  data-testid="input-keywords"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label>Do this action...</Label>
              <Select 
                value={newTrigger.actionType} 
                onValueChange={(v) => setNewTrigger({ ...newTrigger, actionType: v })}
              >
                <SelectTrigger data-testid="select-action-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {actionTypes.map(a => (
                    <SelectItem key={a.id} value={a.id}>
                      <div className="flex items-center gap-2">
                        {a.icon}
                        <span>{a.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {newTrigger.actionType === 'send_message' && (
              <div className="space-y-2">
                <Label htmlFor="message">Message to Send</Label>
                <Input
                  id="message"
                  placeholder="Welcome! How can I help you today?"
                  value={newTrigger.actionConfig.message || ''}
                  onChange={(e) => setNewTrigger({ 
                    ...newTrigger, 
                    actionConfig: { ...newTrigger.actionConfig, message: e.target.value }
                  })}
                  data-testid="input-message"
                />
              </div>
            )}

            {newTrigger.actionType === 'add_tag' && (
              <div className="space-y-2">
                <Label htmlFor="tag-name">Tag Name</Label>
                <Input
                  id="tag-name"
                  placeholder="new_user"
                  value={newTrigger.actionConfig.tagName || ''}
                  onChange={(e) => setNewTrigger({ 
                    ...newTrigger, 
                    actionConfig: { ...newTrigger.actionConfig, tagName: e.target.value }
                  })}
                  data-testid="input-action-tag"
                />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>
              Cancel
            </Button>
            <Button 
              onClick={editingTrigger ? updateTrigger : createTrigger}
              disabled={createTriggerMutation.isPending || updateTriggerMutation.isPending}
              data-testid="button-save-trigger"
            >
              {(createTriggerMutation.isPending || updateTriggerMutation.isPending) && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              {editingTrigger ? 'Update Trigger' : 'Create Trigger'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
