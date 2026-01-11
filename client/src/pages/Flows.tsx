import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { buildUrl, api } from '@shared/routes';
import type { Flow, FlowFolder, ErrorLog } from '@shared/schema';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { useBots } from '@/hooks/use-bots';
import { Link } from 'wouter';
import { format, formatDistanceToNow } from 'date-fns';
import { DataTab } from '@/components/data/DataTab';
import {
  Workflow,
  Plus,
  Edit,
  Loader2,
  Bot,
  Search,
  MoreVertical,
  Folder,
  FolderPlus,
  Copy,
  Link2,
  BarChart3,
  FolderInput,
  Trash2,
  Type,
  AlertCircle,
  Tag,
  Database,
  ChevronRight,
  ChevronDown,
  Play,
  Pause
} from 'lucide-react';
import { 
  SiFacebook, 
  SiWhatsapp, 
  SiInstagram, 
  SiTelegram 
} from 'react-icons/si';

const channelIcons: Record<string, any> = {
  whatsapp: SiWhatsapp,
  messenger: SiFacebook,
  instagram: SiInstagram,
  telegram: SiTelegram,
};

const channelColors: Record<string, string> = {
  whatsapp: 'text-green-600',
  messenger: 'text-blue-600',
  instagram: 'text-pink-600',
  telegram: 'text-sky-600',
};

interface FlowWithFolder extends Flow {
  folder?: FlowFolder;
}

