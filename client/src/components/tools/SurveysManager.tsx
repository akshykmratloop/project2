import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ClipboardList, Plus, Trash2, Edit, Search, Loader2, FileText } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
interface Bot {
  id: number;
  name: string;
}

interface Survey {
  id: number;
  botId: number;
  title: string;
  description: string | null;
  questions: any[];
  status: string;
  responseCount: number;
}

export default function SurveysManager() {
  const { toast } = useToast();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingSurvey, setEditingSurvey] = useState<Survey | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBotId, setSelectedBotId] = useState<string>('');
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    questions: [] as any[],
  });

  const { data: bots } = useQuery<Bot[]>({
    queryKey: ['/api/bots'],
  });

  const { data: surveys = [], isLoading } = useQuery<Survey[]>({
    queryKey: ['/api/bots', selectedBotId, 'surveys'],
    enabled: !!selectedBotId,
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return apiRequest('POST', `/api/bots/${selectedBotId}/surveys`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'surveys'] });
      toast({ title: 'Survey created successfully!' });
      setShowCreateDialog(false);
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to create survey', variant: 'destructive' });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<typeof formData> }) => {
      return apiRequest('PATCH', `/api/surveys/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'surveys'] });
      toast({ title: 'Survey updated successfully!' });
      setEditingSurvey(null);
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to update survey', variant: 'destructive' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest('DELETE', `/api/surveys/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'surveys'] });
      toast({ title: 'Survey deleted' });
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to delete survey', variant: 'destructive' });
    },
  });

  const filteredSurveys = surveys.filter(survey => 
    survey.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const resetForm = () => {
    setFormData({ title: '', description: '', questions: [] });
  };

  const handleCreate = () => {
    if (!formData.title.trim()) {
      toast({ title: 'Please enter a survey title', variant: 'destructive' });
      return;
    }
    createMutation.mutate(formData);
  };

  const handleUpdate = () => {
    if (!editingSurvey || !formData.title.trim()) {
      toast({ title: 'Please enter a survey title', variant: 'destructive' });
      return;
    }
    updateMutation.mutate({ id: editingSurvey.id, data: formData });
  };

  const openEditDialog = (survey: Survey) => {
    setEditingSurvey(survey);
    setFormData({
      title: survey.title,
      description: survey.description || '',
      questions: survey.questions as any[] || [],
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-teal-500/10">
                <ClipboardList className="w-5 h-5 text-teal-500" />
              </div>
              <div>
                <h3 className="font-semibold">Surveys & Questionnaires</h3>
                <p className="text-sm text-muted-foreground">Collect detailed feedback with multi-question surveys</p>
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
              <Button onClick={() => setShowCreateDialog(true)} disabled={!selectedBotId} data-testid="button-create-survey">
                <Plus className="w-4 h-4 mr-2" />
                Create Survey
              </Button>
            </div>
          </div>

          {selectedBotId && (
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search surveys..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-surveys"
              />
            </div>
          )}

          {!selectedBotId ? (
            <div className="text-center py-12 text-muted-foreground">
              <ClipboardList className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Select a bot to manage surveys</p>
            </div>
          ) : isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : filteredSurveys.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <ClipboardList className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p className="mb-2">No surveys found</p>
              <p className="text-sm">Create your first survey to collect customer insights</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredSurveys.map(survey => (
                <Card key={survey.id} className="hover-elevate">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-teal-500/10">
                          <FileText className="w-4 h-4 text-teal-500" />
                        </div>
                        <div>
                          <h4 className="font-medium">{survey.title}</h4>
                          {survey.description && (
                            <p className="text-sm text-muted-foreground line-clamp-1">{survey.description}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={survey.status === 'active' ? 'default' : 'secondary'}>
                          {survey.status}
                        </Badge>
                        <Badge variant="outline">
                          {(survey.questions as any[])?.length || 0} questions
                        </Badge>
                        <Badge variant="outline">{survey.responseCount || 0} responses</Badge>
                        <Button size="icon" variant="ghost" onClick={() => openEditDialog(survey)} data-testid={`button-edit-survey-${survey.id}`}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button size="icon" variant="ghost" onClick={() => deleteMutation.mutate(survey.id)} data-testid={`button-delete-survey-${survey.id}`}>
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

      <Dialog open={showCreateDialog || !!editingSurvey} onOpenChange={(open) => {
        if (!open) {
          setShowCreateDialog(false);
          setEditingSurvey(null);
          resetForm();
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingSurvey ? 'Edit Survey' : 'Create New Survey'}</DialogTitle>
            <DialogDescription>
              {editingSurvey ? 'Update the survey details below' : 'Create a new survey to collect detailed feedback'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Customer Satisfaction Survey"
                data-testid="input-survey-title"
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Help us improve by sharing your experience..."
                data-testid="input-survey-description"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowCreateDialog(false); setEditingSurvey(null); resetForm(); }}>
              Cancel
            </Button>
            <Button 
              onClick={editingSurvey ? handleUpdate : handleCreate}
              disabled={createMutation.isPending || updateMutation.isPending}
              data-testid="button-save-survey"
            >
              {(createMutation.isPending || updateMutation.isPending) && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {editingSurvey ? 'Update' : 'Create'} Survey
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
