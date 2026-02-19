import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Split, Plus, Trash2, Edit, Search, Loader2, TrendingUp } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
interface Bot {
  id: string;
  name: string;
}

interface ABTest {
  id: string;
  botId: string;
  name: string;
  description: string | null;
  variants: any[];
  status: string;
  goalType: string | null;
  goalDescription: string | null;
  results: any;
}

export default function ABTestsManager() {
  const { toast } = useToast();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingTest, setEditingTest] = useState<ABTest | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBotId, setSelectedBotId] = useState<string>('');
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    variants: [
      { id: 'A', name: 'Variant A', weight: 50 },
      { id: 'B', name: 'Variant B', weight: 50 },
    ] as any[],
    goalType: 'click' as string,
    goalDescription: '',
  });

  const { data: bots } = useQuery<Bot[]>({
    queryKey: ['/api/bots'],
  });

  const { data: tests = [], isLoading } = useQuery<ABTest[]>({
    queryKey: ['/api/bots', selectedBotId, 'ab-tests'],
    enabled: !!selectedBotId,
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return apiRequest('POST', `/api/bots/${selectedBotId}/ab-tests`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'ab-tests'] });
      toast({ title: 'A/B Test created successfully!' });
      setShowCreateDialog(false);
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to create test', variant: 'destructive' });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<typeof formData> }) => {
      return apiRequest('PATCH', `/api/ab-tests/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'ab-tests'] });
      toast({ title: 'A/B Test updated successfully!' });
      setEditingTest(null);
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to update test', variant: 'destructive' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('DELETE', `/api/ab-tests/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'ab-tests'] });
      toast({ title: 'A/B Test deleted' });
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to delete test', variant: 'destructive' });
    },
  });

  const filteredTests = tests.filter(test => 
    test.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      variants: [
        { id: 'A', name: 'Variant A', weight: 50 },
        { id: 'B', name: 'Variant B', weight: 50 },
      ],
      goalType: 'click',
      goalDescription: '',
    });
  };

  const handleCreate = () => {
    if (!formData.name.trim()) {
      toast({ title: 'Please enter a test name', variant: 'destructive' });
      return;
    }
    createMutation.mutate(formData);
  };

  const handleUpdate = () => {
    if (!editingTest || !formData.name.trim()) {
      toast({ title: 'Please enter a test name', variant: 'destructive' });
      return;
    }
    updateMutation.mutate({ id: editingTest.id, data: formData });
  };

  const openEditDialog = (test: ABTest) => {
    setEditingTest(test);
    setFormData({
      name: test.name,
      description: test.description || '',
      variants: test.variants as any[] || [],
      goalType: test.goalType || 'click',
      goalDescription: test.goalDescription || '',
    });
  };

  const getWinningVariant = (test: ABTest) => {
    const results = test.results as any;
    if (!results) return null;
    let winner = null;
    let maxConversion = 0;
    for (const [variantId, data] of Object.entries(results) as any) {
      if (data.conversions > maxConversion) {
        maxConversion = data.conversions;
        winner = variantId;
      }
    }
    return winner;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-pink-500/10">
                <Split className="w-5 h-5 text-pink-500" />
              </div>
              <div>
                <h3 className="font-semibold">A/B Testing</h3>
                <p className="text-sm text-muted-foreground">Test different message variations to optimize performance</p>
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
              <Button onClick={() => setShowCreateDialog(true)} disabled={!selectedBotId} data-testid="button-create-test">
                <Plus className="w-4 h-4 mr-2" />
                Create Test
              </Button>
            </div>
          </div>

          {selectedBotId && (
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search tests..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-tests"
              />
            </div>
          )}

          {!selectedBotId ? (
            <div className="text-center py-12 text-muted-foreground">
              <Split className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Select a bot to manage A/B tests</p>
            </div>
          ) : isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : filteredTests.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Split className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p className="mb-2">No A/B tests found</p>
              <p className="text-sm">Create your first test to optimize your bot</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredTests.map(test => {
                const winner = getWinningVariant(test);
                return (
                  <Card key={test.id} className="hover-elevate">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-pink-500/10">
                            <TrendingUp className="w-4 h-4 text-pink-500" />
                          </div>
                          <div>
                            <h4 className="font-medium">{test.name}</h4>
                            {test.description && (
                              <p className="text-sm text-muted-foreground line-clamp-1">{test.description}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={test.status === 'running' ? 'default' : 'secondary'}>
                            {test.status}
                          </Badge>
                          <Badge variant="outline">
                            {(test.variants as any[])?.length || 0} variants
                          </Badge>
                          {winner && (
                            <Badge variant="default" className="bg-green-500">
                              Winner: {winner}
                            </Badge>
                          )}
                          <Button size="icon" variant="ghost" onClick={() => openEditDialog(test)} data-testid={`button-edit-test-${test.id}`}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button size="icon" variant="ghost" onClick={() => deleteMutation.mutate(test.id)} data-testid={`button-delete-test-${test.id}`}>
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
        </CardContent>
      </Card>

      <Dialog open={showCreateDialog || !!editingTest} onOpenChange={(open) => {
        if (!open) {
          setShowCreateDialog(false);
          setEditingTest(null);
          resetForm();
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingTest ? 'Edit A/B Test' : 'Create New A/B Test'}</DialogTitle>
            <DialogDescription>
              {editingTest ? 'Update the test details below' : 'Create a new A/B test to optimize your message performance'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Test Name</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Welcome Message Test"
                data-testid="input-test-name"
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Testing different welcome message variations..."
                data-testid="input-test-description"
              />
            </div>
            <div className="space-y-2">
              <Label>Goal Type</Label>
              <Select value={formData.goalType} onValueChange={(v) => setFormData(prev => ({ ...prev, goalType: v }))}>
                <SelectTrigger data-testid="select-goal-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="click">Button Click</SelectItem>
                  <SelectItem value="reply">User Reply</SelectItem>
                  <SelectItem value="conversion">Conversion</SelectItem>
                  <SelectItem value="engagement">Engagement Rate</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowCreateDialog(false); setEditingTest(null); resetForm(); }}>
              Cancel
            </Button>
            <Button 
              onClick={editingTest ? handleUpdate : handleCreate}
              disabled={createMutation.isPending || updateMutation.isPending}
              data-testid="button-save-test"
            >
              {(createMutation.isPending || updateMutation.isPending) && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {editingTest ? 'Update' : 'Create'} Test
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
