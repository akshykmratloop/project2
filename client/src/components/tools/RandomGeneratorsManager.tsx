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
import { Plus, Shuffle, Trash2, Edit, Play } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface RandomGenerator {
  id: number;
  botId: number;
  name: string;
  type: string;
  items: string[];
  weights?: number[];
  createdAt: string;
}

interface Bot {
  id: number;
  name: string;
}

export default function RandomGeneratorsManager() {
  const { toast } = useToast();
  const [selectedBotId, setSelectedBotId] = useState<number | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingGenerator, setEditingGenerator] = useState<RandomGenerator | null>(null);
  const [generatorName, setGeneratorName] = useState('');
  const [generatorType, setGeneratorType] = useState('text');
  const [generatorItems, setGeneratorItems] = useState('');
  const [testResult, setTestResult] = useState<string | null>(null);

  const { data: bots } = useQuery<Bot[]>({
    queryKey: ['/api/bots'],
  });

  const { data: generators, isLoading } = useQuery<RandomGenerator[]>({
    queryKey: ['/api/bots', selectedBotId, 'random-generators'],
    enabled: !!selectedBotId,
  });

  const createMutation = useMutation({
    mutationFn: async (data: { name: string; type: string; items: string[] }) => {
      return apiRequest('POST', `/api/bots/${selectedBotId}/random-generators`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'random-generators'] });
      resetForm();
      toast({ title: 'Random generator created successfully' });
    },
    onError: () => {
      toast({ title: 'Failed to create generator', variant: 'destructive' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest('DELETE', `/api/random-generators/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'random-generators'] });
      toast({ title: 'Generator deleted successfully' });
    },
  });

  const resetForm = () => {
    setIsDialogOpen(false);
    setEditingGenerator(null);
    setGeneratorName('');
    setGeneratorType('text');
    setGeneratorItems('');
  };

  const handleSubmit = () => {
    if (!generatorName.trim() || !generatorItems.trim()) {
      toast({ title: 'Please fill all fields', variant: 'destructive' });
      return;
    }
    const items = generatorItems.split('\n').filter(item => item.trim());
    createMutation.mutate({ name: generatorName, type: generatorType, items });
  };

  const testGenerator = (generator: RandomGenerator) => {
    const randomIndex = Math.floor(Math.random() * generator.items.length);
    setTestResult(`${generator.name}: ${generator.items[randomIndex]}`);
    setTimeout(() => setTestResult(null), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Select
          value={selectedBotId?.toString() || ''}
          onValueChange={(v) => setSelectedBotId(parseInt(v))}
        >
          <SelectTrigger className="w-64" data-testid="select-bot-random-gen">
            <SelectValue placeholder="Select a bot" />
          </SelectTrigger>
          <SelectContent>
            {bots?.map((bot) => (
              <SelectItem key={bot.id} value={bot.id.toString()}>{bot.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        <Button onClick={() => setIsDialogOpen(true)} disabled={!selectedBotId} data-testid="button-create-random-gen">
          <Plus className="w-4 h-4 mr-2" />
          Create Generator
        </Button>
      </div>

      {testResult && (
        <Card className="bg-primary/10 border-primary">
          <CardContent className="py-3">
            <div className="flex items-center gap-2">
              <Shuffle className="w-4 h-4" />
              <span className="font-medium">{testResult}</span>
            </div>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <p className="text-muted-foreground">Loading generators...</p>
      ) : !selectedBotId ? (
        <p className="text-muted-foreground">Select a bot to manage random generators</p>
      ) : generators?.length === 0 ? (
        <p className="text-muted-foreground">No random generators yet. Create one to get started.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {generators?.map((gen) => (
            <Card key={gen.id} data-testid={`card-random-gen-${gen.id}`}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Shuffle className="w-4 h-4" />
                    {gen.name}
                  </CardTitle>
                  <Badge variant="secondary">{gen.type}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-3">
                  {gen.items.length} items
                </p>
                <div className="flex flex-wrap gap-1 mb-3">
                  {gen.items.slice(0, 5).map((item, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs">{item}</Badge>
                  ))}
                  {gen.items.length > 5 && (
                    <Badge variant="outline" className="text-xs">+{gen.items.length - 5} more</Badge>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => testGenerator(gen)} data-testid={`button-test-random-gen-${gen.id}`}>
                    <Play className="w-3 h-3 mr-1" />
                    Test
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => deleteMutation.mutate(gen.id)} data-testid={`button-delete-random-gen-${gen.id}`}>
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Random Generator</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Generator Name</Label>
              <Input
                value={generatorName}
                onChange={(e) => setGeneratorName(e.target.value)}
                placeholder="e.g., Greeting Messages"
                data-testid="input-random-gen-name"
              />
            </div>
            <div>
              <Label>Type</Label>
              <Select value={generatorType} onValueChange={setGeneratorType}>
                <SelectTrigger data-testid="select-random-gen-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="text">Text</SelectItem>
                  <SelectItem value="image">Image URL</SelectItem>
                  <SelectItem value="number">Number</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Items (one per line)</Label>
              <Textarea
                value={generatorItems}
                onChange={(e) => setGeneratorItems(e.target.value)}
                placeholder="Enter items, one per line..."
                rows={5}
                data-testid="textarea-random-gen-items"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={resetForm}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={createMutation.isPending} data-testid="button-save-random-gen">
              Create Generator
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
