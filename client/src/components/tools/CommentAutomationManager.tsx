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
import { Switch } from '@/components/ui/switch';
import { Plus, MessageCircle, Trash2, Edit, Play, Pause } from 'lucide-react';
import { SiFacebook, SiInstagram } from 'react-icons/si';
import { useToast } from '@/hooks/use-toast';

interface CommentAutomation {
  id: number;
  botId: number;
  name: string;
  platform: string;
  triggerKeywords: string[];
  replyMessage: string;
  dmMessage?: string;
  isActive: boolean;
  replyCount: number;
  dmCount: number;
  createdAt: string;
}

interface Bot {
  id: number;
  name: string;
}

export default function CommentAutomationManager() {
  const { toast } = useToast();
  const [selectedBotId, setSelectedBotId] = useState<number | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingAutomation, setEditingAutomation] = useState<CommentAutomation | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    platform: 'facebook',
    triggerKeywords: '',
    replyMessage: '',
    dmMessage: '',
    isActive: true,
  });

  const { data: bots } = useQuery<Bot[]>({
    queryKey: ['/api/bots'],
  });

  const { data: automations, isLoading } = useQuery<CommentAutomation[]>({
    queryKey: ['/api/bots', selectedBotId, 'comment-automation'],
    enabled: !!selectedBotId,
  });

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      return apiRequest('POST', `/api/bots/${selectedBotId}/comment-automation`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'comment-automation'] });
      resetForm();
      toast({ title: 'Comment automation created successfully' });
    },
    onError: () => {
      toast({ title: 'Failed to create automation', variant: 'destructive' });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Record<string, unknown> }) => {
      return apiRequest('PATCH', `/api/comment-automation/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'comment-automation'] });
      resetForm();
      toast({ title: 'Automation updated successfully' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest('DELETE', `/api/comment-automation/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'comment-automation'] });
      toast({ title: 'Automation deleted successfully' });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: number; isActive: boolean }) => {
      return apiRequest('PATCH', `/api/comment-automation/${id}`, { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'comment-automation'] });
    },
  });

  const resetForm = () => {
    setIsDialogOpen(false);
    setEditingAutomation(null);
    setFormData({
      name: '',
      platform: 'facebook',
      triggerKeywords: '',
      replyMessage: '',
      dmMessage: '',
      isActive: true,
    });
  };

  const handleEdit = (automation: CommentAutomation) => {
    setEditingAutomation(automation);
    setFormData({
      name: automation.name,
      platform: automation.platform,
      triggerKeywords: automation.triggerKeywords.join(', '),
      replyMessage: automation.replyMessage,
      dmMessage: automation.dmMessage || '',
      isActive: automation.isActive,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.name.trim() || !formData.replyMessage.trim()) {
      toast({ title: 'Please fill required fields', variant: 'destructive' });
      return;
    }
    
    const data = {
      name: formData.name,
      platform: formData.platform,
      triggerKeywords: formData.triggerKeywords.split(',').map(k => k.trim()).filter(Boolean),
      replyMessage: formData.replyMessage,
      dmMessage: formData.dmMessage || undefined,
      isActive: formData.isActive,
    };

    if (editingAutomation) {
      updateMutation.mutate({ id: editingAutomation.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'facebook':
        return <SiFacebook className="w-4 h-4" />;
      case 'instagram':
        return <SiInstagram className="w-4 h-4" />;
      default:
        return <MessageCircle className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Select
          value={selectedBotId?.toString() || ''}
          onValueChange={(v) => setSelectedBotId(parseInt(v))}
        >
          <SelectTrigger className="w-64" data-testid="select-bot-comment-auto">
            <SelectValue placeholder="Select a bot" />
          </SelectTrigger>
          <SelectContent>
            {bots?.map((bot) => (
              <SelectItem key={bot.id} value={bot.id.toString()}>{bot.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        <Button onClick={() => setIsDialogOpen(true)} disabled={!selectedBotId} data-testid="button-create-comment-auto">
          <Plus className="w-4 h-4 mr-2" />
          Create Automation
        </Button>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground">Loading automations...</p>
      ) : !selectedBotId ? (
        <p className="text-muted-foreground">Select a bot to manage comment automations</p>
      ) : automations?.length === 0 ? (
        <p className="text-muted-foreground">No comment automations yet. Create one to get started.</p>
      ) : (
        <div className="space-y-4">
          {automations?.map((auto) => (
            <Card key={auto.id} data-testid={`card-comment-auto-${auto.id}`}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    {getPlatformIcon(auto.platform)}
                    {auto.name}
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant={auto.isActive ? 'default' : 'secondary'}>
                      {auto.isActive ? 'Active' : 'Paused'}
                    </Badge>
                    <Switch
                      checked={auto.isActive}
                      onCheckedChange={(isActive) => toggleMutation.mutate({ id: auto.id, isActive })}
                      data-testid={`switch-toggle-${auto.id}`}
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-1">
                    {auto.triggerKeywords.map((kw, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs">{kw}</Badge>
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">{auto.replyMessage}</p>
                  <div className="flex items-center justify-between pt-2">
                    <div className="flex gap-4 text-sm text-muted-foreground">
                      <span>{auto.replyCount} replies</span>
                      <span>{auto.dmCount} DMs</span>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="ghost" onClick={() => handleEdit(auto)} data-testid={`button-edit-comment-auto-${auto.id}`}>
                        <Edit className="w-3 h-3" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => deleteMutation.mutate(auto.id)} data-testid={`button-delete-comment-auto-${auto.id}`}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingAutomation ? 'Edit' : 'Create'} Comment Automation</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Automation Name</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Promo Code Reply"
                data-testid="input-comment-auto-name"
              />
            </div>
            <div>
              <Label>Platform</Label>
              <Select value={formData.platform} onValueChange={(v) => setFormData({ ...formData, platform: v })}>
                <SelectTrigger data-testid="select-comment-auto-platform">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="facebook">Facebook</SelectItem>
                  <SelectItem value="instagram">Instagram</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Trigger Keywords (comma-separated)</Label>
              <Input
                value={formData.triggerKeywords}
                onChange={(e) => setFormData({ ...formData, triggerKeywords: e.target.value })}
                placeholder="e.g., price, discount, info"
                data-testid="input-comment-auto-keywords"
              />
            </div>
            <div>
              <Label>Reply Message</Label>
              <Textarea
                value={formData.replyMessage}
                onChange={(e) => setFormData({ ...formData, replyMessage: e.target.value })}
                placeholder="Thanks for your comment! Check your DMs for more info."
                rows={3}
                data-testid="textarea-comment-auto-reply"
              />
            </div>
            <div>
              <Label>DM Message (optional)</Label>
              <Textarea
                value={formData.dmMessage}
                onChange={(e) => setFormData({ ...formData, dmMessage: e.target.value })}
                placeholder="Here's the discount code you requested..."
                rows={3}
                data-testid="textarea-comment-auto-dm"
              />
            </div>
            <div className="flex items-center gap-2">
              <Switch
                checked={formData.isActive}
                onCheckedChange={(isActive) => setFormData({ ...formData, isActive })}
                data-testid="switch-comment-auto-active"
              />
              <Label>Active</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={resetForm}>Cancel</Button>
            <Button 
              onClick={handleSubmit} 
              disabled={createMutation.isPending || updateMutation.isPending}
              data-testid="button-save-comment-auto"
            >
              {editingAutomation ? 'Update' : 'Create'} Automation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
