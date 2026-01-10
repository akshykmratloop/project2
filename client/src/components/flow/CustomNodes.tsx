import { Handle, Position, NodeProps } from 'reactflow';
import { 
  MessageSquare, 
  Type, 
  Sparkles, 
  GitBranch, 
  ArrowRight, 
  Clock,
  Globe,
  Zap,
  Tag,
  Hash,
  AtSign,
  Play,
  Send
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { 
  CHANNEL_CONFIGS, 
  TRIGGER_CONFIGS, 
  ACTION_CONFIGS,
  MESSAGE_SUBTYPE_CONFIGS,
  ChannelType,
  TriggerType,
  ActionType,
  MessageSubtype
} from '@/lib/flow-constants';

interface NodeWrapperProps {
  children: React.ReactNode;
  title: string;
  icon: any;
  colorClass: string;
  selected?: boolean;
  channel?: ChannelType;
  badge?: string;
}

const NodeWrapper = ({ children, title, icon: Icon, colorClass, selected, channel, badge }: NodeWrapperProps) => {
  const ChannelIcon = channel ? CHANNEL_CONFIGS[channel]?.icon : null;
  
  return (
    <div className={cn(
      "min-w-[260px] max-w-[300px] rounded-xl border bg-card shadow-sm transition-all duration-200",
      selected ? "ring-2 ring-primary border-primary shadow-lg shadow-primary/10" : "border-border hover:border-primary/50"
    )}>
      <div className={cn("px-4 py-3 border-b flex items-center gap-2 rounded-t-xl", colorClass)}>
        <Icon className="w-4 h-4 text-white" />
        <span className="text-sm font-semibold text-white flex-1">{title}</span>
        {channel && channel !== 'omnichannel' && ChannelIcon && (
          <div className="flex items-center gap-1 bg-white/20 rounded-full px-2 py-0.5">
            <ChannelIcon className="w-3 h-3 text-white" />
            <span className="text-[10px] text-white font-medium">{CHANNEL_CONFIGS[channel].name}</span>
          </div>
        )}
        {badge && (
          <Badge variant="secondary" className="bg-white/20 text-white text-[10px] border-0">
            {badge}
          </Badge>
        )}
      </div>
      <div className="p-4">
        {children}
      </div>
    </div>
  );
};

export const StartNode = ({ data, selected }: NodeProps) => {
  const triggerType = data.triggerType as TriggerType | undefined;
  const config = triggerType ? TRIGGER_CONFIGS[triggerType] : null;
  
  return (
    <NodeWrapper 
      title={config?.name || "Start"} 
      icon={Play} 
      colorClass="bg-green-500" 
      selected={selected}
    >
      <div className="text-sm text-muted-foreground text-center">
        {config?.description || "Flow begins here"}
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-green-500 !w-3 !h-3" />
    </NodeWrapper>
  );
};

export const TriggerNode = ({ data, selected }: NodeProps) => {
  const triggerType = data.triggerType as TriggerType | undefined;
  const config = triggerType ? TRIGGER_CONFIGS[triggerType] : null;
  const channel = data.channel as ChannelType || 'omnichannel';
  const TriggerIcon = config?.icon || Zap;
  
  return (
    <NodeWrapper 
      title={config?.name || "Trigger"} 
      icon={TriggerIcon} 
      colorClass="bg-amber-500" 
      selected={selected}
      channel={channel}
    >
      <div className="space-y-2">
        {triggerType === 'keyword' && data.keywords?.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {data.keywords.slice(0, 3).map((kw: string, i: number) => (
              <Badge key={i} variant="secondary" className="text-xs">
                <Hash className="w-3 h-3 mr-1" />
                {kw}
              </Badge>
            ))}
            {data.keywords.length > 3 && (
              <Badge variant="outline" className="text-xs">+{data.keywords.length - 3}</Badge>
            )}
          </div>
        )}
        {triggerType === 'comment_reply' && (
          <div className="text-sm text-muted-foreground flex items-center gap-2">
            <AtSign className="w-4 h-4" />
            Comment on post
          </div>
        )}
        {!triggerType && (
          <div className="text-sm text-muted-foreground italic">
            Select trigger type...
          </div>
        )}
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-amber-500 !w-3 !h-3" />
    </NodeWrapper>
  );
};

