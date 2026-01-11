import { useCallback, useEffect, useRef, useState } from 'react';
import ReactFlow, {
  ReactFlowProvider,
  addEdge,
  useNodesState,
  useEdgesState,
  Background,
  Connection,
  Edge,
  Node,
} from 'reactflow';
import 'reactflow/dist/style.css';
import dagre from 'dagre';
import { useRoute } from 'wouter';
import { useFlow, useUpdateFlow } from '@/hooks/use-flows';
import { useBot } from '@/hooks/use-bots';
import { nodeTypes } from '@/components/flow/CleanNodes';
import { CanvasToolbar } from '@/components/flow/CanvasToolbar';
import { NodeEditorPanel } from '@/components/flow/NodeEditorPanel';
import { Button } from '@/components/ui/button';
import { Loader2, Save, ChevronLeft } from 'lucide-react';
import { ChatPreview } from '@/components/ChatPreview';
import { Link } from 'wouter';
import { useToast } from '@/hooks/use-toast';

const initialNodes: Node[] = [
  {
    id: 'start_1',
    type: 'start',
    data: { label: 'Start' },
    position: { x: 400, y: 50 },
  },
  {
    id: 'message_1',
    type: 'send_message',
    data: { 
      label: 'Welcome message',
      channel: 'whatsapp',
      blocks: [],
      actions: []
    },
    position: { x: 350, y: 180 },
  },
];

const initialEdges: Edge[] = [
  { id: 'e-start-message', source: 'start_1', target: 'message_1' }
];

let nodeIdCounter = 0;
const getId = () => `node_${Date.now()}_${nodeIdCounter++}`;

function getLayoutedElements(nodes: Node[], edges: Edge[], direction = 'TB') {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  dagreGraph.setGraph({ rankdir: direction, nodesep: 80, ranksep: 100 });

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: 320, height: 200 });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const newNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    return {
      ...node,
      position: {
        x: nodeWithPosition.x - 160,
        y: nodeWithPosition.y - 100,
      },
    };
  });

  return { nodes: newNodes, edges };
}

function BuilderContent({ botId, flowId }: { botId: number; flowId: number }) {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);
  const [showChatPreview, setShowChatPreview] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const { data: flow, isLoading: isFlowLoading } = useFlow(botId, flowId);
  const { data: bot, isLoading: isBotLoading } = useBot(botId);
  const { mutate: updateFlow, isPending: isSaving } = useUpdateFlow(botId, flowId);
  const { toast } = useToast();
  
  const selectedNode = nodes.find(n => n.id === selectedNodeId) || null;

  useEffect(() => {
    if (flow) {
      const flowNodes = flow.nodes as Node[] | undefined;
      const flowEdges = flow.edges as Edge[] | undefined;
      setNodes(flowNodes?.length ? flowNodes : initialNodes);
      setEdges(flowEdges?.length ? flowEdges : initialEdges);
    }
  }, [flow, setNodes, setEdges]);

  useEffect(() => {
    const handleNodeUpdate = (e: CustomEvent) => {
      const { nodeId, key, value } = e.detail;
      setNodes((nds) =>
        nds.map((node) => {
          if (node.id === nodeId) {
            return {
              ...node,
              data: {
                ...node.data,
                [key]: value,
              },
            };
          }
          return node;
        })
      );
    };

    window.addEventListener('node-update', handleNodeUpdate as EventListener);
    return () => {
      window.removeEventListener('node-update', handleNodeUpdate as EventListener);
    };
  }, [setNodes]);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge({
      ...params,
      style: { strokeWidth: 2 },
      animated: true,
    }, eds)),
    [setEdges],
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

  const handleZoomIn = () => {
    if (reactFlowInstance) {
      reactFlowInstance.zoomIn();
    }
  };

  const handleZoomOut = () => {
    if (reactFlowInstance) {
      reactFlowInstance.zoomOut();
    }
  };

  const handleAutoLayout = () => {
    const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
      nodes,
      edges
    );
    setNodes(layoutedNodes);
    setEdges(layoutedEdges);
    
    setTimeout(() => {
      reactFlowInstance?.fitView({ padding: 0.2 });
    }, 50);
  };

  const handleAddNode = () => {
    if (!reactFlowInstance) return;
    
    const viewport = reactFlowInstance.getViewport();
    const center = reactFlowInstance.screenToFlowPosition({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    });

    const newNode: Node = {
      id: getId(),
      type: 'send_message',
      position: center,
      data: {
        label: 'New Message',
        channel: 'whatsapp',
        blocks: [],
        actions: []
      },
    };

    setNodes((nds) => nds.concat(newNode));
  };

  const handlePreview = () => {
    setShowChatPreview(!showChatPreview);
  };

  const handleNodeClick = useCallback((_: any, node: Node) => {
    if (node.type !== 'start') {
      setSelectedNodeId(node.id);
    }
  }, []);

  const handlePaneClick = useCallback(() => {
    setSelectedNodeId(null);
  }, []);

  const handleUpdateNode = useCallback((nodeId: string, data: any) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nodeId) {
          return { ...node, data };
        }
        return node;
      })
    );
  }, [setNodes]);

  if (isFlowLoading || isBotLoading) {
    return (
      <div className="h-full flex items-center justify-center bg-background/50 backdrop-blur-sm z-50 fixed inset-0">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="h-14 border-b border-border bg-card px-4 flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center gap-3">
          <Link href="/">
            <Button variant="ghost" size="icon" className="hover:bg-muted h-8 w-8" data-testid="button-back">
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Flows</span>
            <span>/</span>
            <span className="text-foreground font-medium">{bot?.name || "Untitled"}</span>
          </div>
        </div>

        <Button 
          className="gap-2 h-9" 
          onClick={handleSave}
          disabled={isSaving}
          data-testid="button-save-flow"
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save
        </Button>
      </div>

      <div className="flex-1 flex overflow-hidden relative">
        <NodeEditorPanel
          node={selectedNode}
          onClose={() => setSelectedNodeId(null)}
          onUpdateNode={handleUpdateNode}
        />
        
        <div className="flex-1 bg-slate-100 dark:bg-slate-950" ref={reactFlowWrapper}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onInit={setReactFlowInstance}
            onNodeClick={handleNodeClick}
            onPaneClick={handlePaneClick}
            nodeTypes={nodeTypes}
            fitView
            className="bg-slate-100 dark:bg-slate-950"
            defaultEdgeOptions={{
              style: { strokeWidth: 2, stroke: '#94a3b8' },
              animated: false,
            }}
            proOptions={{ hideAttribution: true }}
          >
            <Background color="#cbd5e1" gap={20} size={1} />
          </ReactFlow>
          
          <CanvasToolbar
            onPreview={handlePreview}
            onZoomIn={handleZoomIn}
            onZoomOut={handleZoomOut}
            onAutoLayout={handleAutoLayout}
            onAddNode={handleAddNode}
          />
        </div>

        {showChatPreview && (
          <div className="w-96 border-l border-border shadow-xl z-20 bg-card">
            <ChatPreview 
              botName={bot?.name} 
              onClose={() => setShowChatPreview(false)} 
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default function BotBuilder() {
  const [, params] = useRoute('/bot/:id/flow/:flowId');
  const botId = params ? parseInt(params.id) : 0;
  const flowId = params ? parseInt(params.flowId) : 0;

  return (
    <ReactFlowProvider>
      <div className="h-screen w-screen bg-background flex flex-col overflow-hidden">
        {botId && flowId ? (
          <BuilderContent botId={botId} flowId={flowId} />
        ) : (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        )}
      </div>
    </ReactFlowProvider>
  );
}
