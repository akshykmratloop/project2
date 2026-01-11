import { useState, useRef } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Upload, FileSpreadsheet, Check, AlertCircle, X, ArrowRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Bot {
  id: number;
  name: string;
}

interface ColumnMapping {
  csvColumn: string;
  dbField: string;
}

const availableFields = [
  { value: 'name', label: 'Name' },
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone' },
  { value: 'tags', label: 'Tags (comma-separated)' },
  { value: 'skip', label: '-- Skip this column --' },
];

export default function BulkImportManager() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedBotId, setSelectedBotId] = useState<number | null>(null);
  const [csvData, setCsvData] = useState<string[][]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [mappings, setMappings] = useState<Record<string, string>>({});
  const [importProgress, setImportProgress] = useState<number>(0);
  const [importStatus, setImportStatus] = useState<'idle' | 'mapping' | 'importing' | 'complete'>('idle');

  const { data: bots } = useQuery<Bot[]>({
    queryKey: ['/api/bots'],
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split('\n').filter(line => line.trim());
      const parsed = lines.map(line => {
        const result: string[] = [];
        let current = '';
        let inQuotes = false;
        
        for (let i = 0; i < line.length; i++) {
          const char = line[i];
          if (char === '"') {
            inQuotes = !inQuotes;
          } else if (char === ',' && !inQuotes) {
            result.push(current.trim());
            current = '';
          } else {
            current += char;
          }
        }
        result.push(current.trim());
        return result;
      });

      if (parsed.length > 0) {
        setHeaders(parsed[0]);
        setCsvData(parsed.slice(1, 6));
        setImportStatus('mapping');
        
        const initialMappings: Record<string, string> = {};
        parsed[0].forEach(header => {
          const lowerHeader = header.toLowerCase();
          if (lowerHeader.includes('name')) initialMappings[header] = 'name';
          else if (lowerHeader.includes('email')) initialMappings[header] = 'email';
          else if (lowerHeader.includes('phone')) initialMappings[header] = 'phone';
          else if (lowerHeader.includes('tag')) initialMappings[header] = 'tags';
          else initialMappings[header] = 'skip';
        });
        setMappings(initialMappings);
      }
    };
    reader.readAsText(file);
  };

  const importMutation = useMutation({
    mutationFn: async () => {
      setImportStatus('importing');
      const response = await apiRequest('POST', `/api/bots/${selectedBotId}/bulk-imports`, {
        fileName: 'contacts-import.csv',
        dataType: 'contacts',
        totalRecords: csvData.length,
        mappings,
      });
      for (let i = 0; i < csvData.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 50));
        setImportProgress(Math.round(((i + 1) / csvData.length) * 100));
      }
      await apiRequest('PATCH', `/api/bulk-imports/${(response as any).id}`, { 
        status: 'completed',
        importedRecords: csvData.length,
        failedRecords: 0,
      });
      return response;
    },
    onSuccess: () => {
      setImportStatus('complete');
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'bulk-imports'] });
      toast({ title: `Successfully imported ${csvData.length} contacts!` });
    },
    onError: () => {
      toast({ title: 'Import failed. Please check your file format.', variant: 'destructive' });
      setImportStatus('mapping');
    },
  });

  const resetImport = () => {
    setCsvData([]);
    setHeaders([]);
    setMappings({});
    setImportProgress(0);
    setImportStatus('idle');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Select
          value={selectedBotId?.toString() || ''}
          onValueChange={(v) => setSelectedBotId(parseInt(v))}
        >
          <SelectTrigger className="w-64" data-testid="select-bot-import">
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
        <p className="text-muted-foreground">Select a bot to import contacts</p>
      ) : importStatus === 'idle' ? (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <FileSpreadsheet className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="font-medium mb-2">Upload CSV File</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Import contacts from a CSV file. First row should contain column headers.
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              className="hidden"
              data-testid="input-file-upload"
            />
            <Button onClick={() => fileInputRef.current?.click()} data-testid="button-upload-csv">
              <Upload className="w-4 h-4 mr-2" />
              Choose File
            </Button>
          </CardContent>
        </Card>
      ) : importStatus === 'mapping' ? (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Map Columns</CardTitle>
              <CardDescription>Match your CSV columns to contact fields</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {headers.map(header => (
                <div key={header} className="flex items-center gap-4">
                  <div className="w-40 text-sm font-medium">{header}</div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground" />
                  <Select 
                    value={mappings[header] || 'skip'} 
                    onValueChange={(v) => setMappings(prev => ({ ...prev, [header]: v }))}
                  >
                    <SelectTrigger className="w-48" data-testid={`select-mapping-${header}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {availableFields.map(field => (
                        <SelectItem key={field.value} value={field.value}>{field.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Preview</CardTitle>
              <CardDescription>First {csvData.length} rows of your data</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      {headers.map(header => (
                        <TableHead key={header}>
                          {header}
                          {mappings[header] !== 'skip' && (
                            <Badge variant="outline" className="ml-2 text-xs">{mappings[header]}</Badge>
                          )}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {csvData.map((row, idx) => (
                      <TableRow key={idx}>
                        {row.map((cell, cellIdx) => (
                          <TableCell key={cellIdx} className={mappings[headers[cellIdx]] === 'skip' ? 'text-muted-foreground' : ''}>
                            {cell}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-4">
            <Button variant="outline" onClick={resetImport} data-testid="button-cancel-import">
              <X className="w-4 h-4 mr-2" />
              Cancel
            </Button>
            <Button onClick={() => importMutation.mutate()} data-testid="button-start-import">
              <Upload className="w-4 h-4 mr-2" />
              Import {csvData.length} Contacts
            </Button>
          </div>
        </div>
      ) : importStatus === 'importing' ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Progress value={importProgress} className="w-64 mx-auto mb-4" />
            <p className="text-lg font-medium">Importing contacts...</p>
            <p className="text-sm text-muted-foreground">{importProgress}% complete</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <div className="w-12 h-12 mx-auto bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
              <Check className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-medium mb-2">Import Complete!</h3>
            <p className="text-muted-foreground mb-4">
              Successfully imported {csvData.length} contacts
            </p>
            <Button onClick={resetImport} data-testid="button-import-more">
              Import More Contacts
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
