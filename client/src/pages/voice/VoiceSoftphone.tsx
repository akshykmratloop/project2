import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { VoiceLayout } from "./VoiceLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Phone,
  PhoneOff,
  PhoneForwarded,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Hash,
  Delete,
  Plus,
  User,
  Clock,
  Circle,
  Pause,
  Play,
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const dialPadKeys = [
  '1', '2', '3',
  '4', '5', '6',
  '7', '8', '9',
  '*', '0', '#',
];

export default function VoiceSoftphone() {
  const { toast } = useToast();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isCalling, setIsCalling] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isOnHold, setIsOnHold] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [addAgentOpen, setAddAgentOpen] = useState(false);
  const [newAgent, setNewAgent] = useState({ name: '', email: '', extension: '' });

  const { data: agents = [], isLoading } = useQuery({
    queryKey: ['/api/voice/agents'],
  });

  const createAgentMutation = useMutation({
    mutationFn: (data) => apiRequest('POST', '/api/voice/agents', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/voice/agents'] });
      setAddAgentOpen(false);
      setNewAgent({ name: '', email: '', extension: '' });
      toast({ title: "Agent added" });
    },
  });

  const updateAgentMutation = useMutation({
    mutationFn: ({ id, ...data }) => apiRequest('PATCH', `/api/voice/agents/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/voice/agents'] });
    },
  });

  const deleteAgentMutation = useMutation({
    mutationFn: (id) => apiRequest('DELETE', `/api/voice/agents/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/voice/agents'] });
      toast({ title: "Agent removed" });
    },
  });

  const handleDial = (key) => {
    setPhoneNumber(prev => prev + key);
  };

  const handleBackspace = () => {
    setPhoneNumber(prev => prev.slice(0, -1));
  };

  const handleCall = () => {
    if (!phoneNumber) return;
    setIsCalling(true);
    toast({ title: "Calling", description: phoneNumber });
  };

  const handleHangup = () => {
    setIsCalling(false);
    setIsMuted(false);
    setIsOnHold(false);
    setCallDuration(0);
  };

  const statusColors = {
    online: 'bg-green-500',
    offline: 'bg-gray-400',
    busy: 'bg-red-500',
    away: 'bg-amber-500',
    'on-call': 'bg-blue-500',
  };

  return (
    <VoiceLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold" data-testid="text-softphone-title">Softphone</h1>
            <p className="text-muted-foreground mt-1">Make and receive calls directly from your browser</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="p-6 lg:col-span-1">
            <div className="text-center space-y-6">
              <div className="space-y-2">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                  <Phone className="w-7 h-7 text-primary" />
                </div>
                {isCalling && (
                  <div className="flex items-center justify-center gap-2">
                    <Circle className="w-2 h-2 fill-green-500 text-green-500 animate-pulse" />
                    <span className="text-sm font-medium text-green-600 dark:text-green-400">
                      In Call - {Math.floor(callDuration / 60)}:{String(callDuration % 60).padStart(2, '0')}
                    </span>
                  </div>
                )}
              </div>

              <div>
                <Input
                  value={phoneNumber}
                  onChange={e => setPhoneNumber(e.target.value)}
                  placeholder="Enter phone number"
                  className="text-center text-lg font-mono"
                  data-testid="input-phone-number"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                {dialPadKeys.map(key => (
                  <Button
                    key={key}
                    variant="outline"
                    className="text-lg font-medium aspect-square"
                    onClick={() => handleDial(key)}
                    data-testid={`button-dial-${key}`}
                  >
                    {key}
                  </Button>
                ))}
              </div>

              <div className="flex items-center justify-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleBackspace}
                  disabled={!phoneNumber}
                  data-testid="button-backspace"
                >
                  <Delete className="w-5 h-5" />
                </Button>

                {isCalling ? (
                  <Button
                    variant="destructive"
                    size="lg"
                    className="rounded-full w-14 h-14"
                    onClick={handleHangup}
                    data-testid="button-hangup"
                  >
                    <PhoneOff className="w-6 h-6" />
                  </Button>
                ) : (
                  <Button
                    size="lg"
                    className="rounded-full w-14 h-14 bg-green-600 hover:bg-green-700"
                    onClick={handleCall}
                    disabled={!phoneNumber}
                    data-testid="button-call"
                  >
                    <Phone className="w-6 h-6" />
                  </Button>
                )}

                {isCalling && (
                  <>
                    <Button
                      variant={isMuted ? "destructive" : "ghost"}
                      size="icon"
                      onClick={() => setIsMuted(!isMuted)}
                      data-testid="button-mute"
                    >
                      {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                    </Button>
                    <Button
                      variant={isOnHold ? "secondary" : "ghost"}
                      size="icon"
                      onClick={() => setIsOnHold(!isOnHold)}
                      data-testid="button-hold"
                    >
                      {isOnHold ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      data-testid="button-transfer"
                    >
                      <PhoneForwarded className="w-5 h-5" />
                    </Button>
                  </>
                )}
              </div>
            </div>
          </Card>

          <Card className="p-6 lg:col-span-2">
            <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
              <h3 className="font-semibold">Agents</h3>
              <Dialog open={addAgentOpen} onOpenChange={setAddAgentOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" data-testid="button-add-agent">
                    <Plus className="w-4 h-4 mr-1" />
                    Add Agent
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Voice Agent</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 mt-2">
                    <div>
                      <Label>Agent Name</Label>
                      <Input
                        value={newAgent.name}
                        onChange={e => setNewAgent({...newAgent, name: e.target.value})}
                        placeholder="John Smith"
                        data-testid="input-agent-name"
                      />
                    </div>
                    <div>
                      <Label>Email</Label>
                      <Input
                        value={newAgent.email}
                        onChange={e => setNewAgent({...newAgent, email: e.target.value})}
                        placeholder="john@company.com"
                        data-testid="input-agent-email"
                      />
                    </div>
                    <div>
                      <Label>Extension</Label>
                      <Input
                        value={newAgent.extension}
                        onChange={e => setNewAgent({...newAgent, extension: e.target.value})}
                        placeholder="101"
                        data-testid="input-agent-extension"
                      />
                    </div>
                    <Button
                      className="w-full"
                      onClick={() => createAgentMutation.mutate(newAgent)}
                      disabled={!newAgent.name || createAgentMutation.isPending}
                      data-testid="button-save-agent"
                    >
                      {createAgentMutation.isPending ? "Adding..." : "Add Agent"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {isLoading ? (
              <div className="space-y-3">
                {[1,2,3].map(i => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 animate-pulse">
                    <div className="w-10 h-10 rounded-full bg-muted" />
                    <div className="flex-1">
                      <div className="h-4 w-24 bg-muted rounded" />
                      <div className="h-3 w-16 bg-muted rounded mt-1" />
                    </div>
                  </div>
                ))}
              </div>
            ) : agents.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <User className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No agents added yet</p>
                <p className="text-xs mt-1">Add agents to manage call routing</p>
              </div>
            ) : (
              <div className="space-y-2">
                {agents.map(agent => (
                  <div
                    key={agent._id}
                    className="flex items-center justify-between gap-3 p-3 rounded-lg border border-border hover-elevate"
                    data-testid={`agent-${agent._id}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <Avatar className="w-10 h-10">
                          <AvatarFallback className="bg-primary/10 text-primary font-bold">
                            {agent.name?.charAt(0) || 'A'}
                          </AvatarFallback>
                        </Avatar>
                        <div className={cn(
                          "absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-card",
                          statusColors[agent.status] || 'bg-gray-400'
                        )} />
                      </div>
                      <div>
                        <div className="text-sm font-medium">{agent.name}</div>
                        <div className="text-xs text-muted-foreground">
                          Ext. {agent.extension || '-'} {agent.currentCalls > 0 && `| ${agent.currentCalls} active call(s)`}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs capitalize">{agent.status}</Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive"
                        onClick={() => deleteAgentMutation.mutate(agent._id)}
                        data-testid={`button-delete-agent-${agent._id}`}
                      >
                        <PhoneOff className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </VoiceLayout>
  );
}
