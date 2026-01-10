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
import { Sidebar } from '@/components/flow/Sidebar';
import { NodeInspector } from '@/components/flow/NodeInspector';
import { nodeTypes } from '@/components/flow/CustomNodes';
import { Button } from '@/components/ui/button';
import { Loader2, Save, MessageSquare, ChevronLeft, Undo, Redo, ZoomIn, ZoomOut } from 'lucide-react';
import { ChatPreview } from '@/components/ChatPreview';
import { Link } from 'wouter';
import { useToast } from '@/hooks/use-toast';

const initialNodes: Node[] = [
  {
    id: 'start_1',
    type: 'start',
    data: { label: 'Start' },
    position: { x: 300, y: 50 },
  },
  {
    id: 'message_1',
    type: 'message',
    data: { 
      label: 'Welcome! How can I help you today?',
      channel: 'omnichannel',
      subtype: 'text',
      channelContent: {
        omnichannel: {
          text: 'Welcome! How can I help you today?'
        }
      }
    },
    position: { x: 300, y: 180 },
  },
];

const initialEdges: Edge[] = [
  { id: 'e-start-message', source: 'start_1', target: 'message_1' }
];

let nodeIdCounter = 0;
const getId = () => `node_${Date.now()}_${nodeIdCounter++}`;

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

  useEffect(() => {
    if (flow) {
      const flowNodes = flow.nodes as Node[] | undefined;
      const flowEdges = flow.edges as Edge[] | undefined;
      setNodes(flowNodes?.length ? flowNodes : initialNodes);
      setEdges(flowEdges?.length ? flowEdges : initialEdges);
    }
  }, [flow, setNodes, setEdges]);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge({
      ...params,
      style: { strokeWidth: 2 },
      animated: true,
    }, eds)),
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

      const rawData = event.dataTransfer.getData('application/reactflow');
      if (!rawData) return;

      let payload: { type: string; data?: Record<string, any> };
      try {
        payload = JSON.parse(rawData);
      } catch {
        payload = { type: rawData };
      }

      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const defaultData: Record<string, any> = {
        label: `New ${payload.type} node`,
        channel: 'omnichannel',
        ...(payload.data || {}),
      };

      if (payload.type === 'message') {
        defaultData.subtype = payload.data?.subtype || 'text';
        defaultData.channelContent = {
          omnichannel: { text: '' }
        };
      }

      const newNode: Node = {
        id: getId(),
        type: payload.type,
        position,
        data: defaultData,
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
    setShowChatPreview(false);
  };

  const updateNodeData = (key: string, value: any) => {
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
          setSelectedNode(newNode);
          return newNode;
        }
        return node;
      })
    );
  };

  const onPaneClick = () => {
    setSelectedNode(null);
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
      <div className="h-16 border-b border-border bg-card px-6 flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon" className="hover:bg-muted" data-testid="button-back">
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
            onClick={() => {
              setShowChatPreview(!showChatPreview);
              setSelectedNode(null);
            }}
            data-testid="button-test-bot"
          >
            <MessageSquare className="w-4 h-4" />
            {showChatPreview ? 'Close Chat' : 'Test Bot'}
          </Button>
          <Button 
            className="gap-2 bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20" 
            onClick={handleSave}
            disabled={isSaving}
            data-testid="button-save-flow"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Flow
          </Button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <Sidebar />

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
            onPaneClick={onPaneClick}
            nodeTypes={nodeTypes}
            fitView
            className="bg-slate-50 dark:bg-slate-950"
            defaultEdgeOptions={{
              style: { strokeWidth: 2, stroke: '#94a3b8' },
              animated: false,
            }}
          >
            <Controls className="bg-white dark:bg-slate-800 border-border shadow-lg" />
            <Background color="#94a3b8" gap={16} size={1} className="opacity-20" />
          </ReactFlow>
        </div>

        {showChatPreview && (
          <div className="w-96 border-l border-border shadow-xl z-20">
            <ChatPreview 
              botName={bot?.name} 
              onClose={() => setShowChatPreview(false)} 
            />
          </div>
        )}

        {selectedNode && !showChatPreview && (
          <NodeInspector
            node={selectedNode}
            onUpdate={updateNodeData}
            onClose={() => setSelectedNode(null)}
          />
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
