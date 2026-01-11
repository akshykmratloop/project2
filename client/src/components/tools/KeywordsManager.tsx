import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MessageSquare, Plus, Trash2, Edit, Search, Loader2, Hash } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';

interface Bot {
  id: number;
  name: string;
}

interface Keyword {
  id: number;
  botId: number;
  keyword: string;
  matchType: string;
  response: any;
  flowId: number | null;
  isActive: boolean;
  priority: number;
  triggerCount: number;
}

export default function KeywordsManager() {
  const { toast } = useToast();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingKeyword, setEditingKeyword] = useState<Keyword | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBotId, setSelectedBotId] = useState<string>('');
  
  const [formData, setFormData] = useState({
    keyword: '',
    matchType: 'exact' as string,
    response: { text: '' } as any,
    priority: 0,
  });

  const { data: bots } = useQuery<Bot[]>({
    queryKey: ['/api/bots'],
  });

  const { data: keywords = [], isLoading } = useQuery<Keyword[]>({
    queryKey: ['/api/bots', selectedBotId, 'keywords'],
    enabled: !!selectedBotId,
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return apiRequest('POST', `/api/bots/${selectedBotId}/keywords`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'keywords'] });
      toast({ title: 'Keyword created successfully!' });
      setShowCreateDialog(false);
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to create keyword', variant: 'destructive' });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<typeof formData> }) => {
      return apiRequest('PATCH', `/api/keywords/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'keywords'] });
      toast({ title: 'Keyword updated successfully!' });
      setEditingKeyword(null);
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to update keyword', variant: 'destructive' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest('DELETE', `/api/keywords/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'keywords'] });
      toast({ title: 'Keyword deleted' });
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to delete keyword', variant: 'destructive' });
    },
  });

  const filteredKeywords = keywords.filter(kw => 
    kw.keyword.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const resetForm = () => {
    setFormData({ keyword: '', matchType: 'exact', response: { text: '' }, priority: 0 });
  };

  const handleCreate = () => {
    if (!formData.keyword.trim()) {
      toast({ title: 'Please enter a keyword', variant: 'destructive' });
      return;
    }
    createMutation.mutate(formData);
  };

  const handleUpdate = () => {
    if (!editingKeyword || !formData.keyword.trim()) {
      toast({ title: 'Please enter a keyword', variant: 'destructive' });
      return;
    }
    updateMutation.mutate({ id: editingKeyword.id, data: formData });
  };

  const openEditDialog = (keyword: Keyword) => {
    setEditingKeyword(keyword);
    setFormData({
      keyword: keyword.keyword,
      matchType: keyword.matchType,
      response: keyword.response || { text: '' },
      priority: keyword.priority,
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <Hash className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <h3 className="font-semibold">Keywords</h3>
                <p className="text-sm text-muted-foreground">Trigger flows or responses based on user keywords</p>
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
              <Button onClick={() => setShowCreateDialog(true)} disabled={!selectedBotId} data-testid="button-create-keyword">
                <Plus className="w-4 h-4 mr-2" />
                Add Keyword
              </Button>
            </div>
          </div>

          {selectedBotId && (
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-keywords"
              />
            </div>
          )}

          {!selectedBotId ? (
            <div className="text-center py-12 text-muted-foreground">
              <Hash className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Select a bot to manage keywords</p>
            </div>
          ) : isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : filteredKeywords.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Hash className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p className="mb-2">No keywords found</p>
              <p className="text-sm">Add keywords to trigger automatic responses</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredKeywords.map(keyword => (
                <Card key={keyword.id} className="hover-elevate">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-blue-500/10">
                          <MessageSquare className="w-4 h-4 text-blue-500" />
                        </div>
                        <div>
                          <h4 className="font-medium font-mono">{keyword.keyword}</h4>
                          <p className="text-sm text-muted-foreground">
                            Match: {keyword.matchType} | Priority: {keyword.priority}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={keyword.isActive ? 'default' : 'secondary'}>
                          {keyword.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                        <Badge variant="outline">{keyword.triggerCount || 0} triggers</Badge>
                        <Button size="icon" variant="ghost" onClick={() => openEditDialog(keyword)} data-testid={`button-edit-keyword-${keyword.id}`}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button size="icon" variant="ghost" onClick={() => deleteMutation.mutate(keyword.id)} data-testid={`button-delete-keyword-${keyword.id}`}>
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

      <Dialog open={showCreateDialog || !!editingKeyword} onOpenChange={(open) => {
        if (!open) {
          setShowCreateDialog(false);
          setEditingKeyword(null);
          resetForm();
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingKeyword ? 'Edit Keyword' : 'Add New Keyword'}</DialogTitle>
            <DialogDescription>
              {editingKeyword ? 'Update the keyword details below' : 'Add a new keyword trigger'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Keyword</Label>
              <Input
                value={formData.keyword}
                onChange={(e) => setFormData(prev => ({ ...prev, keyword: e.target.value }))}
                placeholder="hello, start, help"
                data-testid="input-keyword"
              />
            </div>
            <div className="space-y-2">
              <Label>Match Type</Label>
              <Select value={formData.matchType} onValueChange={(v) => setFormData(prev => ({ ...prev, matchType: v }))}>
                <SelectTrigger data-testid="select-match-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="exact">Exact Match</SelectItem>
                  <SelectItem value="contains">Contains</SelectItem>
                  <SelectItem value="starts_with">Starts With</SelectItem>
                  <SelectItem value="regex">Regular Expression</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <Input
                type="number"
                value={formData.priority}
                onChange={(e) => setFormData(prev => ({ ...prev, priority: parseInt(e.target.value) || 0 }))}
                data-testid="input-priority"
              />
              <p className="text-xs text-muted-foreground">Higher priority keywords are matched first</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowCreateDialog(false); setEditingKeyword(null); resetForm(); }}>
              Cancel
            </Button>
            <Button 
              onClick={editingKeyword ? handleUpdate : handleCreate}
              disabled={createMutation.isPending || updateMutation.isPending}
              data-testid="button-save-keyword"
            >
              {(createMutation.isPending || updateMutation.isPending) && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {editingKeyword ? 'Update' : 'Add'} Keyword
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
