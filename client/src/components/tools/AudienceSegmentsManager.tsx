import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Filter, Plus, Trash2, Edit, Users, Search, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
interface Bot {
  id: string;
  name: string;
}

interface AudienceSegment {
  id: string;
  botId: string;
  name: string;
  description: string | null;
  filters: any[];
  matchType: string | null;
  contactCount: number | null;
}

export default function AudienceSegmentsManager() {
  const { toast } = useToast();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingSegment, setEditingSegment] = useState<AudienceSegment | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBotId, setSelectedBotId] = useState<string>('');
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    filters: [] as any[],
    matchType: 'all' as string,
  });

  const { data: bots } = useQuery<Bot[]>({
    queryKey: ['/api/bots'],
  });

  const { data: segments = [], isLoading } = useQuery<AudienceSegment[]>({
    queryKey: ['/api/bots', selectedBotId, 'segments'],
    enabled: !!selectedBotId,
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return apiRequest('POST', `/api/bots/${selectedBotId}/segments`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'segments'] });
      toast({ title: 'Segment created successfully!' });
      setShowCreateDialog(false);
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to create segment', variant: 'destructive' });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<typeof formData> }) => {
      return apiRequest('PATCH', `/api/segments/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'segments'] });
      toast({ title: 'Segment updated successfully!' });
      setEditingSegment(null);
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to update segment', variant: 'destructive' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('DELETE', `/api/segments/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'segments'] });
      toast({ title: 'Segment deleted' });
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to delete segment', variant: 'destructive' });
    },
  });

  const filteredSegments = segments.filter(segment => 
    segment.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const resetForm = () => {
    setFormData({ name: '', description: '', filters: [], matchType: 'all' });
  };

  const handleCreate = () => {
    if (!formData.name.trim()) {
      toast({ title: 'Please enter a segment name', variant: 'destructive' });
      return;
    }
    createMutation.mutate(formData);
  };

  const handleUpdate = () => {
    if (!editingSegment || !formData.name.trim()) {
      toast({ title: 'Please enter a segment name', variant: 'destructive' });
      return;
    }
    updateMutation.mutate({ id: editingSegment.id, data: formData });
  };

  const openEditDialog = (segment: AudienceSegment) => {
    setEditingSegment(segment);
    setFormData({
      name: segment.name,
      description: segment.description || '',
      filters: segment.filters as any[] || [],
      matchType: segment.matchType || 'all',
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-indigo-500/10">
                <Filter className="w-5 h-5 text-indigo-500" />
              </div>
              <div>
                <h3 className="font-semibold">Audience Segments</h3>
                <p className="text-sm text-muted-foreground">Create dynamic segments based on contact behavior and attributes</p>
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
              <Button onClick={() => setShowCreateDialog(true)} disabled={!selectedBotId} data-testid="button-create-segment">
                <Plus className="w-4 h-4 mr-2" />
                Create Segment
              </Button>
            </div>
          </div>

          {selectedBotId && (
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search segments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-segments"
              />
            </div>
          )}

          {!selectedBotId ? (
            <div className="text-center py-12 text-muted-foreground">
              <Filter className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Select a bot to manage audience segments</p>
            </div>
          ) : isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : filteredSegments.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Filter className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p className="mb-2">No segments found</p>
              <p className="text-sm">Create your first segment to start targeting contacts</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredSegments.map(segment => (
                <Card key={segment.id} className="hover-elevate">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-indigo-500/10">
                          <Users className="w-4 h-4 text-indigo-500" />
                        </div>
                        <div>
                          <h4 className="font-medium">{segment.name}</h4>
                          {segment.description && (
                            <p className="text-sm text-muted-foreground">{segment.description}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">{segment.contactCount || 0} contacts</Badge>
                        <Badge variant="outline">{segment.matchType?.toUpperCase() || 'ALL'} match</Badge>
                        <Button size="icon" variant="ghost" onClick={() => openEditDialog(segment)} data-testid={`button-edit-segment-${segment.id}`}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button size="icon" variant="ghost" onClick={() => deleteMutation.mutate(segment.id)} data-testid={`button-delete-segment-${segment.id}`}>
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

      <Dialog open={showCreateDialog || !!editingSegment} onOpenChange={(open) => {
        if (!open) {
          setShowCreateDialog(false);
          setEditingSegment(null);
          resetForm();
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingSegment ? 'Edit Segment' : 'Create New Segment'}</DialogTitle>
            <DialogDescription>
              {editingSegment ? 'Update the segment details below' : 'Create a new audience segment to target specific contacts'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., High Value Customers"
                data-testid="input-segment-name"
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe who belongs in this segment..."
                data-testid="input-segment-description"
              />
            </div>
            <div className="space-y-2">
              <Label>Match Type</Label>
              <Select value={formData.matchType} onValueChange={(v) => setFormData(prev => ({ ...prev, matchType: v }))}>
                <SelectTrigger data-testid="select-match-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Match ALL filters (AND)</SelectItem>
                  <SelectItem value="any">Match ANY filter (OR)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowCreateDialog(false); setEditingSegment(null); resetForm(); }}>
              Cancel
            </Button>
            <Button 
              onClick={editingSegment ? handleUpdate : handleCreate}
              disabled={createMutation.isPending || updateMutation.isPending}
              data-testid="button-save-segment"
            >
              {(createMutation.isPending || updateMutation.isPending) && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {editingSegment ? 'Update' : 'Create'} Segment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
