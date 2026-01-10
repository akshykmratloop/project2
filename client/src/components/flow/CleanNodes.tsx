import { Handle, Position, NodeProps } from 'reactflow';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { 
  Play, 
  GripVertical, 
  X, 
  Type, 
  Image, 
  Video, 
  List,
  Keyboard,
  FileText,
  Clock,
  Volume2,
  File,
  GitBranch,
  Store,
  ShoppingCart,
  MapPin,
  CreditCard,
  MessageSquare
} from 'lucide-react';
import { SiWhatsapp, SiMessenger, SiInstagram } from 'react-icons/si';
import { AddContentPopover } from './AddContentPopover';
import { 
  ContentBlock, 
  ActionItem,
  ContentBlockType, 
  ActionItemType,
  CONTENT_TYPES,
  createContentBlock
} from '@/lib/whatsapp-content-types';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const BLOCK_ICONS: Record<ContentBlockType, any> = {
  text: Type,
  image: Image,
  card: CreditCard,
  user_input: Keyboard,
  video: Video,
  options_list: List,
  template_message: FileText,
  typing: Clock,
  audio: Volume2,
  file: File,
  whatsapp_flows: GitBranch,
  catalog: Store,
  products: ShoppingCart,
  location: MapPin,
};

export const StartNode = ({ data, selected }: NodeProps) => {
  return (
    <div className={cn(
      "bg-card rounded-xl shadow-sm border-2 transition-all min-w-[180px]",
      selected ? "border-primary shadow-lg" : "border-border"
    )}>
      <div className="flex items-center gap-2 px-4 py-3">
        <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center">
          <Play className="w-4 h-4 text-white fill-white" />
        </div>
        <span className="font-semibold text-sm">Start</span>
      </div>
      <Handle 
        type="source" 
        position={Position.Bottom} 
        className="!bg-primary !w-3 !h-3 !border-2 !border-white"
      />
    </div>
  );
};

interface MessageNodeData {
  channel?: 'whatsapp' | 'messenger' | 'instagram';
  blocks?: ContentBlock[];
  actions?: ActionItem[];
  label?: string;
}

export const SendMessageNode = ({ data, selected, id }: NodeProps<MessageNodeData>) => {
  const blocks = data.blocks || [];
  const actions = data.actions || [];
  const channel = data.channel || 'whatsapp';

  const handleAddContent = (type: ContentBlockType) => {
    const newBlock = createContentBlock(type);
    const event = new CustomEvent('node-update', {
      detail: { nodeId: id, key: 'blocks', value: [...blocks, newBlock] }
    });
    window.dispatchEvent(event);
  };

  const handleAddAction = (type: ActionItemType) => {
    const newAction: ActionItem = {
      id: `action-${Date.now()}`,
      type,
      config: {}
    };
    const event = new CustomEvent('node-update', {
      detail: { nodeId: id, key: 'actions', value: [...actions, newAction] }
    });
    window.dispatchEvent(event);
  };

  const handleRemoveBlock = (blockId: string) => {
    const event = new CustomEvent('node-update', {
      detail: { nodeId: id, key: 'blocks', value: blocks.filter(b => b.id !== blockId) }
    });
    window.dispatchEvent(event);
  };

  const handleUpdateBlock = (blockId: string, payload: Record<string, any>) => {
    const event = new CustomEvent('node-update', {
      detail: { 
        nodeId: id, 
        key: 'blocks', 
        value: blocks.map(b => b.id === blockId ? { ...b, payload: { ...b.payload, ...payload } } : b)
      }
    });
    window.dispatchEvent(event);
  };

  return (
    <div className={cn(
      "bg-card rounded-xl shadow-sm border-2 transition-all min-w-[320px] max-w-[380px]",
      selected ? "border-primary shadow-lg" : "border-border"
    )}>
      <Handle 
        type="target" 
        position={Position.Top} 
        className="!bg-primary !w-3 !h-3 !border-2 !border-white"
      />
      
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
        <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
          <SiWhatsapp className="w-3.5 h-3.5 text-white" />
        </div>
        <span className="font-semibold text-sm flex-1">Send Message</span>
        <ChannelSelector channel={channel} nodeId={id} />
      </div>
      
      <div className="p-3 space-y-2">
        {blocks.length === 0 && (
          <div className="text-sm text-muted-foreground text-center py-2 italic">
            + Quick reply
          </div>
        )}
        
        {blocks.map((block, index) => (
          <ContentBlockItem
            key={block.id}
            block={block}
            onRemove={() => handleRemoveBlock(block.id)}
            onUpdate={(payload) => handleUpdateBlock(block.id, payload)}
          />
        ))}
        
        {actions.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-2 border-t border-border mt-2">
            {actions.map(action => (
              <Badge key={action.id} variant="secondary" className="text-xs">
                {action.type.replace(/_/g, ' ')}
              </Badge>
            ))}
          </div>
        )}
        
        <AddContentPopover onAddContent={handleAddContent} onAddAction={handleAddAction} />
      </div>
      
      <div className="flex items-center justify-end px-4 py-2 border-t border-border">
        <span className="text-xs text-muted-foreground mr-2">Continue</span>
        <div className="relative">
          <Handle 
            type="source" 
            position={Position.Right}
            id="continue"
            className="!relative !transform-none !bg-transparent !border !border-muted-foreground !w-4 !h-4 !rounded-full"
          />
        </div>
      </div>
    </div>
  );
};

