import { useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Plus, ChevronRight } from 'lucide-react';
import { 
  CONTENT_TYPES, 
  ACTION_TYPES, 
  ACTION_CATEGORIES,
  getActionsByCategory,
  ContentBlockType,
  ActionItemType,
  ContentTypeConfig,
  ActionTypeConfig
} from '@/lib/whatsapp-content-types';

interface AddContentPopoverProps {
  onAddContent: (type: ContentBlockType) => void;
  onAddAction: (type: ActionItemType) => void;
  children?: React.ReactNode;
}

export function AddContentPopover({ onAddContent, onAddAction, children }: AddContentPopoverProps) {
  const [open, setOpen] = useState(false);
  const [activeSubmenu, setActiveSubmenu] = useState<string | null>(null);

  const handleContentClick = (type: ContentBlockType) => {
    onAddContent(type);
    setOpen(false);
    setActiveSubmenu(null);
  };

  const handleActionClick = (type: ActionItemType) => {
    onAddAction(type);
    setOpen(false);
    setActiveSubmenu(null);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {children || (
          <button 
            className="w-full border-2 border-dashed border-primary/30 rounded-lg py-3 text-primary hover:border-primary hover:bg-primary/5 transition-colors flex items-center justify-center gap-2 text-sm font-medium"
            data-testid="button-add-content"
          >
            <Plus className="w-4 h-4" />
            Add Content
          </button>
        )}
      </PopoverTrigger>
      <PopoverContent 
        className="w-80 p-0" 
        align="start" 
        sideOffset={8}
        onPointerDownOutside={() => setActiveSubmenu(null)}
      >
        <Tabs defaultValue="content" className="w-full">
          <TabsList className="w-full grid grid-cols-2 rounded-none border-b">
            <TabsTrigger value="content" className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
              Content
            </TabsTrigger>
            <TabsTrigger value="actions" className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
              Actions
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="content" className="m-0">
            <ScrollArea className="h-[320px]">
              <div className="p-1">
                {CONTENT_TYPES.map((item) => (
                  <ContentMenuItem
                    key={item.id}
                    item={item}
                    onClick={() => handleContentClick(item.id)}
                  />
                ))}
              </div>
            </ScrollArea>
          </TabsContent>
          
          <TabsContent value="actions" className="m-0">
            <ScrollArea className="h-[320px]">
              <div className="p-1 relative">
                {ACTION_CATEGORIES.map((category) => (
                  <ActionCategoryItem
                    key={category.id}
                    category={category}
                    isActive={activeSubmenu === category.id}
                    onHover={() => setActiveSubmenu(category.id)}
                    onActionClick={handleActionClick}
                  />
                ))}
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </PopoverContent>
    </Popover>
  );
}

function ContentMenuItem({ item, onClick }: { item: ContentTypeConfig; onClick: () => void }) {
  const Icon = item.icon;
  
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md hover-elevate text-left transition-colors"
      data-testid={`content-${item.id}`}
    >
      <Icon className="w-5 h-5 text-muted-foreground" />
      <span className="text-sm font-medium flex-1">{item.name}</span>
      {item.isPro && (
        <Badge className="bg-red-500 text-white text-[10px] px-1.5 py-0">Pro</Badge>
      )}
    </button>
  );
}

function ActionCategoryItem({ 
  category, 
  isActive, 
  onHover,
  onActionClick 
}: { 
  category: typeof ACTION_CATEGORIES[number];
  isActive: boolean;
  onHover: () => void;
  onActionClick: (type: ActionItemType) => void;
}) {
  const actions = getActionsByCategory(category.id);
  
  return (
    <div className="relative" onMouseEnter={onHover}>
      <button
        className={cn(
          "w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-left transition-colors",
          isActive ? "bg-accent" : "hover-elevate"
        )}
        data-testid={`action-category-${category.id}`}
      >
        <span className="text-sm font-medium flex-1">{category.name}</span>
        <ChevronRight className="w-4 h-4 text-muted-foreground" />
      </button>
      
      {isActive && (
        <div className="absolute left-full top-0 ml-1 w-56 bg-popover border rounded-md shadow-lg z-50">
          <ScrollArea className="max-h-[280px]">
            <div className="p-1">
              {actions.map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.id}
                    onClick={() => onActionClick(action.id)}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-md hover-elevate text-left transition-colors"
                    data-testid={`action-${action.id}`}
                  >
                    <Icon className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">{action.name}</span>
                  </button>
                );
              })}
            </div>
          </ScrollArea>
        </div>
      )}
    </div>
  );
}
