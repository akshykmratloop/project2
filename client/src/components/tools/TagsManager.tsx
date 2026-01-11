import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Tags, Plus, Trash2, Edit, Users, Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Tag {
  id: string;
  name: string;
  color: string;
  contactCount: number;
  createdAt: Date;
}

const colorOptions = [
  '#EF4444', '#F97316', '#F59E0B', '#EAB308', 
  '#84CC16', '#22C55E', '#10B981', '#14B8A6',
  '#06B6D4', '#0EA5E9', '#3B82F6', '#6366F1',
  '#8B5CF6', '#A855F7', '#D946EF', '#EC4899',
];

export default function TagsManager() {
  const { toast } = useToast();
  const [tags, setTags] = useState<Tag[]>([
    { id: '1', name: 'VIP Customer', color: '#EF4444', contactCount: 45, createdAt: new Date() },
    { id: '2', name: 'Newsletter', color: '#3B82F6', contactCount: 230, createdAt: new Date() },
    { id: '3', name: 'Interested', color: '#22C55E', contactCount: 89, createdAt: new Date() },
    { id: '4', name: 'Support Needed', color: '#F59E0B', contactCount: 12, createdAt: new Date() },
  ]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [newTag, setNewTag] = useState({
    name: '',
    color: colorOptions[0],
  });

  const filteredTags = tags.filter(tag => 
    tag.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const createTag = () => {
    if (!newTag.name.trim()) {
      toast({ title: 'Please enter a tag name', variant: 'destructive' });
      return;
    }

    if (tags.some(t => t.name.toLowerCase() === newTag.name.toLowerCase())) {
      toast({ title: 'A tag with this name already exists', variant: 'destructive' });
      return;
    }

    const tag: Tag = {
      id: Date.now().toString(),
      name: newTag.name.trim(),
      color: newTag.color,
      contactCount: 0,
      createdAt: new Date(),
    };

    setTags([tag, ...tags]);
    setNewTag({ name: '', color: colorOptions[0] });
    setShowCreateDialog(false);
    toast({ title: 'Tag created successfully!' });
  };

  const updateTag = () => {
    if (!editingTag || !newTag.name.trim()) {
      toast({ title: 'Please enter a tag name', variant: 'destructive' });
      return;
    }

    if (tags.some(t => t.id !== editingTag.id && t.name.toLowerCase() === newTag.name.toLowerCase())) {
      toast({ title: 'A tag with this name already exists', variant: 'destructive' });
      return;
    }

    setTags(tags.map(t => 
      t.id === editingTag.id 
        ? { ...t, name: newTag.name.trim(), color: newTag.color }
        : t
    ));
    setEditingTag(null);
    setNewTag({ name: '', color: colorOptions[0] });
    toast({ title: 'Tag updated successfully!' });
  };

  const deleteTag = (id: string) => {
    setTags(tags.filter(t => t.id !== id));
    toast({ title: 'Tag deleted' });
  };

  const openEditDialog = (tag: Tag) => {
    setEditingTag(tag);
    setNewTag({ name: tag.name, color: tag.color });
  };

  const closeDialog = () => {
    setShowCreateDialog(false);
    setEditingTag(null);
    setNewTag({ name: '', color: colorOptions[0] });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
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
        <Button onClick={() => setShowCreateDialog(true)} data-testid="button-create-tag">
          <Plus className="w-4 h-4 mr-2" />
          Create Tag
        </Button>
      </div>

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
                    <Tags className="w-5 h-5" style={{ color: tag.color }} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge 
                        style={{ 
                          backgroundColor: tag.color, 
                          color: 'white',
                          borderColor: tag.color 
                        }}
                      >
                        {tag.name}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1 mt-1 text-sm text-muted-foreground">
                      <Users className="w-3 h-3" />
                      {tag.contactCount} contacts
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

      {filteredTags.length === 0 && (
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
          {!searchQuery && (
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
              data-testid="button-save-tag"
            >
              {editingTag ? 'Update Tag' : 'Create Tag'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