function ChannelSelector({ channel, nodeId }: { channel: string; nodeId: string }) {
  const handleChange = (value: string) => {
    const event = new CustomEvent('node-update', {
      detail: { nodeId, key: 'channel', value }
    });
    window.dispatchEvent(event);
  };

  return (
    <Select value={channel} onValueChange={handleChange}>
      <SelectTrigger className="w-auto h-7 text-xs border-0 bg-transparent gap-1 pr-1" data-testid="select-message-channel">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="whatsapp">WhatsApp</SelectItem>
        <SelectItem value="messenger">Messenger</SelectItem>
        <SelectItem value="instagram">Instagram</SelectItem>
      </SelectContent>
    </Select>
  );
}

function ContentBlockItem({ 
  block, 
  onRemove, 
  onUpdate 
}: { 
  block: ContentBlock; 
  onRemove: () => void;
  onUpdate: (payload: Record<string, any>) => void;
}) {
  const Icon = BLOCK_ICONS[block.type] || Type;
  const config = CONTENT_TYPES.find(c => c.id === block.type);
  
  return (
    <div className="group relative bg-muted/50 rounded-lg p-3 border border-border/50">
      <div className="flex items-start gap-2">
        <div className="flex items-center gap-1 shrink-0">
          <GripVertical className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 cursor-move" />
          <Icon className="w-4 h-4 text-muted-foreground" />
        </div>
        
        <div className="flex-1 min-w-0">
          {block.type === 'text' && (
            <Textarea
              value={block.payload.text || ''}
              onChange={(e) => onUpdate({ text: e.target.value })}
              placeholder="Enter your message..."
              className="min-h-[60px] text-sm resize-none border-0 bg-transparent p-0 focus-visible:ring-0"
              data-testid="input-block-text"
            />
          )}
          
          {block.type === 'image' && (
            <div className="space-y-2">
              <Input
                value={block.payload.url || ''}
                onChange={(e) => onUpdate({ url: e.target.value })}
                placeholder="Image URL..."
                className="h-8 text-sm"
                data-testid="input-block-image-url"
              />
              <Input
                value={block.payload.caption || ''}
                onChange={(e) => onUpdate({ caption: e.target.value })}
                placeholder="Caption (optional)"
                className="h-8 text-sm"
              />
            </div>
          )}
          
          {block.type === 'user_input' && (
            <div className="space-y-2">
              <Input
                value={block.payload.variable || ''}
                onChange={(e) => onUpdate({ variable: e.target.value })}
                placeholder="Variable name..."
                className="h-8 text-sm"
              />
              <Input
                value={block.payload.prompt || ''}
                onChange={(e) => onUpdate({ prompt: e.target.value })}
                placeholder="Prompt message..."
                className="h-8 text-sm"
              />
            </div>
          )}
          
          {block.type === 'typing' && (
            <div className="text-sm text-muted-foreground">
              Show typing for {block.payload.duration || 2000}ms
            </div>
          )}
          
          {!['text', 'image', 'user_input', 'typing'].includes(block.type) && (
            <div className="text-sm text-muted-foreground">
              {config?.name || block.type}
            </div>
          )}
        </div>
        
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 opacity-0 group-hover:opacity-100 shrink-0"
          onClick={onRemove}
          data-testid="button-remove-block"
        >
          <X className="w-3 h-3" />
        </Button>
      </div>
    </div>
  );
}

const CHANNEL_ICONS: Record<string, any> = {
  whatsapp: SiWhatsapp,
  messenger: SiMessenger,
  instagram: SiInstagram,
  omnichannel: MessageSquare,
};

const CHANNEL_COLORS: Record<string, string> = {
  whatsapp: 'bg-green-500',
  messenger: 'bg-blue-500',
  instagram: 'bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400',
  omnichannel: 'bg-indigo-500',
};

export const LegacyMessageNode = ({ data, selected, id }: NodeProps) => {
  const channel = data.channel || 'omnichannel';
  const ChannelIcon = CHANNEL_ICONS[channel] || MessageSquare;
  const channelColor = CHANNEL_COLORS[channel] || 'bg-indigo-500';
  const text = data.channelContent?.[channel]?.text || data.label || '';

  return (
    <div className={cn(
      "bg-card rounded-xl shadow-sm border-2 transition-all min-w-[280px] max-w-[340px]",
      selected ? "border-primary shadow-lg" : "border-border"
    )}>
      <Handle 
        type="target" 
        position={Position.Top} 
        className="!bg-primary !w-3 !h-3 !border-2 !border-white"
      />
      
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
        <div className={cn("w-6 h-6 rounded-full flex items-center justify-center", channelColor)}>
          <ChannelIcon className="w-3.5 h-3.5 text-white" />
        </div>
        <span className="font-semibold text-sm flex-1">Send Message</span>
        <Badge variant="secondary" className="text-xs capitalize">{channel}</Badge>
      </div>
      
      <div className="p-3">
        {text ? (
          <p className="text-sm text-muted-foreground line-clamp-3">{text}</p>
        ) : (
          <p className="text-sm text-muted-foreground italic">No message content</p>
        )}
      </div>
      
      <div className="flex items-center justify-end px-4 py-2 border-t border-border">
        <span className="text-xs text-muted-foreground mr-2">Continue</span>
        <Handle 
          type="source" 
          position={Position.Right}
          id="continue"
          className="!relative !transform-none !bg-transparent !border !border-muted-foreground !w-4 !h-4 !rounded-full"
        />
      </div>
    </div>
  );
};

export const nodeTypes = {
  start: StartNode,
  send_message: SendMessageNode,
  message: LegacyMessageNode,
};
