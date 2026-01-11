import { useState } from 'react';
import { Node } from 'reactflow';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { useUpload } from '@/hooks/use-upload';
import { 
  X, 
  Plus,
  ChevronRight,
  ChevronLeft,
  ChevronUp,
  ChevronDown,
  Type, 
  Image, 
  CreditCard,
  Keyboard,
  Video, 
  List,
  MessageSquare,
  Clock,
  Paperclip,
  Volume2,
  FileText,
  Zap,
  GitBranch,
  Store,
  ShoppingCart,
  MapPin,
  Inbox,
  Tag,
  Users,
  Settings,
  Bell,
  Database,
  Table,
  Activity,
  MessageCircle,
  Radio,
  Trash2,
  Code,
  Webhook,
  MoreHorizontal,
  Wrench,
  GripVertical,
  Upload,
  Loader2
} from 'lucide-react';
import { SiWhatsapp, SiMessenger, SiInstagram, SiTelegram } from 'react-icons/si';

interface ContentBlock {
  id: string;
  type: string;
  payload: Record<string, any>;
}

interface NodeEditorPanelProps {
  node: Node | null;
  onClose: () => void;
  onUpdateNode: (nodeId: string, data: any) => void;
}

const CHANNELS = [
  { id: 'whatsapp', name: 'WhatsApp', icon: SiWhatsapp },
  { id: 'messenger', name: 'Messenger', icon: SiMessenger },
  { id: 'instagram', name: 'Instagram', icon: SiInstagram },
  { id: 'telegram', name: 'Telegram', icon: SiTelegram },
  { id: 'omnichannel', name: 'All Channels', icon: MessageSquare },
];

const CONTENT_ITEMS = [
  { id: 'text', name: 'Text', icon: Type },
  { id: 'image', name: 'Image', icon: Image },
  { id: 'card', name: 'Card', icon: CreditCard },
  { id: 'user_input', name: 'Get User Data', icon: Keyboard },
  { id: 'video', name: 'Video', icon: Video },
  { id: 'options_list', name: 'Options List', icon: List },
  { id: 'template', name: 'Template Message', icon: MessageSquare, badge: 'Pro' },
  { id: 'typing', name: 'Typing', icon: Clock },
  { id: 'file', name: 'File', icon: Paperclip, hasSubmenu: true },
  { id: 'actions', name: 'Actions', icon: Zap, hasSubmenu: true },
  { id: 'whatsapp_flows', name: 'WhatsApp Flows', icon: GitBranch },
  { id: 'catalog', name: 'View catalog', icon: Store },
  { id: 'products', name: 'Send Products', icon: ShoppingCart },
  { id: 'location', name: 'Location', icon: MapPin },
];

const FILE_SUBMENU = [
  { id: 'audio', name: 'Audio', icon: Volume2 },
  { id: 'document', name: 'Others', icon: FileText },
];

const ACTIONS_SUBMENU = [
  { id: 'inbox', name: 'Inbox', icon: Inbox, hasSubmenu: true },
  { id: 'add_tag', name: 'Add Tag', icon: Tag },
  { id: 'remove_tag', name: 'Remove Tag', icon: Tag },
  { id: 'notify_admins', name: 'Notify Admins', icon: Bell },
  { id: 'set_field', name: 'Set Custom Field', icon: Database },
  { id: 'clear_field', name: 'Clear Custom Field', icon: Database },
  { id: 'pipelines', name: 'Pipelines', icon: Activity },
  { id: 'google_sheets', name: 'Google Sheets', icon: Table },
  { id: 'log_events', name: 'Log Custom Events', icon: Activity },
  { id: 'sms', name: 'SMS', icon: MessageCircle },
  { id: 'messenger_action', name: 'Messenger', icon: SiMessenger },
  { id: 'instagram_action', name: 'Instagram', icon: SiInstagram },
  { id: 'subscribe', name: 'Subscribe to receive broadcasts', icon: Radio },
  { id: 'unsubscribe', name: 'Unsubscribe from all broadcast', icon: Radio },
  { id: 'delete_contact', name: 'Delete Contact', icon: Trash2 },
  { id: 'external_api', name: 'External API Request', icon: Code },
  { id: 'trigger', name: 'Trigger', icon: Webhook, hasSubmenu: true },
  { id: 'tools', name: 'Tools', icon: Wrench, hasSubmenu: true },
];

const INBOX_SUBMENU = [
  { id: 'transfer_human', name: 'Transfer Conversation to Human', icon: Users },
  { id: 'transfer_bot', name: 'Transfer Conversation to bot', icon: MessageSquare },
  { id: 'assign_admin', name: 'Assign Conversation to an Admin', icon: Users },
  { id: 'round_robin', name: 'Round Robin (Assign Conversations Equally)', icon: Users },
  { id: 'remove_assignment', name: 'Remove Assignment', icon: Users },
  { id: 'add_notes', name: 'Add Notes', icon: FileText },
  { id: 'mark_followup', name: 'Mark Conversation as Follow Up', icon: Settings },
  { id: 'remove_followup', name: 'Remove Conversation From Follow Up', icon: Settings },
  { id: 'archive', name: 'Archive', icon: Inbox },
  { id: 'unarchive', name: 'Unarchive', icon: Inbox },
  { id: 'block', name: 'Block Contact', icon: Trash2 },
];

const TRIGGER_SUBMENU = [
  { id: 'trigger_zapier', name: 'Zapier', icon: Webhook },
  { id: 'trigger_make', name: 'Make (Integromat)', icon: Webhook },
  { id: 'trigger_pabbly', name: 'Pabbly Connect', icon: Webhook },
];

const TOOLS_SUBMENU = [
  { id: 'json_parse', name: 'JSON Parse', icon: Code },
  { id: 'format_date', name: 'Format Date', icon: Clock },
  { id: 'random_generate', name: 'Random Generate', icon: Wrench },
  { id: 'character_counter', name: 'Character Counter', icon: FileText },
];

