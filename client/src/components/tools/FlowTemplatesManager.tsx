import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { FileText, Search, Download, Star, Users, Filter } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface FlowTemplate {
  id: number;
  name: string;
  description: string;
  category: string;
  thumbnail?: string;
  flowData: Record<string, unknown>;
  isPublic: boolean;
  isFeatured: boolean;
  usageCount: number;
  createdAt: string;
}

interface Bot {
  id: number;
  name: string;
}

const categories = [
  { value: 'all', label: 'All Categories' },
  { value: 'lead-generation', label: 'Lead Generation' },
  { value: 'customer-support', label: 'Customer Support' },
  { value: 'e-commerce', label: 'E-commerce' },
  { value: 'appointment', label: 'Appointment Booking' },
  { value: 'survey', label: 'Surveys & Feedback' },
  { value: 'welcome', label: 'Welcome Flows' },
  { value: 'faq', label: 'FAQ Bot' },
];

export default function FlowTemplatesManager() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedTemplate, setSelectedTemplate] = useState<FlowTemplate | null>(null);
  const [targetBotId, setTargetBotId] = useState<number | null>(null);

  const { data: templates, isLoading } = useQuery<FlowTemplate[]>({
    queryKey: ['/api/flow-templates'],
  });

  const { data: bots } = useQuery<Bot[]>({
    queryKey: ['/api/bots'],
  });

  const useMutation_ = useMutation({
    mutationFn: async ({ templateId, botId }: { templateId: number; botId: number }) => {
      return apiRequest('POST', `/api/flow-templates/${templateId}/use`, { botId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/flow-templates'] });
      setSelectedTemplate(null);
      setTargetBotId(null);
      toast({ title: 'Template applied successfully! Check your bot flows.' });
    },
    onError: () => {
      toast({ title: 'Failed to apply template', variant: 'destructive' });
    },
  });

  const filteredTemplates = templates?.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          template.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleUseTemplate = () => {
    if (!selectedTemplate || !targetBotId) {
      toast({ title: 'Please select a bot', variant: 'destructive' });
      return;
    }
    useMutation_.mutate({ templateId: selectedTemplate.id, botId: targetBotId });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search templates..."
            className="pl-10"
            data-testid="input-search-templates"
          />
        </div>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-48" data-testid="select-template-category">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {categories.map(cat => (
              <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground">Loading templates...</p>
      ) : filteredTemplates?.length === 0 ? (
        <div className="text-center py-12">
          <FileText className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground">
            {searchQuery || selectedCategory !== 'all' 
              ? 'No templates matching your criteria' 
              : 'No templates available yet'}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredTemplates?.map((template) => (
            <Card key={template.id} className="hover-elevate cursor-pointer" onClick={() => setSelectedTemplate(template)} data-testid={`card-template-${template.id}`}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    {template.isFeatured && <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />}
                    {template.name}
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="pb-2">
                <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{template.description}</p>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{template.category}</Badge>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground ml-auto">
                    <Users className="w-3 h-3" />
                    {template.usageCount} uses
                  </div>
                </div>
              </CardContent>
              <CardFooter className="pt-2">
                <Button size="sm" className="w-full" data-testid={`button-use-template-${template.id}`}>
                  <Download className="w-3 h-3 mr-2" />
                  Use Template
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!selectedTemplate} onOpenChange={() => setSelectedTemplate(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Use Template: {selectedTemplate?.name}</DialogTitle>
            <DialogDescription>{selectedTemplate?.description}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Select Bot to Apply Template</Label>
              <Select
                value={targetBotId?.toString() || ''}
                onValueChange={(v) => setTargetBotId(parseInt(v))}
              >
                <SelectTrigger data-testid="select-target-bot">
                  <SelectValue placeholder="Choose a bot" />
                </SelectTrigger>
                <SelectContent>
                  {bots?.map((bot) => (
                    <SelectItem key={bot.id} value={bot.id.toString()}>{bot.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <p className="text-sm text-muted-foreground">
              This will create a new flow in the selected bot using this template's structure.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedTemplate(null)}>Cancel</Button>
            <Button 
              onClick={handleUseTemplate}
              disabled={!targetBotId || useMutation_.isPending}
              data-testid="button-confirm-use-template"
            >
              Apply Template
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
