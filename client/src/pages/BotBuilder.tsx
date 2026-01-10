import { useCallback, useEffect, useRef, useState } from 'react';
import ReactFlow, {
  ReactFlowProvider,
  addEdge,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  Connection,
  Edge,
  Node,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { useRoute } from 'wouter';
import { useFlow, useUpdateFlow } from '@/hooks/use-flows';
import { useBot } from '@/hooks/use-bots';
import { AppLayout } from '@/components/layout/AppLayout';
import { Sidebar } from '@/components/flow/Sidebar';
import { nodeTypes } from '@/components/flow/CustomNodes';
import { Button } from '@/components/ui/button';
import { Loader2, Save, Play, ChevronLeft, MessageSquare } from 'lucide-react';
import { ChatPreview } from '@/components/ChatPreview';
import { Link } from 'wouter';
import { useToast } from '@/hooks/use-toast';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

const initialNodes: Node[] = [
  {
    id: '1',
    type: 'message',
    data: { label: 'Welcome! How can I help you today?' },
    position: { x: 250, y: 5 },
  },
];

let id = 0;
const getId = () => `dndnode_${id++}`;

function BuilderContent({ botId }: { botId: number }) {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [showChatPreview, setShowChatPreview] = useState(false);

  const { data: flow, isLoading: isFlowLoading } = useFlow(botId);
  const { data: bot, isLoading: isBotLoading } = useBot(botId);
  const { mutate: updateFlow, isPending: isSaving } = useUpdateFlow(botId);
  const { toast } = useToast();

  // Load flow data
  useEffect(() => {
    if (flow) {
      const flowNodes = flow.nodes as Node[] | undefined;
      const flowEdges = flow.edges as Edge[] | undefined;
      setNodes(flowNodes?.length ? flowNodes : initialNodes);
      setEdges(flowEdges?.length ? flowEdges : []);
    }
  }, [flow, setNodes, setEdges]);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges],
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      if (!reactFlowWrapper.current || !reactFlowInstance) return;

      const type = event.dataTransfer.getData('application/reactflow');

      if (typeof type === 'undefined' || !type) return;

      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode: Node = {
        id: getId(),
        type,
        position,
        data: { label: `${type} node` },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [reactFlowInstance, setNodes],
  );

  const handleSave = () => {
    if (reactFlowInstance) {
      const flowData = reactFlowInstance.toObject();
      updateFlow(
        { nodes: flowData.nodes, edges: flowData.edges },
        {
          onSuccess: () => {
            toast({ title: "Flow Saved", description: "Your changes are live." });
          },
          onError: () => {
            toast({ title: "Error", description: "Failed to save flow.", variant: "destructive" });
          }
        }
      );
    }
  };

  const onNodeClick = (_: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
  };

  const updateNodeData = (key: string, value: string) => {
    if (!selectedNode) return;
    
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === selectedNode.id) {
          const newNode = {
            ...node,
            data: {
              ...node.data,
              [key]: value,
            },
          };
          setSelectedNode(newNode); // Keep selection updated
          return newNode;
        }
        return node;
      })
    );
  };

  if (isFlowLoading || isBotLoading) {
    return (
      <div className="h-full flex items-center justify-center bg-background/50 backdrop-blur-sm z-50 fixed inset-0">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Builder Header */}
      <div className="h-16 border-b border-border bg-card px-6 flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon" className="hover:bg-muted">
              <ChevronLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-lg font-bold font-display">{bot?.name || "Bot Builder"}</h1>
            <p className="text-xs text-muted-foreground">Flow Editor</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            className="gap-2" 
            onClick={() => setShowChatPreview(!showChatPreview)}
            data-testid="button-test-bot"
          >
            <MessageSquare className="w-4 h-4" />
            {showChatPreview ? 'Close Chat' : 'Test Bot'}
          </Button>
          <Button 
            className="gap-2 bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20" 
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Flow
          </Button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <Sidebar />

        {/* Canvas */}
        <div className="flex-1 relative bg-slate-50 dark:bg-slate-950" ref={reactFlowWrapper}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onInit={setReactFlowInstance}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onNodeClick={onNodeClick}
            nodeTypes={nodeTypes}
            fitView
            className="bg-slate-50 dark:bg-slate-950"
          >
            <Controls className="bg-white dark:bg-slate-800 border-border shadow-lg" />
            <Background color="#94a3b8" gap={16} size={1} className="opacity-20" />
          </ReactFlow>
        </div>

        {/* Chat Preview Panel */}
        {showChatPreview && (
          <div className="w-96 border-l border-border shadow-xl z-20">
            <ChatPreview 
              botName={bot?.name} 
              onClose={() => setShowChatPreview(false)} 
            />
          </div>
        )}

        {/* Node Inspector Panel */}
        {selectedNode && !showChatPreview && (
          <div className="w-80 border-l border-border bg-card p-4 shadow-xl z-20 animate-fade-in absolute right-0 top-0 bottom-0 overflow-y-auto">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="font-display font-bold text-lg">Edit Node</h3>
              <Button variant="ghost" size="sm" onClick={() => setSelectedNode(null)}>Close</Button>
            </div>

            <div className="space-y-6">
              <div className="p-3 bg-muted rounded-lg text-xs font-mono mb-4">
                ID: {selectedNode.id} <br/>
                Type: {selectedNode.type}
              </div>

              {selectedNode.type === 'message' && (
                <div className="space-y-2">
                  <Label>Message Text</Label>
                  <Textarea 
                    value={selectedNode.data.label || ''} 
                    onChange={(e) => updateNodeData('label', e.target.value)}
                    placeholder="Enter message..."
                    rows={4}
                  />
                </div>
              )}

              {selectedNode.type === 'input' && (
                <>
                  <div className="space-y-2">
                    <Label>Question</Label>
                    <Input 
                      value={selectedNode.data.question || ''} 
                      onChange={(e) => updateNodeData('question', e.target.value)}
                      placeholder="What to ask?"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Save to Variable</Label>
                    <Input 
                      value={selectedNode.data.variable || ''} 
                      onChange={(e) => updateNodeData('variable', e.target.value)}
                      placeholder="e.g. user_name"
                      className="font-mono text-xs"
                    />
                  </div>
                </>
              )}

              {selectedNode.type === 'ai' && (
                <div className="space-y-2">
                  <Label>AI Prompt</Label>
                  <Textarea 
                    value={selectedNode.data.prompt || ''} 
                    onChange={(e) => updateNodeData('prompt', e.target.value)}
                    placeholder="Instructions for the AI..."
                    rows={6}
                  />
                  <p className="text-xs text-muted-foreground">The AI will use conversation context + this prompt to generate a reply.</p>
                </div>
              )}

              {selectedNode.type === 'condition' && (
                <>
                  <div className="space-y-2">
                    <Label>Variable</Label>
                    <Input 
                      value={selectedNode.data.variable || ''} 
                      onChange={(e) => updateNodeData('variable', e.target.value)}
                      placeholder="Variable to check"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Equals Value</Label>
                    <Input 
                      value={selectedNode.data.value || ''} 
                      onChange={(e) => updateNodeData('value', e.target.value)}
                      placeholder="Value to match"
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function BotBuilder() {
  const [, params] = useRoute('/bot/:id/flow');
  const botId = params ? parseInt(params.id) : 0;

  return (
    <ReactFlowProvider>
      <div className="h-screen w-screen bg-background flex flex-col overflow-hidden">
        {botId ? (
          <BuilderContent botId={botId} />
        ) : (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        )}
      </div>
    </ReactFlowProvider>
  );
}