type MenuLevel = 'main' | 'file' | 'actions' | 'inbox' | 'trigger' | 'tools';

function ImageBlockEditor({ block, onUpdate }: { block: ContentBlock; onUpdate: (payload: Record<string, any>) => void }) {
  const [imageError, setImageError] = useState(false);
  const url = block.payload.url || '';
  const { uploadFile, isUploading, error } = useUpload({
    onSuccess: (response) => {
      onUpdate({ ...block.payload, url: response.objectPath });
    },
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageError(false);
      const result = await uploadFile(file);
      if (!result) {
        setImageError(true);
      }
    }
  };
  
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input
          value={url}
          onChange={(e) => {
            setImageError(false);
            onUpdate({ ...block.payload, url: e.target.value });
          }}
          placeholder="Image URL (https://...)"
          className="text-sm flex-1"
          data-testid="input-image-url"
        />
        <label>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
            data-testid="input-image-file"
          />
          <Button
            type="button"
            size="icon"
            variant="outline"
            disabled={isUploading}
            asChild
          >
            <span>
              {isUploading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Upload className="w-4 h-4" />
              )}
            </span>
          </Button>
        </label>
      </div>
      <Input
        value={block.payload.caption || ''}
        onChange={(e) => onUpdate({ ...block.payload, caption: e.target.value })}
        placeholder="Caption (optional)"
        className="text-sm"
        data-testid="input-image-caption"
      />
      {url && !imageError && (
        <div className="mt-2 rounded overflow-hidden border">
          <img 
            src={url} 
            alt="Preview" 
            className="w-full h-24 object-cover" 
            onError={() => setImageError(true)} 
          />
        </div>
      )}
      {imageError && url && (
        <div className="mt-2 p-2 text-xs text-muted-foreground bg-muted rounded">
          Unable to load image preview
        </div>
      )}
      {error && (
        <div className="mt-2 p-2 text-xs text-destructive bg-destructive/10 rounded">
          Upload failed: {error.message}
        </div>
      )}
    </div>
  );
}

function VideoBlockEditor({ block, onUpdate }: { block: ContentBlock; onUpdate: (payload: Record<string, any>) => void }) {
  const [uploadError, setUploadError] = useState<string | null>(null);
  const url = block.payload.url || '';
  const { uploadFile, isUploading } = useUpload({
    onSuccess: (response) => {
      setUploadError(null);
      onUpdate({ ...block.payload, url: response.objectPath });
    },
    onError: (error) => {
      setUploadError(error.message);
    },
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadError(null);
      await uploadFile(file);
    }
  };
  
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input
          value={url}
          onChange={(e) => onUpdate({ ...block.payload, url: e.target.value })}
          placeholder="Video URL (https://...)"
          className="text-sm flex-1"
          data-testid="input-video-url"
        />
        <label>
          <input
            type="file"
            accept="video/*"
            onChange={handleFileChange}
            className="hidden"
            data-testid="input-video-file"
          />
          <Button
            type="button"
            size="icon"
            variant="outline"
            disabled={isUploading}
            asChild
          >
            <span>
              {isUploading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Upload className="w-4 h-4" />
              )}
            </span>
          </Button>
        </label>
      </div>
      <Input
        value={block.payload.caption || ''}
        onChange={(e) => onUpdate({ ...block.payload, caption: e.target.value })}
        placeholder="Caption (optional)"
        className="text-sm"
        data-testid="input-video-caption"
      />
      {url && (
        <div className="mt-2 p-2 text-xs text-muted-foreground bg-muted rounded flex items-center gap-2">
          <Video className="w-4 h-4" />
          <span className="truncate">{url.split('/').pop() || 'Video file'}</span>
        </div>
      )}
      {uploadError && (
        <div className="mt-2 p-2 text-xs text-destructive bg-destructive/10 rounded">
          Upload failed: {uploadError}
        </div>
      )}
    </div>
  );
}

function AudioBlockEditor({ block, onUpdate }: { block: ContentBlock; onUpdate: (payload: Record<string, any>) => void }) {
  const [uploadError, setUploadError] = useState<string | null>(null);
  const url = block.payload.url || '';
  const { uploadFile, isUploading } = useUpload({
    onSuccess: (response) => {
      setUploadError(null);
      onUpdate({ ...block.payload, url: response.objectPath });
    },
    onError: (error) => {
      setUploadError(error.message);
    },
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadError(null);
      await uploadFile(file);
    }
  };
  
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input
          value={url}
          onChange={(e) => onUpdate({ ...block.payload, url: e.target.value })}
          placeholder="Audio URL (https://...)"
          className="text-sm flex-1"
          data-testid="input-audio-url"
        />
        <label>
          <input
            type="file"
            accept="audio/*"
            onChange={handleFileChange}
            className="hidden"
            data-testid="input-audio-file"
          />
          <Button
            type="button"
            size="icon"
            variant="outline"
            disabled={isUploading}
            asChild
          >
            <span>
              {isUploading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Upload className="w-4 h-4" />
              )}
            </span>
          </Button>
        </label>
      </div>
      {url && (
        <div className="mt-2 p-2 text-xs text-muted-foreground bg-muted rounded flex items-center gap-2">
          <Volume2 className="w-4 h-4" />
          <span className="truncate">{url.split('/').pop() || 'Audio file'}</span>
        </div>
      )}
      {uploadError && (
        <div className="mt-2 p-2 text-xs text-destructive bg-destructive/10 rounded">
          Upload failed: {uploadError}
        </div>
      )}
    </div>
  );
}

