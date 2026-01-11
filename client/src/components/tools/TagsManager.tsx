import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tags, Plus, Trash2, Edit, Users, Search, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import type { Tag } from '@shared/schema';

interface Bot {
  id: number;
  name: string;
}

const colorOptions = [
  '#EF4444', '#F97316', '#F59E0B', '#EAB308', 
  '#84CC16', '#22C55E', '#10B981', '#14B8A6',
  '#06B6D4', '#0EA5E9', '#3B82F6', '#6366F1',
  '#8B5CF6', '#A855F7', '#D946EF', '#EC4899',
];

export default function TagsManager() {
  const { toast } = useToast();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBotId, setSelectedBotId] = useState<string>('');
  
  const [newTag, setNewTag] = useState({
    name: '',
    color: colorOptions[0],
    description: '',
  });

  const { data: bots } = useQuery<Bot[]>({
    queryKey: ['/api/bots'],
  });

  const { data: tags = [], isLoading } = useQuery<(Tag & { assignmentCount?: number })[]>({
    queryKey: ['/api/bots', selectedBotId, 'tags'],
    enabled: !!selectedBotId,
  });

  const createTagMutation = useMutation({
    mutationFn: async (data: { name: string; color: string; description?: string }) => {
      return apiRequest('POST', `/api/bots/${selectedBotId}/tags`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'tags'] });
      toast({ title: 'Tag created successfully!' });
      setShowCreateDialog(false);
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to create tag', variant: 'destructive' });
    },
  });

  const updateTagMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<Tag> }) => {
      return apiRequest('PATCH', `/api/tags/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'tags'] });
      toast({ title: 'Tag updated successfully!' });
      setEditingTag(null);
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to update tag', variant: 'destructive' });
    },
  });

  const deleteTagMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest('DELETE', `/api/tags/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'tags'] });
      toast({ title: 'Tag deleted' });
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to delete tag', variant: 'destructive' });
    },
  });

  const filteredTags = tags.filter(tag => 
    tag.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const createTag = () => {
    if (!newTag.name.trim()) {
      toast({ title: 'Please enter a tag name', variant: 'destructive' });
      return;
    }
    createTagMutation.mutate({
      name: newTag.name.trim(),
      color: newTag.color,
      description: newTag.description || undefined,
    });
  };

  const updateTag = () => {
    if (!editingTag || !newTag.name.trim()) {
      toast({ title: 'Please enter a tag name', variant: 'destructive' });
      return;
    }
    updateTagMutation.mutate({
      id: editingTag.id,
      data: {
        name: newTag.name.trim(),
        color: newTag.color,
        description: newTag.description || undefined,
      },
    });
  };

  const deleteTag = (id: number) => {
    deleteTagMutation.mutate(id);
  };

  const openEditDialog = (tag: Tag) => {
    setEditingTag(tag);
    setNewTag({ name: tag.name, color: tag.color || colorOptions[0], description: tag.description || '' });
  };

  const resetForm = () => {
    setNewTag({
      name: '',
      color: colorOptions[0],
      description: '',
    });
  };

  const closeDialog = () => {
    setShowCreateDialog(false);
    setEditingTag(null);
    resetForm();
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
              placeholder="Search tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-search-tags"
            />
          </div>
        </div>
        <Button 
          onClick={() => setShowCreateDialog(true)} 
          disabled={!selectedBotId}
          data-testid="button-create-tag"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Tag
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTags.map(tag => (
            <Card key={tag.id} className="hover-elevate">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${tag.color}20` }}
                    >
                      <Tags className="w-5 h-5" style={{ color: tag.color || '#6366F1' }} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge 
                          style={{ 
                            backgroundColor: tag.color || '#6366F1', 
                            color: 'white',
                            borderColor: tag.color || '#6366F1'
                          }}
                        >
                          {tag.name}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-1 mt-1 text-sm text-muted-foreground">
                        <Users className="w-3 h-3" />
                        {tag.usageCount || 0} contacts
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => openEditDialog(tag)}
                      data-testid={`button-edit-${tag.id}`}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => deleteTag(tag.id)}
                      disabled={deleteTagMutation.isPending}
                      data-testid={`button-delete-${tag.id}`}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!isLoading && filteredTags.length === 0 && (
        <div className="text-center py-12">
          <Tags className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" />
          <h3 className="text-lg font-medium mb-2">
            {searchQuery ? 'No tags found' : 'No tags yet'}
          </h3>
          <p className="text-muted-foreground mb-4">
            {searchQuery 
              ? 'Try a different search term' 
              : 'Create tags to organize and segment your contacts'}
          </p>
          {!searchQuery && selectedBotId && (
            <Button onClick={() => setShowCreateDialog(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Tag
            </Button>
          )}
        </div>
      )}

      <Dialog open={showCreateDialog || !!editingTag} onOpenChange={closeDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingTag ? 'Edit Tag' : 'Create Tag'}</DialogTitle>
            <DialogDescription>
              {editingTag ? 'Update the tag details below' : 'Create a new tag to organize your contacts'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="tag-name">Tag Name</Label>
              <Input
                id="tag-name"
                placeholder="e.g., VIP Customer"
                value={newTag.name}
                onChange={(e) => setNewTag({ ...newTag, name: e.target.value })}
                data-testid="input-tag-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tag-description">Description (optional)</Label>
              <Input
                id="tag-description"
                placeholder="Brief description of this tag"
                value={newTag.description}
                onChange={(e) => setNewTag({ ...newTag, description: e.target.value })}
                data-testid="input-tag-description"
              />
            </div>

            <div className="space-y-2">
              <Label>Color</Label>
              <div className="grid grid-cols-8 gap-2">
                {colorOptions.map(color => (
                  <button
                    key={color}
                    type="button"
                    className={`w-8 h-8 rounded-lg transition-all ${
                      newTag.color === color 
                        ? 'ring-2 ring-offset-2 ring-primary scale-110' 
                        : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: color }}
                    onClick={() => setNewTag({ ...newTag, color })}
                    data-testid={`color-${color.replace('#', '')}`}
                  />
                ))}
              </div>
            </div>

            <div className="pt-4">
              <Label>Preview</Label>
              <div className="mt-2">
                <Badge 
                  style={{ 
                    backgroundColor: newTag.color, 
                    color: 'white',
                    borderColor: newTag.color 
                  }}
                >
                  {newTag.name || 'Tag Name'}
                </Badge>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>
              Cancel
            </Button>
            <Button 
              onClick={editingTag ? updateTag : createTag}
              disabled={createTagMutation.isPending || updateTagMutation.isPending}
              data-testid="button-save-tag"
            >
              {(createTagMutation.isPending || updateTagMutation.isPending) && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              {editingTag ? 'Update Tag' : 'Create Tag'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
