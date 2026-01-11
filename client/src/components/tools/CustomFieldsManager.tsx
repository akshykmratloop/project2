import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Database, Plus, Trash2, Edit, Search, Type, Hash, Calendar, ToggleLeft, List, Mail, Phone, Globe, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import type { CustomFieldDefinition } from '@shared/schema';

interface Bot {
  id: number;
  name: string;
}

type FieldType = 'text' | 'number' | 'date' | 'boolean' | 'select' | 'multiselect';

const fieldTypeIcons: Record<FieldType, React.ReactNode> = {
  text: <Type className="w-4 h-4" />,
  number: <Hash className="w-4 h-4" />,
  date: <Calendar className="w-4 h-4" />,
  boolean: <ToggleLeft className="w-4 h-4" />,
  select: <List className="w-4 h-4" />,
  multiselect: <List className="w-4 h-4" />,
};

const fieldTypeLabels: Record<FieldType, string> = {
  text: 'Text',
  number: 'Number',
  date: 'Date',
  boolean: 'Yes/No',
  select: 'Dropdown',
  multiselect: 'Multi-Select',
};

export default function CustomFieldsManager() {
  const { toast } = useToast();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingField, setEditingField] = useState<CustomFieldDefinition | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBotId, setSelectedBotId] = useState<string>('');
  
  const [newField, setNewField] = useState<{
    label: string;
    fieldType: FieldType;
    isRequired: boolean;
    options: string;
    defaultValue: string;
    description: string;
  }>({
    label: '',
    fieldType: 'text',
    isRequired: false,
    options: '',
    defaultValue: '',
    description: '',
  });

  const { data: bots } = useQuery<Bot[]>({
    queryKey: ['/api/bots'],
  });

  const { data: fields = [], isLoading } = useQuery<CustomFieldDefinition[]>({
    queryKey: ['/api/bots', selectedBotId, 'fields'],
    enabled: !!selectedBotId,
  });

  const createFieldMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest('POST', `/api/bots/${selectedBotId}/fields`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'fields'] });
      toast({ title: 'Custom field created successfully!' });
      setShowCreateDialog(false);
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to create field', variant: 'destructive' });
    },
  });

  const updateFieldMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      return apiRequest('PATCH', `/api/fields/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'fields'] });
      toast({ title: 'Custom field updated successfully!' });
      setEditingField(null);
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to update field', variant: 'destructive' });
    },
  });

  const deleteFieldMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest('DELETE', `/api/fields/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'fields'] });
      toast({ title: 'Custom field deleted' });
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to delete field', variant: 'destructive' });
    },
  });

  const filteredFields = fields.filter(field => 
    field.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
    field.key.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const generateKey = (name: string): string => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
  };

  const createField = () => {
    if (!newField.label.trim()) {
      toast({ title: 'Please enter a field name', variant: 'destructive' });
      return;
    }

    if ((newField.fieldType === 'select' || newField.fieldType === 'multiselect') && !newField.options.trim()) {
      toast({ title: 'Please enter options for the dropdown', variant: 'destructive' });
      return;
    }

    const options = (newField.fieldType === 'select' || newField.fieldType === 'multiselect')
      ? newField.options.split(',').map(o => ({ value: o.trim(), label: o.trim() })).filter(o => o.value)
      : [];

    createFieldMutation.mutate({
      key: generateKey(newField.label),
      label: newField.label.trim(),
      fieldType: newField.fieldType,
      isRequired: newField.isRequired,
      options,
      defaultValue: newField.defaultValue || undefined,
      description: newField.description || undefined,
    });
  };

  const updateField = () => {
    if (!editingField || !newField.label.trim()) {
      toast({ title: 'Please enter a field name', variant: 'destructive' });
      return;
    }

    const options = (newField.fieldType === 'select' || newField.fieldType === 'multiselect')
      ? newField.options.split(',').map(o => ({ value: o.trim(), label: o.trim() })).filter(o => o.value)
      : [];

    updateFieldMutation.mutate({
      id: editingField.id,
      data: {
        key: generateKey(newField.label),
        label: newField.label.trim(),
        fieldType: newField.fieldType,
        isRequired: newField.isRequired,
        options,
        defaultValue: newField.defaultValue || undefined,
        description: newField.description || undefined,
      },
    });
  };

  const deleteField = (id: number) => {
    deleteFieldMutation.mutate(id);
  };

  const openEditDialog = (field: CustomFieldDefinition) => {
    setEditingField(field);
    const options = Array.isArray(field.options) 
      ? (field.options as { value: string; label: string }[]).map(o => o.label || o.value).join(', ')
      : '';
    setNewField({
      label: field.label,
      fieldType: (field.fieldType as FieldType) || 'text',
      isRequired: field.isRequired || false,
      options,
      defaultValue: field.defaultValue || '',
      description: field.description || '',
    });
  };

  const resetForm = () => {
    setNewField({
      label: '',
      fieldType: 'text',
      isRequired: false,
      options: '',
      defaultValue: '',
      description: '',
    });
  };

  const closeDialog = () => {
    setShowCreateDialog(false);
    setEditingField(null);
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
              placeholder="Search fields..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-search-fields"
            />
          </div>
        </div>
        <Button 
          onClick={() => setShowCreateDialog(true)} 
          disabled={!selectedBotId}
          data-testid="button-create-field"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Field
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="space-y-3">
          {filteredFields.map(field => (
            <Card key={field.id} className="hover-elevate">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                      {fieldTypeIcons[(field.fieldType as FieldType) || 'text']}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">{field.label}</h4>
                        <Badge variant="outline" className="text-xs">
                          {fieldTypeLabels[(field.fieldType as FieldType) || 'text']}
                        </Badge>
                        {field.isRequired && (
                          <Badge variant="secondary" className="text-xs">Required</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <code className="text-xs bg-muted px-2 py-0.5 rounded font-mono">
                          {`{{${field.key}}}`}
                        </code>
                        {field.description && (
                          <span className="text-xs text-muted-foreground">
                            {field.description}
                          </span>
                        )}
                      </div>
                      {(field.fieldType === 'select' || field.fieldType === 'multiselect') && field.options && (
                        <div className="flex gap-1 mt-2 flex-wrap">
                          {(field.options as { value: string; label: string }[]).slice(0, 5).map(opt => (
                            <Badge key={opt.value} variant="secondary" className="text-xs">
                              {opt.label || opt.value}
                            </Badge>
                          ))}
                          {(field.options as any[]).length > 5 && (
                            <Badge variant="secondary" className="text-xs">
                              +{(field.options as any[]).length - 5} more
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openEditDialog(field)}
                      data-testid={`button-edit-${field.id}`}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteField(field.id)}
                      disabled={deleteFieldMutation.isPending || field.isSystem}
                      data-testid={`button-delete-${field.id}`}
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

      {!isLoading && filteredFields.length === 0 && (
        <div className="text-center py-12">
          <Database className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" />
          <h3 className="text-lg font-medium mb-2">
            {searchQuery ? 'No fields found' : 'No custom fields yet'}
          </h3>
          <p className="text-muted-foreground mb-4">
            {searchQuery 
              ? 'Try a different search term' 
              : 'Create custom fields to store additional data for your contacts'}
          </p>
          {!searchQuery && selectedBotId && (
            <Button onClick={() => setShowCreateDialog(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Field
            </Button>
          )}
        </div>
      )}

      <Dialog open={showCreateDialog || !!editingField} onOpenChange={closeDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingField ? 'Edit Custom Field' : 'Create Custom Field'}</DialogTitle>
            <DialogDescription>
              Define a custom field to store additional data for contacts
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="field-name">Field Name</Label>
              <Input
                id="field-name"
                placeholder="e.g., Company Name"
                value={newField.label}
                onChange={(e) => setNewField({ ...newField, label: e.target.value })}
                data-testid="input-field-name"
              />
              {newField.label && (
                <p className="text-xs text-muted-foreground">
                  Key: <code className="bg-muted px-1 rounded">{generateKey(newField.label)}</code>
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Field Type</Label>
              <Select 
                value={newField.fieldType} 
                onValueChange={(v: FieldType) => setNewField({ ...newField, fieldType: v })}
              >
                <SelectTrigger data-testid="select-field-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(fieldTypeLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      <div className="flex items-center gap-2">
                        {fieldTypeIcons[value as FieldType]}
                        {label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {(newField.fieldType === 'select' || newField.fieldType === 'multiselect') && (
              <div className="space-y-2">
                <Label htmlFor="field-options">Options (comma-separated)</Label>
                <Input
                  id="field-options"
                  placeholder="Option 1, Option 2, Option 3"
                  value={newField.options}
                  onChange={(e) => setNewField({ ...newField, options: e.target.value })}
                  data-testid="input-field-options"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="field-default">Default Value (optional)</Label>
              <Input
                id="field-default"
                placeholder="Default value"
                value={newField.defaultValue}
                onChange={(e) => setNewField({ ...newField, defaultValue: e.target.value })}
                data-testid="input-field-default"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="field-description">Description (optional)</Label>
              <Input
                id="field-description"
                placeholder="Brief description of this field"
                value={newField.description}
                onChange={(e) => setNewField({ ...newField, description: e.target.value })}
                data-testid="input-field-description"
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="field-required">Required Field</Label>
              <Switch
                id="field-required"
                checked={newField.isRequired}
                onCheckedChange={(checked) => setNewField({ ...newField, isRequired: checked })}
                data-testid="switch-required"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>
              Cancel
            </Button>
            <Button 
              onClick={editingField ? updateField : createField}
              disabled={createFieldMutation.isPending || updateFieldMutation.isPending}
              data-testid="button-save-field"
            >
              {(createFieldMutation.isPending || updateFieldMutation.isPending) && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              {editingField ? 'Update Field' : 'Create Field'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
