import { MessageSquare, Type, Sparkles, GitBranch, GripVertical } from 'lucide-react';
import { Card } from '@/components/ui/card';

export function Sidebar() {
  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <Card className="w-72 h-full border-l border-border bg-card/50 backdrop-blur-sm p-4 flex flex-col gap-4">
      <div className="mb-2">
        <h3 className="font-display font-bold text-lg">Components</h3>
        <p className="text-sm text-muted-foreground">Drag and drop nodes to build</p>
      </div>
      
      <div className="space-y-3">
        <div 
          className="flex items-center gap-3 p-3 bg-white dark:bg-card border border-border rounded-xl shadow-sm cursor-move hover:border-primary hover:shadow-md transition-all group"
          onDragStart={(event) => onDragStart(event, 'message')} 
          draggable
        >
          <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <span className="font-medium text-sm block">Message</span>
            <span className="text-xs text-muted-foreground">Send text to user</span>
          </div>
          <GripVertical className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>

        <div 
          className="flex items-center gap-3 p-3 bg-white dark:bg-card border border-border rounded-xl shadow-sm cursor-move hover:border-primary hover:shadow-md transition-all group"
          onDragStart={(event) => onDragStart(event, 'input')} 
          draggable
        >
          <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg text-orange-600 dark:text-orange-400">
            <Type className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <span className="font-medium text-sm block">Input</span>
            <span className="text-xs text-muted-foreground">Collect user data</span>
          </div>
          <GripVertical className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>

        <div 
          className="flex items-center gap-3 p-3 bg-white dark:bg-card border border-border rounded-xl shadow-sm cursor-move hover:border-primary hover:shadow-md transition-all group"
          onDragStart={(event) => onDragStart(event, 'ai')} 
          draggable
        >
          <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg text-purple-600 dark:text-purple-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <span className="font-medium text-sm block">AI Response</span>
            <span className="text-xs text-muted-foreground">Generate with GPT</span>
          </div>
          <GripVertical className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>

        <div 
          className="flex items-center gap-3 p-3 bg-white dark:bg-card border border-border rounded-xl shadow-sm cursor-move hover:border-primary hover:shadow-md transition-all group"
          onDragStart={(event) => onDragStart(event, 'condition')} 
          draggable
        >
          <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg text-gray-600 dark:text-gray-400">
            <GitBranch className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <span className="font-medium text-sm block">Condition</span>
            <span className="text-xs text-muted-foreground">Logic branching</span>
          </div>
          <GripVertical className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      </div>

      <div className="mt-auto p-4 bg-muted/30 rounded-xl border border-border/50">
        <h4 className="font-medium text-sm mb-2">Tips</h4>
        <ul className="text-xs text-muted-foreground space-y-1.5 list-disc pl-4">
          <li>Connect nodes by dragging from dots</li>
          <li>Backspace to delete nodes</li>
          <li>Double click to edit content</li>
        </ul>
      </div>
    </Card>
  );
}
