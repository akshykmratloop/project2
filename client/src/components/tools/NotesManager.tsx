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
import { Plus, StickyNote, Trash2, Edit, Search, Pin } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';

interface BotNote {
  id: number;
  botId: number;
  contactId?: string;
  title: string;
  content: string;
  isPinned: boolean;
  tags: string[];
  createdAt: string;
  createdBy: string;
}

interface Bot {
  id: number;
  name: string;
}

export default function NotesManager() {
  const { toast } = useToast();
  const [selectedBotId, setSelectedBotId] = useState<number | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    isPinned: false,
    tags: '',
  });

  const { data: bots } = useQuery<Bot[]>({
    queryKey: ['/api/bots'],
  });

  const { data: notes, isLoading } = useQuery<BotNote[]>({
    queryKey: ['/api/bots', selectedBotId, 'notes'],
    enabled: !!selectedBotId,
  });

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      return apiRequest('POST', `/api/bots/${selectedBotId}/notes`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'notes'] });
      resetForm();
      toast({ title: 'Note created successfully' });
    },
    onError: () => {
      toast({ title: 'Failed to create note', variant: 'destructive' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest('DELETE', `/api/notes/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'notes'] });
      toast({ title: 'Note deleted successfully' });
    },
  });

  const resetForm = () => {
    setIsDialogOpen(false);
    setFormData({
      title: '',
      content: '',
      isPinned: false,
      tags: '',
    });
  };

  const handleSubmit = () => {
    if (!formData.title.trim() || !formData.content.trim()) {
      toast({ title: 'Please fill required fields', variant: 'destructive' });
      return;
    }

    const data = {
      title: formData.title,
      content: formData.content,
      isPinned: formData.isPinned,
      tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
    };

    createMutation.mutate(data);
  };

  const filteredNotes = notes?.filter(note => 
    note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    note.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    note.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const sortedNotes = filteredNotes?.sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Select
          value={selectedBotId?.toString() || ''}
          onValueChange={(v) => setSelectedBotId(parseInt(v))}
        >
          <SelectTrigger className="w-64" data-testid="select-bot-notes">
            <SelectValue placeholder="Select a bot" />
          </SelectTrigger>
          <SelectContent>
            {bots?.map((bot) => (
              <SelectItem key={bot.id} value={bot.id.toString()}>{bot.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        <Button onClick={() => setIsDialogOpen(true)} disabled={!selectedBotId} data-testid="button-create-note">
          <Plus className="w-4 h-4 mr-2" />
          Add Note
        </Button>
      </div>

      {selectedBotId && (
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notes..."
            className="pl-10"
            data-testid="input-search-notes"
          />
        </div>
      )}

      {isLoading ? (
        <p className="text-muted-foreground">Loading notes...</p>
      ) : !selectedBotId ? (
        <p className="text-muted-foreground">Select a bot to manage notes</p>
      ) : sortedNotes?.length === 0 ? (
        <p className="text-muted-foreground">
          {searchQuery ? 'No notes matching your search' : 'No notes yet. Add one to get started.'}
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {sortedNotes?.map((note) => (
            <Card key={note.id} className={note.isPinned ? 'border-primary' : ''} data-testid={`card-note-${note.id}`}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    {note.isPinned && <Pin className="w-3 h-3 text-primary" />}
                    {note.title}
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground line-clamp-3 mb-3">{note.content}</p>
                {note.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {note.tags.map((tag, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs">{tag}</Badge>
                    ))}
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(note.createdAt), { addSuffix: true })}
                  </span>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={() => deleteMutation.mutate(note.id)}
                    data-testid={`button-delete-note-${note.id}`}
                  >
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
            <DialogTitle>Add Note</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Title</Label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Note title..."
                data-testid="input-note-title"
              />
            </div>
            <div>
              <Label>Content</Label>
              <Textarea
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                placeholder="Write your note here..."
                rows={5}
                data-testid="textarea-note-content"
              />
            </div>
            <div>
              <Label>Tags (comma-separated)</Label>
              <Input
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                placeholder="e.g., important, follow-up"
                data-testid="input-note-tags"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={resetForm}>Cancel</Button>
            <Button 
              onClick={handleSubmit} 
              disabled={createMutation.isPending}
              data-testid="button-save-note"
            >
              Save Note
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