function DocumentBlockEditor({ block, onUpdate }: { block: ContentBlock; onUpdate: (payload: Record<string, any>) => void }) {
  const [uploadError, setUploadError] = useState<string | null>(null);
  const url = block.payload.url || '';
  const { uploadFile, isUploading } = useUpload({
    onSuccess: (response) => {
      setUploadError(null);
      onUpdate({ ...block.payload, url: response.objectPath, filename: response.metadata.name });
    },
    onError: (error) => {
      setUploadError(error.message);
    },
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadError(null);
      await uploadFile(file);
    }
  };
  
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input
          value={url}
          onChange={(e) => onUpdate({ ...block.payload, url: e.target.value })}
          placeholder="Document URL (https://...)"
          className="text-sm flex-1"
          data-testid="input-document-url"
        />
        <label>
          <input
            type="file"
            accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
            onChange={handleFileChange}
            className="hidden"
            data-testid="input-document-file"
          />
          <Button
            type="button"
            size="icon"
            variant="outline"
            disabled={isUploading}
            asChild
          >
            <span>
              {isUploading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Upload className="w-4 h-4" />
              )}
            </span>
          </Button>
        </label>
      </div>
      <Input
        value={block.payload.filename || ''}
        onChange={(e) => onUpdate({ ...block.payload, filename: e.target.value })}
        placeholder="Filename (optional)"
        className="text-sm"
        data-testid="input-document-filename"
      />
      {url && (
        <div className="mt-2 p-2 text-xs text-muted-foreground bg-muted rounded flex items-center gap-2">
          <FileText className="w-4 h-4" />
          <span className="truncate">{block.payload.filename || url.split('/').pop() || 'Document'}</span>
        </div>
      )}
      {uploadError && (
        <div className="mt-2 p-2 text-xs text-destructive bg-destructive/10 rounded">
          Upload failed: {uploadError}
        </div>
      )}
    </div>
  );
}

