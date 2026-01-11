import { useState } from 'react';
import { Node } from 'reactflow';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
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
  GripVertical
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

export function NodeEditorPanel({ node, onClose, onUpdateNode }: NodeEditorPanelProps) {
  const [showAddContent, setShowAddContent] = useState(false);
  const [menuLevel, setMenuLevel] = useState<MenuLevel>('main');
  
  if (!node || node.type === 'start') return null;
  
  const blocks: ContentBlock[] = node.data.blocks || [];
  const channel = node.data.channel || 'whatsapp';

  const handleChannelChange = (newChannel: string) => {
    onUpdateNode(node.id, { ...node.data, channel: newChannel });
  };

  const handleAddContent = (type: string) => {
    const newBlock: ContentBlock = {
      id: `block_${Date.now()}`,
      type,
      payload: type === 'text' ? { text: '' } : {}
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
                              <Input
                                value={block.payload.variable || ''}
                                onChange={(e) => handleUpdateBlock(block.id, { variable: e.target.value })}
                                placeholder="Variable name..."
                                className="border-0 bg-transparent p-0 h-auto focus-visible:ring-0"
                                data-testid="input-block-variable"
                              />
                            ) : (
                              <span className="text-sm text-muted-foreground capitalize">
                                {block.type.replace(/_/g, ' ')}
                              </span>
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