function FlowsTab({ botId }: { botId: number }) {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFolder, setSelectedFolder] = useState<number | 'all' | 'unfiled'>('all');
  const [selectedFlows, setSelectedFlows] = useState<number[]>([]);
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [renameDialog, setRenameDialog] = useState<{ open: boolean; flowId: number; name: string }>({ open: false, flowId: 0, name: '' });
  const [moveDialog, setMoveDialog] = useState<{ open: boolean; flowId: number }>({ open: false, flowId: 0 });
  const [expandedFolders, setExpandedFolders] = useState<Set<number>>(new Set());

  const { data: flowsList, isLoading: flowsLoading } = useQuery<Flow[]>({
    queryKey: ['/api/bots', botId, 'flows'],
    queryFn: () => fetch(`/api/bots/${botId}/flows`).then(r => r.json()),
    enabled: !!botId,
  });

  const { data: folders } = useQuery<FlowFolder[]>({
    queryKey: ['/api/bots', botId, 'folders'],
    queryFn: () => fetch(`/api/bots/${botId}/folders`).then(r => r.json()),
    enabled: !!botId,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ flowId, isEnabled }: { flowId: number; isEnabled: boolean }) => {
      return apiRequest('PATCH', `/api/flows/${flowId}/status`, { isEnabled });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', botId, 'flows'] });
    },
  });

  const duplicateMutation = useMutation({
    mutationFn: async (flowId: number) => {
      return apiRequest('POST', `/api/flows/${flowId}/duplicate`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', botId, 'flows'] });
      toast({ title: 'Flow duplicated' });
    },
  });

  const renameMutation = useMutation({
    mutationFn: async ({ flowId, name }: { flowId: number; name: string }) => {
      return apiRequest('PATCH', `/api/flows/${flowId}/rename`, { name });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', botId, 'flows'] });
      toast({ title: 'Flow renamed' });
      setRenameDialog({ open: false, flowId: 0, name: '' });
    },
  });

  const moveMutation = useMutation({
    mutationFn: async ({ flowId, folderId }: { flowId: number; folderId: number | null }) => {
      return apiRequest('PATCH', `/api/flows/${flowId}/folder`, { folderId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', botId, 'flows'] });
      toast({ title: 'Flow moved' });
      setMoveDialog({ open: false, flowId: 0 });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (flowId: number) => {
      return apiRequest('DELETE', `/api/flows/${flowId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', botId, 'flows'] });
      toast({ title: 'Flow deleted' });
    },
  });

  const createFolderMutation = useMutation({
    mutationFn: async (name: string) => {
      return apiRequest('POST', `/api/bots/${botId}/folders`, { name });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', botId, 'folders'] });
      toast({ title: 'Folder created' });
      setShowCreateFolder(false);
      setNewFolderName('');
    },
  });

  const filteredFlows = flowsList?.filter(flow => {
    const matchesSearch = flow.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFolder = 
      selectedFolder === 'all' ||
      (selectedFolder === 'unfiled' && !flow.folderId) ||
      flow.folderId === selectedFolder;
    return matchesSearch && matchesFolder;
  }) || [];

  const toggleFolder = (folderId: number) => {
    setExpandedFolders(prev => {
      const next = new Set(prev);
      if (next.has(folderId)) next.delete(folderId);
      else next.add(folderId);
      return next;
    });
  };

  const copyShareLink = (flowId: number) => {
    const url = `${window.location.origin}/bot/${botId}/flow/${flowId}`;
    navigator.clipboard.writeText(url);
    toast({ title: 'Link copied to clipboard' });
  };

  if (flowsLoading) {
    return (
      <div className="h-64 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-16rem)]">
      <div className="w-56 border-r pr-4 space-y-2">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-medium text-sm text-muted-foreground">Folders</h3>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-6 w-6"
            onClick={() => setShowCreateFolder(true)}
            data-testid="button-create-folder"
          >
            <FolderPlus className="w-4 h-4" />
          </Button>
        </div>

        <button
          onClick={() => setSelectedFolder('all')}
          className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm text-left hover-elevate ${selectedFolder === 'all' ? 'bg-accent' : ''}`}
          data-testid="folder-all"
        >
          <Workflow className="w-4 h-4" />
          All Flows
          <Badge variant="secondary" className="ml-auto text-xs">{flowsList?.length || 0}</Badge>
        </button>

        <button
          onClick={() => setSelectedFolder('unfiled')}
          className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm text-left hover-elevate ${selectedFolder === 'unfiled' ? 'bg-accent' : ''}`}
          data-testid="folder-unfiled"
        >
          <Folder className="w-4 h-4 text-muted-foreground" />
          Unfiled
          <Badge variant="secondary" className="ml-auto text-xs">{flowsList?.filter(f => !f.folderId).length || 0}</Badge>
        </button>

        <Separator className="my-2" />

        {folders?.map(folder => {
          const folderFlows = flowsList?.filter(f => f.folderId === folder.id) || [];
          return (
            <button
              key={folder.id}
              onClick={() => setSelectedFolder(folder.id)}
              className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm text-left hover-elevate ${selectedFolder === folder.id ? 'bg-accent' : ''}`}
              data-testid={`folder-${folder.id}`}
            >
              <Folder className="w-4 h-4" style={{ color: folder.color || '#6366f1' }} />
              <span className="truncate flex-1">{folder.name}</span>
              <Badge variant="secondary" className="text-xs">{folderFlows.length}</Badge>
            </button>
          );
        })}

        {showCreateFolder && (
          <div className="p-2 border rounded space-y-2">
            <Input
              placeholder="Folder name"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              autoFocus
              data-testid="input-folder-name"
            />
            <div className="flex gap-2">
              <Button 
                size="sm" 
                onClick={() => createFolderMutation.mutate(newFolderName)}
                disabled={!newFolderName.trim()}
                data-testid="button-save-folder"
              >
                Create
              </Button>
              <Button 
                size="sm" 
                variant="ghost"
                onClick={() => { setShowCreateFolder(false); setNewFolderName(''); }}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 pl-4 space-y-4">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search flows..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
              data-testid="input-search-flows"
            />
          </div>
          <Link href={`/bot/${botId}/flow`}>
            <Button data-testid="button-create-flow">
              <Plus className="w-4 h-4 mr-2" />
              Create New
            </Button>
          </Link>
        </div>

        <ScrollArea className="h-[calc(100%-4rem)]">
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="w-8 px-3 py-3">
                    <Checkbox 
                      checked={selectedFlows.length === filteredFlows.length && filteredFlows.length > 0}
                      onCheckedChange={(checked) => {
                        if (checked) setSelectedFlows(filteredFlows.map(f => f.id));
                        else setSelectedFlows([]);
                      }}
                    />
                  </th>
                  <th className="text-left px-3 py-3 font-medium text-sm">Name</th>
                  <th className="text-center px-3 py-3 font-medium text-sm w-24">Status</th>
                  <th className="text-left px-3 py-3 font-medium text-sm w-40">Modified</th>
                  <th className="w-10 px-3 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {filteredFlows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-12 text-muted-foreground">
                      No flows found. Create your first flow to get started.
                    </td>
                  </tr>
                ) : (
                  filteredFlows.map(flow => (
                    <tr key={flow.id} className="border-t hover-elevate" data-testid={`flow-row-${flow.id}`}>
                      <td className="px-3 py-3">
                        <Checkbox 
                          checked={selectedFlows.includes(flow.id)}
                          onCheckedChange={(checked) => {
                            if (checked) setSelectedFlows([...selectedFlows, flow.id]);
                            else setSelectedFlows(selectedFlows.filter(id => id !== flow.id));
                          }}
                        />
                      </td>
                      <td className="px-3 py-3">
                        <Link href={`/bot/${botId}/flow/${flow.id}`}>
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-amber-500 flex items-center justify-center">
                              <Play className="w-3 h-3 text-white" />
                            </div>
                            <span className="font-medium hover:text-primary cursor-pointer">{flow.name}</span>
                          </div>
                        </Link>
                      </td>
                      <td className="px-3 py-3 text-center">
                        <Switch
                          checked={flow.isEnabled ?? true}
                          onCheckedChange={(checked) => updateStatusMutation.mutate({ flowId: flow.id, isEnabled: checked })}
                          data-testid={`toggle-flow-${flow.id}`}
                        />
                      </td>
                      <td className="px-3 py-3 text-sm text-muted-foreground">
                        {flow.updatedAt ? format(new Date(flow.updatedAt), 'yyyy-MM-dd') : '-'}
                      </td>
                      <td className="px-3 py-3">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8" data-testid={`flow-menu-${flow.id}`}>
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuItem onClick={() => setRenameDialog({ open: true, flowId: flow.id, name: flow.name })}>
                              <Type className="w-4 h-4 mr-2" />
                              Rename
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => duplicateMutation.mutate(flow.id)}>
                              <Copy className="w-4 h-4 mr-2" />
                              Duplicate
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => copyShareLink(flow.id)}>
                              <Link2 className="w-4 h-4 mr-2" />
                              Get Link
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <BarChart3 className="w-4 h-4 mr-2" />
                              View Analytics
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setMoveDialog({ open: true, flowId: flow.id })}>
                              <FolderInput className="w-4 h-4 mr-2" />
                              Move to Folder
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              className="text-destructive"
                              onClick={() => deleteMutation.mutate(flow.id)}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </ScrollArea>
      </div>

      <Dialog open={renameDialog.open} onOpenChange={(open) => setRenameDialog({ ...renameDialog, open })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename Flow</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="flow-name">Name</Label>
            <Input
              id="flow-name"
              value={renameDialog.name}
              onChange={(e) => setRenameDialog({ ...renameDialog, name: e.target.value })}
              data-testid="input-rename-flow"
            />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setRenameDialog({ open: false, flowId: 0, name: '' })}>
              Cancel
            </Button>
            <Button 
              onClick={() => renameMutation.mutate({ flowId: renameDialog.flowId, name: renameDialog.name })}
              disabled={!renameDialog.name.trim()}
              data-testid="button-save-rename"
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={moveDialog.open} onOpenChange={(open) => setMoveDialog({ ...moveDialog, open })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Move to Folder</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-2">
            <button
              onClick={() => moveMutation.mutate({ flowId: moveDialog.flowId, folderId: null })}
              className="w-full flex items-center gap-2 p-3 rounded border hover-elevate text-left"
            >
              <Folder className="w-4 h-4 text-muted-foreground" />
              Unfiled (No folder)
            </button>
            {folders?.map(folder => (
              <button
                key={folder.id}
                onClick={() => moveMutation.mutate({ flowId: moveDialog.flowId, folderId: folder.id })}
                className="w-full flex items-center gap-2 p-3 rounded border hover-elevate text-left"
              >
                <Folder className="w-4 h-4" style={{ color: folder.color || '#6366f1' }} />
                {folder.name}
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ErrorLogsTab({ botId }: { botId: number }) {
  const [channelFilter, setChannelFilter] = useState<string>('all');
  const [page, setPage] = useState(0);
  const limit = 20;

  const { data: flowsList } = useQuery<Flow[]>({
    queryKey: ['/api/bots', botId, 'flows'],
    enabled: !!botId,
  });

  const { data, isLoading } = useQuery<{ logs: ErrorLog[]; total: number }>({
    queryKey: ['/api/bots', botId, 'error-logs', channelFilter, page],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (channelFilter !== 'all') params.append('channel', channelFilter);
      params.append('limit', limit.toString());
      params.append('offset', (page * limit).toString());
      const res = await fetch(`/api/bots/${botId}/error-logs?${params.toString()}`);
      return res.json();
    },
    enabled: !!botId,
  });

  const logs = data?.logs || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / limit);

  const getFlowName = (flowId: number | null) => {
    if (!flowId || !flowsList) return 'Unknown';
    const flow = flowsList.find(f => f.id === flowId);
    return flow?.name || 'Unknown';
  };

  const getErrorBadgeVariant = (errorType: string) => {
    switch (errorType) {
      case 'rate_limited': return 'secondary';
      case 'api_error': return 'destructive';
      case 'invalid_recipient': return 'outline';
      default: return 'destructive';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Select value={channelFilter} onValueChange={setChannelFilter}>
          <SelectTrigger className="w-48" data-testid="select-channel-filter">
            <SelectValue placeholder="All Channels" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Channels</SelectItem>
            <SelectItem value="whatsapp">WhatsApp</SelectItem>
            <SelectItem value="messenger">Messenger</SelectItem>
            <SelectItem value="instagram">Instagram</SelectItem>
            <SelectItem value="telegram">Telegram</SelectItem>
            <SelectItem value="sms">SMS</SelectItem>
            <SelectItem value="email">Email</SelectItem>
          </SelectContent>
        </Select>
        <span className="text-sm text-muted-foreground">
          {total} error{total !== 1 ? 's' : ''} found
        </span>
      </div>

      {isLoading ? (
        <div className="h-64 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      ) : logs.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center text-muted-foreground">
              <AlertCircle className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <h3 className="font-medium mb-2">No Error Logs</h3>
              <p className="text-sm">Great news! No delivery errors have been recorded.</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <ScrollArea className="h-[calc(100vh-20rem)]">
          <div className="space-y-3">
            {logs.map(log => {
              const ChannelIcon = channelIcons[log.channel] || AlertCircle;
              const channelColor = channelColors[log.channel] || 'text-muted-foreground';
              
              return (
                <Card key={log.id} data-testid={`error-log-${log.id}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center">
                        <AlertCircle className="w-5 h-5 text-destructive" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant={getErrorBadgeVariant(log.errorType)}>
                            {log.errorType.replace(/_/g, ' ')}
                          </Badge>
                          {log.errorCode && (
                            <Badge variant="outline" className="font-mono text-xs">
                              {log.errorCode}
                            </Badge>
                          )}
                          <span className="text-xs text-muted-foreground ml-auto">
                            {log.createdAt && formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                          </span>
                        </div>
                        <p className="text-sm mb-2">{log.errorMessage}</p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <ChannelIcon className={`w-3 h-3 ${channelColor}`} />
                            <span className="capitalize">{log.channel}</span>
                          </div>
                          {log.flowId && (
                            <div className="flex items-center gap-1">
                              <Workflow className="w-3 h-3" />
                              <span>{getFlowName(log.flowId)}</span>
                            </div>
                          )}
                          {log.createdAt && (
                            <span>{format(new Date(log.createdAt), 'PPp')}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </ScrollArea>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setPage(p => Math.max(0, p - 1))}
            disabled={page === 0}
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page + 1} of {totalPages}
          </span>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}

export default function Flows() {
  const { data: bots, isLoading } = useBots();
  const botId = bots?.[0]?.id;

  if (isLoading) {
    return (
      <AppLayout>
        <div className="h-[80vh] flex items-center justify-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  if (!bots || bots.length === 0) {
    return (
      <AppLayout>
        <div className="space-y-6 animate-fade-in">
          <div>
            <h1 className="text-2xl font-display font-bold flex items-center gap-2">
              <Workflow className="w-6 h-6" />
              Flows
            </h1>
            <p className="text-muted-foreground">Build and manage your bot conversation flows</p>
          </div>
          <Card>
            <CardContent className="py-16">
              <div className="text-center text-muted-foreground">
                <Bot className="w-16 h-16 mx-auto mb-4 opacity-30" />
                <h3 className="text-lg font-semibold mb-2">No Bots Yet</h3>
                <p className="text-sm max-w-md mx-auto mb-4">
                  Create a bot first to start building conversation flows.
                </p>
                <Link href="/">
                  <Button data-testid="button-go-dashboard">
                    <Plus className="w-4 h-4 mr-2" />
                    Go to Dashboard
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-display font-bold flex items-center gap-2">
            <Workflow className="w-6 h-6" />
            Flows
          </h1>
          <p className="text-muted-foreground">Build and manage your bot conversation flows</p>
        </div>

        <Card>
          <CardContent className="p-0">
            <Tabs defaultValue="flows" className="w-full">
              <div className="border-b px-4">
                <TabsList className="h-auto p-0 bg-transparent">
                  <TabsTrigger 
                    value="flows" 
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3"
                    data-testid="tab-flows"
                  >
                    Flows
                  </TabsTrigger>
                  <TabsTrigger 
                    value="error-logs" 
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3"
                    data-testid="tab-error-logs"
                  >
                    Error Logs
                  </TabsTrigger>
                  <TabsTrigger 
                    value="tags" 
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3"
                    data-testid="tab-tags"
                  >
                    Tags
                  </TabsTrigger>
                  <TabsTrigger 
                    value="custom-fields" 
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3"
                    data-testid="tab-custom-fields"
                  >
                    Custom Fields
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="flows" className="p-4 mt-0">
                <FlowsTab botId={botId!} />
              </TabsContent>

              <TabsContent value="error-logs" className="p-4 mt-0">
                <ErrorLogsTab botId={botId!} />
              </TabsContent>

              <TabsContent value="tags" className="p-4 mt-0">
                <DataTab botId={botId!} defaultTab="tags" />
              </TabsContent>

              <TabsContent value="custom-fields" className="p-4 mt-0">
                <DataTab botId={botId!} defaultTab="fields" />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}