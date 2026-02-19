import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { VoiceLayout } from "./VoiceLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Plus,
  GitBranch,
  Play,
  Pause,
  MoreVertical,
  Edit,
  Trash2,
  Phone,
  MessageSquare,
  ArrowRight,
  ArrowLeft,
  Mic,
  Volume2,
  Hash,
  Save,
  PhoneOff,
  Globe,
  Brain,
  Webhook,
  GripVertical,
  ChevronDown,
  X,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const NODE_TYPES = [
  { type: "greeting", label: "Welcome/Greeting", icon: Phone, color: "bg-blue-500", textColor: "text-blue-500", borderColor: "border-blue-500" },
  { type: "menu", label: "Menu/DTMF Input", icon: Hash, color: "bg-violet-500", textColor: "text-violet-500", borderColor: "border-violet-500" },
  { type: "play_audio", label: "Play Audio", icon: Volume2, color: "bg-amber-500", textColor: "text-amber-500", borderColor: "border-amber-500" },
  { type: "record", label: "Record Voice", icon: Mic, color: "bg-red-500", textColor: "text-red-500", borderColor: "border-red-500" },
  { type: "transfer", label: "Transfer Call", icon: ArrowRight, color: "bg-green-500", textColor: "text-green-500", borderColor: "border-green-500" },
  { type: "sms", label: "Send SMS", icon: MessageSquare, color: "bg-cyan-500", textColor: "text-cyan-500", borderColor: "border-cyan-500" },
  { type: "ai_response", label: "AI Response", icon: Brain, color: "bg-purple-500", textColor: "text-purple-500", borderColor: "border-purple-500" },
  { type: "condition", label: "Condition/Branch", icon: GitBranch, color: "bg-orange-500", textColor: "text-orange-500", borderColor: "border-orange-500" },
  { type: "hangup", label: "Hang Up", icon: PhoneOff, color: "bg-gray-500", textColor: "text-gray-500", borderColor: "border-gray-500" },
  { type: "webhook", label: "Webhook", icon: Globe, color: "bg-indigo-500", textColor: "text-indigo-500", borderColor: "border-indigo-500" },
];

function getNodeType(type) {
  return NODE_TYPES.find(n => n.type === type) || NODE_TYPES[0];
}

function generateId() {
  return 'node_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function createDefaultNodeData(type) {
  switch (type) {
    case "greeting": return { message: "Thank you for calling.", voice: "en-US-Standard" };
    case "menu": return { prompt: "Press 1 for sales, 2 for support.", options: [{ key: "1", label: "Sales", target: "" }, { key: "2", label: "Support", target: "" }] };
    case "play_audio": return { url: "" };
    case "record": return { maxDuration: 30, transcribe: false };
    case "transfer": return { phoneNumber: "" };
    case "sms": return { message: "" };
    case "ai_response": return { systemPrompt: "You are a helpful assistant." };
    case "condition": return { condition: "", trueBranch: "", falseBranch: "" };
    case "hangup": return { message: "Goodbye." };
    case "webhook": return { url: "", method: "POST" };
    default: return {};
  }
}

