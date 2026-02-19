import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { VoiceLayout } from "./VoiceLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  PhoneIncoming,
  PhoneOutgoing,
  PhoneMissed,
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
  Star,
  Trash2,
  Save,
  Tag,
  StickyNote,
  Users,
  History,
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

function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function getSpeedDials() {
  try {
    const stored = localStorage.getItem('voiceSoftphoneSpeedDials');
    if (stored) return JSON.parse(stored);
  } catch {}
  return [
    { name: 'Support', number: '+18005551234' },
    { name: 'Sales', number: '+18005555678' },
    { name: 'Office', number: '+18005559012' },
    { name: 'Emergency', number: '+911' },
  ];
}

function saveSpeedDials(entries) {
  localStorage.setItem('voiceSoftphoneSpeedDials', JSON.stringify(entries));
}

export default function VoiceSoftphone() {
  const { toast } = useToast();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isCalling, setIsCalling] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isOnHold, setIsOnHold] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [showDtmf, setShowDtmf] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [addAgentOpen, setAddAgentOpen] = useState(false);
  const [newAgent, setNewAgent] = useState({ name: '', email: '', extension: '' });
  const [activeTab, setActiveTab] = useState('agents');
  const [currentCallId, setCurrentCallId] = useState(null);
  const [callNotes, setCallNotes] = useState('');
  const [callTags, setCallTags] = useState('');
  const [speedDials, setSpeedDials] = useState(getSpeedDials);
  const [addSpeedDialOpen, setAddSpeedDialOpen] = useState(false);
  const [newSpeedDial, setNewSpeedDial] = useState({ name: '', number: '' });

  const timerRef = useRef(null);

  useEffect(() => {
    if (isCalling) {
      timerRef.current = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isCalling]);

  const { data: agents = [], isLoading: agentsLoading } = useQuery({
    queryKey: ['/api/voice/agents'],
  });

  const { data: recentCalls = [], isLoading: callsLoading } = useQuery({
    queryKey: ['/api/voice/calls', { limit: 20 }],
    queryFn: () => fetch('/api/voice/calls?limit=20', { credentials: 'include' }).then(r => r.json()),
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

  const deleteAgentMutation = useMutation({
    mutationFn: (id) => apiRequest('DELETE', `/api/voice/agents/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/voice/agents'] });
      toast({ title: "Agent removed" });
    },
  });

  const saveNotesMutation = useMutation({
    mutationFn: ({ id, notes, tags }) => apiRequest('PATCH', `/api/voice/calls/${id}`, { notes, tags }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/voice/calls'] });
      toast({ title: "Notes saved" });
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
    setCallDuration(0);
    toast({ title: "Calling", description: phoneNumber });
  };

  const handleHangup = () => {
    setIsCalling(false);
    setIsMuted(false);
    setIsOnHold(false);
    setIsRecording(false);
    setShowDtmf(false);
    setCallDuration(0);
  };

  const handleSpeedDial = (number) => {
    setPhoneNumber(number);
    setIsCalling(true);
    setCallDuration(0);
    toast({ title: "Calling", description: number });
  };

  const handleAddSpeedDial = () => {
    if (!newSpeedDial.name || !newSpeedDial.number) return;
    const updated = [...speedDials, { ...newSpeedDial }];
    setSpeedDials(updated);
    saveSpeedDials(updated);
    setNewSpeedDial({ name: '', number: '' });
    setAddSpeedDialOpen(false);
    toast({ title: "Speed dial added" });
  };

  const handleRemoveSpeedDial = (index) => {
    const updated = speedDials.filter((_, i) => i !== index);
    setSpeedDials(updated);
    saveSpeedDials(updated);
  };

  const handleCallClick = (call) => {
    setPhoneNumber(call.phoneNumber || call.to || call.from || '');
    setCurrentCallId(call._id || call.id);
    setCallNotes(call.notes || '');
    setCallTags(call.tags ? (Array.isArray(call.tags) ? call.tags.join(', ') : call.tags) : '');
  };

  const handleSaveNotes = () => {
    if (!currentCallId) {
      toast({ title: "No call selected", description: "Click a recent call first", variant: "destructive" });
      return;
    }
    const tagsArray = callTags.split(',').map(t => t.trim()).filter(Boolean);
    saveNotesMutation.mutate({ id: currentCallId, notes: callNotes, tags: tagsArray });
  };

  const statusColors = {
    online: 'bg-green-500',
    offline: 'bg-gray-400',
    busy: 'bg-red-500',
    away: 'bg-amber-500',
    'on-call': 'bg-blue-500',
  };

  const callDirectionIcon = (direction) => {
    if (direction === 'inbound') return <PhoneIncoming className="w-4 h-4 text-blue-500" />;
    if (direction === 'outbound') return <PhoneOutgoing className="w-4 h-4 text-green-500" />;
    return <PhoneMissed className="w-4 h-4 text-red-500" />;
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

        {isCalling && (
          <Card className="p-4" data-testid="call-status-bar">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-3">
                <Circle className="w-2.5 h-2.5 fill-green-500 text-green-500 animate-pulse" />
                <span className="font-medium" data-testid="text-calling-number">{phoneNumber}</span>
                <Badge variant="outline" data-testid="text-call-status">
                  {isOnHold ? 'On Hold' : 'Connected'}
                </Badge>
                <span className="text-sm text-muted-foreground font-mono" data-testid="text-call-duration-bar">
                  {formatDuration(callDuration)}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn("toggle-elevate", isMuted && "toggle-elevated")}
                  onClick={() => setIsMuted(!isMuted)}
                  data-testid="button-statusbar-mute"
                >
                  {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn("toggle-elevate", isOnHold && "toggle-elevated")}
                  onClick={() => setIsOnHold(!isOnHold)}
                  data-testid="button-statusbar-hold"
                >
                  {isOnHold ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn("toggle-elevate", showDtmf && "toggle-elevated")}
                  onClick={() => setShowDtmf(!showDtmf)}
                  data-testid="button-statusbar-dtmf"
                >
                  <Hash className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  data-testid="button-statusbar-transfer"
                >
                  <PhoneForwarded className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn("toggle-elevate", isRecording && "toggle-elevated text-red-500")}
                  onClick={() => setIsRecording(!isRecording)}
                  data-testid="button-statusbar-record"
                >
                  <Circle className={cn("w-4 h-4", isRecording && "fill-red-500")} />
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleHangup}
                  data-testid="button-statusbar-hangup"
                >
                  <PhoneOff className="w-4 h-4 mr-1" />
                  End
                </Button>
              </div>
            </div>
          </Card>
        )}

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
                    <span className="text-sm font-medium text-green-600 dark:text-green-400" data-testid="text-call-timer">
                      In Call - {formatDuration(callDuration)}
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
                    className="rounded-full w-14 h-14 bg-green-600"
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

              <div className="border-t border-border pt-4">
                <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                  <h3 className="text-sm font-semibold flex items-center gap-1.5">
                    <Star className="w-4 h-4 text-amber-500" />
                    Speed Dial
                  </h3>
                  <Dialog open={addSpeedDialOpen} onOpenChange={setAddSpeedDialOpen}>
                    <DialogTrigger asChild>
                      <Button variant="ghost" size="sm" data-testid="button-add-speed-dial">
                        <Plus className="w-3.5 h-3.5 mr-1" />
                        Add
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add Speed Dial</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 mt-2">
                        <div>
                          <Label>Name</Label>
                          <Input
                            value={newSpeedDial.name}
                            onChange={e => setNewSpeedDial({ ...newSpeedDial, name: e.target.value })}
                            placeholder="Contact name"
                            data-testid="input-speed-dial-name"
                          />
                        </div>
                        <div>
                          <Label>Number</Label>
                          <Input
                            value={newSpeedDial.number}
                            onChange={e => setNewSpeedDial({ ...newSpeedDial, number: e.target.value })}
                            placeholder="+1234567890"
                            data-testid="input-speed-dial-number"
                          />
                        </div>
                        <Button
                          className="w-full"
                          onClick={handleAddSpeedDial}
                          disabled={!newSpeedDial.name || !newSpeedDial.number}
                          data-testid="button-save-speed-dial"
                        >
                          Add Speed Dial
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {speedDials.map((entry, index) => (
                    <div
                      key={index}
                      className="group relative flex items-center gap-2 p-2 rounded-lg border border-border cursor-pointer hover-elevate"
                      onClick={() => handleSpeedDial(entry.number)}
                      data-testid={`speed-dial-${index}`}
                    >
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <Phone className="w-3.5 h-3.5 text-primary" />
                      </div>
                      <div className="min-w-0 flex-1 text-left">
                        <div className="text-xs font-medium truncate">{entry.name}</div>
                        <div className="text-xs text-muted-foreground truncate">{entry.number}</div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="invisible group-hover:visible absolute top-0.5 right-0.5"
                        onClick={(e) => { e.stopPropagation(); handleRemoveSpeedDial(index); }}
                        data-testid={`button-remove-speed-dial-${index}`}
                      >
                        <Trash2 className="w-3 h-3 text-destructive" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6 lg:col-span-2">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="w-full" data-testid="tabs-right-panel">
                <TabsTrigger value="agents" className="flex-1 gap-1.5" data-testid="tab-agents">
                  <Users className="w-4 h-4" />
                  Agents
                </TabsTrigger>
                <TabsTrigger value="recent" className="flex-1 gap-1.5" data-testid="tab-recent-calls">
                  <History className="w-4 h-4" />
                  Recent Calls
                </TabsTrigger>
                <TabsTrigger value="notes" className="flex-1 gap-1.5" data-testid="tab-call-notes">
                  <StickyNote className="w-4 h-4" />
                  Call Notes
                </TabsTrigger>
              </TabsList>

              <TabsContent value="agents">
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
                            onChange={e => setNewAgent({ ...newAgent, name: e.target.value })}
                            placeholder="John Smith"
                            data-testid="input-agent-name"
                          />
                        </div>
                        <div>
                          <Label>Email</Label>
                          <Input
                            value={newAgent.email}
                            onChange={e => setNewAgent({ ...newAgent, email: e.target.value })}
                            placeholder="john@company.com"
                            data-testid="input-agent-email"
                          />
                        </div>
                        <div>
                          <Label>Extension</Label>
                          <Input
                            value={newAgent.extension}
                            onChange={e => setNewAgent({ ...newAgent, extension: e.target.value })}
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

                {agentsLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map(i => (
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
              </TabsContent>

              <TabsContent value="recent">
                <div className="mb-3">
                  <h3 className="font-semibold">Recent Calls</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Click a call to populate the phone input</p>
                </div>
                {callsLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3, 4].map(i => (
                      <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 animate-pulse">
                        <div className="w-8 h-8 rounded-full bg-muted" />
                        <div className="flex-1">
                          <div className="h-4 w-32 bg-muted rounded" />
                          <div className="h-3 w-20 bg-muted rounded mt-1" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : recentCalls.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <History className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No recent calls</p>
                    <p className="text-xs mt-1">Your call history will appear here</p>
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-[400px] overflow-y-auto">
                    {recentCalls.map((call, idx) => (
                      <div
                        key={call._id || call.id || idx}
                        className={cn(
                          "flex items-center gap-3 p-3 rounded-lg border border-border cursor-pointer hover-elevate",
                          currentCallId === (call._id || call.id) && "bg-muted/50"
                        )}
                        onClick={() => handleCallClick(call)}
                        data-testid={`recent-call-${call._id || call.id || idx}`}
                      >
                        <div className="shrink-0">
                          {callDirectionIcon(call.direction)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium truncate">
                            {call.phoneNumber || call.to || call.from || 'Unknown'}
                          </div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge variant="outline" className="text-xs capitalize">
                              {call.status || 'completed'}
                            </Badge>
                            {call.duration != null && (
                              <span className="text-xs text-muted-foreground">
                                {formatDuration(call.duration)}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-xs text-muted-foreground shrink-0">
                          {timeAgo(call.createdAt || call.startTime)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="notes">
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold">Call Notes</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {currentCallId ? 'Add notes and tags for the selected call' : 'Select a recent call first to add notes'}
                    </p>
                  </div>
                  <div>
                    <Label className="flex items-center gap-1.5 mb-1.5">
                      <StickyNote className="w-3.5 h-3.5" />
                      Notes
                    </Label>
                    <Textarea
                      value={callNotes}
                      onChange={e => setCallNotes(e.target.value)}
                      placeholder="Enter call notes here..."
                      className="min-h-[150px] resize-none"
                      data-testid="textarea-call-notes"
                    />
                  </div>
                  <div>
                    <Label className="flex items-center gap-1.5 mb-1.5">
                      <Tag className="w-3.5 h-3.5" />
                      Tags (comma-separated)
                    </Label>
                    <Input
                      value={callTags}
                      onChange={e => setCallTags(e.target.value)}
                      placeholder="follow-up, important, billing"
                      data-testid="input-call-tags"
                    />
                    {callTags && (
                      <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                        {callTags.split(',').map(t => t.trim()).filter(Boolean).map((tag, i) => (
                          <Badge key={i} variant="secondary" className="text-xs">{tag}</Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  <Button
                    onClick={handleSaveNotes}
                    disabled={!currentCallId || saveNotesMutation.isPending}
                    data-testid="button-save-notes"
                  >
                    <Save className="w-4 h-4 mr-1.5" />
                    {saveNotesMutation.isPending ? "Saving..." : "Save Notes"}
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          </Card>
        </div>
      </div>
    </VoiceLayout>
  );
}
