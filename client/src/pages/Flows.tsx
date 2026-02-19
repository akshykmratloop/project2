import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import type { Flow, FlowFolder, ErrorLog } from '@shared/types';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger } from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useToast } from '@/hooks/use-toast';
import { useBots } from '@/hooks/use-bots';
import { Link, useLocation } from 'wouter';
import { format, formatDistanceToNow } from 'date-fns';
import { DataTab } from '@/components/data/DataTab';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Workflow,
  Plus,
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
  Play,
  List,
  Grid3X3,
  LayoutList,
  ChevronRight,
  Edit,
  FolderOpen,
  GripVertical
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

type ViewMode = 'list' | 'grid' | 'detail';

function FlowsTab({ botId }: { botId: string }) {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFolder, setSelectedFolder] = useState<string | 'all' | 'unfiled'>('all');
  const [selectedFlows, setSelectedFlows] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    if (typeof window === 'undefined') return 'list';
    const saved = localStorage.getItem('flows-view-mode');
    return (saved as ViewMode) || 'list';
  });

  const [showCreateFlow, setShowCreateFlow] = useState(false);
  const [newFlowName, setNewFlowName] = useState('');
  const [newFlowFolder, setNewFlowFolder] = useState<string>('');

  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderParent, setNewFolderParent] = useState<string>('');

  const [renameDialog, setRenameDialog] = useState<{ open: boolean; flowId: string; name: string }>({ open: false, flowId: '', name: '' });
  const [moveDialog, setMoveDialog] = useState<{ open: boolean; flowId: string }>({ open: false, flowId: '' });
  
  const [folderRenameDialog, setFolderRenameDialog] = useState<{ open: boolean; folderId: string; name: string }>({ open: false, folderId: '', name: '' });
  const [folderDeleteDialog, setFolderDeleteDialog] = useState<{ open: boolean; folderId: string; name: string; flowCount: number }>({ open: false, folderId: '', name: '', flowCount: 0 });
  const [folderMoveDialog, setFolderMoveDialog] = useState<{ open: boolean; folderId: string }>({ open: false, folderId: '' });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('flows-view-mode', viewMode);
    }
  }, [viewMode]);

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

  const createFlowMutation = useMutation({
    mutationFn: async ({ name, folderId }: { name: string; folderId: string | null }) => {
      const res = await fetch(`/api/bots/${botId}/flows`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, folderId, nodes: [], edges: [] }),
        credentials: 'include',
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to create flow');
      }
      return res.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', botId, 'flows'] });
      toast({ title: 'Flow created' });
      setShowCreateFlow(false);
      setNewFlowName('');
      setNewFlowFolder('');
      navigate(`/bot/${botId}/flow/${data.id}`);
    },
    onError: (error: Error) => {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ flowId, isEnabled }: { flowId: string; isEnabled: boolean }) => {
      return apiRequest('PATCH', `/api/flows/${flowId}/status`, { isEnabled });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', botId, 'flows'] });
    },
  });

  const duplicateMutation = useMutation({
    mutationFn: async (flowId: string) => {
      return apiRequest('POST', `/api/flows/${flowId}/duplicate`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', botId, 'flows'] });
      toast({ title: 'Flow duplicated' });
    },
  });

  const renameMutation = useMutation({
    mutationFn: async ({ flowId, name }: { flowId: string; name: string }) => {
      return apiRequest('PATCH', `/api/flows/${flowId}/rename`, { name });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', botId, 'flows'] });
      toast({ title: 'Flow renamed' });
      setRenameDialog({ open: false, flowId: '', name: '' });
    },
  });

  const moveMutation = useMutation({
    mutationFn: async ({ flowId, folderId }: { flowId: string; folderId: string | null }) => {
      return apiRequest('PATCH', `/api/flows/${flowId}/folder`, { folderId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', botId, 'flows'] });
      toast({ title: 'Flow moved' });
      setMoveDialog({ open: false, flowId: '' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (flowId: string) => {
      return apiRequest('DELETE', `/api/flows/${flowId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', botId, 'flows'] });
      toast({ title: 'Flow deleted' });
    },
  });

  const reorderFlowsMutation = useMutation({
    mutationFn: async (flowIds: string[]) => {
      return apiRequest('PATCH', `/api/bots/${botId}/flows/reorder`, { flowIds });
    },
    onMutate: async (flowIds: string[]) => {
      await queryClient.cancelQueries({ queryKey: ['/api/bots', botId, 'flows'] });
      const previousFlows = queryClient.getQueryData<Flow[]>(['/api/bots', botId, 'flows']);
      if (previousFlows) {
        const reorderedFlows = flowIds
          .map(id => previousFlows.find(f => f.id === id))
          .filter((f): f is Flow => f !== undefined);
        const otherFlows = previousFlows.filter(f => !flowIds.includes(f.id));
        queryClient.setQueryData(['/api/bots', botId, 'flows'], [...reorderedFlows, ...otherFlows]);
      }
      return { previousFlows };
    },
    onError: (_err, _flowIds, context) => {
      if (context?.previousFlows) {
        queryClient.setQueryData(['/api/bots', botId, 'flows'], context.previousFlows);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', botId, 'flows'] });
    },
  });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = filteredFlows.findIndex(f => f.id === active.id);
    const newIndex = filteredFlows.findIndex(f => f.id === over.id);
    
    if (oldIndex !== -1 && newIndex !== -1) {
      const newOrder = arrayMove(filteredFlows, oldIndex, newIndex);
      reorderFlowsMutation.mutate(newOrder.map(f => f.id));
    }
  };

  const createFolderMutation = useMutation({
    mutationFn: async ({ name, parentId }: { name: string; parentId: string | null }) => {
      return apiRequest('POST', `/api/bots/${botId}/folders`, { name, parentId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', botId, 'folders'] });
      toast({ title: 'Folder created' });
      setShowCreateFolder(false);
      setNewFolderName('');
      setNewFolderParent('');
    },
  });

  const renameFolderMutation = useMutation({
    mutationFn: async ({ folderId, name }: { folderId: string; name: string }) => {
      return apiRequest('PATCH', `/api/folders/${folderId}`, { name });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', botId, 'folders'] });
      toast({ title: 'Folder renamed' });
      setFolderRenameDialog({ open: false, folderId: '', name: '' });
    },
  });

  const deleteFolderMutation = useMutation({
    mutationFn: async (folderId: string) => {
      return apiRequest('DELETE', `/api/folders/${folderId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', botId, 'folders'] });
      queryClient.invalidateQueries({ queryKey: ['/api/bots', botId, 'flows'] });
      toast({ title: 'Folder deleted' });
      setFolderDeleteDialog({ open: false, folderId: '', name: '', flowCount: 0 });
      if (selectedFolder === folderDeleteDialog.folderId) {
        setSelectedFolder('all');
      }
    },
  });

  const moveFolderMutation = useMutation({
    mutationFn: async ({ folderId, parentId }: { folderId: string; parentId: string | null }) => {
      return apiRequest('PATCH', `/api/folders/${folderId}`, { parentId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', botId, 'folders'] });
      toast({ title: 'Folder moved' });
      setFolderMoveDialog({ open: false, folderId: '' });
    },
  });

  const reorderFoldersMutation = useMutation({
    mutationFn: async (folderIds: string[]) => {
      return apiRequest('PATCH', `/api/bots/${botId}/folders/reorder`, { folderIds });
    },
    onMutate: async (folderIds: string[]) => {
      await queryClient.cancelQueries({ queryKey: ['/api/bots', botId, 'folders'] });
      const previousFolders = queryClient.getQueryData<FlowFolder[]>(['/api/bots', botId, 'folders']);
      if (previousFolders) {
        const reorderedFolders = folderIds
          .map(id => previousFolders.find(f => f.id === id))
          .filter((f): f is FlowFolder => f !== undefined);
        const otherFolders = previousFolders.filter(f => !folderIds.includes(f.id));
        queryClient.setQueryData(['/api/bots', botId, 'folders'], [...reorderedFolders, ...otherFolders]);
      }
      return { previousFolders };
    },
    onError: (_err, _folderIds, context) => {
      if (context?.previousFolders) {
        queryClient.setQueryData(['/api/bots', botId, 'folders'], context.previousFolders);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', botId, 'folders'] });
    },
  });

  const handleFolderDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const rootFolders = buildFolderTree(null);
    const oldIndex = rootFolders.findIndex(f => f.id === active.id);
    const newIndex = rootFolders.findIndex(f => f.id === over.id);
    
    if (oldIndex !== -1 && newIndex !== -1) {
      const newOrder = arrayMove(rootFolders, oldIndex, newIndex);
      reorderFoldersMutation.mutate(newOrder.map(f => f.id));
    }
  };

  const filteredFlows = flowsList?.filter(flow => {
    const matchesSearch = flow.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFolder = 
      selectedFolder === 'all' ||
      (selectedFolder === 'unfiled' && !flow.folderId) ||
      flow.folderId === selectedFolder;
    return matchesSearch && matchesFolder;
  }) || [];

  const copyShareLink = (flowId: string) => {
    const url = `${window.location.origin}/bot/${botId}/flow/${flowId}`;
    navigator.clipboard.writeText(url);
    toast({ title: 'Link copied to clipboard' });
  };

  const getDefaultFolderId = (): string | null => {
    if (selectedFolder === 'all' || selectedFolder === 'unfiled') return null;
    return selectedFolder;
  };

  const buildFolderTree = (parentId: string | null = null): FlowFolder[] => {
    return folders?.filter(f => f.parentId === parentId) || [];
  };

  const getDescendantIds = (folderId: string): string[] => {
    const children = folders?.filter(f => f.parentId === folderId) || [];
    return children.flatMap(child => [child.id, ...getDescendantIds(child.id)]);
  };

  const openDeleteFolderDialog = (folder: FlowFolder) => {
    const flowCount = flowsList?.filter(f => f.folderId === folder.id).length || 0;
    setFolderDeleteDialog({ open: true, folderId: folder.id, name: folder.name, flowCount });
  };

  const renderFolderItem = (folder: FlowFolder, level: number) => {
    const folderFlows = flowsList?.filter(f => f.folderId === folder.id) || [];
    const childFolders = buildFolderTree(folder.id);
    
    return (
      <div key={folder.id}>
        <div 
          className={`w-full flex items-center gap-1 px-2 py-1.5 rounded text-sm text-left hover-elevate group ${selectedFolder === folder.id ? 'bg-accent' : ''}`}
          style={{ paddingLeft: `${8 + level * 16}px` }}
        >
          <button
            onClick={() => setSelectedFolder(folder.id)}
            className="flex-1 flex items-center gap-2 text-left"
            data-testid={`folder-${folder.id}`}
          >
            {childFolders.length > 0 ? (
              <FolderOpen className="w-4 h-4" style={{ color: folder.color || '#6366f1' }} />
            ) : (
              <Folder className="w-4 h-4" style={{ color: folder.color || '#6366f1' }} />
            )}
            <span className="truncate flex-1">{folder.name}</span>
            <Badge variant="secondary" className="text-xs">{folderFlows.length}</Badge>
          </button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-6 w-6 opacity-0 group-hover:opacity-100"
                data-testid={`folder-menu-${folder.id}`}
              >
                <MoreVertical className="w-3 h-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => setFolderRenameDialog({ open: true, folderId: folder.id, name: folder.name })}>
                <Edit className="w-4 h-4 mr-2" />
                Rename Folder
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFolderMoveDialog({ open: true, folderId: folder.id })}>
                <FolderInput className="w-4 h-4 mr-2" />
                Move Folder
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                className="text-destructive"
                onClick={() => openDeleteFolderDialog(folder)}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Folder
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        {childFolders.map(child => renderFolderItem(child, level + 1))}
      </div>
    );
  };

  const SortableFolderItem = ({ folder }: { folder: FlowFolder }) => {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: folder.id });
    const style = {
      transform: CSS.Transform.toString(transform),
      transition,
      opacity: isDragging ? 0.5 : 1,
    };
    
    const folderFlows = flowsList?.filter(f => f.folderId === folder.id) || [];
    const childFolders = buildFolderTree(folder.id);
    
    return (
      <div ref={setNodeRef} style={style}>
        <div 
          className={`w-full flex items-center gap-1 px-2 py-1.5 rounded text-sm text-left hover-elevate group ${selectedFolder === folder.id ? 'bg-accent' : ''}`}
        >
          <div {...attributes} {...listeners} className="cursor-grab text-muted-foreground hover:text-foreground">
            <GripVertical className="w-3 h-3" />
          </div>
          <button
            onClick={() => setSelectedFolder(folder.id)}
            className="flex-1 flex items-center gap-2 text-left"
            data-testid={`folder-${folder.id}`}
          >
            {childFolders.length > 0 ? (
              <FolderOpen className="w-4 h-4" style={{ color: folder.color || '#6366f1' }} />
            ) : (
              <Folder className="w-4 h-4" style={{ color: folder.color || '#6366f1' }} />
            )}
            <span className="truncate flex-1">{folder.name}</span>
            <Badge variant="secondary" className="text-xs">{folderFlows.length}</Badge>
          </button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-6 w-6 opacity-0 group-hover:opacity-100"
                data-testid={`folder-menu-${folder.id}`}
              >
                <MoreVertical className="w-3 h-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => setFolderRenameDialog({ open: true, folderId: folder.id, name: folder.name })}>
                <Edit className="w-4 h-4 mr-2" />
                Rename Folder
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFolderMoveDialog({ open: true, folderId: folder.id })}>
                <FolderInput className="w-4 h-4 mr-2" />
                Move Folder
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                className="text-destructive"
                onClick={() => openDeleteFolderDialog(folder)}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Folder
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        {childFolders.map(child => renderFolderItem(child, 1))}
      </div>
    );
  };

  const SortableFlowRow = ({ flow }: { flow: Flow }) => {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: flow.id });
    const style = {
      transform: CSS.Transform.toString(transform),
      transition,
      opacity: isDragging ? 0.5 : 1,
    };

    return (
      <div
        ref={setNodeRef}
        style={style}
        className="flex items-center gap-2 border-t py-3 px-3 hover-elevate"
        data-testid={`flow-row-${flow.id}`}
      >
        <div {...attributes} {...listeners} className="cursor-grab text-muted-foreground hover:text-foreground">
          <GripVertical className="w-4 h-4" />
        </div>
        <Checkbox 
          checked={selectedFlows.includes(flow.id)}
          onCheckedChange={(checked) => {
            if (checked) setSelectedFlows([...selectedFlows, flow.id]);
            else setSelectedFlows(selectedFlows.filter(id => id !== flow.id));
          }}
        />
        <Link href={`/bot/${botId}/flow/${flow.id}`} className="flex-1">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-amber-500 flex items-center justify-center">
              <Play className="w-3 h-3 text-white" />
            </div>
            <span className="font-medium hover:text-primary cursor-pointer">{flow.name}</span>
          </div>
        </Link>
        <div className="w-24 flex justify-center">
          <Switch
            checked={flow.isEnabled ?? true}
            onCheckedChange={(checked) => updateStatusMutation.mutate({ flowId: flow.id, isEnabled: checked })}
            data-testid={`toggle-flow-${flow.id}`}
          />
        </div>
        <div className="w-40 text-sm text-muted-foreground">
          {flow.updatedAt ? format(new Date(flow.updatedAt), 'yyyy-MM-dd') : '-'}
        </div>
        <div className="w-10">
          {renderFlowMenu(flow)}
        </div>
      </div>
    );
  };

  const renderListView = () => (
    <div className="border rounded-lg overflow-hidden">
      <div className="flex items-center gap-2 bg-muted/50 py-3 px-3">
        <div className="w-4"></div>
        <div className="w-5">
          <Checkbox 
            checked={selectedFlows.length === filteredFlows.length && filteredFlows.length > 0}
            onCheckedChange={(checked) => {
              if (checked) setSelectedFlows(filteredFlows.map(f => f.id));
              else setSelectedFlows([]);
            }}
          />
        </div>
        <div className="flex-1 font-medium text-sm">Name</div>
        <div className="w-24 text-center font-medium text-sm">Status</div>
        <div className="w-40 font-medium text-sm">Modified</div>
        <div className="w-10"></div>
      </div>
      {filteredFlows.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          No flows found. Create your first flow to get started.
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={filteredFlows.map(f => f.id)} strategy={verticalListSortingStrategy}>
            {filteredFlows.map(flow => (
              <SortableFlowRow key={flow.id} flow={flow} />
            ))}
          </SortableContext>
        </DndContext>
      )}
    </div>
  );

  const renderGridView = () => (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {filteredFlows.length === 0 ? (
        <div className="col-span-full text-center py-12 text-muted-foreground">
          No flows found. Create your first flow to get started.
        </div>
      ) : (
        filteredFlows.map(flow => (
          <Card key={flow.id} className="hover-elevate group" data-testid={`flow-card-${flow.id}`}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <Link href={`/bot/${botId}/flow/${flow.id}`}>
                  <div className="w-12 h-12 rounded-lg bg-amber-500/20 flex items-center justify-center cursor-pointer hover:bg-amber-500/30">
                    <Play className="w-6 h-6 text-amber-600" />
                  </div>
                </Link>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={flow.isEnabled ?? true}
                    onCheckedChange={(checked) => updateStatusMutation.mutate({ flowId: flow.id, isEnabled: checked })}
                    className="scale-75"
                  />
                  {renderFlowMenu(flow)}
                </div>
              </div>
              <Link href={`/bot/${botId}/flow/${flow.id}`}>
                <h3 className="font-medium truncate hover:text-primary cursor-pointer">{flow.name}</h3>
              </Link>
              <p className="text-xs text-muted-foreground mt-1">
                {flow.updatedAt ? formatDistanceToNow(new Date(flow.updatedAt), { addSuffix: true }) : 'Never modified'}
              </p>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );

  const renderDetailView = () => (
    <div className="space-y-3">
      {filteredFlows.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          No flows found. Create your first flow to get started.
        </div>
      ) : (
        filteredFlows.map(flow => {
          const folder = folders?.find(f => f.id === flow.folderId);
          return (
            <Card key={flow.id} className="hover-elevate" data-testid={`flow-detail-${flow.id}`}>
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <Link href={`/bot/${botId}/flow/${flow.id}`}>
                    <div className="w-14 h-14 rounded-lg bg-amber-500/20 flex items-center justify-center cursor-pointer hover:bg-amber-500/30">
                      <Play className="w-7 h-7 text-amber-600" />
                    </div>
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Link href={`/bot/${botId}/flow/${flow.id}`}>
                        <h3 className="font-medium hover:text-primary cursor-pointer">{flow.name}</h3>
                      </Link>
                      <Badge variant={flow.isEnabled ? 'default' : 'secondary'}>
                        {flow.isEnabled ? 'Active' : 'Disabled'}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      {folder && (
                        <div className="flex items-center gap-1">
                          <Folder className="w-3 h-3" style={{ color: folder.color || '#6366f1' }} />
                          <span>{folder.name}</span>
                        </div>
                      )}
                      <span>Modified {flow.updatedAt ? formatDistanceToNow(new Date(flow.updatedAt), { addSuffix: true }) : 'never'}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={flow.isEnabled ?? true}
                      onCheckedChange={(checked) => updateStatusMutation.mutate({ flowId: flow.id, isEnabled: checked })}
                    />
                    {renderFlowMenu(flow)}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })
      )}
    </div>
  );

  const renderFlowMenu = (flow: Flow) => (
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
  );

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

        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleFolderDragEnd}>
          <SortableContext items={buildFolderTree(null).map(f => f.id)} strategy={verticalListSortingStrategy}>
            {buildFolderTree(null).map(folder => (
              <SortableFolderItem key={folder.id} folder={folder} />
            ))}
          </SortableContext>
        </DndContext>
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

          <ToggleGroup type="single" value={viewMode} onValueChange={(v) => v && setViewMode(v as ViewMode)}>
            <ToggleGroupItem value="list" aria-label="List view" data-testid="view-list">
              <List className="w-4 h-4" />
            </ToggleGroupItem>
            <ToggleGroupItem value="grid" aria-label="Grid view" data-testid="view-grid">
              <Grid3X3 className="w-4 h-4" />
            </ToggleGroupItem>
            <ToggleGroupItem value="detail" aria-label="Detail view" data-testid="view-detail">
              <LayoutList className="w-4 h-4" />
            </ToggleGroupItem>
          </ToggleGroup>

          <Button onClick={() => {
            setNewFlowFolder(getDefaultFolderId()?.toString() || '');
            setShowCreateFlow(true);
          }} data-testid="button-create-flow">
            <Plus className="w-4 h-4 mr-2" />
            Create New Flow
          </Button>
        </div>

        <ScrollArea className="h-[calc(100%-4rem)]">
          {viewMode === 'list' && renderListView()}
          {viewMode === 'grid' && renderGridView()}
          {viewMode === 'detail' && renderDetailView()}
        </ScrollArea>
      </div>

      <Dialog open={showCreateFlow} onOpenChange={setShowCreateFlow}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Flow</DialogTitle>
            <DialogDescription>Enter a name for your new flow and choose where to save it.</DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="flow-name">Flow Name</Label>
              <Input
                id="flow-name"
                placeholder="My New Flow"
                value={newFlowName}
                onChange={(e) => setNewFlowName(e.target.value)}
                autoFocus
                data-testid="input-new-flow-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="flow-folder">Save to Folder</Label>
              <Select value={newFlowFolder || "__none__"} onValueChange={(v) => setNewFlowFolder(v === "__none__" ? "" : v)}>
                <SelectTrigger data-testid="select-flow-folder">
                  <SelectValue placeholder="No folder (Unfiled)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">No folder (Unfiled)</SelectItem>
                  {folders?.map(folder => (
                    <SelectItem key={folder.id} value={folder.id.toString()}>
                      {folder.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setShowCreateFlow(false)}>
              Cancel
            </Button>
            <Button 
              onClick={() => createFlowMutation.mutate({ 
                name: newFlowName || 'Untitled Flow', 
                folderId: newFlowFolder ? Number(newFlowFolder) : null 
              })}
              disabled={createFlowMutation.isPending}
              data-testid="button-save-new-flow"
            >
              {createFlowMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Create Flow
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showCreateFolder} onOpenChange={setShowCreateFolder}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Folder</DialogTitle>
            <DialogDescription>Organize your flows with folders.</DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="folder-name">Folder Name</Label>
              <Input
                id="folder-name"
                placeholder="My Folder"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                autoFocus
                data-testid="input-new-folder-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="parent-folder">Parent Folder (Optional)</Label>
              <Select value={newFolderParent || "__none__"} onValueChange={(v) => setNewFolderParent(v === "__none__" ? "" : v)}>
                <SelectTrigger data-testid="select-parent-folder">
                  <SelectValue placeholder="No parent (Root level)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">No parent (Root level)</SelectItem>
                  {folders?.map(folder => (
                    <SelectItem key={folder.id} value={folder.id.toString()}>
                      {folder.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => { setShowCreateFolder(false); setNewFolderName(''); setNewFolderParent(''); }}>
              Cancel
            </Button>
            <Button 
              onClick={() => createFolderMutation.mutate({ 
                name: newFolderName, 
                parentId: newFolderParent ? Number(newFolderParent) : null 
              })}
              disabled={!newFolderName.trim() || createFolderMutation.isPending}
              data-testid="button-save-new-folder"
            >
              Create Folder
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={renameDialog.open} onOpenChange={(open) => setRenameDialog({ ...renameDialog, open })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename Flow</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="rename-flow-name">Name</Label>
            <Input
              id="rename-flow-name"
              value={renameDialog.name}
              onChange={(e) => setRenameDialog({ ...renameDialog, name: e.target.value })}
              data-testid="input-rename-flow"
            />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setRenameDialog({ open: false, flowId: '', name: '' })}>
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

      <Dialog open={folderRenameDialog.open} onOpenChange={(open) => setFolderRenameDialog({ ...folderRenameDialog, open })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename Folder</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="rename-folder-name">Name</Label>
            <Input
              id="rename-folder-name"
              value={folderRenameDialog.name}
              onChange={(e) => setFolderRenameDialog({ ...folderRenameDialog, name: e.target.value })}
              data-testid="input-rename-folder"
            />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setFolderRenameDialog({ open: false, folderId: '', name: '' })}>
              Cancel
            </Button>
            <Button 
              onClick={() => renameFolderMutation.mutate({ folderId: folderRenameDialog.folderId, name: folderRenameDialog.name })}
              disabled={!folderRenameDialog.name.trim()}
              data-testid="button-save-folder-rename"
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={folderDeleteDialog.open} onOpenChange={(open) => setFolderDeleteDialog({ ...folderDeleteDialog, open })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Folder</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{folderDeleteDialog.name}"? 
              {folderDeleteDialog.flowCount > 0 && (
                <span className="block mt-2">
                  {folderDeleteDialog.flowCount} flow{folderDeleteDialog.flowCount !== 1 ? 's' : ''} will be moved to Unfiled.
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setFolderDeleteDialog({ open: false, folderId: '', name: '', flowCount: 0 })}>
              Cancel
            </Button>
            <Button 
              variant="destructive"
              onClick={() => deleteFolderMutation.mutate(folderDeleteDialog.folderId)}
              data-testid="button-confirm-delete-folder"
            >
              Delete Folder
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={folderMoveDialog.open} onOpenChange={(open) => setFolderMoveDialog({ ...folderMoveDialog, open })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Move Folder</DialogTitle>
            <DialogDescription>Select a new parent folder or move to root level.</DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-2">
            <button
              onClick={() => moveFolderMutation.mutate({ folderId: folderMoveDialog.folderId, parentId: null })}
              className="w-full flex items-center gap-2 p-3 rounded border hover-elevate text-left"
            >
              <Workflow className="w-4 h-4 text-muted-foreground" />
              Root Level (No parent)
            </button>
            {folders?.filter(f => {
              if (f.id === folderMoveDialog.folderId) return false;
              const descendants = getDescendantIds(folderMoveDialog.folderId);
              return !descendants.includes(f.id);
            }).map(folder => (
              <button
                key={folder.id}
                onClick={() => moveFolderMutation.mutate({ folderId: folderMoveDialog.folderId, parentId: folder.id })}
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

function ErrorLogsTab({ botId }: { botId: string }) {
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

  const getFlowName = (flowId: string | null) => {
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