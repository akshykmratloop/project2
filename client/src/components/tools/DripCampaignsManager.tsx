import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Layers, Plus, Trash2, Edit, Play, Pause, Search, Loader2, Clock, Users, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import type { DripCampaign } from '@shared/schema';

interface Bot {
  id: number;
  name: string;
}

const enrollmentTriggers = [
  { id: 'manual', name: 'Manual Enrollment', description: 'Manually add contacts' },
  { id: 'tag_added', name: 'Tag Added', description: 'When a specific tag is added' },
  { id: 'flow_completed', name: 'Flow Completed', description: 'When a flow is completed' },
  { id: 'subscription', name: 'Subscription', description: 'When contact subscribes' },
];

export default function DripCampaignsManager() {
  const { toast } = useToast();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<DripCampaign | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBotId, setSelectedBotId] = useState<string>('');
  
  const [newCampaign, setNewCampaign] = useState({
    name: '',
    description: '',
    enrollmentTrigger: 'manual',
    steps: [] as { id: string; delayMinutes: number; messageType: string; content: any }[],
  });

  const { data: bots } = useQuery<Bot[]>({
    queryKey: ['/api/bots'],
  });

  const { data: campaigns = [], isLoading } = useQuery<DripCampaign[]>({
    queryKey: ['/api/bots', selectedBotId, 'drip-campaigns'],
    enabled: !!selectedBotId,
  });

  const createCampaignMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest('POST', `/api/bots/${selectedBotId}/drip-campaigns`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'drip-campaigns'] });
      toast({ title: 'Campaign created successfully!' });
      setShowCreateDialog(false);
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to create campaign', variant: 'destructive' });
    },
  });

  const updateCampaignMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<DripCampaign> }) => {
      return apiRequest('PATCH', `/api/drip-campaigns/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'drip-campaigns'] });
      toast({ title: 'Campaign updated!' });
      setEditingCampaign(null);
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to update campaign', variant: 'destructive' });
    },
  });

  const deleteCampaignMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest('DELETE', `/api/drip-campaigns/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'drip-campaigns'] });
      toast({ title: 'Campaign deleted' });
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to delete campaign', variant: 'destructive' });
    },
  });

  const filteredCampaigns = campaigns.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const createCampaign = () => {
    if (!newCampaign.name.trim()) {
      toast({ title: 'Please enter a campaign name', variant: 'destructive' });
      return;
    }
    createCampaignMutation.mutate({
      name: newCampaign.name.trim(),
      description: newCampaign.description || undefined,
      enrollmentTrigger: newCampaign.enrollmentTrigger,
      steps: newCampaign.steps,
    });
  };

  const updateCampaign = () => {
    if (!editingCampaign || !newCampaign.name.trim()) return;
    updateCampaignMutation.mutate({
      id: editingCampaign.id,
      data: {
        name: newCampaign.name.trim(),
        description: newCampaign.description || undefined,
        enrollmentTrigger: newCampaign.enrollmentTrigger,
        steps: newCampaign.steps,
      },
    });
  };

  const toggleCampaign = (campaign: DripCampaign) => {
    updateCampaignMutation.mutate({
      id: campaign.id,
      data: { enabled: !campaign.enabled },
    });
  };

  const deleteCampaign = (id: number) => {
    deleteCampaignMutation.mutate(id);
  };

  const openEditDialog = (campaign: DripCampaign) => {
    setEditingCampaign(campaign);
    setNewCampaign({
      name: campaign.name,
      description: campaign.description || '',
      enrollmentTrigger: campaign.enrollmentTrigger || 'manual',
      steps: (campaign.steps as any[]) || [],
    });
  };

  const addStep = () => {
    setNewCampaign({
      ...newCampaign,
      steps: [
        ...newCampaign.steps,
        {
          id: `step_${Date.now()}`,
          delayMinutes: newCampaign.steps.length === 0 ? 0 : 1440,
          messageType: 'text',
          content: { text: '' },
        },
      ],
    });
  };

  const updateStep = (index: number, field: string, value: any) => {
    const updatedSteps = [...newCampaign.steps];
    if (field === 'delayMinutes') {
      updatedSteps[index].delayMinutes = value;
    } else if (field === 'text') {
      updatedSteps[index].content = { text: value };
    }
    setNewCampaign({ ...newCampaign, steps: updatedSteps });
  };

  const removeStep = (index: number) => {
    const updatedSteps = newCampaign.steps.filter((_, i) => i !== index);
    setNewCampaign({ ...newCampaign, steps: updatedSteps });
  };

  const resetForm = () => {
    setNewCampaign({
      name: '',
      description: '',
      enrollmentTrigger: 'manual',
      steps: [],
    });
  };

  const closeDialog = () => {
    setShowCreateDialog(false);
    setEditingCampaign(null);
    resetForm();
  };

  const formatDelay = (minutes: number): string => {
    if (minutes < 60) return `${minutes} min`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)} hr`;
    return `${Math.floor(minutes / 1440)} day${minutes >= 2880 ? 's' : ''}`;
  };

  if (!selectedBotId && bots?.length) {
    setSelectedBotId(bots[0].id.toString());
  }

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
              placeholder="Search campaigns..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-search-campaigns"
            />
          </div>
        </div>
        <Button 
          onClick={() => setShowCreateDialog(true)} 
          disabled={!selectedBotId}
          data-testid="button-create-campaign"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Campaign
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      ) : filteredCampaigns.length === 0 ? (
        <div className="text-center py-12">
          <Layers className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" />
          <h3 className="text-lg font-medium mb-2">
            {searchQuery ? 'No campaigns found' : 'No drip campaigns yet'}
          </h3>
          <p className="text-muted-foreground mb-4">
            {searchQuery 
              ? 'Try a different search term' 
              : 'Create drip campaigns to send sequences of messages over time'}
          </p>
          {!searchQuery && selectedBotId && (
            <Button onClick={() => setShowCreateDialog(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Campaign
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCampaigns.map(campaign => (
            <Card key={campaign.id} className={`hover-elevate ${!campaign.enabled ? 'opacity-60' : ''}`}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${campaign.enabled ? 'bg-indigo-500/10 text-indigo-500' : 'bg-muted text-muted-foreground'}`}>
                    <Layers className="w-5 h-5" />
                  </div>
                  <Badge variant={campaign.enabled ? 'default' : 'outline'}>
                    {campaign.enabled ? 'Active' : 'Draft'}
                  </Badge>
                </div>
                <h4 className="font-medium mb-1">{campaign.name}</h4>
                {campaign.description && (
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{campaign.description}</p>
                )}
                <div className="flex gap-4 text-xs text-muted-foreground mb-4">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {((campaign.steps as any[]) || []).length} steps
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    {campaign.enrolledCount || 0} enrolled
                  </span>
                  <span className="flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" />
                    {campaign.completedCount || 0} completed
                  </span>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => toggleCampaign(campaign)}
                    disabled={updateCampaignMutation.isPending}
                    data-testid={`button-toggle-${campaign.id}`}
                  >
                    {campaign.enabled ? <Pause className="w-4 h-4 mr-1" /> : <Play className="w-4 h-4 mr-1" />}
                    {campaign.enabled ? 'Pause' : 'Start'}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => openEditDialog(campaign)}
                    data-testid={`button-edit-${campaign.id}`}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteCampaign(campaign.id)}
                    disabled={deleteCampaignMutation.isPending}
                    data-testid={`button-delete-${campaign.id}`}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={showCreateDialog || !!editingCampaign} onOpenChange={closeDialog}>
        <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingCampaign ? 'Edit Campaign' : 'Create Drip Campaign'}</DialogTitle>
            <DialogDescription>
              Set up a sequence of messages to send over time
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="campaign-name">Campaign Name</Label>
              <Input
                id="campaign-name"
                placeholder="e.g., Welcome Sequence"
                value={newCampaign.name}
                onChange={(e) => setNewCampaign({ ...newCampaign, name: e.target.value })}
                data-testid="input-campaign-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="campaign-description">Description (optional)</Label>
              <Input
                id="campaign-description"
                placeholder="Describe your campaign"
                value={newCampaign.description}
                onChange={(e) => setNewCampaign({ ...newCampaign, description: e.target.value })}
                data-testid="input-campaign-description"
              />
            </div>

            <div className="space-y-2">
              <Label>Enrollment Trigger</Label>
              <Select 
                value={newCampaign.enrollmentTrigger} 
                onValueChange={(v) => setNewCampaign({ ...newCampaign, enrollmentTrigger: v })}
              >
                <SelectTrigger data-testid="select-enrollment-trigger">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {enrollmentTriggers.map(t => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Message Steps</Label>
                <Button variant="outline" size="sm" onClick={addStep} data-testid="button-add-step">
                  <Plus className="w-4 h-4 mr-1" />
                  Add Step
                </Button>
              </div>
              
              {newCampaign.steps.length === 0 ? (
                <div className="text-center py-6 border border-dashed rounded-lg">
                  <p className="text-sm text-muted-foreground">No steps added yet</p>
                  <Button variant="ghost" size="sm" onClick={addStep}>
                    Add your first step
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {newCampaign.steps.map((step, index) => (
                    <div key={step.id} className="p-3 border rounded-lg space-y-2">
                      <div className="flex items-center justify-between">
                        <Badge variant="secondary">Step {index + 1}</Badge>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => removeStep(index)}
                        >
                          <Trash2 className="w-3 h-3 text-destructive" />
                        </Button>
                      </div>
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <Label className="text-xs">Delay</Label>
                          <Select 
                            value={step.delayMinutes.toString()} 
                            onValueChange={(v) => updateStep(index, 'delayMinutes', parseInt(v))}
                          >
                            <SelectTrigger className="h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="0">Immediately</SelectItem>
                              <SelectItem value="5">5 minutes</SelectItem>
                              <SelectItem value="60">1 hour</SelectItem>
                              <SelectItem value="1440">1 day</SelectItem>
                              <SelectItem value="2880">2 days</SelectItem>
                              <SelectItem value="4320">3 days</SelectItem>
                              <SelectItem value="10080">1 week</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div>
                        <Label className="text-xs">Message</Label>
                        <Input
                          placeholder="Enter your message..."
                          value={step.content?.text || ''}
                          onChange={(e) => updateStep(index, 'text', e.target.value)}
                          className="h-8 text-sm"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>
              Cancel
            </Button>
            <Button 
              onClick={editingCampaign ? updateCampaign : createCampaign}
              disabled={createCampaignMutation.isPending || updateCampaignMutation.isPending}
              data-testid="button-save-campaign"
            >
              {(createCampaignMutation.isPending || updateCampaignMutation.isPending) && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              {editingCampaign ? 'Update Campaign' : 'Create Campaign'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