export const MessageNode = ({ data, selected }: NodeProps) => {
  const channel = data.channel as ChannelType || 'omnichannel';
  const subtype = data.subtype as MessageSubtype || 'text';
  const subtypeConfig = MESSAGE_SUBTYPE_CONFIGS[subtype];
  const channelConfig = CHANNEL_CONFIGS[channel];
  const text = data.channelContent?.[channel]?.text || data.label || "Enter a message...";
  const textLimit = channelConfig?.textLimit || 1000;
  const charCount = (typeof text === 'string' ? text.length : 0);
  
  return (
    <NodeWrapper 
      title="Send Message" 
      icon={MessageSquare} 
      colorClass={channelConfig?.bgColor || "bg-blue-500"}
      selected={selected}
      channel={channel}
      badge={subtypeConfig?.name}
    >
      <Handle type="target" position={Position.Top} className="!bg-blue-500 !w-3 !h-3" />
      
      <div className="space-y-3">
        <div className="text-sm text-foreground bg-muted/50 p-3 rounded-md border border-border/50 break-words">
          {text.length > 100 ? text.slice(0, 100) + '...' : text}
        </div>
        
        {subtype === 'quick_replies' && data.channelContent?.[channel]?.quickReplies?.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {data.channelContent[channel].quickReplies.slice(0, 3).map((qr: any, i: number) => (
              <Badge key={i} variant="outline" className="text-xs">
                {qr.title}
              </Badge>
            ))}
          </div>
        )}
        
        {subtype === 'button_template' && data.channelContent?.[channel]?.buttons?.length > 0 && (
          <div className="space-y-1">
            {data.channelContent[channel].buttons.slice(0, 3).map((btn: any, i: number) => (
              <div key={i} className="text-xs bg-primary/10 text-primary px-2 py-1 rounded text-center">
                {btn.title}
              </div>
            ))}
          </div>
        )}
        
        {data.channelContent?.[channel]?.attachmentUrl && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <subtypeConfig.icon className="w-3 h-3" />
            Attachment
          </div>
        )}
        
        <div className="flex items-center justify-between text-[10px] text-muted-foreground">
          <span>{subtype !== 'text' && subtypeConfig?.name}</span>
          <span className={cn(charCount > textLimit ? "text-red-500" : "")}>
            {charCount}/{textLimit}
          </span>
        </div>
      </div>
      
      <Handle type="source" position={Position.Bottom} className="!bg-blue-500 !w-3 !h-3" />
    </NodeWrapper>
  );
};

export const InputNode = ({ data, selected }: NodeProps) => {
  const channel = data.channel as ChannelType || 'omnichannel';
  
  return (
    <NodeWrapper 
      title="Collect Input" 
      icon={Type} 
      colorClass="bg-orange-500" 
      selected={selected}
      channel={channel}
    >
      <Handle type="target" position={Position.Top} className="!bg-orange-500 !w-3 !h-3" />
      <div className="space-y-2">
        <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Question</p>
        <div className="text-sm text-foreground">{data.question || "What is your name?"}</div>
        <div className="h-px bg-border/50 my-2" />
        <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Variable</p>
        <div className="text-xs font-mono bg-orange-500/10 text-orange-700 dark:text-orange-400 px-2 py-1 rounded w-fit">
          @{data.variable || "input"}
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-orange-500 !w-3 !h-3" />
    </NodeWrapper>
  );
};

export const AiNode = ({ data, selected }: NodeProps) => {
  const channel = data.channel as ChannelType || 'omnichannel';
  
  return (
    <NodeWrapper 
      title="AI Response" 
      icon={Sparkles} 
      colorClass="bg-purple-600" 
      selected={selected}
      channel={channel}
    >
      <Handle type="target" position={Position.Top} className="!bg-purple-600 !w-3 !h-3" />
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-xs font-medium text-purple-600 dark:text-purple-400">GPT-4 Enabled</span>
        </div>
        <div className="text-sm text-foreground bg-muted/50 p-3 rounded-md border border-border/50 italic">
          "{data.prompt || "Describe what to generate..."}"
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-purple-600 !w-3 !h-3" />
    </NodeWrapper>
  );
};

export const ConditionNode = ({ data, selected }: NodeProps) => {
  return (
    <NodeWrapper 
      title="Condition" 
      icon={GitBranch} 
      colorClass="bg-gray-600" 
      selected={selected}
    >
      <Handle type="target" position={Position.Top} className="!bg-gray-600 !w-3 !h-3" />
      <div className="text-sm font-medium text-center mb-3">
        If <span className="font-mono text-primary">@{data.variable || "variable"}</span> == "<span className="text-green-600">{data.value || "value"}</span>"
      </div>
      <div className="flex justify-between w-full px-2">
        <div className="flex flex-col items-center gap-1">
          <span className="text-[10px] font-bold text-green-600 uppercase">True</span>
          <ArrowRight className="w-3 h-3 text-green-600 rotate-90" />
        </div>
        <div className="flex flex-col items-center gap-1">
          <span className="text-[10px] font-bold text-red-600 uppercase">False</span>
          <ArrowRight className="w-3 h-3 text-red-600 rotate-90" />
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} id="true" style={{ left: '25%' }} className="!bg-green-500 !w-3 !h-3" />
      <Handle type="source" position={Position.Bottom} id="false" style={{ left: '75%' }} className="!bg-red-500 !w-3 !h-3" />
    </NodeWrapper>
  );
};

