import { Handle, Position, NodeProps } from 'reactflow';
import { cn } from '@/lib/utils';
import { Play, MessageSquare } from 'lucide-react';
import { SiWhatsapp, SiMessenger, SiInstagram, SiTelegram } from 'react-icons/si';

const CHANNEL_ICONS: Record<string, any> = {
  whatsapp: SiWhatsapp,
  messenger: SiMessenger,
  instagram: SiInstagram,
  telegram: SiTelegram,
  omnichannel: MessageSquare,
};

const CHANNEL_COLORS: Record<string, string> = {
  whatsapp: 'bg-green-500',
  messenger: 'bg-blue-500',
  instagram: 'bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400',
  telegram: 'bg-sky-500',
  omnichannel: 'bg-indigo-500',
};

export const StartNode = ({ selected }: NodeProps) => {
  return (
    <div className={cn(
      "bg-white dark:bg-slate-900 rounded-2xl shadow-sm border-2 transition-all px-4 py-3",
      selected ? "border-primary shadow-lg" : "border-slate-200 dark:border-slate-700"
    )}>
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center shadow-sm">
          <Play className="w-4 h-4 text-white fill-white" />
        </div>
        <span className="font-semibold text-sm">Start</span>
      </div>
      <Handle 
        type="source" 
        position={Position.Bottom} 
        className="!bg-primary !w-3 !h-3 !border-2 !border-white !-bottom-1.5"
      />
    </div>
  );
};

interface MessageNodeData {
  channel?: string;
  blocks?: any[];
  actions?: any[];
  label?: string;
}

export const SendMessageNode = ({ data, selected }: NodeProps<MessageNodeData>) => {
  const channel = data.channel || 'whatsapp';
  const ChannelIcon = CHANNEL_ICONS[channel] || SiWhatsapp;
  const channelColor = CHANNEL_COLORS[channel] || 'bg-green-500';
  const blockCount = data.blocks?.length || 0;

  return (
    <div className={cn(
      "bg-white dark:bg-slate-900 rounded-2xl shadow-sm border-2 transition-all min-w-[220px]",
      selected ? "border-primary shadow-lg" : "border-slate-200 dark:border-slate-700"
    )}>
      <Handle 
        type="target" 
        position={Position.Top} 
        className="!bg-primary !w-3 !h-3 !border-2 !border-white !-top-1.5"
      />
      
      <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-100 dark:border-slate-800">
        <div className={cn("w-8 h-8 rounded-full flex items-center justify-center shadow-sm", channelColor)}>
          <ChannelIcon className="w-4 h-4 text-white" />
        </div>
        <div className="flex-1">
          <span className="font-semibold text-sm block">Send Message</span>
          {blockCount > 0 && (
            <span className="text-xs text-muted-foreground">{blockCount} content block{blockCount > 1 ? 's' : ''}</span>
          )}
        </div>
      </div>
      
      <div className="flex items-center justify-end px-4 py-2.5">
        <span className="text-xs text-muted-foreground mr-3">Continue</span>
        <Handle 
          type="source" 
          position={Position.Right}
          id="continue"
          className="!relative !transform-none !bg-white !border-2 !border-slate-300 dark:!border-slate-600 !w-4 !h-4 !rounded-full hover:!border-primary"
        />
      </div>
    </div>
  );
};

export const LegacyMessageNode = ({ data, selected }: NodeProps) => {
  const channel = data.channel || 'omnichannel';
  const ChannelIcon = CHANNEL_ICONS[channel] || MessageSquare;
  const channelColor = CHANNEL_COLORS[channel] || 'bg-indigo-500';
  const text = data.channelContent?.[channel]?.text || data.label || '';

  return (
    <div className={cn(
      "bg-white dark:bg-slate-900 rounded-2xl shadow-sm border-2 transition-all min-w-[220px] max-w-[300px]",
      selected ? "border-primary shadow-lg" : "border-slate-200 dark:border-slate-700"
    )}>
      <Handle 
        type="target" 
        position={Position.Top} 
        className="!bg-primary !w-3 !h-3 !border-2 !border-white !-top-1.5"
      />
      
      <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-100 dark:border-slate-800">
        <div className={cn("w-8 h-8 rounded-full flex items-center justify-center shadow-sm", channelColor)}>
          <ChannelIcon className="w-4 h-4 text-white" />
        </div>
        <span className="font-semibold text-sm">Send Message</span>
      </div>
      
      {text && (
        <div className="px-4 py-2">
          <p className="text-sm text-muted-foreground line-clamp-2">{text}</p>
        </div>
      )}
      
      <div className="flex items-center justify-end px-4 py-2.5 border-t border-slate-100 dark:border-slate-800">
        <span className="text-xs text-muted-foreground mr-3">Continue</span>
        <Handle 
          type="source" 
          position={Position.Right}
          id="continue"
          className="!relative !transform-none !bg-white !border-2 !border-slate-300 dark:!border-slate-600 !w-4 !h-4 !rounded-full hover:!border-primary"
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
