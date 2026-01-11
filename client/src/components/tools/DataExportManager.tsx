import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Download, FileText, Users, MessageSquare, BarChart3, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Bot {
  id: number;
  name: string;
}

interface ExportOption {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  fields: string[];
}

const exportOptions: ExportOption[] = [
  {
    id: 'contacts',
    name: 'Contacts',
    description: 'Export all contact profiles with custom fields',
    icon: <Users className="w-5 h-5" />,
    fields: ['id', 'name', 'email', 'phone', 'tags', 'customFields', 'createdAt', 'lastActive'],
  },
  {
    id: 'conversations',
    name: 'Conversations',
    description: 'Export conversation history and messages',
    icon: <MessageSquare className="w-5 h-5" />,
    fields: ['id', 'contactId', 'channel', 'messages', 'startedAt', 'endedAt', 'status'],
  },
  {
    id: 'analytics',
    name: 'Analytics',
    description: 'Export engagement metrics and statistics',
    icon: <BarChart3 className="w-5 h-5" />,
    fields: ['date', 'messages', 'newContacts', 'activeContacts', 'flowTriggers', 'conversions'],
  },
];

export default function DataExportManager() {
  const { toast } = useToast();
  const [selectedBotId, setSelectedBotId] = useState<number | null>(null);
  const [selectedExport, setSelectedExport] = useState<string>('contacts');
  const [selectedFields, setSelectedFields] = useState<string[]>([]);
  const [exportFormat, setExportFormat] = useState<'csv' | 'json'>('csv');

  const { data: bots } = useQuery<Bot[]>({
    queryKey: ['/api/bots'],
  });

  const exportMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/bots/${selectedBotId}/export/${selectedExport}?format=${exportFormat}&fields=${selectedFields.join(',')}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) throw new Error('Export failed');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${selectedExport}-export.${exportFormat}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      return true;
    },
    onSuccess: () => {
      toast({ title: 'Export downloaded successfully!' });
    },
    onError: () => {
      toast({ title: 'Export functionality coming soon', variant: 'destructive' });
    },
  });

  const currentExport = exportOptions.find(e => e.id === selectedExport);

  const toggleField = (field: string) => {
    setSelectedFields(prev => 
      prev.includes(field) 
        ? prev.filter(f => f !== field)
        : [...prev, field]
    );
  };

  const selectAllFields = () => {
    if (currentExport) {
      setSelectedFields(currentExport.fields);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Select
          value={selectedBotId?.toString() || ''}
          onValueChange={(v) => setSelectedBotId(parseInt(v))}
        >
          <SelectTrigger className="w-64" data-testid="select-bot-export">
            <SelectValue placeholder="Select a bot" />
          </SelectTrigger>
          <SelectContent>
            {bots?.map((bot) => (
              <SelectItem key={bot.id} value={bot.id.toString()}>{bot.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {!selectedBotId ? (
        <p className="text-muted-foreground">Select a bot to export data</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <h3 className="font-medium">Select Data Type</h3>
            {exportOptions.map(option => (
              <Card 
                key={option.id}
                className={`cursor-pointer hover-elevate ${selectedExport === option.id ? 'border-primary' : ''}`}
                onClick={() => {
                  setSelectedExport(option.id);
                  setSelectedFields([]);
                }}
                data-testid={`card-export-${option.id}`}
              >
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    {option.icon}
                    {option.name}
                  </CardTitle>
                  <CardDescription>{option.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-medium">Select Fields</h3>
              <Button variant="outline" size="sm" onClick={selectAllFields} data-testid="button-select-all-fields">
                Select All
              </Button>
            </div>
            <Card>
              <CardContent className="pt-4 space-y-3">
                {currentExport?.fields.map(field => (
                  <div key={field} className="flex items-center gap-2">
                    <Checkbox
                      id={field}
                      checked={selectedFields.includes(field)}
                      onCheckedChange={() => toggleField(field)}
                      data-testid={`checkbox-field-${field}`}
                    />
                    <Label htmlFor={field} className="cursor-pointer">{field}</Label>
                  </div>
                ))}
              </CardContent>
            </Card>

            <div>
              <Label>Export Format</Label>
              <Select value={exportFormat} onValueChange={(v) => setExportFormat(v as 'csv' | 'json')}>
                <SelectTrigger data-testid="select-export-format">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="csv">CSV (Spreadsheet)</SelectItem>
                  <SelectItem value="json">JSON (Developer)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button 
              className="w-full" 
              disabled={selectedFields.length === 0 || exportMutation.isPending}
              onClick={() => exportMutation.mutate()}
              data-testid="button-download-export"
            >
              {exportMutation.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Download className="w-4 h-4 mr-2" />
              )}
              Download Export
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
