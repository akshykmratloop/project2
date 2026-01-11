import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { Plus, Tag, Database, Trash2, Edit, Lock, Hash, Calendar, ToggleLeft, List, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Tag as TagType, CustomFieldDefinition } from '@shared/schema';

interface DataTabProps {
  botId: number;
  defaultTab?: 'tags' | 'fields';
}

const TAG_COLORS = [
  '#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', 
  '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1'
];

const TAG_CATEGORIES = [
  { value: 'behavior', label: 'Behavior' },
  { value: 'engagement', label: 'Engagement' },
  { value: 'flow', label: 'Flow' },
  { value: 'channel', label: 'Channel' },
  { value: 'custom', label: 'Custom' },
];

const FIELD_TYPES = [
  { value: 'text', label: 'Text', icon: Tag },
  { value: 'number', label: 'Number', icon: Hash },
  { value: 'date', label: 'Date', icon: Calendar },
  { value: 'boolean', label: 'Yes/No', icon: ToggleLeft },
  { value: 'select', label: 'Dropdown', icon: List },
];

export function DataTab({ botId, defaultTab = 'tags' }: DataTabProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isTagDialogOpen, setIsTagDialogOpen] = useState(false);
  const [isFieldDialogOpen, setIsFieldDialogOpen] = useState(false);
  const [editingTag, setEditingTag] = useState<TagType | null>(null);
  const [editingField, setEditingField] = useState<CustomFieldDefinition | null>(null);

  const [tagForm, setTagForm] = useState({
    name: '',
    description: '',
    color: '#6366f1',
    category: 'custom' as const,
  });

  const [fieldForm, setFieldForm] = useState<{
    key: string;
    label: string;
    description: string;
    fieldType: 'text' | 'number' | 'date' | 'boolean' | 'select' | 'multiselect';
    options: { value: string; label: string }[];
    defaultValue: string;
    isRequired: boolean;
  }>({
    key: '',
    label: '',
    description: '',
    fieldType: 'text',
    options: [],
    defaultValue: '',
    isRequired: false,
  });

  const { data: tags, isLoading: isTagsLoading } = useQuery<(TagType & { assignmentCount: number })[]>({
    queryKey: ['/api/bots', botId, 'tags'],
    queryFn: () => fetch(`/api/bots/${botId}/tags`).then(r => r.json()),
  });

  const { data: fields, isLoading: isFieldsLoading } = useQuery<CustomFieldDefinition[]>({
    queryKey: ['/api/bots', botId, 'fields'],
    queryFn: () => fetch(`/api/bots/${botId}/fields`).then(r => r.json()),
  });

  const createTag = useMutation({
    mutationFn: (data: any) => apiRequest('POST', `/api/bots/${botId}/tags`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', botId, 'tags'] });
      setIsTagDialogOpen(false);
      resetTagForm();
      toast({ title: 'Tag created successfully' });
    },
    onError: () => toast({ title: 'Failed to create tag', variant: 'destructive' }),
  });

  const updateTag = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => apiRequest('PATCH', `/api/tags/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', botId, 'tags'] });
      setIsTagDialogOpen(false);
      setEditingTag(null);
      resetTagForm();
      toast({ title: 'Tag updated successfully' });
    },
    onError: () => toast({ title: 'Failed to update tag', variant: 'destructive' }),
  });

  const deleteTag = useMutation({
    mutationFn: (id: number) => apiRequest('DELETE', `/api/tags/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', botId, 'tags'] });
      toast({ title: 'Tag deleted successfully' });
    },
    onError: () => toast({ title: 'Failed to delete tag', variant: 'destructive' }),
  });

  const createField = useMutation({
    mutationFn: (data: any) => apiRequest('POST', `/api/bots/${botId}/fields`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', botId, 'fields'] });
      setIsFieldDialogOpen(false);
      resetFieldForm();
      toast({ title: 'Field created successfully' });
    },
    onError: () => toast({ title: 'Failed to create field', variant: 'destructive' }),
  });

  const updateField = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => apiRequest('PATCH', `/api/fields/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', botId, 'fields'] });
      setIsFieldDialogOpen(false);
      setEditingField(null);
      resetFieldForm();
      toast({ title: 'Field updated successfully' });
    },
    onError: () => toast({ title: 'Failed to update field', variant: 'destructive' }),
  });

  const deleteField = useMutation({
    mutationFn: (id: number) => apiRequest('DELETE', `/api/fields/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', botId, 'fields'] });
      toast({ title: 'Field deleted successfully' });
    },
    onError: () => toast({ title: 'Failed to delete field', variant: 'destructive' }),
  });

  const resetTagForm = () => {
    setTagForm({ name: '', description: '', color: '#6366f1', category: 'custom' });
  };

  const resetFieldForm = () => {
    setFieldForm({ key: '', label: '', description: '', fieldType: 'text', options: [], defaultValue: '', isRequired: false });
  };

  const openEditTag = (tag: TagType) => {
    setEditingTag(tag);
    setTagForm({
      name: tag.name,
      description: tag.description || '',
      color: tag.color || '#6366f1',
      category: (tag.category as any) || 'custom',
    });
    setIsTagDialogOpen(true);
  };

  const openEditField = (field: CustomFieldDefinition) => {
    setEditingField(field);
    setFieldForm({
      key: field.key,
      label: field.label,
      description: field.description || '',
      fieldType: (field.fieldType as any) || 'text',
      options: (field.options as any) || [],
      defaultValue: field.defaultValue || '',
      isRequired: field.isRequired || false,
    });
    setIsFieldDialogOpen(true);
  };

  const handleTagSubmit = () => {
    if (!tagForm.name.trim()) return;
    if (editingTag) {
      updateTag.mutate({ id: editingTag.id, data: tagForm });
    } else {
      createTag.mutate(tagForm);
    }
  };

  const handleFieldSubmit = () => {
    if (!fieldForm.key.trim() || !fieldForm.label.trim()) return;
    const data = {
      ...fieldForm,
      options: fieldForm.fieldType === 'select' ? fieldForm.options : [],
    };
    if (editingField) {
      updateField.mutate({ id: editingField.id, data });
    } else {
      createField.mutate(data);
    }
  };

  const systemTags = tags?.filter(t => t.isSystem) || [];
  const customTags = tags?.filter(t => !t.isSystem) || [];
  const systemFields = fields?.filter(f => f.isSystem) || [];
  const customFields = fields?.filter(f => !f.isSystem) || [];

  return (
    <Tabs defaultValue={defaultTab} className="w-full">
      <TabsList className="grid w-full grid-cols-2 mb-6">
        <TabsTrigger value="tags" className="gap-2" data-testid="tab-tags">
          <Tag className="w-4 h-4" />
          Tags
        </TabsTrigger>
        <TabsTrigger value="fields" className="gap-2" data-testid="tab-fields">
          <Database className="w-4 h-4" />
          Custom Fields
        </TabsTrigger>
      </TabsList>

      <TabsContent value="tags">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Tags</h3>
              <p className="text-sm text-muted-foreground">Organize contacts with tags for segmentation and filtering</p>
            </div>
            <Dialog open={isTagDialogOpen} onOpenChange={(open) => {
              setIsTagDialogOpen(open);
              if (!open) {
                setEditingTag(null);
                resetTagForm();
              }
            }}>
              <DialogTrigger asChild>
                <Button className="gap-2" data-testid="button-create-tag">
                  <Plus className="w-4 h-4" />
                  Create Tag
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editingTag ? 'Edit Tag' : 'Create Tag'}</DialogTitle>
                  <DialogDescription>
                    {editingTag ? 'Update the tag details' : 'Create a new tag to organize your contacts'}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="tag-name">Name</Label>
                    <Input
                      id="tag-name"
                      value={tagForm.name}
                      onChange={(e) => setTagForm(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="e.g., VIP Customer"
                      data-testid="input-tag-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tag-description">Description</Label>
                    <Textarea
                      id="tag-description"
                      value={tagForm.description}
                      onChange={(e) => setTagForm(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="What does this tag represent?"
                      rows={2}
                      data-testid="input-tag-description"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Select
                      value={tagForm.category}
                      onValueChange={(value) => setTagForm(prev => ({ ...prev, category: value as any }))}
                    >
                      <SelectTrigger data-testid="select-tag-category">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TAG_CATEGORIES.map(cat => (
                          <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Color</Label>
                    <div className="flex gap-2 flex-wrap">
                      {TAG_COLORS.map(color => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setTagForm(prev => ({ ...prev, color }))}
                          className={cn(
                            "w-8 h-8 rounded-full border-2 transition-transform",
                            tagForm.color === color ? "border-foreground scale-110" : "border-transparent"
                          )}
                          style={{ backgroundColor: color }}
                          data-testid={`color-${color}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsTagDialogOpen(false)}>Cancel</Button>
                  <Button 
                    onClick={handleTagSubmit} 
                    disabled={createTag.isPending || updateTag.isPending}
                    data-testid="button-save-tag"
                  >
                    {(createTag.isPending || updateTag.isPending) && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    {editingTag ? 'Update' : 'Create'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {isTagsLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
              {systemTags.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <Lock className="w-4 h-4 text-muted-foreground" />
                      System Tags
                    </CardTitle>
                    <CardDescription>Auto-generated tags based on contact behavior</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {systemTags.map(tag => (
                        <Badge
                          key={tag.id}
                          variant="outline"
                          className="gap-2 py-1.5 px-3"
                          style={{ borderColor: tag.color || undefined }}
                          data-testid={`tag-system-${tag.id}`}
                        >
                          <span 
                            className="w-2 h-2 rounded-full" 
                            style={{ backgroundColor: tag.color || '#6366f1' }}
                          />
                          {tag.name}
                          <span className="text-muted-foreground text-xs">({tag.assignmentCount})</span>
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Custom Tags</CardTitle>
                  <CardDescription>Tags you've created to organize contacts</CardDescription>
                </CardHeader>
                <CardContent>
                  {customTags.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-6">
                      No custom tags yet. Create one to start organizing your contacts.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {customTags.map(tag => (
                        <div 
                          key={tag.id}
                          className="flex items-center justify-between p-3 rounded-lg border group hover-elevate"
                          data-testid={`tag-custom-${tag.id}`}
                        >
                          <div className="flex items-center gap-3">
                            <span 
                              className="w-3 h-3 rounded-full" 
                              style={{ backgroundColor: tag.color || '#6366f1' }}
                            />
                            <div>
                              <p className="font-medium">{tag.name}</p>
                              {tag.description && (
                                <p className="text-sm text-muted-foreground">{tag.description}</p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="text-xs">
                              {tag.assignmentCount} contacts
                            </Badge>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 opacity-0 group-hover:opacity-100"
                              onClick={() => openEditTag(tag)}
                              data-testid={`button-edit-tag-${tag.id}`}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 opacity-0 group-hover:opacity-100 text-destructive"
                              onClick={() => deleteTag.mutate(tag.id)}
                              data-testid={`button-delete-tag-${tag.id}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </TabsContent>

      <TabsContent value="fields">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Custom Fields</h3>
              <p className="text-sm text-muted-foreground">Store additional data about your contacts</p>
            </div>
            <Dialog open={isFieldDialogOpen} onOpenChange={(open) => {
              setIsFieldDialogOpen(open);
              if (!open) {
                setEditingField(null);
                resetFieldForm();
              }
            }}>
              <DialogTrigger asChild>
                <Button className="gap-2" data-testid="button-create-field">
                  <Plus className="w-4 h-4" />
                  Create Field
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editingField ? 'Edit Field' : 'Create Custom Field'}</DialogTitle>
                  <DialogDescription>
                    {editingField ? 'Update the field details' : 'Define a new field to store contact data'}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="field-key">Key</Label>
                      <Input
                        id="field-key"
                        value={fieldForm.key}
                        onChange={(e) => setFieldForm(prev => ({ 
                          ...prev, 
                          key: e.target.value.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '')
                        }))}
                        placeholder="e.g., customer_tier"
                        data-testid="input-field-key"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="field-label">Label</Label>
                      <Input
                        id="field-label"
                        value={fieldForm.label}
                        onChange={(e) => setFieldForm(prev => ({ ...prev, label: e.target.value }))}
                        placeholder="e.g., Customer Tier"
                        data-testid="input-field-label"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="field-description">Description</Label>
                    <Textarea
                      id="field-description"
                      value={fieldForm.description}
                      onChange={(e) => setFieldForm(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="What data does this field store?"
                      rows={2}
                      data-testid="input-field-description"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Field Type</Label>
                    <div className="grid grid-cols-5 gap-2">
                      {FIELD_TYPES.map(type => (
                        <button
                          key={type.value}
                          type="button"
                          onClick={() => setFieldForm(prev => ({ ...prev, fieldType: type.value as any }))}
                          className={cn(
                            "flex flex-col items-center gap-1 p-3 rounded-lg border transition-colors",
                            fieldForm.fieldType === type.value 
                              ? "border-primary bg-primary/5" 
                              : "border-border hover-elevate"
                          )}
                          data-testid={`field-type-${type.value}`}
                        >
                          <type.icon className="w-5 h-5" />
                          <span className="text-xs">{type.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  {fieldForm.fieldType === 'select' && (
                    <div className="space-y-2">
                      <Label>Options (comma-separated)</Label>
                      <Input
                        value={fieldForm.options.map(o => o.label).join(', ')}
                        onChange={(e) => {
                          const labels = e.target.value.split(',').map(s => s.trim()).filter(Boolean);
                          setFieldForm(prev => ({
                            ...prev,
                            options: labels.map(label => ({ value: label.toLowerCase().replace(/\s+/g, '_'), label }))
                          }));
                        }}
                        placeholder="Option 1, Option 2, Option 3"
                        data-testid="input-field-options"
                      />
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Switch
                      id="field-required"
                      checked={fieldForm.isRequired}
                      onCheckedChange={(checked) => setFieldForm(prev => ({ ...prev, isRequired: checked }))}
                    />
                    <Label htmlFor="field-required">Required field</Label>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsFieldDialogOpen(false)}>Cancel</Button>
                  <Button 
                    onClick={handleFieldSubmit} 
                    disabled={createField.isPending || updateField.isPending}
                    data-testid="button-save-field"
                  >
                    {(createField.isPending || updateField.isPending) && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    {editingField ? 'Update' : 'Create'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {isFieldsLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
              {systemFields.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <Lock className="w-4 h-4 text-muted-foreground" />
                      System Fields
                    </CardTitle>
                    <CardDescription>Standard fields for contact information</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {systemFields.map(field => {
                        const FieldIcon = FIELD_TYPES.find(t => t.value === field.fieldType)?.icon || Tag;
                        return (
                          <div
                            key={field.id}
                            className="flex items-center gap-2 p-3 rounded-lg border bg-muted/50"
                            data-testid={`field-system-${field.id}`}
                          >
                            <FieldIcon className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm font-medium">{field.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Custom Fields</CardTitle>
                  <CardDescription>Fields you've created to store additional contact data</CardDescription>
                </CardHeader>
                <CardContent>
                  {customFields.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-6">
                      No custom fields yet. Create one to store additional contact data.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {customFields.map(field => {
                        const FieldIcon = FIELD_TYPES.find(t => t.value === field.fieldType)?.icon || Tag;
                        return (
                          <div 
                            key={field.id}
                            className="flex items-center justify-between p-3 rounded-lg border group hover-elevate"
                            data-testid={`field-custom-${field.id}`}
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                                <FieldIcon className="w-4 h-4 text-muted-foreground" />
                              </div>
                              <div>
                                <p className="font-medium">{field.label}</p>
                                <p className="text-sm text-muted-foreground">
                                  {field.key} · {FIELD_TYPES.find(t => t.value === field.fieldType)?.label}
                                  {field.isRequired && ' · Required'}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 opacity-0 group-hover:opacity-100"
                                onClick={() => openEditField(field)}
                                data-testid={`button-edit-field-${field.id}`}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 opacity-0 group-hover:opacity-100 text-destructive"
                                onClick={() => deleteField.mutate(field.id)}
                                data-testid={`button-delete-field-${field.id}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </TabsContent>
    </Tabs>
  );
}