function NodePropertiesPanel({ node, onUpdate, onClose }) {
  if (!node) return null;
  const nodeType = getNodeType(node.type);
  const Icon = nodeType.icon;
  const data = node.data || {};

  const updateData = (key, value) => {
    onUpdate({ ...node, data: { ...data, [key]: value } });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className={cn("w-8 h-8 rounded-md flex items-center justify-center text-white shrink-0", nodeType.color)}>
            <Icon className="w-4 h-4" />
          </div>
          <span className="font-semibold truncate">{nodeType.label}</span>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} data-testid="button-close-properties">
          <X className="w-4 h-4" />
        </Button>
      </div>

      <div className="space-y-3">
        {node.type === "greeting" && (
          <>
            <div>
              <Label>Message</Label>
              <Textarea
                value={data.message || ""}
                onChange={e => updateData("message", e.target.value)}
                placeholder="Welcome message..."
                data-testid="input-node-message"
              />
            </div>
            <div>
              <Label>Voice</Label>
              <Select value={data.voice || "en-US-Standard"} onValueChange={v => updateData("voice", v)}>
                <SelectTrigger data-testid="select-node-voice">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en-US-Standard">English US Standard</SelectItem>
                  <SelectItem value="en-US-Neural">English US Neural</SelectItem>
                  <SelectItem value="en-GB-Standard">English UK Standard</SelectItem>
                  <SelectItem value="es-ES-Standard">Spanish Standard</SelectItem>
                  <SelectItem value="fr-FR-Standard">French Standard</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </>
        )}

        {node.type === "menu" && (
          <>
            <div>
              <Label>Prompt Text</Label>
              <Textarea
                value={data.prompt || ""}
                onChange={e => updateData("prompt", e.target.value)}
                placeholder="Press 1 for..."
                data-testid="input-node-prompt"
              />
            </div>
            <div>
              <Label>Menu Options</Label>
              <div className="space-y-2 mt-1">
                {(data.options || []).map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <Input
                      value={opt.key}
                      onChange={e => {
                        const newOpts = [...(data.options || [])];
                        newOpts[idx] = { ...newOpts[idx], key: e.target.value };
                        updateData("options", newOpts);
                      }}
                      placeholder="Key"
                      className="w-14"
                      data-testid={`input-menu-key-${idx}`}
                    />
                    <Input
                      value={opt.label}
                      onChange={e => {
                        const newOpts = [...(data.options || [])];
                        newOpts[idx] = { ...newOpts[idx], label: e.target.value };
                        updateData("options", newOpts);
                      }}
                      placeholder="Label"
                      className="flex-1"
                      data-testid={`input-menu-label-${idx}`}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        const newOpts = (data.options || []).filter((_, i) => i !== idx);
                        updateData("options", newOpts);
                      }}
                      data-testid={`button-remove-option-${idx}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const newOpts = [...(data.options || []), { key: "", label: "", target: "" }];
                    updateData("options", newOpts);
                  }}
                  data-testid="button-add-menu-option"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  Add Option
                </Button>
              </div>
            </div>
          </>
        )}

        {node.type === "play_audio" && (
          <div>
            <Label>Audio URL</Label>
            <Input
              value={data.url || ""}
              onChange={e => updateData("url", e.target.value)}
              placeholder="https://example.com/audio.mp3"
              data-testid="input-node-url"
            />
          </div>
        )}

        {node.type === "record" && (
          <>
            <div>
              <Label>Max Duration (seconds)</Label>
              <Input
                type="number"
                value={data.maxDuration || 30}
                onChange={e => updateData("maxDuration", parseInt(e.target.value) || 30)}
                data-testid="input-node-duration"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <Label>Transcribe</Label>
              <Switch
                checked={data.transcribe || false}
                onCheckedChange={v => updateData("transcribe", v)}
                data-testid="switch-node-transcribe"
              />
            </div>
          </>
        )}

        {node.type === "transfer" && (
          <div>
            <Label>Phone Number or Extension</Label>
            <Input
              value={data.phoneNumber || ""}
              onChange={e => updateData("phoneNumber", e.target.value)}
              placeholder="+1234567890 or ext. 101"
              data-testid="input-node-phone"
            />
          </div>
        )}

        {node.type === "sms" && (
          <div>
            <Label>SMS Message</Label>
            <Textarea
              value={data.message || ""}
              onChange={e => updateData("message", e.target.value)}
              placeholder="Message text..."
              data-testid="input-node-sms-message"
            />
          </div>
        )}

        {node.type === "ai_response" && (
          <div>
            <Label>System Prompt</Label>
            <Textarea
              value={data.systemPrompt || ""}
              onChange={e => updateData("systemPrompt", e.target.value)}
              placeholder="You are a helpful assistant..."
              className="min-h-[120px]"
              data-testid="input-node-system-prompt"
            />
          </div>
        )}

        {node.type === "condition" && (
          <>
            <div>
              <Label>Condition Expression</Label>
              <Input
                value={data.condition || ""}
                onChange={e => updateData("condition", e.target.value)}
                placeholder="e.g., input == 1"
                data-testid="input-node-condition"
              />
            </div>
            <div>
              <Label>True Branch Target</Label>
              <Input
                value={data.trueBranch || ""}
                onChange={e => updateData("trueBranch", e.target.value)}
                placeholder="Node ID"
                data-testid="input-node-true-branch"
              />
            </div>
            <div>
              <Label>False Branch Target</Label>
              <Input
                value={data.falseBranch || ""}
                onChange={e => updateData("falseBranch", e.target.value)}
                placeholder="Node ID"
                data-testid="input-node-false-branch"
              />
            </div>
          </>
        )}

        {node.type === "hangup" && (
          <div>
            <Label>Goodbye Message</Label>
            <Textarea
              value={data.message || ""}
              onChange={e => updateData("message", e.target.value)}
              placeholder="Thank you for calling..."
              data-testid="input-node-hangup-message"
            />
          </div>
        )}

        {node.type === "webhook" && (
          <>
            <div>
              <Label>Webhook URL</Label>
              <Input
                value={data.url || ""}
                onChange={e => updateData("url", e.target.value)}
                placeholder="https://api.example.com/webhook"
                data-testid="input-node-webhook-url"
              />
            </div>
            <div>
              <Label>Method</Label>
              <Select value={data.method || "POST"} onValueChange={v => updateData("method", v)}>
                <SelectTrigger data-testid="select-node-webhook-method">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="GET">GET</SelectItem>
                  <SelectItem value="POST">POST</SelectItem>
                  <SelectItem value="PUT">PUT</SelectItem>
                  <SelectItem value="PATCH">PATCH</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function FlowCanvas({ nodes, selectedNodeId, onSelectNode }) {
  return (
    <div className="flex-1 overflow-auto p-6" data-testid="flow-canvas">
      <div className="flex flex-col items-center gap-0 min-w-[300px]">
        {nodes.map((node, index) => {
          const nodeType = getNodeType(node.type);
          const Icon = nodeType.icon;
          const isSelected = selectedNodeId === node.id;
          const nodeData = node.data || {};
          let preview = "";
          if (nodeData.message) preview = nodeData.message;
          else if (nodeData.prompt) preview = nodeData.prompt;
          else if (nodeData.systemPrompt) preview = nodeData.systemPrompt;
          else if (nodeData.url) preview = nodeData.url;
          else if (nodeData.phoneNumber) preview = nodeData.phoneNumber;

          return (
            <div key={node.id} className="flex flex-col items-center">
              {index > 0 && (
                <div className="w-0.5 h-8 bg-border" />
              )}
              {index > 0 && (
                <ChevronDown className="w-4 h-4 text-muted-foreground -mt-1 -mb-1" />
              )}
              <Card
                className={cn(
                  "w-[320px] cursor-pointer transition-all",
                  isSelected && "ring-2 ring-primary"
                )}
                onClick={() => onSelectNode(node.id)}
                data-testid={`canvas-node-${node.id}`}
              >
                <div className="p-4">
                  <div className="flex items-center gap-3">
                    <div className={cn("w-9 h-9 rounded-md flex items-center justify-center text-white shrink-0", nodeType.color)}>
                      <Icon className="w-4.5 h-4.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm">{nodeType.label}</div>
                      {preview && (
                        <p className="text-xs text-muted-foreground truncate mt-0.5">{preview}</p>
                      )}
                    </div>
                    <Badge variant="outline" className="text-[10px] shrink-0">
                      #{index + 1}
                    </Badge>
                  </div>
                </div>
              </Card>
            </div>
          );
        })}

        {nodes.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <GitBranch className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p className="text-sm">Drag a node type from the sidebar or click "Add Node" to start building your flow.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function FlowEditor({ flow, onBack }) {
  const { toast } = useToast();
  const [flowName, setFlowName] = useState(flow.name || "");
  const [nodes, setNodes] = useState(flow.nodes || []);
  const [edges, setEdges] = useState(flow.edges || []);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [addNodeType, setAddNodeType] = useState(null);

  const selectedNode = nodes.find(n => n.id === selectedNodeId);

  const saveMutation = useMutation({
    mutationFn: () => apiRequest('PATCH', `/api/voice/flows/${flow._id}`, {
      name: flowName,
      nodes,
      edges,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/voice/flows'] });
      queryClient.invalidateQueries({ queryKey: ['/api/voice/flows', flow._id] });
      toast({ title: "Flow saved successfully" });
    },
    onError: () => {
      toast({ title: "Failed to save flow", variant: "destructive" });
    },
  });

  const addNode = (type) => {
    const newNode = {
      id: generateId(),
      type,
      data: createDefaultNodeData(type),
    };
    const newNodes = [...nodes, newNode];
    setNodes(newNodes);

    if (nodes.length > 0) {
      const lastNode = nodes[nodes.length - 1];
      setEdges([...edges, { source: lastNode.id, target: newNode.id }]);
    }

    setSelectedNodeId(newNode.id);
  };

  const updateNode = (updatedNode) => {
    setNodes(nodes.map(n => n.id === updatedNode.id ? updatedNode : n));
  };

  const deleteNode = (nodeId) => {
    setNodes(nodes.filter(n => n.id !== nodeId));
    setEdges(edges.filter(e => e.source !== nodeId && e.target !== nodeId));
    if (selectedNodeId === nodeId) setSelectedNodeId(null);
  };

  const statusColor = (status) => {
    switch (status) {
      case 'active': return 'default';
      case 'draft': return 'secondary';
      case 'paused': return 'outline';
      default: return 'secondary';
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] -m-4 md:-m-8" data-testid="flow-editor">
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-border bg-card flex-wrap">
        <div className="flex items-center gap-3 min-w-0">
          <Button variant="ghost" size="icon" onClick={onBack} data-testid="button-editor-back">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <Input
            value={flowName}
            onChange={e => setFlowName(e.target.value)}
            className="font-semibold text-base border-none bg-transparent focus-visible:ring-1 max-w-[240px]"
            data-testid="input-editor-flow-name"
          />
          <Badge variant={statusColor(flow.status)}>{flow.status || "draft"}</Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={() => saveMutation.mutate()}
            disabled={saveMutation.isPending}
            data-testid="button-save-editor"
          >
            <Save className="w-4 h-4 mr-2" />
            {saveMutation.isPending ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div className="w-[250px] border-r border-border bg-card flex flex-col shrink-0 overflow-hidden">
          {selectedNode ? (
            <div className="flex-1 overflow-auto p-4">
              <NodePropertiesPanel
                node={selectedNode}
                onUpdate={updateNode}
                onClose={() => setSelectedNodeId(null)}
              />
              <div className="mt-4 pt-4 border-t border-border">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full text-destructive"
                  onClick={() => deleteNode(selectedNode.id)}
                  data-testid="button-delete-node"
                >
                  <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                  Delete Node
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-auto p-3">
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-1">
                Node Types
              </div>
              <div className="space-y-1">
                {NODE_TYPES.map((nt) => {
                  const Icon = nt.icon;
                  return (
                    <button
                      key={nt.type}
                      className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-md text-sm text-left transition-colors hover:bg-muted cursor-grab active:cursor-grabbing"
                      onClick={() => addNode(nt.type)}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData("nodeType", nt.type);
                      }}
                      data-testid={`palette-node-${nt.type}`}
                    >
                      <div className={cn("w-7 h-7 rounded-md flex items-center justify-center text-white shrink-0", nt.color)}>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <span className="truncate">{nt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div
          className="flex-1 flex flex-col bg-muted/30 overflow-hidden"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const type = e.dataTransfer.getData("nodeType");
            if (type) addNode(type);
          }}
        >
          <FlowCanvas
            nodes={nodes}
            selectedNodeId={selectedNodeId}
            onSelectNode={setSelectedNodeId}
          />
          <div className="p-4 border-t border-border bg-card">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="w-full" data-testid="button-add-node">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Node
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="center" className="w-56">
                {NODE_TYPES.map((nt) => {
                  const Icon = nt.icon;
                  return (
                    <DropdownMenuItem
                      key={nt.type}
                      onClick={() => addNode(nt.type)}
                      data-testid={`add-node-option-${nt.type}`}
                    >
                      <Icon className={cn("w-4 h-4 mr-2", nt.textColor)} />
                      {nt.label}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function VoiceFlowBuilder() {
  const { toast } = useToast();
  const [createOpen, setCreateOpen] = useState(false);
  const [newFlow, setNewFlow] = useState({ name: '', description: '', welcomeMessage: '', language: 'en-US' });
  const [editingFlow, setEditingFlow] = useState(null);

  const { data: flows = [], isLoading } = useQuery({
    queryKey: ['/api/voice/flows'],
  });

  const createMutation = useMutation({
    mutationFn: (data) => apiRequest('POST', '/api/voice/flows', data),
    onSuccess: async (res) => {
      queryClient.invalidateQueries({ queryKey: ['/api/voice/flows'] });
      setCreateOpen(false);
      setNewFlow({ name: '', description: '', welcomeMessage: '', language: 'en-US' });
      toast({ title: "Flow created" });
      try {
        const created = await res.json();
        if (created && created._id) {
          setEditingFlow(created);
        }
      } catch(e) {}
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => apiRequest('DELETE', `/api/voice/flows/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/voice/flows'] });
      toast({ title: "Flow deleted" });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, status }) => apiRequest('PATCH', `/api/voice/flows/${id}`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/voice/flows'] });
    },
  });

  const statusColor = (status) => {
    switch (status) {
      case 'active': return 'default';
      case 'draft': return 'secondary';
      case 'paused': return 'outline';
      default: return 'secondary';
    }
  };

  if (editingFlow) {
    return (
      <VoiceLayout>
        <FlowEditor
          flow={editingFlow}
          onBack={() => {
            setEditingFlow(null);
            queryClient.invalidateQueries({ queryKey: ['/api/voice/flows'] });
          }}
        />
      </VoiceLayout>
    );
  }

  return (
    <VoiceLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold" data-testid="text-flow-builder-title">Flow Builder</h1>
            <p className="text-muted-foreground mt-1">Design interactive voice response flows</p>
          </div>
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-flow">
                <Plus className="w-4 h-4 mr-2" />
                New Flow
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create IVR Flow</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div>
                  <Label>Flow Name</Label>
                  <Input
                    value={newFlow.name}
                    onChange={e => setNewFlow({...newFlow, name: e.target.value})}
                    placeholder="e.g., Main Menu, Support Line"
                    data-testid="input-flow-name"
                  />
                </div>
                <div>
                  <Label>Description</Label>
                  <Textarea
                    value={newFlow.description}
                    onChange={e => setNewFlow({...newFlow, description: e.target.value})}
                    placeholder="Describe what this flow does..."
                    data-testid="input-flow-description"
                  />
                </div>
                <div>
                  <Label>Welcome Message</Label>
                  <Textarea
                    value={newFlow.welcomeMessage}
                    onChange={e => setNewFlow({...newFlow, welcomeMessage: e.target.value})}
                    placeholder="Thank you for calling. Press 1 for..."
                    data-testid="input-flow-welcome"
                  />
                </div>
                <div>
                  <Label>Language</Label>
                  <Select value={newFlow.language} onValueChange={v => setNewFlow({...newFlow, language: v})}>
                    <SelectTrigger data-testid="select-flow-language">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en-US">English (US)</SelectItem>
                      <SelectItem value="en-GB">English (UK)</SelectItem>
                      <SelectItem value="es-ES">Spanish</SelectItem>
                      <SelectItem value="fr-FR">French</SelectItem>
                      <SelectItem value="de-DE">German</SelectItem>
                      <SelectItem value="pt-BR">Portuguese (BR)</SelectItem>
                      <SelectItem value="hi-IN">Hindi</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  className="w-full"
                  onClick={() => createMutation.mutate(newFlow)}
                  disabled={!newFlow.name || createMutation.isPending}
                  data-testid="button-save-flow"
                >
                  {createMutation.isPending ? "Creating..." : "Create Flow"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {NODE_TYPES.slice(0, 6).map(({ icon: Icon, label, textColor }) => (
            <div key={label} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted text-sm">
              <Icon className={cn("w-3.5 h-3.5", textColor)} />
              {label}
            </div>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1,2,3].map(i => (
              <Card key={i} className="p-6 animate-pulse">
                <div className="h-5 w-32 bg-muted rounded" />
                <div className="h-4 w-48 bg-muted rounded mt-2" />
                <div className="h-8 w-20 bg-muted rounded mt-4" />
              </Card>
            ))}
          </div>
        ) : flows.length === 0 ? (
          <Card className="p-12 text-center">
            <GitBranch className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No IVR Flows Yet</h3>
            <p className="text-muted-foreground mb-4">Create your first interactive voice response flow to get started</p>
            <Button onClick={() => setCreateOpen(true)} data-testid="button-create-flow-empty">
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Flow
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {flows.map((flow) => (
              <Card key={flow._id} className="p-6 hover-elevate" data-testid={`card-flow-${flow._id}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate">{flow.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                      {flow.description || 'No description'}
                    </p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setEditingFlow(flow)} data-testid={`menu-edit-flow-${flow._id}`}>
                        <Edit className="w-4 h-4 mr-2" />
                        Edit Flow
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => deleteMutation.mutate(flow._id)}
                        data-testid={`menu-delete-flow-${flow._id}`}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="flex items-center gap-2 mt-4 flex-wrap">
                  <Badge variant={statusColor(flow.status)}>{flow.status}</Badge>
                  <span className="text-xs text-muted-foreground">{flow.language}</span>
                  {flow.isDefault && <Badge variant="outline" className="text-xs">Default</Badge>}
                </div>

                <div className="flex items-center justify-between gap-2 mt-4 pt-4 border-t border-border flex-wrap">
                  <div className="text-xs text-muted-foreground">
                    {flow.nodes?.length || 0} nodes
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => setEditingFlow(flow)}
                      data-testid={`button-edit-flow-${flow._id}`}
                    >
                      <Edit className="w-3.5 h-3.5 mr-1.5" />
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleMutation.mutate({
                        id: flow._id,
                        status: flow.status === 'active' ? 'paused' : 'active'
                      })}
                      data-testid={`button-toggle-flow-${flow._id}`}
                    >
                      {flow.status === 'active' ? (
                        <><Pause className="w-3.5 h-3.5 mr-1.5" /> Pause</>
                      ) : (
                        <><Play className="w-3.5 h-3.5 mr-1.5" /> Activate</>
                      )}
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </VoiceLayout>
  );
}
