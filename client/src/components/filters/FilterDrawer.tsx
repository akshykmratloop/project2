import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Filter, X, Tag, Database, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Tag as TagType, CustomFieldDefinition } from '@shared/schema';

export interface TagFilter {
  tagId: number;
  tagName: string;
  tagColor: string;
  include: boolean;
}

export interface FieldFilter {
  fieldId: number;
  fieldKey: string;
  fieldLabel: string;
  fieldType: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'greater_than' | 'less_than' | 'is_set' | 'is_not_set';
  value: string;
}

export interface FilterState {
  tags: TagFilter[];
  fields: FieldFilter[];
}

interface FilterDrawerProps {
  botId: number;
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  trigger?: React.ReactNode;
}

const FIELD_OPERATORS: Record<string, { value: string; label: string }[]> = {
  text: [
    { value: 'equals', label: 'Equals' },
    { value: 'not_equals', label: 'Does not equal' },
    { value: 'contains', label: 'Contains' },
    { value: 'is_set', label: 'Is set' },
    { value: 'is_not_set', label: 'Is not set' },
  ],
  number: [
    { value: 'equals', label: 'Equals' },
    { value: 'not_equals', label: 'Does not equal' },
    { value: 'greater_than', label: 'Greater than' },
    { value: 'less_than', label: 'Less than' },
    { value: 'is_set', label: 'Is set' },
    { value: 'is_not_set', label: 'Is not set' },
  ],
  date: [
    { value: 'equals', label: 'Equals' },
    { value: 'greater_than', label: 'After' },
    { value: 'less_than', label: 'Before' },
    { value: 'is_set', label: 'Is set' },
    { value: 'is_not_set', label: 'Is not set' },
  ],
  boolean: [
    { value: 'equals', label: 'Is' },
    { value: 'is_set', label: 'Is set' },
    { value: 'is_not_set', label: 'Is not set' },
  ],
  select: [
    { value: 'equals', label: 'Equals' },
    { value: 'not_equals', label: 'Does not equal' },
    { value: 'is_set', label: 'Is set' },
    { value: 'is_not_set', label: 'Is not set' },
  ],
};

