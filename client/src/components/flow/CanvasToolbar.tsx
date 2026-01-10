import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Eye, ZoomIn, ZoomOut, Sparkles, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CanvasToolbarProps {
  onPreview: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onAutoLayout: () => void;
  onAddNode: () => void;
  className?: string;
}

export function CanvasToolbar({ 
  onPreview, 
  onZoomIn, 
  onZoomOut, 
  onAutoLayout,
  onAddNode,
  className 
}: CanvasToolbarProps) {
  return (
    <div className={cn(
      "absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-primary rounded-full px-1 py-1 shadow-lg",
      className
    )}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button 
            variant="ghost" 
            size="icon" 
            className="rounded-full bg-white/10 hover:bg-white/20 text-white h-9 w-9"
            onClick={onPreview}
            data-testid="button-preview"
          >
            <Eye className="w-4 h-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="top">Preview Flow</TooltipContent>
      </Tooltip>
      
      <Tooltip>
        <TooltipTrigger asChild>
          <Button 
            variant="ghost" 
            size="icon" 
            className="rounded-full bg-white/10 hover:bg-white/20 text-white h-9 w-9"
            onClick={onZoomIn}
            data-testid="button-zoom-in"
          >
            <ZoomIn className="w-4 h-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="top">Zoom In</TooltipContent>
      </Tooltip>
      
      <Tooltip>
        <TooltipTrigger asChild>
          <Button 
            variant="ghost" 
            size="icon" 
            className="rounded-full bg-white/10 hover:bg-white/20 text-white h-9 w-9"
            onClick={onZoomOut}
            data-testid="button-zoom-out"
          >
            <ZoomOut className="w-4 h-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="top">Zoom Out</TooltipContent>
      </Tooltip>
      
      <Tooltip>
        <TooltipTrigger asChild>
          <Button 
            variant="ghost" 
            size="icon" 
            className="rounded-full bg-white/10 hover:bg-white/20 text-white h-9 w-9"
            onClick={onAutoLayout}
            data-testid="button-auto-layout"
          >
            <Sparkles className="w-4 h-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="top">Auto Layout</TooltipContent>
      </Tooltip>
      
      <Tooltip>
        <TooltipTrigger asChild>
          <Button 
            size="icon" 
            className="rounded-full bg-white hover:bg-white/90 text-primary h-9 w-9 ml-1"
            onClick={onAddNode}
            data-testid="button-add-node"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="top">Add Node</TooltipContent>
      </Tooltip>
    </div>
  );
}