export const ActionNode = ({ data, selected }: NodeProps) => {
  const actionType = data.actionType as ActionType | undefined;
  const config = actionType ? ACTION_CONFIGS[actionType] : null;
  const ActionIcon = config?.icon || Tag;
  
  return (
    <NodeWrapper 
      title={config?.name || "Action"} 
      icon={ActionIcon} 
      colorClass="bg-emerald-500" 
      selected={selected}
    >
      <Handle type="target" position={Position.Top} className="!bg-emerald-500 !w-3 !h-3" />
      <div className="space-y-2">
        {actionType === 'set_tag' && data.value && (
          <Badge variant="secondary" className="text-xs">
            <Tag className="w-3 h-3 mr-1" />
            {data.value}
          </Badge>
        )}
        {actionType === 'set_custom_field' && (
          <div className="text-xs font-mono bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 px-2 py-1 rounded">
            @{data.variable || "field"} = "{data.value || "value"}"
          </div>
        )}
        {!actionType && (
          <div className="text-sm text-muted-foreground italic">
            Select action type...
          </div>
        )}
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-emerald-500 !w-3 !h-3" />
    </NodeWrapper>
  );
};

export const DelayNode = ({ data, selected }: NodeProps) => {
  const minutes = data.delayMinutes || 0;
  const displayTime = minutes >= 60 
    ? `${Math.floor(minutes / 60)}h ${minutes % 60}m`
    : minutes >= 1
    ? `${minutes} min`
    : 'Instant';
  
  return (
    <NodeWrapper 
      title="Delay" 
      icon={Clock} 
      colorClass="bg-slate-500" 
      selected={selected}
    >
      <Handle type="target" position={Position.Top} className="!bg-slate-500 !w-3 !h-3" />
      <div className="text-center">
        <div className="text-2xl font-bold text-slate-600 dark:text-slate-400">
          {displayTime}
        </div>
        <div className="text-xs text-muted-foreground mt-1">
          Wait before continuing
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-slate-500 !w-3 !h-3" />
    </NodeWrapper>
  );
};

export const HttpRequestNode = ({ data, selected }: NodeProps) => {
  const method = data.httpConfig?.method || 'GET';
  const url = data.httpConfig?.url || '';
  
  const methodColors: Record<string, string> = {
    GET: 'bg-green-500',
    POST: 'bg-blue-500',
    PUT: 'bg-amber-500',
    PATCH: 'bg-orange-500',
    DELETE: 'bg-red-500',
  };
  
  return (
    <NodeWrapper 
      title="HTTP Request" 
      icon={Globe} 
      colorClass="bg-cyan-500" 
      selected={selected}
    >
      <Handle type="target" position={Position.Top} className="!bg-cyan-500 !w-3 !h-3" />
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Badge className={cn("text-[10px] text-white", methodColors[method])}>
            {method}
          </Badge>
          <span className="text-xs font-mono text-muted-foreground truncate flex-1">
            {url || 'https://...'}
          </span>
        </div>
        {data.httpConfig?.saveResponseTo && (
          <div className="text-xs text-muted-foreground">
            Save to: <span className="font-mono">@{data.httpConfig.saveResponseTo}</span>
          </div>
        )}
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-cyan-500 !w-3 !h-3" />
    </NodeWrapper>
  );
};

export const GoToFlowNode = ({ data, selected }: NodeProps) => {
  return (
    <NodeWrapper 
      title="Go to Flow" 
      icon={ArrowRight} 
      colorClass="bg-indigo-500" 
      selected={selected}
    >
      <Handle type="target" position={Position.Top} className="!bg-indigo-500 !w-3 !h-3" />
      <div className="text-center">
        <div className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
          {data.targetFlowName || "Select flow..."}
        </div>
        <div className="text-xs text-muted-foreground mt-1">
          Continue in another flow
        </div>
      </div>
    </NodeWrapper>
  );
};

export const SplitNode = ({ data, selected }: NodeProps) => {
  const percentage = data.splitPercentage || 50;
  
  return (
    <NodeWrapper 
      title="A/B Split" 
      icon={GitBranch} 
      colorClass="bg-pink-500" 
      selected={selected}
    >
      <Handle type="target" position={Position.Top} className="!bg-pink-500 !w-3 !h-3" />
      <div className="flex justify-between w-full px-2">
        <div className="flex flex-col items-center gap-1">
          <span className="text-[10px] font-bold text-pink-600 uppercase">A</span>
          <span className="text-lg font-bold text-pink-600">{percentage}%</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <span className="text-[10px] font-bold text-violet-600 uppercase">B</span>
          <span className="text-lg font-bold text-violet-600">{100 - percentage}%</span>
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} id="a" style={{ left: '25%' }} className="!bg-pink-500 !w-3 !h-3" />
      <Handle type="source" position={Position.Bottom} id="b" style={{ left: '75%' }} className="!bg-violet-500 !w-3 !h-3" />
    </NodeWrapper>
  );
};

export const nodeTypes = {
  start: StartNode,
  trigger: TriggerNode,
  message: MessageNode,
  input: InputNode,
  ai: AiNode,
  condition: ConditionNode,
  action: ActionNode,
  delay: DelayNode,
  http_request: HttpRequestNode,
  go_to_flow: GoToFlowNode,
  split: SplitNode,
};