export function FilterDrawer({ botId, filters, onFiltersChange, trigger }: FilterDrawerProps) {
  const [open, setOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    tags: true,
    fields: true,
  });

  const { data: tags } = useQuery<(TagType & { assignmentCount: number })[]>({
    queryKey: ['/api/bots', botId, 'tags'],
    queryFn: () => fetch(`/api/bots/${botId}/tags`).then(r => r.json()),
    enabled: open,
  });

  const { data: fields } = useQuery<CustomFieldDefinition[]>({
    queryKey: ['/api/bots', botId, 'fields'],
    queryFn: () => fetch(`/api/bots/${botId}/fields`).then(r => r.json()),
    enabled: open,
  });

  const toggleSection = (section: 'tags' | 'fields') => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const addTagFilter = (tag: TagType & { assignmentCount: number }) => {
    const existing = filters.tags.find(t => t.tagId === tag.id);
    if (existing) return;
    
    onFiltersChange({
      ...filters,
      tags: [...filters.tags, {
        tagId: tag.id,
        tagName: tag.name,
        tagColor: tag.color || '#6366f1',
        include: true,
      }],
    });
  };

  const removeTagFilter = (tagId: number) => {
    onFiltersChange({
      ...filters,
      tags: filters.tags.filter(t => t.tagId !== tagId),
    });
  };

  const toggleTagInclude = (tagId: number) => {
    onFiltersChange({
      ...filters,
      tags: filters.tags.map(t => 
        t.tagId === tagId ? { ...t, include: !t.include } : t
      ),
    });
  };

  const addFieldFilter = (field: CustomFieldDefinition) => {
    onFiltersChange({
      ...filters,
      fields: [...filters.fields, {
        fieldId: field.id,
        fieldKey: field.key,
        fieldLabel: field.label,
        fieldType: field.fieldType || 'text',
        operator: 'equals',
        value: '',
      }],
    });
  };

  const updateFieldFilter = (fieldId: number, updates: Partial<FieldFilter>) => {
    onFiltersChange({
      ...filters,
      fields: filters.fields.map(f => 
        f.fieldId === fieldId ? { ...f, ...updates } : f
      ),
    });
  };

  const removeFieldFilter = (fieldId: number) => {
    onFiltersChange({
      ...filters,
      fields: filters.fields.filter(f => f.fieldId !== fieldId),
    });
  };

  const clearAllFilters = () => {
    onFiltersChange({ tags: [], fields: [] });
  };

  const activeFilterCount = filters.tags.length + filters.fields.length;

  const availableTags = tags?.filter(t => !filters.tags.some(f => f.tagId === t.id)) || [];
  const availableFields = fields?.filter(f => !filters.fields.some(ff => ff.fieldId === f.id)) || [];

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {trigger || (
          <Button variant="outline" className="gap-2" data-testid="button-open-filters">
            <Filter className="w-4 h-4" />
            Filters
            {activeFilterCount > 0 && (
              <Badge variant="secondary" className="ml-1">{activeFilterCount}</Badge>
            )}
          </Button>
        )}
      </SheetTrigger>
      <SheetContent className="w-[400px] sm:w-[540px]">
        <SheetHeader>
          <SheetTitle className="flex items-center justify-between">
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={clearAllFilters}
                data-testid="button-clear-filters"
              >
                Clear all
              </Button>
            )}
          </SheetTitle>
          <SheetDescription>
            Filter contacts by tags and custom fields
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-120px)] mt-6 pr-4">
          <div className="space-y-6">
            <div>
              <button
                onClick={() => toggleSection('tags')}
                className="w-full flex items-center justify-between py-2"
                data-testid="toggle-tags-section"
              >
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4" />
                  <span className="font-medium">Tags</span>
                  {filters.tags.length > 0 && (
                    <Badge variant="secondary" className="text-xs">{filters.tags.length}</Badge>
                  )}
                </div>
                {expandedSections.tags ? (
                  <ChevronUp className="w-4 h-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-muted-foreground" />
                )}
              </button>

              {expandedSections.tags && (
                <div className="space-y-3 mt-2">
                  {filters.tags.length > 0 && (
                    <div className="space-y-2">
                      {filters.tags.map(tagFilter => (
                        <div 
                          key={tagFilter.tagId}
                          className="flex items-center justify-between p-2 rounded-lg border bg-muted/50"
                          data-testid={`active-tag-filter-${tagFilter.tagId}`}
                        >
                          <div className="flex items-center gap-2">
                            <Checkbox
                              checked={tagFilter.include}
                              onCheckedChange={() => toggleTagInclude(tagFilter.tagId)}
                            />
                            <span 
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: tagFilter.tagColor }}
                            />
                            <span className="text-sm">{tagFilter.tagName}</span>
                            <Badge variant={tagFilter.include ? 'default' : 'secondary'} className="text-xs">
                              {tagFilter.include ? 'Include' : 'Exclude'}
                            </Badge>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-6 w-6"
                            onClick={() => removeTagFilter(tagFilter.tagId)}
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {availableTags.map(tag => (
                      <button
                        key={tag.id}
                        onClick={() => addTagFilter(tag)}
                        className="flex items-center gap-1.5 px-2 py-1 rounded-full border text-sm hover-elevate"
                        data-testid={`add-tag-filter-${tag.id}`}
                      >
                        <span 
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: tag.color || '#6366f1' }}
                        />
                        {tag.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Separator />

            <div>
              <button
                onClick={() => toggleSection('fields')}
                className="w-full flex items-center justify-between py-2"
                data-testid="toggle-fields-section"
              >
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4" />
                  <span className="font-medium">Custom Fields</span>
                  {filters.fields.length > 0 && (
                    <Badge variant="secondary" className="text-xs">{filters.fields.length}</Badge>
                  )}
                </div>
                {expandedSections.fields ? (
                  <ChevronUp className="w-4 h-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-muted-foreground" />
                )}
              </button>

              {expandedSections.fields && (
                <div className="space-y-3 mt-2">
                  {filters.fields.length > 0 && (
                    <div className="space-y-3">
                      {filters.fields.map(fieldFilter => {
                        const operators = FIELD_OPERATORS[fieldFilter.fieldType] || FIELD_OPERATORS.text;
                        const needsValue = !['is_set', 'is_not_set'].includes(fieldFilter.operator);
                        
                        return (
                          <div 
                            key={fieldFilter.fieldId}
                            className="p-3 rounded-lg border bg-muted/50 space-y-2"
                            data-testid={`active-field-filter-${fieldFilter.fieldId}`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-medium text-sm">{fieldFilter.fieldLabel}</span>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-6 w-6"
                                onClick={() => removeFieldFilter(fieldFilter.fieldId)}
                              >
                                <X className="w-3 h-3" />
                              </Button>
                            </div>
                            <div className="flex gap-2">
                              <Select
                                value={fieldFilter.operator}
                                onValueChange={(value) => updateFieldFilter(fieldFilter.fieldId, { operator: value as any })}
                              >
                                <SelectTrigger className="w-[140px]">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {operators.map(op => (
                                    <SelectItem key={op.value} value={op.value}>{op.label}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              {needsValue && (
                                fieldFilter.fieldType === 'boolean' ? (
                                  <Select
                                    value={fieldFilter.value}
                                    onValueChange={(value) => updateFieldFilter(fieldFilter.fieldId, { value })}
                                  >
                                    <SelectTrigger className="flex-1">
                                      <SelectValue placeholder="Select value" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="true">Yes</SelectItem>
                                      <SelectItem value="false">No</SelectItem>
                                    </SelectContent>
                                  </Select>
                                ) : (
                                  <Input
                                    type={fieldFilter.fieldType === 'number' ? 'number' : fieldFilter.fieldType === 'date' ? 'date' : 'text'}
                                    value={fieldFilter.value}
                                    onChange={(e) => updateFieldFilter(fieldFilter.fieldId, { value: e.target.value })}
                                    placeholder="Value"
                                    className="flex-1"
                                  />
                                )
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Add field filter</Label>
                    <div className="flex flex-wrap gap-2">
                      {availableFields.map(field => (
                        <button
                          key={field.id}
                          onClick={() => addFieldFilter(field)}
                          className="flex items-center gap-1.5 px-2 py-1 rounded border text-sm hover-elevate"
                          data-testid={`add-field-filter-${field.id}`}
                        >
                          {field.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}

export function FilterBadges({ 
  filters, 
  onRemoveTag, 
  onRemoveField 
}: { 
  filters: FilterState; 
  onRemoveTag: (tagId: number) => void;
  onRemoveField: (fieldId: number) => void;
}) {
  if (filters.tags.length === 0 && filters.fields.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {filters.tags.map(tag => (
        <Badge 
          key={tag.tagId}
          variant={tag.include ? 'default' : 'secondary'}
          className="gap-1 pr-1"
          data-testid={`filter-badge-tag-${tag.tagId}`}
        >
          <span 
            className="w-2 h-2 rounded-full mr-1"
            style={{ backgroundColor: tag.tagColor }}
          />
          {tag.include ? '' : 'NOT '}{tag.tagName}
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-4 w-4 ml-1 hover:bg-transparent"
            onClick={() => onRemoveTag(tag.tagId)}
          >
            <X className="w-3 h-3" />
          </Button>
        </Badge>
      ))}
      {filters.fields.map(field => (
        <Badge 
          key={field.fieldId}
          variant="outline"
          className="gap-1 pr-1"
          data-testid={`filter-badge-field-${field.fieldId}`}
        >
          {field.fieldLabel} {field.operator.replace('_', ' ')} {field.value || ''}
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-4 w-4 ml-1 hover:bg-transparent"
            onClick={() => onRemoveField(field.fieldId)}
          >
            <X className="w-3 h-3" />
          </Button>
        </Badge>
      ))}
    </div>
  );
}