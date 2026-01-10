import { Handle, Position, NodeProps } from 'reactflow';
import { MessageSquare, Type, Sparkles, GitBranch, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

// Helper for node structure
const NodeWrapper = ({ children, title, icon: Icon, colorClass, selected }: any) => (
  <div className={cn(
    "min-w-[240px] rounded-xl border bg-card shadow-sm transition-all duration-200",
    selected ? "ring-2 ring-primary border-primary shadow-lg shadow-primary/10" : "border-border hover:border-primary/50"
  )}>
    <div className={cn("px-4 py-3 border-b flex items-center gap-2 rounded-t-xl", colorClass)}>
      <Icon className="w-4 h-4 text-white" />
      <span className="text-sm font-semibold text-white">{title}</span>
    </div>
    <div className="p-4">
      {children}
    </div>
  </div>
);

export const MessageNode = ({ data, selected }: NodeProps) => {
  return (
    <NodeWrapper 
      title="Send Message" 
      icon={MessageSquare} 
      colorClass="bg-blue-500" 
      selected={selected}
    >
      <Handle type="target" position={Position.Top} className="!bg-blue-500 !w-3 !h-3" />
      <div className="text-sm text-foreground bg-muted/50 p-3 rounded-md border border-border/50">
        {data.label || "Enter a message..."}
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-blue-500 !w-3 !h-3" />
    </NodeWrapper>
  );
};

export const InputNode = ({ data, selected }: NodeProps) => {
  return (
    <NodeWrapper 
      title="Collect Input" 
      icon={Type} 
      colorClass="bg-orange-500" 
      selected={selected}
    >
      <Handle type="target" position={Position.Top} className="!bg-orange-500 !w-3 !h-3" />
      <div className="space-y-2">
        <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Question</p>
        <div className="text-sm text-foreground">{data.question || "What is your name?"}</div>
        <div className="h-px bg-border/50 my-2" />
        <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Variable</p>
        <div className="text-xs font-mono bg-orange-500/10 text-orange-700 px-2 py-1 rounded w-fit">
          @{data.variable || "input"}
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-orange-500 !w-3 !h-3" />
    </NodeWrapper>
  );
};

export const AiNode = ({ data, selected }: NodeProps) => {
  return (
    <NodeWrapper 
      title="AI Generation" 
      icon={Sparkles} 
      colorClass="bg-purple-600" 
      selected={selected}
    >
      <Handle type="target" position={Position.Top} className="!bg-purple-600 !w-3 !h-3" />
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-xs font-medium text-purple-600">GPT-4 Enabled</span>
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
        If {data.variable || "variable"} == "{data.value || "value"}"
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

export const nodeTypes = {
  message: MessageNode,
  input: InputNode,
  ai: AiNode,
  condition: ConditionNode,
};
