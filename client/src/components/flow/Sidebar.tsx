import { 
  MessageSquare, 
  Type, 
  Sparkles, 
  GitBranch, 
  GripVertical,
  Zap,
  Clock,
  Globe,
  ArrowRight,
  Tag,
  Hash,
  AtSign,
  Play,
  UserPlus,
  UserMinus,
  Send,
  ChevronDown,
  MessageCircle,
  ShoppingCart
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { 
  TRIGGER_CONFIGS, 
  ACTION_CONFIGS, 
  NODE_TYPE_CONFIGS,
  TriggerType,
  ActionType
} from '@/lib/flow-constants';

interface DragItemProps {
  nodeType: string;
  icon: any;
  iconBg: string;
  title: string;
  description: string;
  data?: Record<string, any>;
}

function DragItem({ nodeType, icon: Icon, iconBg, title, description, data }: DragItemProps) {
  const onDragStart = (event: React.DragEvent) => {
    const payload = JSON.stringify({ type: nodeType, data: data || {} });
    event.dataTransfer.setData('application/reactflow', payload);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div 
      className="flex items-center gap-3 p-3 bg-white dark:bg-card border border-border rounded-xl shadow-sm cursor-move hover:border-primary hover:shadow-md transition-all group"
      onDragStart={onDragStart} 
      draggable
      data-testid={`drag-${nodeType}`}
    >
      <div className={cn("p-2 rounded-lg", iconBg)}>
        <Icon className="w-4 h-4 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <span className="font-medium text-sm block truncate">{title}</span>
        <span className="text-xs text-muted-foreground truncate block">{description}</span>
      </div>
      <GripVertical className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
    </div>
  );
}

interface CategoryProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

function Category({ title, children, defaultOpen = true }: CategoryProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  
  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger className="flex items-center justify-between w-full py-2 px-1 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors">
        {title}
        <ChevronDown className={cn("w-4 h-4 transition-transform", isOpen && "rotate-180")} />
      </CollapsibleTrigger>
      <CollapsibleContent className="space-y-2 pb-4">
        {children}
      </CollapsibleContent>
    </Collapsible>
  );
}

export function Sidebar() {
  return (
    <Card className="w-72 h-full border-l border-border bg-card/50 backdrop-blur-sm p-4 flex flex-col gap-2 overflow-y-auto">
      <div className="mb-2">
        <h3 className="font-display font-bold text-lg">Flow Components</h3>
        <p className="text-sm text-muted-foreground">Drag nodes to build your flow</p>
      </div>
      
      <Category title="TRIGGERS" defaultOpen={true}>
        <DragItem
          nodeType="start"
          icon={Play}
          iconBg="bg-green-500"
          title="Start"
          description="Flow entry point"
        />
        <DragItem
          nodeType="trigger"
          icon={MessageCircle}
          iconBg="bg-amber-500"
          title="Welcome Message"
          description="First message trigger"
          data={{ triggerType: 'welcome' }}
        />
        <DragItem
          nodeType="trigger"
          icon={Hash}
          iconBg="bg-amber-500"
          title="Keyword Trigger"
          description="Match specific words"
          data={{ triggerType: 'keyword' }}
        />
        <DragItem
          nodeType="trigger"
          icon={AtSign}
          iconBg="bg-pink-500"
          title="Comment Reply"
          description="FB/IG comment trigger"
          data={{ triggerType: 'comment_reply' }}
        />
        <DragItem
          nodeType="trigger"
          icon={MessageCircle}
          iconBg="bg-pink-500"
          title="Story Reply"
          description="Instagram story reply"
          data={{ triggerType: 'story_reply' }}
        />
        <DragItem
          nodeType="trigger"
          icon={ShoppingCart}
          iconBg="bg-emerald-500"
          title="Post-Purchase"
          description="After order trigger"
          data={{ triggerType: 'post_purchase' }}
        />
      </Category>

      <Category title="MESSAGES" defaultOpen={true}>
        <DragItem
          nodeType="message"
          icon={MessageSquare}
          iconBg="bg-blue-500"
          title="Send Message"
          description="Multi-channel message"
          data={{ channel: 'omnichannel', subtype: 'text' }}
        />
        <DragItem
          nodeType="input"
          icon={Type}
          iconBg="bg-orange-500"
          title="Collect Input"
          description="Ask user for data"
          data={{ channel: 'omnichannel' }}
        />
        <DragItem
          nodeType="ai"
          icon={Sparkles}
          iconBg="bg-purple-600"
          title="AI Response"
          description="Generate with GPT"
          data={{ channel: 'omnichannel' }}
        />
      </Category>

      <Category title="ACTIONS" defaultOpen={false}>
        <DragItem
          nodeType="action"
          icon={Tag}
          iconBg="bg-emerald-500"
          title="Add Tag"
          description="Tag the contact"
          data={{ actionType: 'set_tag' }}
        />
        <DragItem
          nodeType="action"
          icon={Tag}
          iconBg="bg-red-500"
          title="Remove Tag"
          description="Untag the contact"
          data={{ actionType: 'remove_tag' }}
        />
        <DragItem
          nodeType="action"
          icon={Type}
          iconBg="bg-emerald-500"
          title="Set Custom Field"
          description="Update contact data"
          data={{ actionType: 'set_custom_field' }}
        />
        <DragItem
          nodeType="action"
          icon={UserPlus}
          iconBg="bg-blue-500"
          title="Subscribe"
          description="Add to sequence"
          data={{ actionType: 'subscribe' }}
        />
        <DragItem
          nodeType="action"
          icon={UserMinus}
          iconBg="bg-gray-500"
          title="Unsubscribe"
          description="Remove from bot"
          data={{ actionType: 'unsubscribe' }}
        />
        <DragItem
          nodeType="action"
          icon={Send}
          iconBg="bg-violet-500"
          title="Notify Admin"
          description="Alert team member"
          data={{ actionType: 'notify_admin' }}
        />
        <DragItem
          nodeType="http_request"
          icon={Globe}
          iconBg="bg-cyan-500"
          title="HTTP Request"
          description="Call external API"
        />
      </Category>

      <Category title="LOGIC" defaultOpen={false}>
        <DragItem
          nodeType="condition"
          icon={GitBranch}
          iconBg="bg-gray-600"
          title="Condition"
          description="If/else branching"
        />
        <DragItem
          nodeType="delay"
          icon={Clock}
          iconBg="bg-slate-500"
          title="Delay"
          description="Wait before continuing"
        />
        <DragItem
          nodeType="split"
          icon={GitBranch}
          iconBg="bg-pink-500"
          title="A/B Split"
          description="Random path testing"
        />
        <DragItem
          nodeType="go_to_flow"
          icon={ArrowRight}
          iconBg="bg-indigo-500"
          title="Go to Flow"
          description="Jump to another flow"
        />
      </Category>

      <div className="mt-auto p-4 bg-muted/30 rounded-xl border border-border/50">
        <h4 className="font-medium text-sm mb-2">Tips</h4>
        <ul className="text-xs text-muted-foreground space-y-1.5 list-disc pl-4">
          <li>Connect nodes by dragging from dots</li>
          <li>Click a node to edit its settings</li>
          <li>Backspace to delete selected nodes</li>
        </ul>
      </div>
    </Card>
  );
}
