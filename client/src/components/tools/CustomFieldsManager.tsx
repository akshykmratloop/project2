import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Database, Plus, Trash2, Edit, Search, Type, Hash, Calendar, ToggleLeft, List, Mail, Phone, Globe } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type FieldType = 'text' | 'number' | 'date' | 'boolean' | 'select' | 'email' | 'phone' | 'url';

interface CustomField {
  id: string;
  name: string;
  key: string;
  type: FieldType;
  required: boolean;
  options?: string[];
  defaultValue?: string;
  description?: string;
  createdAt: Date;
}

const fieldTypeIcons: Record<FieldType, React.ReactNode> = {
  text: <Type className="w-4 h-4" />,
  number: <Hash className="w-4 h-4" />,
  date: <Calendar className="w-4 h-4" />,
  boolean: <ToggleLeft className="w-4 h-4" />,
  select: <List className="w-4 h-4" />,
  email: <Mail className="w-4 h-4" />,
  phone: <Phone className="w-4 h-4" />,
  url: <Globe className="w-4 h-4" />,
};

const fieldTypeLabels: Record<FieldType, string> = {
  text: 'Text',
  number: 'Number',
  date: 'Date',
  boolean: 'Yes/No',
  select: 'Dropdown',
  email: 'Email',
  phone: 'Phone',
  url: 'URL',
};

export default function CustomFieldsManager() {
  const { toast } = useToast();
  const [fields, setFields] = useState<CustomField[]>([
    { id: '1', name: 'Company', key: 'company', type: 'text', required: false, createdAt: new Date() },
    { id: '2', name: 'Birthday', key: 'birthday', type: 'date', required: false, createdAt: new Date() },
    { id: '3', name: 'Purchase Count', key: 'purchase_count', type: 'number', required: false, defaultValue: '0', createdAt: new Date() },
    { id: '4', name: 'Interests', key: 'interests', type: 'select', required: false, options: ['Technology', 'Fashion', 'Sports', 'Music', 'Travel'], createdAt: new Date() },
  ]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingField, setEditingField] = useState<CustomField | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [newField, setNewField] = useState<{
    name: string;
    type: FieldType;
    required: boolean;
    options: string;
    defaultValue: string;
    description: string;
  }>({
    name: '',
    type: 'text',
    required: false,
    options: '',
    defaultValue: '',
    description: '',
  });

  const filteredFields = fields.filter(field => 
    field.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    field.key.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const generateKey = (name: string): string => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
  };

  const createField = () => {
    if (!newField.name.trim()) {
      toast({ title: 'Please enter a field name', variant: 'destructive' });
      return;
    }

    const key = generateKey(newField.name);
    if (fields.some(f => f.key === key)) {
      toast({ title: 'A field with this key already exists', variant: 'destructive' });
      return;
    }

    if (newField.type === 'select' && !newField.options.trim()) {
      toast({ title: 'Please enter options for the dropdown', variant: 'destructive' });
      return;
    }

    const field: CustomField = {
      id: Date.now().toString(),
      name: newField.name.trim(),
      key,
      type: newField.type,
      required: newField.required,
      options: newField.type === 'select' 
        ? newField.options.split(',').map(o => o.trim()).filter(Boolean)
        : undefined,
      defaultValue: newField.defaultValue || undefined,
      description: newField.description || undefined,
      createdAt: new Date(),
    };

    setFields([field, ...fields]);
    resetForm();
    setShowCreateDialog(false);
    toast({ title: 'Custom field created successfully!' });
  };

  const updateField = () => {
    if (!editingField || !newField.name.trim()) {
      toast({ title: 'Please enter a field name', variant: 'destructive' });
      return;
    }

    const key = generateKey(newField.name);
    if (fields.some(f => f.id !== editingField.id && f.key === key)) {
      toast({ title: 'A field with this key already exists', variant: 'destructive' });
      return;
    }

    setFields(fields.map(f => 
      f.id === editingField.id 
        ? {
            ...f,
            name: newField.name.trim(),
            key,
            type: newField.type,
            required: newField.required,
            options: newField.type === 'select' 
              ? newField.options.split(',').map(o => o.trim()).filter(Boolean)
              : undefined,
            defaultValue: newField.defaultValue || undefined,
            description: newField.description || undefined,
          }
        : f
    ));
    resetForm();
    setEditingField(null);
    toast({ title: 'Custom field updated successfully!' });
  };

  const deleteField = (id: string) => {
    setFields(fields.filter(f => f.id !== id));
    toast({ title: 'Custom field deleted' });
  };

  const openEditDialog = (field: CustomField) => {
    setEditingField(field);
    setNewField({
      name: field.name,
      type: field.type,
      required: field.required,
      options: field.options?.join(', ') || '',
      defaultValue: field.defaultValue || '',
      description: field.description || '',
    });
  };

  const resetForm = () => {
    setNewField({
      name: '',
      type: 'text',
      required: false,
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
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
        <Button onClick={() => setShowCreateDialog(true)} data-testid="button-create-field">
          <Plus className="w-4 h-4 mr-2" />
          Create Field
        </Button>
      </div>

      <div className="space-y-3">
        {filteredFields.map(field => (
          <Card key={field.id} className="hover-elevate">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                    {fieldTypeIcons[field.type]}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{field.name}</h4>
                      <Badge variant="outline" className="text-xs">
                        {fieldTypeLabels[field.type]}
                      </Badge>
                      {field.required && (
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
                    {field.type === 'select' && field.options && (
                      <div className="flex gap-1 mt-2 flex-wrap">
                        {field.options.map(opt => (
                          <Badge key={opt} variant="secondary" className="text-xs">
                            {opt}
                          </Badge>
                        ))}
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

      {filteredFields.length === 0 && (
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
          {!searchQuery && (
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
                value={newField.name}
                onChange={(e) => setNewField({ ...newField, name: e.target.value })}
                data-testid="input-field-name"
              />
              {newField.name && (
                <p className="text-xs text-muted-foreground">
                  Key: <code className="bg-muted px-1 rounded">{generateKey(newField.name)}</code>
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Field Type</Label>
              <Select 
                value={newField.type} 
                onValueChange={(v: FieldType) => setNewField({ ...newField, type: v })}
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

            {newField.type === 'select' && (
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
                checked={newField.required}
                onCheckedChange={(checked) => setNewField({ ...newField, required: checked })}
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
              data-testid="button-save-field"
            >
              {editingField ? 'Update Field' : 'Create Field'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
