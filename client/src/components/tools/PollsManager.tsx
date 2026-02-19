import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Vote, Plus, Trash2, Edit, Search, Loader2, BarChart3 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
interface Bot {
  id: string;
  name: string;
}

interface Poll {
  id: string;
  botId: string;
  question: string;
  options: string[];
  allowMultiple: boolean;
  status: string;
  totalVotes: number;
  expiresAt: string | null;
}

export default function PollsManager() {
  const { toast } = useToast();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingPoll, setEditingPoll] = useState<Poll | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBotId, setSelectedBotId] = useState<string>('');
  
  const [formData, setFormData] = useState({
    question: '',
    options: ['', ''] as string[],
    allowMultiple: false,
    expiresAt: '',
  });

  const { data: bots } = useQuery<Bot[]>({
    queryKey: ['/api/bots'],
  });

  const { data: polls = [], isLoading } = useQuery<Poll[]>({
    queryKey: ['/api/bots', selectedBotId, 'polls'],
    enabled: !!selectedBotId,
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return apiRequest('POST', `/api/bots/${selectedBotId}/polls`, {
        ...data,
        options: data.options.filter(o => o.trim()),
        expiresAt: data.expiresAt || undefined,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'polls'] });
      toast({ title: 'Poll created successfully!' });
      setShowCreateDialog(false);
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to create poll', variant: 'destructive' });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<typeof formData> }) => {
      return apiRequest('PATCH', `/api/polls/${id}`, {
        ...data,
        options: data.options?.filter(o => o.trim()),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'polls'] });
      toast({ title: 'Poll updated successfully!' });
      setEditingPoll(null);
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to update poll', variant: 'destructive' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('DELETE', `/api/polls/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'polls'] });
      toast({ title: 'Poll deleted' });
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to delete poll', variant: 'destructive' });
    },
  });

  const filteredPolls = polls.filter(poll => 
    poll.question.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const resetForm = () => {
    setFormData({ question: '', options: ['', ''], allowMultiple: false, expiresAt: '' });
  };

  const addOption = () => {
    setFormData(prev => ({ ...prev, options: [...prev.options, ''] }));
  };

  const removeOption = (index: number) => {
    if (formData.options.length > 2) {
      setFormData(prev => ({ ...prev, options: prev.options.filter((_, i) => i !== index) }));
    }
  };

  const updateOption = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      options: prev.options.map((opt, i) => i === index ? value : opt),
    }));
  };

  const handleCreate = () => {
    if (!formData.question.trim()) {
      toast({ title: 'Please enter a question', variant: 'destructive' });
      return;
    }
    if (formData.options.filter(o => o.trim()).length < 2) {
      toast({ title: 'Please add at least 2 options', variant: 'destructive' });
      return;
    }
    createMutation.mutate(formData);
  };

  const handleUpdate = () => {
    if (!editingPoll || !formData.question.trim()) {
      toast({ title: 'Please enter a question', variant: 'destructive' });
      return;
    }
    updateMutation.mutate({ id: editingPoll.id, data: formData });
  };

  const openEditDialog = (poll: Poll) => {
    setEditingPoll(poll);
    setFormData({
      question: poll.question,
      options: poll.options as string[] || ['', ''],
      allowMultiple: poll.allowMultiple || false,
      expiresAt: poll.expiresAt ? new Date(poll.expiresAt).toISOString().slice(0, 16) : '',
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-500/10">
                <Vote className="w-5 h-5 text-purple-500" />
              </div>
              <div>
                <h3 className="font-semibold">Poll Manager</h3>
                <p className="text-sm text-muted-foreground">Create interactive polls and collect opinions from your audience</p>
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
              <Button onClick={() => setShowCreateDialog(true)} disabled={!selectedBotId} data-testid="button-create-poll">
                <Plus className="w-4 h-4 mr-2" />
                Create Poll
              </Button>
            </div>
          </div>

          {selectedBotId && (
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search polls..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-polls"
              />
            </div>
          )}

          {!selectedBotId ? (
            <div className="text-center py-12 text-muted-foreground">
              <Vote className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Select a bot to manage polls</p>
            </div>
          ) : isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : filteredPolls.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Vote className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p className="mb-2">No polls found</p>
              <p className="text-sm">Create your first poll to engage your audience</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredPolls.map(poll => (
                <Card key={poll.id} className="hover-elevate">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-purple-500/10">
                          <BarChart3 className="w-4 h-4 text-purple-500" />
                        </div>
                        <div>
                          <h4 className="font-medium">{poll.question}</h4>
                          <p className="text-sm text-muted-foreground">
                            {(poll.options as string[])?.length || 0} options
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={poll.status === 'active' ? 'default' : 'secondary'}>
                          {poll.status}
                        </Badge>
                        <Badge variant="outline">{poll.totalVotes || 0} votes</Badge>
                        <Button size="icon" variant="ghost" onClick={() => openEditDialog(poll)} data-testid={`button-edit-poll-${poll.id}`}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button size="icon" variant="ghost" onClick={() => deleteMutation.mutate(poll.id)} data-testid={`button-delete-poll-${poll.id}`}>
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

      <Dialog open={showCreateDialog || !!editingPoll} onOpenChange={(open) => {
        if (!open) {
          setShowCreateDialog(false);
          setEditingPoll(null);
          resetForm();
        }
      }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingPoll ? 'Edit Poll' : 'Create New Poll'}</DialogTitle>
            <DialogDescription>
              {editingPoll ? 'Update the poll details below' : 'Create a new poll to gather opinions from your contacts'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Question</Label>
              <Input
                value={formData.question}
                onChange={(e) => setFormData(prev => ({ ...prev, question: e.target.value }))}
                placeholder="What would you like to ask?"
                data-testid="input-poll-question"
              />
            </div>
            <div className="space-y-2">
              <Label>Options</Label>
              {formData.options.map((option, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={option}
                    onChange={(e) => updateOption(index, e.target.value)}
                    placeholder={`Option ${index + 1}`}
                    data-testid={`input-poll-option-${index}`}
                  />
                  {formData.options.length > 2 && (
                    <Button size="icon" variant="ghost" onClick={() => removeOption(index)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={addOption} data-testid="button-add-option">
                <Plus className="w-4 h-4 mr-2" />
                Add Option
              </Button>
            </div>
            <div className="space-y-2">
              <Label>Expires At (Optional)</Label>
              <Input
                type="datetime-local"
                value={formData.expiresAt}
                onChange={(e) => setFormData(prev => ({ ...prev, expiresAt: e.target.value }))}
                data-testid="input-poll-expires"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowCreateDialog(false); setEditingPoll(null); resetForm(); }}>
              Cancel
            </Button>
            <Button 
              onClick={editingPoll ? handleUpdate : handleCreate}
              disabled={createMutation.isPending || updateMutation.isPending}
              data-testid="button-save-poll"
            >
              {(createMutation.isPending || updateMutation.isPending) && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {editingPoll ? 'Update' : 'Create'} Poll
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
