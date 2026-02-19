import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { VoiceLayout } from "./VoiceLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  Mic,
  Volume2,
  Hash,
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

export default function VoiceFlowBuilder() {
  const { toast } = useToast();
  const [createOpen, setCreateOpen] = useState(false);
  const [newFlow, setNewFlow] = useState({ name: '', description: '', welcomeMessage: '', language: 'en-US' });

  const { data: flows = [], isLoading } = useQuery({
    queryKey: ['/api/voice/flows'],
  });

  const createMutation = useMutation({
    mutationFn: (data) => apiRequest('POST', '/api/voice/flows', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/voice/flows'] });
      setCreateOpen(false);
      setNewFlow({ name: '', description: '', welcomeMessage: '', language: 'en-US' });
      toast({ title: "Flow created" });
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

  const nodeTypeIcons = [
    { icon: Phone, label: "Greeting", color: "text-blue-500" },
    { icon: Hash, label: "Menu", color: "text-violet-500" },
    { icon: Mic, label: "Record", color: "text-red-500" },
    { icon: ArrowRight, label: "Transfer", color: "text-green-500" },
    { icon: Volume2, label: "Playback", color: "text-amber-500" },
    { icon: MessageSquare, label: "SMS", color: "text-cyan-500" },
  ];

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
          {nodeTypeIcons.map(({ icon: Icon, label, color }) => (
            <div key={label} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted text-sm">
              <Icon className={cn("w-3.5 h-3.5", color)} />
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
                      <DropdownMenuItem>
                        <Edit className="w-4 h-4 mr-2" />
                        Edit Flow
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => deleteMutation.mutate(flow._id)}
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

                <div className="flex items-center justify-between gap-2 mt-4 pt-4 border-t border-border">
                  <div className="text-xs text-muted-foreground">
                    {flow.nodes?.length || 0} nodes
                  </div>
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
              </Card>
            ))}
          </div>
        )}
      </div>
    </VoiceLayout>
  );
}