export function NodeEditorPanel({ node, onClose, onUpdateNode }: NodeEditorPanelProps) {
  const [showAddContent, setShowAddContent] = useState(false);
  const [menuLevel, setMenuLevel] = useState<MenuLevel>('main');
  
  if (!node || node.type === 'start') return null;
  
  const blocks: ContentBlock[] = node.data.blocks || [];
  const channel = node.data.channel || 'whatsapp';

  const handleChannelChange = (newChannel: string) => {
    onUpdateNode(node.id, { ...node.data, channel: newChannel });
  };

  const getDefaultPayload = (type: string): Record<string, any> => {
    switch (type) {
      case 'text': return { text: '' };
      case 'image': return { url: '', caption: '' };
      case 'video': return { url: '', caption: '' };
      case 'audio': return { url: '' };
      case 'document': case 'file': return { url: '', filename: '' };
      case 'user_input': return { variable: '', prompt: '' };
      case 'options_list': return { header: '', body: '', button: 'Select', sections: [{ title: '', rows: [] }] };
      case 'card': return { title: '', subtitle: '', imageUrl: '', buttons: [] };
      case 'typing': return { duration: 2000 };
      case 'location': return { latitude: '', longitude: '', name: '', address: '' };
      case 'template': return { templateId: '', variables: [] };
      case 'whatsapp_flows': return { flowId: '' };
      case 'catalog': return { catalogId: '' };
      case 'products': return { catalogId: '', productIds: [] };
      case 'add_tag': case 'remove_tag': return { tagName: '' };
      case 'set_field': return { fieldName: '', fieldValue: '' };
      case 'clear_field': return { fieldName: '' };
      case 'notify_admins': return { message: '' };
      case 'add_notes': return { note: '' };
      case 'external_api': return { url: '', method: 'GET', body: '', responseVariable: '' };
      case 'google_sheets': return { spreadsheetId: '', sheetName: '', action: 'append' };
      case 'assign_admin': return { adminId: '' };
      case 'round_robin': return { adminIds: [] };
      case 'trigger_zapier': case 'trigger_make': case 'trigger_pabbly': return { webhookUrl: '' };
      case 'json_parse': return { sourceVariable: '', jsonPath: '', targetVariable: '' };
      case 'pipelines': return { pipelineId: '', stageId: '' };
      case 'log_events': return { eventName: '', eventData: '' };
      case 'sms': return { phoneNumber: '', message: '' };
      case 'messenger_action': case 'instagram_action': return { action: 'send_message', content: '' };
      case 'format_date': return { sourceVariable: '', format: '', targetVariable: '' };
      case 'random_generate': return { type: 'number', min: 0, max: 100, targetVariable: '' };
      case 'character_counter': return { sourceVariable: '', targetVariable: '' };
      default: return {};
    }
  };

  const handleAddContent = (type: string) => {
    const newBlock: ContentBlock = {
      id: `block_${Date.now()}`,
      type,
      payload: getDefaultPayload(type)
    };
    const newBlocks = [...blocks, newBlock];
    onUpdateNode(node.id, { ...node.data, blocks: newBlocks });
    setShowAddContent(false);
    setMenuLevel('main');
  };

  const handleRemoveBlock = (blockId: string) => {
    const newBlocks = blocks.filter(b => b.id !== blockId);
    onUpdateNode(node.id, { ...node.data, blocks: newBlocks });
  };

  const handleUpdateBlock = (blockId: string, payload: Record<string, any>) => {
    const newBlocks = blocks.map(b => 
      b.id === blockId ? { ...b, payload: { ...b.payload, ...payload } } : b
    );
    onUpdateNode(node.id, { ...node.data, blocks: newBlocks });
  };

  const handleMoveBlock = (blockId: string, direction: 'up' | 'down') => {
    const index = blocks.findIndex(b => b.id === blockId);
    if (index === -1) return;
    
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= blocks.length) return;
    
    const newBlocks = [...blocks];
    [newBlocks[index], newBlocks[newIndex]] = [newBlocks[newIndex], newBlocks[index]];
    onUpdateNode(node.id, { ...node.data, blocks: newBlocks });
  };

  const renderMenuItem = (item: any, onClick: () => void) => (
    <button
      key={item.id}
      onClick={onClick}
      className="w-full flex items-center gap-3 px-4 py-3 hover-elevate text-left transition-colors"
      data-testid={`menu-item-${item.id}`}
    >
      <item.icon className="w-5 h-5 text-muted-foreground shrink-0" />
      <span className="flex-1 text-sm">{item.name}</span>
      {item.badge && (
        <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">
          {item.badge}
        </span>
      )}
      {item.hasSubmenu && <ChevronRight className="w-4 h-4 text-muted-foreground" />}
    </button>
  );

  const renderAddContentMenu = () => {
    if (menuLevel === 'file') {
      return (
        <div className="absolute inset-0 bg-background z-10">
          <button
            onClick={() => setMenuLevel('main')}
            className="w-full flex items-center gap-2 px-4 py-3 border-b hover-elevate"
            data-testid="button-back-main"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="text-sm font-medium">File</span>
          </button>
          {FILE_SUBMENU.map(item => renderMenuItem(item, () => handleAddContent(item.id)))}
        </div>
      );
    }

    if (menuLevel === 'inbox') {
      return (
        <div className="absolute inset-0 bg-background z-10">
          <button
            onClick={() => setMenuLevel('actions')}
            className="w-full flex items-center gap-2 px-4 py-3 border-b hover-elevate"
            data-testid="button-back-actions"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="text-sm font-medium">Inbox</span>
          </button>
          <ScrollArea className="h-[400px]">
            {INBOX_SUBMENU.map(item => renderMenuItem(item, () => handleAddContent(item.id)))}
          </ScrollArea>
        </div>
      );
    }

    if (menuLevel === 'trigger') {
      return (
        <div className="absolute inset-0 bg-background z-10">
          <button
            onClick={() => setMenuLevel('actions')}
            className="w-full flex items-center gap-2 px-4 py-3 border-b hover-elevate"
            data-testid="button-back-actions-from-trigger"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="text-sm font-medium">Trigger</span>
          </button>
          <ScrollArea className="h-[400px]">
            {TRIGGER_SUBMENU.map(item => renderMenuItem(item, () => handleAddContent(item.id)))}
          </ScrollArea>
        </div>
      );
    }

    if (menuLevel === 'tools') {
      return (
        <div className="absolute inset-0 bg-background z-10">
          <button
            onClick={() => setMenuLevel('actions')}
            className="w-full flex items-center gap-2 px-4 py-3 border-b hover-elevate"
            data-testid="button-back-actions-from-tools"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="text-sm font-medium">Tools</span>
          </button>
          <ScrollArea className="h-[400px]">
            {TOOLS_SUBMENU.map(item => renderMenuItem(item, () => handleAddContent(item.id)))}
          </ScrollArea>
        </div>
      );
    }

    if (menuLevel === 'actions') {
      return (
        <div className="absolute inset-0 bg-background z-10">
          <button
            onClick={() => setMenuLevel('main')}
            className="w-full flex items-center gap-2 px-4 py-3 border-b hover-elevate"
            data-testid="button-back-main-from-actions"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="text-sm font-medium">Actions</span>
          </button>
          <ScrollArea className="h-[400px]">
            {ACTIONS_SUBMENU.map(item => 
              renderMenuItem(item, () => {
                if (item.id === 'inbox') {
                  setMenuLevel('inbox');
                } else if (item.id === 'trigger') {
                  setMenuLevel('trigger');
                } else if (item.id === 'tools') {
                  setMenuLevel('tools');
                } else {
                  handleAddContent(item.id);
                }
              })
            )}
          </ScrollArea>
        </div>
      );
    }

    return (
      <ScrollArea className="h-[500px]">
        {CONTENT_ITEMS.map(item => 
          renderMenuItem(item, () => {
            if (item.id === 'file') {
              setMenuLevel('file');
            } else if (item.id === 'actions') {
              setMenuLevel('actions');
            } else {
              handleAddContent(item.id);
            }
          })
        )}
      </ScrollArea>
    );
  };

  const getBlockIcon = (type: string) => {
    const icons: Record<string, any> = {
      text: Type,
      image: Image,
      card: CreditCard,
      user_input: Keyboard,
      video: Video,
      options_list: List,
      template: MessageSquare,
      typing: Clock,
      audio: Volume2,
      document: FileText,
      whatsapp_flows: GitBranch,
      catalog: Store,
      products: ShoppingCart,
      location: MapPin,
    };
    return icons[type] || Type;
  };

  return (
    <div className="w-[420px] bg-background border-r flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-4 border-b">
        <h2 className="font-semibold text-lg">Send Message</h2>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={onClose}
          data-testid="button-close-panel"
        >
          <X className="w-5 h-5" />
        </Button>
      </div>

      <div className="flex-1 overflow-hidden relative">
        <ScrollArea className="h-full">
          <div className="p-4 space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Message Type</label>
              <Select value={channel} onValueChange={handleChannelChange}>
                <SelectTrigger data-testid="select-channel">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CHANNELS.map(ch => (
                    <SelectItem key={ch.id} value={ch.id}>
                      <div className="flex items-center gap-2">
                        <ch.icon className="w-4 h-4" />
                        <span>{ch.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="border-t pt-4">
              {blocks.length > 0 && (
                <div className="space-y-2 mb-4">
                  {blocks.map((block, index) => {
                    const BlockIcon = getBlockIcon(block.type);
                    return (
                      <div 
                        key={block.id}
                        className="group bg-muted/50 rounded-lg p-3 border"
                      >
                        <div className="flex items-start gap-2">
                          <div className="flex flex-col opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => handleMoveBlock(block.id, 'up')}
                              disabled={index === 0}
                              className="p-0.5 hover:bg-muted rounded disabled:opacity-30"
                              data-testid="button-move-up"
                            >
                              <ChevronUp className="w-3 h-3 text-muted-foreground" />
                            </button>
                            <button
                              onClick={() => handleMoveBlock(block.id, 'down')}
                              disabled={index === blocks.length - 1}
                              className="p-0.5 hover:bg-muted rounded disabled:opacity-30"
                              data-testid="button-move-down"
                            >
                              <ChevronDown className="w-3 h-3 text-muted-foreground" />
                            </button>
                          </div>
                          <BlockIcon className="w-4 h-4 text-muted-foreground mt-1 shrink-0" />
                          <div className="flex-1 min-w-0">
                            {block.type === 'text' ? (
                              <Textarea
                                value={block.payload.text || ''}
                                onChange={(e) => handleUpdateBlock(block.id, { text: e.target.value })}
                                placeholder="Type your message..."
                                className="min-h-[60px] resize-none border-0 bg-transparent p-0 focus-visible:ring-0"
                                data-testid="input-block-text"
                              />
                            ) : block.type === 'user_input' ? (
                              <div className="space-y-2">
                                <Input
                                  value={block.payload.variable || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, variable: e.target.value })}
                                  placeholder="Variable name (e.g., user_email)"
                                  className="text-sm"
                                  data-testid="input-block-variable"
                                />
                                <Input
                                  value={block.payload.prompt || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, prompt: e.target.value })}
                                  placeholder="Prompt message (e.g., Please enter your email)"
                                  className="text-sm"
                                  data-testid="input-block-prompt"
                                />
                              </div>
                            ) : block.type === 'image' ? (
                              <ImageBlockEditor 
                                block={block} 
                                onUpdate={(payload) => handleUpdateBlock(block.id, payload)} 
                              />
                            ) : block.type === 'video' ? (
                              <VideoBlockEditor 
                                block={block} 
                                onUpdate={(payload) => handleUpdateBlock(block.id, payload)} 
                              />
                            ) : block.type === 'audio' ? (
                              <AudioBlockEditor 
                                block={block} 
                                onUpdate={(payload) => handleUpdateBlock(block.id, payload)} 
                              />
                            ) : block.type === 'document' || block.type === 'file' ? (
                              <DocumentBlockEditor 
                                block={block} 
                                onUpdate={(payload) => handleUpdateBlock(block.id, payload)} 
                              />
                            ) : block.type === 'options_list' ? (
                              <div className="space-y-2">
                                <Input
                                  value={block.payload.header || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, header: e.target.value })}
                                  placeholder="List header"
                                  className="text-sm font-medium"
                                  data-testid="input-options-header"
                                />
                                <Textarea
                                  value={block.payload.body || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, body: e.target.value })}
                                  placeholder="List body message"
                                  className="text-sm min-h-[40px] resize-none"
                                  data-testid="input-options-body"
                                />
                                <Input
                                  value={block.payload.button || 'Select'}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, button: e.target.value })}
                                  placeholder="Button text"
                                  className="text-sm"
                                  data-testid="input-options-button"
                                />
                                <div className="space-y-1">
                                  <label className="text-xs text-muted-foreground">Section title</label>
                                  <Input
                                    value={(block.payload.sections?.[0]?.title) || ''}
                                    onChange={(e) => {
                                      const sections = block.payload.sections || [{ title: '', rows: [] }];
                                      sections[0] = { ...sections[0], title: e.target.value };
                                      handleUpdateBlock(block.id, { ...block.payload, sections });
                                    }}
                                    placeholder="Section title (optional)"
                                    className="text-sm"
                                    data-testid="input-section-title"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-xs text-muted-foreground">Options (one per line: title or title|description)</label>
                                  <Textarea
                                    value={(block.payload.sections?.[0]?.rows || []).map((r: any) => r.description ? `${r.title}|${r.description}` : r.title).join('\n')}
                                    onChange={(e) => {
                                      const rows = e.target.value.split('\n').filter(o => o.trim()).map((line, i) => {
                                        const [title, description] = line.split('|');
                                        return { id: `row_${i}`, title: title.trim(), description: description?.trim() || '' };
                                      });
                                      const sections = [{ title: block.payload.sections?.[0]?.title || '', rows }];
                                      handleUpdateBlock(block.id, { ...block.payload, sections });
                                    }}
                                    placeholder="Option 1|Description&#10;Option 2&#10;Option 3|Another description"
                                    className="text-sm min-h-[60px] resize-none"
                                    data-testid="input-options-list"
                                  />
                                </div>
                              </div>
                            ) : block.type === 'card' ? (
                              <div className="space-y-2">
                                <Input
                                  value={block.payload.title || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, title: e.target.value })}
                                  placeholder="Card title"
                                  className="text-sm font-medium"
                                  data-testid="input-card-title"
                                />
                                <Input
                                  value={block.payload.subtitle || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, subtitle: e.target.value })}
                                  placeholder="Subtitle"
                                  className="text-sm"
                                  data-testid="input-card-subtitle"
                                />
                                <Input
                                  value={block.payload.imageUrl || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, imageUrl: e.target.value })}
                                  placeholder="Image URL"
                                  className="text-sm"
                                  data-testid="input-card-image"
                                />
                                <div className="space-y-1">
                                  <label className="text-xs text-muted-foreground">Buttons (one per line: label|url or label)</label>
                                  <Textarea
                                    value={(block.payload.buttons || []).map((b: any) => b.url ? `${b.label}|${b.url}` : b.label).join('\n')}
                                    onChange={(e) => {
                                      const buttons = e.target.value.split('\n').filter(l => l.trim()).map(line => {
                                        const [label, url] = line.split('|');
                                        return url ? { label: label.trim(), url: url.trim(), type: 'url' } : { label: label.trim(), type: 'postback' };
                                      });
                                      handleUpdateBlock(block.id, { ...block.payload, buttons });
                                    }}
                                    placeholder="Learn More|https://example.com&#10;Contact Us"
                                    className="text-sm min-h-[40px] resize-none"
                                    data-testid="input-card-buttons"
                                  />
                                </div>
                              </div>
                            ) : block.type === 'typing' ? (
                              <div className="space-y-2">
                                <label className="text-xs text-muted-foreground">Duration (seconds)</label>
                                <Input
                                  type="number"
                                  min="1"
                                  max="10"
                                  value={(block.payload.duration || 2000) / 1000}
                                  onChange={(e) => handleUpdateBlock(block.id, { duration: Number(e.target.value) * 1000 })}
                                  className="text-sm w-20"
                                  data-testid="input-typing-duration"
                                />
                              </div>
                            ) : block.type === 'location' ? (
                              <div className="space-y-2">
                                <Input
                                  value={block.payload.latitude || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, latitude: e.target.value })}
                                  placeholder="Latitude"
                                  className="text-sm"
                                  data-testid="input-location-lat"
                                />
                                <Input
                                  value={block.payload.longitude || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, longitude: e.target.value })}
                                  placeholder="Longitude"
                                  className="text-sm"
                                  data-testid="input-location-lng"
                                />
                                <Input
                                  value={block.payload.name || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, name: e.target.value })}
                                  placeholder="Location name"
                                  className="text-sm"
                                  data-testid="input-location-name"
                                />
                                <Input
                                  value={block.payload.address || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, address: e.target.value })}
                                  placeholder="Address"
                                  className="text-sm"
                                  data-testid="input-location-address"
                                />
                              </div>
                            ) : block.type === 'template' ? (
                              <div className="space-y-2">
                                <Input
                                  value={block.payload.templateId || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, templateId: e.target.value })}
                                  placeholder="Template ID"
                                  className="text-sm"
                                  data-testid="input-template-id"
                                />
                                <Textarea
                                  value={(block.payload.variables || []).join('\n')}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, variables: e.target.value.split('\n').filter(v => v.trim()) })}
                                  placeholder="Template variables (one per line)"
                                  className="text-sm min-h-[40px] resize-none"
                                  data-testid="input-template-vars"
                                />
                              </div>
                            ) : block.type === 'whatsapp_flows' ? (
                              <div className="space-y-2">
                                <Input
                                  value={block.payload.flowId || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, flowId: e.target.value })}
                                  placeholder="WhatsApp Flow ID"
                                  className="text-sm"
                                  data-testid="input-wa-flow-id"
                                />
                              </div>
                            ) : block.type === 'catalog' || block.type === 'products' ? (
                              <div className="space-y-2">
                                <Input
                                  value={block.payload.catalogId || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, catalogId: e.target.value })}
                                  placeholder="Catalog ID"
                                  className="text-sm"
                                  data-testid="input-catalog-id"
                                />
                                {block.type === 'products' && (
                                  <Textarea
                                    value={(block.payload.productIds || []).join('\n')}
                                    onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, productIds: e.target.value.split('\n').filter(p => p.trim()) })}
                                    placeholder="Product IDs (one per line)"
                                    className="text-sm min-h-[40px] resize-none"
                                    data-testid="input-product-ids"
                                  />
                                )}
                              </div>
                            ) : block.type === 'add_tag' || block.type === 'remove_tag' ? (
                              <div className="space-y-2">
                                <span className="text-xs text-muted-foreground">{block.type === 'add_tag' ? 'Add Tag' : 'Remove Tag'}</span>
                                <Input
                                  value={block.payload.tagName || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, tagName: e.target.value })}
                                  placeholder="Tag name"
                                  className="text-sm"
                                  data-testid="input-tag-name"
                                />
                              </div>
                            ) : block.type === 'set_field' || block.type === 'clear_field' ? (
                              <div className="space-y-2">
                                <span className="text-xs text-muted-foreground">{block.type === 'set_field' ? 'Set Custom Field' : 'Clear Custom Field'}</span>
                                <Input
                                  value={block.payload.fieldName || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, fieldName: e.target.value })}
                                  placeholder="Field name"
                                  className="text-sm"
                                  data-testid="input-field-name"
                                />
                                {block.type === 'set_field' && (
                                  <Input
                                    value={block.payload.fieldValue || ''}
                                    onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, fieldValue: e.target.value })}
                                    placeholder="Field value"
                                    className="text-sm"
                                    data-testid="input-field-value"
                                  />
                                )}
                              </div>
                            ) : block.type === 'notify_admins' ? (
                              <div className="space-y-2">
                                <span className="text-xs text-muted-foreground">Notify Admins</span>
                                <Textarea
                                  value={block.payload.message || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, message: e.target.value })}
                                  placeholder="Notification message"
                                  className="text-sm min-h-[40px] resize-none"
                                  data-testid="input-notify-message"
                                />
                              </div>
                            ) : block.type === 'add_notes' ? (
                              <div className="space-y-2">
                                <span className="text-xs text-muted-foreground">Add Notes</span>
                                <Textarea
                                  value={block.payload.note || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, note: e.target.value })}
                                  placeholder="Note content"
                                  className="text-sm min-h-[40px] resize-none"
                                  data-testid="input-note-content"
                                />
                              </div>
                            ) : block.type === 'external_api' ? (
                              <div className="space-y-2">
                                <span className="text-xs text-muted-foreground">External API Request</span>
                                <Input
                                  value={block.payload.url || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, url: e.target.value })}
                                  placeholder="API URL (https://...)"
                                  className="text-sm"
                                  data-testid="input-api-url"
                                />
                                <Select
                                  value={block.payload.method || 'GET'}
                                  onValueChange={(v) => handleUpdateBlock(block.id, { ...block.payload, method: v })}
                                >
                                  <SelectTrigger className="text-sm">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="GET">GET</SelectItem>
                                    <SelectItem value="POST">POST</SelectItem>
                                    <SelectItem value="PUT">PUT</SelectItem>
                                    <SelectItem value="DELETE">DELETE</SelectItem>
                                  </SelectContent>
                                </Select>
                                <Textarea
                                  value={block.payload.body || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, body: e.target.value })}
                                  placeholder="Request body (JSON)"
                                  className="text-sm min-h-[40px] resize-none font-mono text-xs"
                                  data-testid="input-api-body"
                                />
                                <Input
                                  value={block.payload.responseVariable || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, responseVariable: e.target.value })}
                                  placeholder="Save response to variable"
                                  className="text-sm"
                                  data-testid="input-api-response-var"
                                />
                              </div>
                            ) : block.type === 'google_sheets' ? (
                              <div className="space-y-2">
                                <span className="text-xs text-muted-foreground">Google Sheets</span>
                                <Input
                                  value={block.payload.spreadsheetId || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, spreadsheetId: e.target.value })}
                                  placeholder="Spreadsheet ID"
                                  className="text-sm"
                                  data-testid="input-sheet-id"
                                />
                                <Input
                                  value={block.payload.sheetName || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, sheetName: e.target.value })}
                                  placeholder="Sheet name"
                                  className="text-sm"
                                  data-testid="input-sheet-name"
                                />
                                <Select
                                  value={block.payload.action || 'append'}
                                  onValueChange={(v) => handleUpdateBlock(block.id, { ...block.payload, action: v })}
                                >
                                  <SelectTrigger className="text-sm">
                                    <SelectValue placeholder="Action" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="append">Append Row</SelectItem>
                                    <SelectItem value="update">Update Row</SelectItem>
                                    <SelectItem value="read">Read Data</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            ) : block.type === 'assign_admin' || block.type === 'round_robin' ? (
                              <div className="space-y-2">
                                <span className="text-xs text-muted-foreground">{block.type === 'assign_admin' ? 'Assign to Admin' : 'Round Robin Assignment'}</span>
                                {block.type === 'assign_admin' && (
                                  <Input
                                    value={block.payload.adminId || ''}
                                    onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, adminId: e.target.value })}
                                    placeholder="Admin ID or email"
                                    className="text-sm"
                                    data-testid="input-admin-id"
                                  />
                                )}
                                {block.type === 'round_robin' && (
                                  <Textarea
                                    value={(block.payload.adminIds || []).join('\n')}
                                    onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, adminIds: e.target.value.split('\n').filter(a => a.trim()) })}
                                    placeholder="Admin IDs (one per line)"
                                    className="text-sm min-h-[40px] resize-none"
                                    data-testid="input-admin-ids"
                                  />
                                )}
                              </div>
                            ) : block.type.startsWith('trigger_') ? (
                              <div className="space-y-2">
                                <span className="text-xs text-muted-foreground capitalize">{block.type.replace('trigger_', '').replace(/_/g, ' ')} Trigger</span>
                                <Input
                                  value={block.payload.webhookUrl || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, webhookUrl: e.target.value })}
                                  placeholder="Webhook URL"
                                  className="text-sm"
                                  data-testid="input-webhook-url"
                                />
                              </div>
                            ) : block.type === 'json_parse' ? (
                              <div className="space-y-2">
                                <span className="text-xs text-muted-foreground">JSON Parse</span>
                                <Input
                                  value={block.payload.sourceVariable || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, sourceVariable: e.target.value })}
                                  placeholder="Source variable"
                                  className="text-sm"
                                  data-testid="input-json-source"
                                />
                                <Input
                                  value={block.payload.jsonPath || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, jsonPath: e.target.value })}
                                  placeholder="JSON path (e.g., data.user.name)"
                                  className="text-sm"
                                  data-testid="input-json-path"
                                />
                                <Input
                                  value={block.payload.targetVariable || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, targetVariable: e.target.value })}
                                  placeholder="Save to variable"
                                  className="text-sm"
                                  data-testid="input-json-target"
                                />
                              </div>
                            ) : block.type === 'pipelines' ? (
                              <div className="space-y-2">
                                <span className="text-xs text-muted-foreground">Pipeline</span>
                                <Input
                                  value={block.payload.pipelineId || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, pipelineId: e.target.value })}
                                  placeholder="Pipeline ID"
                                  className="text-sm"
                                  data-testid="input-pipeline-id"
                                />
                                <Input
                                  value={block.payload.stageId || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, stageId: e.target.value })}
                                  placeholder="Stage ID (optional)"
                                  className="text-sm"
                                  data-testid="input-stage-id"
                                />
                              </div>
                            ) : block.type === 'log_events' ? (
                              <div className="space-y-2">
                                <span className="text-xs text-muted-foreground">Log Custom Event</span>
                                <Input
                                  value={block.payload.eventName || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, eventName: e.target.value })}
                                  placeholder="Event name"
                                  className="text-sm"
                                  data-testid="input-event-name"
                                />
                                <Textarea
                                  value={block.payload.eventData || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, eventData: e.target.value })}
                                  placeholder="Event data (JSON)"
                                  className="text-sm min-h-[40px] resize-none font-mono text-xs"
                                  data-testid="input-event-data"
                                />
                              </div>
                            ) : block.type === 'sms' ? (
                              <div className="space-y-2">
                                <span className="text-xs text-muted-foreground">Send SMS</span>
                                <Input
                                  value={block.payload.phoneNumber || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, phoneNumber: e.target.value })}
                                  placeholder="Phone number (+1234567890)"
                                  className="text-sm"
                                  data-testid="input-sms-phone"
                                />
                                <Textarea
                                  value={block.payload.message || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, message: e.target.value })}
                                  placeholder="SMS message"
                                  className="text-sm min-h-[40px] resize-none"
                                  data-testid="input-sms-message"
                                />
                              </div>
                            ) : block.type === 'messenger_action' || block.type === 'instagram_action' ? (
                              <div className="space-y-2">
                                <span className="text-xs text-muted-foreground">{block.type === 'messenger_action' ? 'Messenger Action' : 'Instagram Action'}</span>
                                <Select
                                  value={block.payload.action || 'send_message'}
                                  onValueChange={(v) => handleUpdateBlock(block.id, { ...block.payload, action: v })}
                                >
                                  <SelectTrigger className="text-sm">
                                    <SelectValue placeholder="Action" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="send_message">Send Message</SelectItem>
                                    <SelectItem value="send_image">Send Image</SelectItem>
                                    <SelectItem value="send_template">Send Template</SelectItem>
                                  </SelectContent>
                                </Select>
                                <Textarea
                                  value={block.payload.content || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, content: e.target.value })}
                                  placeholder="Message content or URL"
                                  className="text-sm min-h-[40px] resize-none"
                                  data-testid="input-social-content"
                                />
                              </div>
                            ) : block.type === 'format_date' ? (
                              <div className="space-y-2">
                                <span className="text-xs text-muted-foreground">Format Date</span>
                                <Input
                                  value={block.payload.sourceVariable || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, sourceVariable: e.target.value })}
                                  placeholder="Source variable"
                                  className="text-sm"
                                  data-testid="input-date-source"
                                />
                                <Input
                                  value={block.payload.format || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, format: e.target.value })}
                                  placeholder="Format (e.g., YYYY-MM-DD)"
                                  className="text-sm"
                                  data-testid="input-date-format"
                                />
                                <Input
                                  value={block.payload.targetVariable || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, targetVariable: e.target.value })}
                                  placeholder="Save to variable"
                                  className="text-sm"
                                  data-testid="input-date-target"
                                />
                              </div>
                            ) : block.type === 'random_generate' ? (
                              <div className="space-y-2">
                                <span className="text-xs text-muted-foreground">Random Generate</span>
                                <Select
                                  value={block.payload.type || 'number'}
                                  onValueChange={(v) => handleUpdateBlock(block.id, { ...block.payload, type: v })}
                                >
                                  <SelectTrigger className="text-sm">
                                    <SelectValue placeholder="Type" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="number">Number</SelectItem>
                                    <SelectItem value="string">String</SelectItem>
                                    <SelectItem value="uuid">UUID</SelectItem>
                                  </SelectContent>
                                </Select>
                                {block.payload.type === 'number' && (
                                  <>
                                    <Input
                                      type="number"
                                      value={block.payload.min || 0}
                                      onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, min: Number(e.target.value) })}
                                      placeholder="Min"
                                      className="text-sm"
                                      data-testid="input-random-min"
                                    />
                                    <Input
                                      type="number"
                                      value={block.payload.max || 100}
                                      onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, max: Number(e.target.value) })}
                                      placeholder="Max"
                                      className="text-sm"
                                      data-testid="input-random-max"
                                    />
                                  </>
                                )}
                                <Input
                                  value={block.payload.targetVariable || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, targetVariable: e.target.value })}
                                  placeholder="Save to variable"
                                  className="text-sm"
                                  data-testid="input-random-target"
                                />
                              </div>
                            ) : block.type === 'character_counter' ? (
                              <div className="space-y-2">
                                <span className="text-xs text-muted-foreground">Character Counter</span>
                                <Input
                                  value={block.payload.sourceVariable || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, sourceVariable: e.target.value })}
                                  placeholder="Source variable"
                                  className="text-sm"
                                  data-testid="input-counter-source"
                                />
                                <Input
                                  value={block.payload.targetVariable || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, targetVariable: e.target.value })}
                                  placeholder="Save count to variable"
                                  className="text-sm"
                                  data-testid="input-counter-target"
                                />
                              </div>
                            ) : ['transfer_human', 'transfer_bot', 'archive', 'unarchive', 'block', 'remove_assignment', 'mark_followup', 'remove_followup', 'subscribe', 'unsubscribe', 'delete_contact'].includes(block.type) ? (
                              <div className="space-y-1">
                                <span className="text-sm text-muted-foreground capitalize">
                                  {block.type.replace(/_/g, ' ')}
                                </span>
                                <p className="text-xs text-muted-foreground">This action has no additional configuration.</p>
                              </div>
                            ) : (
                              <div className="space-y-2">
                                <span className="text-sm text-muted-foreground capitalize block mb-1">
                                  {block.type.replace(/_/g, ' ')}
                                </span>
                                <Textarea
                                  value={block.payload.config || ''}
                                  onChange={(e) => handleUpdateBlock(block.id, { ...block.payload, config: e.target.value })}
                                  placeholder="Configuration (JSON or notes)"
                                  className="text-sm min-h-[40px] resize-none font-mono text-xs"
                                  data-testid="input-block-config"
                                />
                              </div>
                            )}
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 opacity-0 group-hover:opacity-100 shrink-0"
                            onClick={() => handleRemoveBlock(block.id)}
                            data-testid="button-remove-block"
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="text-center text-sm text-muted-foreground mb-4">
                + Quick reply
              </div>

              <Button
                variant="outline"
                className="w-full border-dashed border-2 border-primary/50 text-primary hover:bg-primary/5"
                onClick={() => {
                  setShowAddContent(!showAddContent);
                  setMenuLevel('main');
                }}
                data-testid="button-add-content"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Content
              </Button>
            </div>
          </div>
        </ScrollArea>

        {showAddContent && (
          <div className="absolute left-0 right-0 bottom-0 top-0 bg-background border-t shadow-lg overflow-hidden">
            <div className="relative h-full">
              {renderAddContentMenu()}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
