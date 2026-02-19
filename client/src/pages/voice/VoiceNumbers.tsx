import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { VoiceLayout } from "./VoiceLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Phone,
  Plus,
  Search,
  Server,
  Hash,
  Signal,
  CheckCircle,
  XCircle,
  Clock,
  ArrowRightLeft,
  Trash2,
  Edit,
  MoreVertical,
  Globe,
  Shield,
  Zap,
  Radio,
  PhoneForwarded,
  Upload,
  Link2,
  Unlink,
  Activity,
  AlertCircle,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const PROVIDERS = [
  { value: "airtel_business", label: "Airtel Business", color: "text-red-600", bgColor: "bg-red-50 dark:bg-red-950" },
  { value: "jio_enterprise", label: "Jio Enterprise", color: "text-blue-600", bgColor: "bg-blue-50 dark:bg-blue-950" },
  { value: "vi_business", label: "Vi Business", color: "text-purple-600", bgColor: "bg-purple-50 dark:bg-purple-950" },
  { value: "custom", label: "Custom Provider", color: "text-gray-600", bgColor: "bg-gray-50 dark:bg-gray-950" },
];

const PROVIDER_DEFAULTS = {
  airtel_business: { host: "sip.airtel.in", port: 5060, transport: "udp", realm: "airtel.in", domain: "sip.airtel.in" },
  jio_enterprise: { host: "sip.jio.com", port: 5060, transport: "tls", realm: "jio.com", domain: "sip.jio.com" },
  vi_business: { host: "sip.myvi.in", port: 5060, transport: "udp", realm: "myvi.in", domain: "sip.myvi.in" },
  custom: { host: "", port: 5060, transport: "udp", realm: "", domain: "" },
};

const NUMBER_TYPES = [
  { value: "did", label: "DID" },
  { value: "tollfree", label: "Toll-Free" },
  { value: "mobile", label: "Mobile" },
  { value: "landline", label: "Landline" },
  { value: "virtual", label: "Virtual" },
];

const STATUS_CONFIG = {
  available: { label: "Available", variant: "outline", icon: CheckCircle, color: "text-green-600" },
  assigned: { label: "Assigned", variant: "default", icon: Link2, color: "text-blue-600" },
  reserved: { label: "Reserved", variant: "secondary", icon: Clock, color: "text-amber-600" },
  porting: { label: "Porting", variant: "secondary", icon: ArrowRightLeft, color: "text-purple-600" },
  suspended: { label: "Suspended", variant: "destructive", icon: XCircle, color: "text-red-600" },
  released: { label: "Released", variant: "outline", icon: Unlink, color: "text-gray-500" },
};

const TRUNK_STATUS = {
  active: { label: "Active", variant: "default", color: "text-green-600" },
  inactive: { label: "Inactive", variant: "outline", color: "text-gray-500" },
  configuring: { label: "Configuring", variant: "secondary", color: "text-amber-600" },
  error: { label: "Error", variant: "destructive", color: "text-red-600" },
};

function getProviderInfo(provider) {
  return PROVIDERS.find(p => p.value === provider) || PROVIDERS[3];
}

function formatIndianNumber(number) {
  if (!number) return "-";
  const clean = number.replace(/\D/g, "");
  if (clean.length === 10) return `+91 ${clean.slice(0,5)} ${clean.slice(5)}`;
  if (clean.length === 12 && clean.startsWith("91")) return `+91 ${clean.slice(2,7)} ${clean.slice(7)}`;
  return number;
}

export default function VoiceNumbers() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("numbers");
  const [searchQuery, setSearchQuery] = useState("");
  const [providerFilter, setProviderFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [showAddNumber, setShowAddNumber] = useState(false);
  const [showAddTrunk, setShowAddTrunk] = useState(false);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [showAssign, setShowAssign] = useState(false);
  const [showPorting, setShowPorting] = useState(false);
  const [selectedNumber, setSelectedNumber] = useState(null);
  const [editingTrunk, setEditingTrunk] = useState(null);

  const [newNumber, setNewNumber] = useState({
    number: "", provider: "airtel_business", numberType: "did",
    sipTrunkId: "", region: "", city: "", monthlyRate: 0, notes: ""
  });
  const [newTrunk, setNewTrunk] = useState({
    name: "", provider: "airtel_business", host: "sip.airtel.in", port: 5060,
    transport: "udp", username: "", password: "", realm: "airtel.in", domain: "sip.airtel.in",
    outboundProxy: "", registrationEnabled: true, registrationInterval: 3600,
    codecPreferences: ["G.711 (PCMU)", "G.711 (PCMA)", "G.729"],
    dtmfMode: "rfc2833", maxChannels: 30, callerIdName: "", callerIdNumber: "",
    providerConfig: { accountId: "", circuitId: "", region: "IN", supportContact: "", contractId: "" },
    notes: ""
  });
  const [bulkNumbers, setBulkNumbers] = useState("");
  const [bulkProvider, setBulkProvider] = useState("airtel_business");
  const [bulkTrunkId, setBulkTrunkId] = useState("");
  const [assignData, setAssignData] = useState({ botId: "", botName: "", agentId: "", agentName: "", flowId: "" });
  const [portData, setPortData] = useState({ fromProvider: "", toProvider: "", portingReference: "", notes: "" });

  const params = new URLSearchParams();
  if (providerFilter !== "all") params.set("provider", providerFilter);
  if (statusFilter !== "all") params.set("status", statusFilter);
  if (typeFilter !== "all") params.set("numberType", typeFilter);
  if (searchQuery) params.set("search", searchQuery);

  const { data: numbersData, isLoading: numbersLoading } = useQuery({
    queryKey: [`/api/voice/numbers?${params.toString()}`],
  });
  const numbers = numbersData?.numbers || [];
  const stats = numbersData?.stats || {};

  const { data: trunks = [], isLoading: trunksLoading } = useQuery({
    queryKey: ["/api/voice/sip-trunks"],
  });

  const { data: bots = [] } = useQuery({ queryKey: ["/api/bots"] });
  const { data: agents = [] } = useQuery({ queryKey: ["/api/voice/agents"] });

  const createNumberMutation = useMutation({
    mutationFn: (data) => apiRequest("POST", "/api/voice/numbers", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ predicate: (q) => String(q.queryKey[0]).startsWith("/api/voice/numbers") });
      setShowAddNumber(false);
      setNewNumber({ number: "", provider: "airtel_business", numberType: "did", sipTrunkId: "", region: "", city: "", monthlyRate: 0, notes: "" });
      toast({ title: "Number added successfully" });
    },
    onError: (err) => toast({ title: "Failed to add number", description: err.message, variant: "destructive" }),
  });

  const bulkImportMutation = useMutation({
    mutationFn: (data) => apiRequest("POST", "/api/voice/numbers/bulk", data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ predicate: (q) => String(q.queryKey[0]).startsWith("/api/voice/numbers") });
      setShowBulkImport(false);
      setBulkNumbers("");
      toast({ title: `Imported ${data.imported} numbers` });
    },
    onError: (err) => toast({ title: "Bulk import failed", description: err.message, variant: "destructive" }),
  });

  const deleteNumberMutation = useMutation({
    mutationFn: (id) => apiRequest("DELETE", `/api/voice/numbers/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ predicate: (q) => String(q.queryKey[0]).startsWith("/api/voice/numbers") });
      toast({ title: "Number deleted" });
    },
  });

  const assignMutation = useMutation({
    mutationFn: ({ id, data }) => apiRequest("POST", `/api/voice/numbers/${id}/assign`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ predicate: (q) => String(q.queryKey[0]).startsWith("/api/voice/numbers") });
      setShowAssign(false);
      setSelectedNumber(null);
      toast({ title: "Number assigned" });
    },
  });

  const releaseMutation = useMutation({
    mutationFn: (id) => apiRequest("POST", `/api/voice/numbers/${id}/release`),
    onSuccess: () => {
      queryClient.invalidateQueries({ predicate: (q) => String(q.queryKey[0]).startsWith("/api/voice/numbers") });
      toast({ title: "Number released" });
    },
  });

  const portMutation = useMutation({
    mutationFn: ({ id, data }) => apiRequest("POST", `/api/voice/numbers/${id}/port`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ predicate: (q) => String(q.queryKey[0]).startsWith("/api/voice/numbers") });
      setShowPorting(false);
      setSelectedNumber(null);
      toast({ title: "Porting request submitted" });
    },
  });

  const createTrunkMutation = useMutation({
    mutationFn: (data) => apiRequest("POST", "/api/voice/sip-trunks", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/voice/sip-trunks"] });
      setShowAddTrunk(false);
      resetTrunkForm();
      toast({ title: "SIP Trunk created" });
    },
    onError: (err) => toast({ title: "Failed to create trunk", description: err.message, variant: "destructive" }),
  });

  const updateTrunkMutation = useMutation({
    mutationFn: ({ id, data }) => apiRequest("PATCH", `/api/voice/sip-trunks/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/voice/sip-trunks"] });
      setEditingTrunk(null);
      setShowAddTrunk(false);
      resetTrunkForm();
      toast({ title: "SIP Trunk updated" });
    },
  });

  const deleteTrunkMutation = useMutation({
    mutationFn: (id) => apiRequest("DELETE", `/api/voice/sip-trunks/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/voice/sip-trunks"] });
      toast({ title: "SIP Trunk deleted" });
    },
    onError: (err) => toast({ title: "Cannot delete", description: err.message, variant: "destructive" }),
  });

  const testTrunkMutation = useMutation({
    mutationFn: (id) => apiRequest("POST", `/api/voice/sip-trunks/${id}/test`),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/voice/sip-trunks"] });
      toast({ title: "Connection test passed", description: `Latency: ${data.latency}ms | Codec: ${data.codec}` });
    },
    onError: () => toast({ title: "Connection test failed", variant: "destructive" }),
  });

  function resetTrunkForm() {
    setNewTrunk({
      name: "", provider: "airtel_business", host: "sip.airtel.in", port: 5060,
      transport: "udp", username: "", password: "", realm: "airtel.in", domain: "sip.airtel.in",
      outboundProxy: "", registrationEnabled: true, registrationInterval: 3600,
      codecPreferences: ["G.711 (PCMU)", "G.711 (PCMA)", "G.729"],
      dtmfMode: "rfc2833", maxChannels: 30, callerIdName: "", callerIdNumber: "",
      providerConfig: { accountId: "", circuitId: "", region: "IN", supportContact: "", contractId: "" },
      notes: ""
    });
  }

  function handleProviderChange(provider) {
    const defaults = PROVIDER_DEFAULTS[provider] || PROVIDER_DEFAULTS.custom;
    setNewTrunk(prev => ({ ...prev, provider, ...defaults }));
  }

  function openEditTrunk(trunk) {
    setEditingTrunk(trunk);
    setNewTrunk({
      name: trunk.name, provider: trunk.provider, host: trunk.host, port: trunk.port,
      transport: trunk.transport || "udp", username: trunk.username || "", password: "",
      realm: trunk.realm || "", domain: trunk.domain || "", outboundProxy: trunk.outboundProxy || "",
      registrationEnabled: trunk.registrationEnabled !== false, registrationInterval: trunk.registrationInterval || 3600,
      codecPreferences: trunk.codecPreferences || ["G.711 (PCMU)", "G.711 (PCMA)", "G.729"],
      dtmfMode: trunk.dtmfMode || "rfc2833", maxChannels: trunk.maxChannels || 30,
      callerIdName: trunk.callerIdName || "", callerIdNumber: trunk.callerIdNumber || "",
      providerConfig: trunk.providerConfig || { accountId: "", circuitId: "", region: "IN", supportContact: "", contractId: "" },
      notes: trunk.notes || ""
    });
    setShowAddTrunk(true);
  }

  const statCards = [
    { label: "Total Numbers", value: stats.total || 0, icon: Hash, color: "text-primary" },
    { label: "Available", value: stats.available || 0, icon: CheckCircle, color: "text-green-600" },
    { label: "Assigned", value: stats.assigned || 0, icon: Link2, color: "text-blue-600" },
    { label: "Porting", value: stats.porting || 0, icon: ArrowRightLeft, color: "text-purple-600" },
  ];

  return (
    <VoiceLayout>
      <div className="space-y-6" data-testid="voice-numbers-page">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold" data-testid="text-numbers-title">Virtual Numbers</h1>
            <p className="text-muted-foreground text-sm mt-1">Manage your phone numbers, SIP trunks, and provider connections</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {statCards.map((s) => (
            <Card key={s.label} className="p-4">
              <div className="flex items-center gap-3">
                <div className={cn("p-2 rounded-lg bg-muted", s.color)}>
                  <s.icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{s.value}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="flex items-center justify-between">
            <TabsList>
              <TabsTrigger value="numbers" data-testid="tab-numbers">
                <Phone className="h-4 w-4 mr-2" /> Numbers
              </TabsTrigger>
              <TabsTrigger value="sip-trunks" data-testid="tab-sip-trunks">
                <Server className="h-4 w-4 mr-2" /> SIP Trunks
              </TabsTrigger>
            </TabsList>
            <div className="flex gap-2">
              {activeTab === "numbers" && (
                <>
                  <Button variant="outline" size="sm" onClick={() => setShowBulkImport(true)} data-testid="button-bulk-import">
                    <Upload className="h-4 w-4 mr-1" /> Bulk Import
                  </Button>
                  <Button size="sm" onClick={() => setShowAddNumber(true)} data-testid="button-add-number">
                    <Plus className="h-4 w-4 mr-1" /> Add Number
                  </Button>
                </>
              )}
              {activeTab === "sip-trunks" && (
                <Button size="sm" onClick={() => { resetTrunkForm(); setEditingTrunk(null); setShowAddTrunk(true); }} data-testid="button-add-trunk">
                  <Plus className="h-4 w-4 mr-1" /> Add SIP Trunk
                </Button>
              )}
            </div>
          </div>

          <TabsContent value="numbers" className="mt-4 space-y-4">
            <div className="flex flex-wrap gap-3 items-center">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search numbers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                  data-testid="input-search-numbers"
                />
              </div>
              <Select value={providerFilter} onValueChange={setProviderFilter}>
                <SelectTrigger className="w-[160px]" data-testid="select-provider-filter">
                  <SelectValue placeholder="Provider" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Providers</SelectItem>
                  {PROVIDERS.map(p => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px]" data-testid="select-status-filter">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="available">Available</SelectItem>
                  <SelectItem value="assigned">Assigned</SelectItem>
                  <SelectItem value="reserved">Reserved</SelectItem>
                  <SelectItem value="porting">Porting</SelectItem>
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[130px]" data-testid="select-type-filter">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {NUMBER_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            {numbersLoading ? (
              <div className="text-center py-16 text-muted-foreground">Loading numbers...</div>
            ) : numbers.length === 0 ? (
              <Card className="p-12 text-center">
                <Phone className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No virtual numbers yet</h3>
                <p className="text-muted-foreground text-sm mb-4">Add your first virtual number or bulk import from your provider</p>
                <div className="flex gap-2 justify-center">
                  <Button onClick={() => setShowAddNumber(true)} data-testid="button-add-first-number">
                    <Plus className="h-4 w-4 mr-1" /> Add Number
                  </Button>
                  <Button variant="outline" onClick={() => setShowBulkImport(true)}>
                    <Upload className="h-4 w-4 mr-1" /> Bulk Import
                  </Button>
                </div>
              </Card>
            ) : (
              <div className="space-y-2">
                {numbers.map((num) => {
                  const provider = getProviderInfo(num.provider);
                  const statusCfg = STATUS_CONFIG[num.status] || STATUS_CONFIG.available;
                  const StatusIcon = statusCfg.icon;
                  return (
                    <Card key={num._id} className="p-4" data-testid={`number-row-${num._id}`}>
                      <div className="flex items-center gap-4">
                        <div className={cn("p-2.5 rounded-lg", provider.bgColor)}>
                          <Phone className={cn("h-5 w-5", provider.color)} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-semibold text-lg">{formatIndianNumber(num.number)}</span>
                            <Badge variant={statusCfg.variant} className="text-xs">
                              <StatusIcon className="h-3 w-3 mr-1" />
                              {statusCfg.label}
                            </Badge>
                            <Badge variant="outline" className="text-xs">{(NUMBER_TYPES.find(t => t.value === num.numberType) || {}).label || num.numberType}</Badge>
                          </div>
                          <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Signal className={cn("h-3 w-3", provider.color)} /> {provider.label}
                            </span>
                            {num.sipTrunkId && (
                              <span className="flex items-center gap-1">
                                <Server className="h-3 w-3" /> {num.sipTrunkId?.name || "SIP Trunk"}
                              </span>
                            )}
                            {num.assignedBotName && (
                              <span className="flex items-center gap-1">
                                <Radio className="h-3 w-3" /> {num.assignedBotName}
                              </span>
                            )}
                            {num.assignedAgentName && (
                              <span className="flex items-center gap-1">
                                <Shield className="h-3 w-3" /> {num.assignedAgentName}
                              </span>
                            )}
                            {num.region && <span>{num.city ? `${num.city}, ` : ""}{num.region}</span>}
                            {num.monthlyRate > 0 && <span>₹{num.monthlyRate}/mo</span>}
                          </div>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" data-testid={`menu-number-${num._id}`}>
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {num.status === "available" && (
                              <DropdownMenuItem onClick={() => { setSelectedNumber(num); setAssignData({ botId: "", botName: "", agentId: "", agentName: "", flowId: "" }); setShowAssign(true); }}>
                                <Link2 className="h-4 w-4 mr-2" /> Assign
                              </DropdownMenuItem>
                            )}
                            {num.status === "assigned" && (
                              <DropdownMenuItem onClick={() => releaseMutation.mutate(num._id)}>
                                <Unlink className="h-4 w-4 mr-2" /> Release
                              </DropdownMenuItem>
                            )}
                            {num.status !== "porting" && (
                              <DropdownMenuItem onClick={() => { setSelectedNumber(num); setPortData({ fromProvider: num.provider, toProvider: "", portingReference: "", notes: "" }); setShowPorting(true); }}>
                                <ArrowRightLeft className="h-4 w-4 mr-2" /> Port Number
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive" onClick={() => deleteNumberMutation.mutate(num._id)}>
                              <Trash2 className="h-4 w-4 mr-2" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          <TabsContent value="sip-trunks" className="mt-4 space-y-4">
            {trunksLoading ? (
              <div className="text-center py-16 text-muted-foreground">Loading SIP trunks...</div>
            ) : trunks.length === 0 ? (
              <Card className="p-12 text-center">
                <Server className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No SIP trunks configured</h3>
                <p className="text-muted-foreground text-sm mb-4">Connect your first SIP trunk from Airtel, Jio, or Vodafone to start routing calls</p>
                <Button onClick={() => { resetTrunkForm(); setEditingTrunk(null); setShowAddTrunk(true); }} data-testid="button-add-first-trunk">
                  <Plus className="h-4 w-4 mr-1" /> Add SIP Trunk
                </Button>
              </Card>
            ) : (
              <div className="grid gap-4">
                {trunks.map((trunk) => {
                  const provider = getProviderInfo(trunk.provider);
                  const statusCfg = TRUNK_STATUS[trunk.status] || TRUNK_STATUS.configuring;
                  return (
                    <Card key={trunk._id} className="p-5" data-testid={`trunk-row-${trunk._id}`}>
                      <div className="flex items-start gap-4">
                        <div className={cn("p-3 rounded-lg", provider.bgColor)}>
                          <Server className={cn("h-5 w-5", provider.color)} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-lg">{trunk.name}</h3>
                            <Badge variant={statusCfg.variant} className="text-xs">
                              {statusCfg.label}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-2 text-sm mt-3">
                            <div>
                              <span className="text-muted-foreground text-xs block">Provider</span>
                              <span className="font-medium">{provider.label}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground text-xs block">Host</span>
                              <span className="font-mono text-xs">{trunk.host}:{trunk.port}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground text-xs block">Transport</span>
                              <span className="uppercase font-medium">{trunk.transport || "UDP"}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground text-xs block">Channels</span>
                              <span>{trunk.activeChannels || 0} / {trunk.maxChannels || 30}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground text-xs block">Username</span>
                              <span className="font-mono text-xs">{trunk.username || "-"}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground text-xs block">Codecs</span>
                              <span className="text-xs">{(trunk.codecPreferences || []).join(", ") || "-"}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground text-xs block">DTMF</span>
                              <span className="uppercase">{trunk.dtmfMode || "RFC2833"}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground text-xs block">Last Registered</span>
                              <span className="text-xs">{trunk.lastRegisteredAt ? new Date(trunk.lastRegisteredAt).toLocaleString() : "Never"}</span>
                            </div>
                          </div>
                          {trunk.lastErrorMessage && (
                            <div className="mt-2 flex items-center gap-2 text-xs text-red-600 bg-red-50 dark:bg-red-950/50 px-3 py-1.5 rounded">
                              <AlertCircle className="h-3 w-3" /> {trunk.lastErrorMessage}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm" onClick={() => testTrunkMutation.mutate(trunk._id)} disabled={testTrunkMutation.isPending} data-testid={`button-test-trunk-${trunk._id}`}>
                            <Activity className="h-4 w-4 mr-1" /> Test
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => openEditTrunk(trunk)} data-testid={`button-edit-trunk-${trunk._id}`}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="text-destructive" onClick={() => deleteTrunkMutation.mutate(trunk._id)} data-testid={`button-delete-trunk-${trunk._id}`}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Add Number Dialog */}
      <Dialog open={showAddNumber} onOpenChange={setShowAddNumber}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add Virtual Number</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label>Phone Number</Label>
              <Input placeholder="+91 XXXXX XXXXX" value={newNumber.number} onChange={(e) => setNewNumber(p => ({ ...p, number: e.target.value }))} data-testid="input-new-number" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Provider</Label>
                <Select value={newNumber.provider} onValueChange={(v) => setNewNumber(p => ({ ...p, provider: v }))}>
                  <SelectTrigger data-testid="select-new-number-provider"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PROVIDERS.map(p => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Number Type</Label>
                <Select value={newNumber.numberType} onValueChange={(v) => setNewNumber(p => ({ ...p, numberType: v }))}>
                  <SelectTrigger data-testid="select-new-number-type"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {NUMBER_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>SIP Trunk</Label>
              <Select value={newNumber.sipTrunkId} onValueChange={(v) => setNewNumber(p => ({ ...p, sipTrunkId: v }))}>
                <SelectTrigger data-testid="select-new-number-trunk"><SelectValue placeholder="Select SIP trunk" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No Trunk</SelectItem>
                  {trunks.map(t => <SelectItem key={t._id} value={t._id}>{t.name} ({getProviderInfo(t.provider).label})</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Region / State</Label>
                <Input placeholder="e.g., Maharashtra" value={newNumber.region} onChange={(e) => setNewNumber(p => ({ ...p, region: e.target.value }))} />
              </div>
              <div>
                <Label>City</Label>
                <Input placeholder="e.g., Mumbai" value={newNumber.city} onChange={(e) => setNewNumber(p => ({ ...p, city: e.target.value }))} />
              </div>
            </div>
            <div>
              <Label>Monthly Rate (INR)</Label>
              <Input type="number" value={newNumber.monthlyRate} onChange={(e) => setNewNumber(p => ({ ...p, monthlyRate: Number(e.target.value) }))} />
            </div>
            <div>
              <Label>Notes</Label>
              <Input placeholder="Optional notes" value={newNumber.notes} onChange={(e) => setNewNumber(p => ({ ...p, notes: e.target.value }))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddNumber(false)}>Cancel</Button>
            <Button onClick={() => createNumberMutation.mutate({ ...newNumber, sipTrunkId: newNumber.sipTrunkId === "none" ? null : newNumber.sipTrunkId })} disabled={!newNumber.number || createNumberMutation.isPending} data-testid="button-submit-number">
              Add Number
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Import Dialog */}
      <Dialog open={showBulkImport} onOpenChange={setShowBulkImport}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Bulk Import Numbers</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <p className="text-sm text-muted-foreground">Paste phone numbers below, one per line. Numbers will be formatted with +91 country code automatically.</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Provider</Label>
                <Select value={bulkProvider} onValueChange={setBulkProvider}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PROVIDERS.map(p => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>SIP Trunk</Label>
                <Select value={bulkTrunkId} onValueChange={setBulkTrunkId}>
                  <SelectTrigger><SelectValue placeholder="Select trunk" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No Trunk</SelectItem>
                    {trunks.map(t => <SelectItem key={t._id} value={t._id}>{t.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Phone Numbers (one per line)</Label>
              <textarea
                className="w-full h-40 rounded-md border bg-background px-3 py-2 text-sm font-mono"
                placeholder={"+919876543210\n+919876543211\n+919876543212"}
                value={bulkNumbers}
                onChange={(e) => setBulkNumbers(e.target.value)}
                data-testid="textarea-bulk-numbers"
              />
              <p className="text-xs text-muted-foreground mt-1">
                {bulkNumbers.split("\n").filter(l => l.trim()).length} numbers detected
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowBulkImport(false)}>Cancel</Button>
            <Button
              onClick={() => {
                const nums = bulkNumbers.split("\n").map(l => l.trim()).filter(Boolean);
                bulkImportMutation.mutate({
                  numbers: nums,
                  provider: bulkProvider,
                  sipTrunkId: bulkTrunkId === "none" ? null : bulkTrunkId,
                });
              }}
              disabled={!bulkNumbers.trim() || bulkImportMutation.isPending}
              data-testid="button-submit-bulk"
            >
              Import {bulkNumbers.split("\n").filter(l => l.trim()).length} Numbers
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Assign Number Dialog */}
      <Dialog open={showAssign} onOpenChange={setShowAssign}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Assign Number</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <p className="text-sm text-muted-foreground">
              Assign <span className="font-mono font-semibold">{selectedNumber && formatIndianNumber(selectedNumber.number)}</span> to a bot or agent
            </p>
            <div>
              <Label>Assign to Bot</Label>
              <Select value={assignData.botId} onValueChange={(v) => {
                const bot = bots.find(b => (b._id || b.id) === v);
                setAssignData(p => ({ ...p, botId: v, botName: bot?.name || "" }));
              }}>
                <SelectTrigger data-testid="select-assign-bot"><SelectValue placeholder="Select bot" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No Bot</SelectItem>
                  {bots.map(b => <SelectItem key={b._id || b.id} value={b._id || b.id}>{b.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Assign to Agent</Label>
              <Select value={assignData.agentId} onValueChange={(v) => {
                const agent = agents.find(a => a._id === v);
                setAssignData(p => ({ ...p, agentId: v, agentName: agent?.name || "" }));
              }}>
                <SelectTrigger data-testid="select-assign-agent"><SelectValue placeholder="Select agent" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No Agent</SelectItem>
                  {agents.map(a => <SelectItem key={a._id} value={a._id}>{a.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAssign(false)}>Cancel</Button>
            <Button onClick={() => assignMutation.mutate({
              id: selectedNumber._id,
              data: {
                botId: assignData.botId === "none" ? null : assignData.botId,
                botName: assignData.botId === "none" ? null : assignData.botName,
                agentId: assignData.agentId === "none" ? null : assignData.agentId,
                agentName: assignData.agentId === "none" ? null : assignData.agentName,
              }
            })} disabled={assignMutation.isPending} data-testid="button-submit-assign">
              Assign
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Port Number Dialog */}
      <Dialog open={showPorting} onOpenChange={setShowPorting}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Port Number</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <p className="text-sm text-muted-foreground">
              Submit a porting request for <span className="font-mono font-semibold">{selectedNumber && formatIndianNumber(selectedNumber.number)}</span>
            </p>
            <div>
              <Label>From Provider</Label>
              <Select value={portData.fromProvider} onValueChange={(v) => setPortData(p => ({ ...p, fromProvider: v }))}>
                <SelectTrigger><SelectValue placeholder="Current provider" /></SelectTrigger>
                <SelectContent>
                  {PROVIDERS.map(p => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>To Provider</Label>
              <Select value={portData.toProvider} onValueChange={(v) => setPortData(p => ({ ...p, toProvider: v }))}>
                <SelectTrigger><SelectValue placeholder="Target provider" /></SelectTrigger>
                <SelectContent>
                  {PROVIDERS.map(p => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Porting Reference / UPC Code</Label>
              <Input placeholder="e.g., UPC-2026-XXXXX" value={portData.portingReference} onChange={(e) => setPortData(p => ({ ...p, portingReference: e.target.value }))} />
            </div>
            <div>
              <Label>Notes</Label>
              <Input placeholder="Optional notes" value={portData.notes} onChange={(e) => setPortData(p => ({ ...p, notes: e.target.value }))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPorting(false)}>Cancel</Button>
            <Button onClick={() => portMutation.mutate({ id: selectedNumber._id, data: portData })} disabled={!portData.toProvider || portMutation.isPending} data-testid="button-submit-port">
              Submit Porting Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add/Edit SIP Trunk Dialog */}
      <Dialog open={showAddTrunk} onOpenChange={(v) => { setShowAddTrunk(v); if (!v) { setEditingTrunk(null); resetTrunkForm(); } }}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingTrunk ? "Edit SIP Trunk" : "Add SIP Trunk"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-5 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Trunk Name</Label>
                <Input placeholder="e.g., Airtel Mumbai Primary" value={newTrunk.name} onChange={(e) => setNewTrunk(p => ({ ...p, name: e.target.value }))} data-testid="input-trunk-name" />
              </div>
              <div>
                <Label>Provider</Label>
                <Select value={newTrunk.provider} onValueChange={handleProviderChange}>
                  <SelectTrigger data-testid="select-trunk-provider"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PROVIDERS.map(p => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {newTrunk.provider !== "custom" && (
              <Card className={cn("p-3 border-dashed", getProviderInfo(newTrunk.provider).bgColor)}>
                <div className="flex items-center gap-2 text-sm">
                  <Zap className="h-4 w-4" />
                  <span className="font-medium">
                    {newTrunk.provider === "airtel_business" && "Airtel Business SIP Trunking - Enterprise-grade with PRI/SIP connectivity across India"}
                    {newTrunk.provider === "jio_enterprise" && "Jio Enterprise SIP - All-IP network with nationwide coverage and HD voice"}
                    {newTrunk.provider === "vi_business" && "Vi Business SIP - Flexible SIP trunking with multi-location support"}
                  </span>
                </div>
              </Card>
            )}

            <div className="space-y-1">
              <h4 className="font-medium text-sm flex items-center gap-2"><Globe className="h-4 w-4" /> Connection Settings</h4>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <Label>SIP Host / IP</Label>
                  <Input placeholder="sip.provider.in" value={newTrunk.host} onChange={(e) => setNewTrunk(p => ({ ...p, host: e.target.value }))} data-testid="input-trunk-host" />
                </div>
                <div>
                  <Label>Port</Label>
                  <Input type="number" value={newTrunk.port} onChange={(e) => setNewTrunk(p => ({ ...p, port: Number(e.target.value) }))} data-testid="input-trunk-port" />
                </div>
                <div>
                  <Label>Transport</Label>
                  <Select value={newTrunk.transport} onValueChange={(v) => setNewTrunk(p => ({ ...p, transport: v }))}>
                    <SelectTrigger data-testid="select-trunk-transport"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="udp">UDP</SelectItem>
                      <SelectItem value="tcp">TCP</SelectItem>
                      <SelectItem value="tls">TLS (Secure)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mt-3">
                <div>
                  <Label>Realm / Domain</Label>
                  <Input value={newTrunk.realm} onChange={(e) => setNewTrunk(p => ({ ...p, realm: e.target.value }))} />
                </div>
                <div>
                  <Label>Outbound Proxy</Label>
                  <Input placeholder="Optional" value={newTrunk.outboundProxy} onChange={(e) => setNewTrunk(p => ({ ...p, outboundProxy: e.target.value }))} />
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <h4 className="font-medium text-sm flex items-center gap-2"><Shield className="h-4 w-4" /> Authentication</h4>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Username</Label>
                  <Input placeholder="SIP username" value={newTrunk.username} onChange={(e) => setNewTrunk(p => ({ ...p, username: e.target.value }))} data-testid="input-trunk-username" />
                </div>
                <div>
                  <Label>Password</Label>
                  <Input type="password" placeholder={editingTrunk ? "Leave blank to keep current" : "SIP password"} value={newTrunk.password} onChange={(e) => setNewTrunk(p => ({ ...p, password: e.target.value }))} data-testid="input-trunk-password" />
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <h4 className="font-medium text-sm flex items-center gap-2"><Signal className="h-4 w-4" /> Media & Codec</h4>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>DTMF Mode</Label>
                  <Select value={newTrunk.dtmfMode} onValueChange={(v) => setNewTrunk(p => ({ ...p, dtmfMode: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="rfc2833">RFC 2833 (Recommended)</SelectItem>
                      <SelectItem value="inband">In-band</SelectItem>
                      <SelectItem value="info">SIP INFO</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Max Channels</Label>
                  <Input type="number" value={newTrunk.maxChannels} onChange={(e) => setNewTrunk(p => ({ ...p, maxChannels: Number(e.target.value) }))} />
                </div>
              </div>
              <div className="mt-2">
                <Label>Codec Preferences</Label>
                <p className="text-xs text-muted-foreground">{(newTrunk.codecPreferences || []).join(" > ")}</p>
              </div>
            </div>

            <div className="space-y-1">
              <h4 className="font-medium text-sm flex items-center gap-2"><PhoneForwarded className="h-4 w-4" /> Registration</h4>
              <div className="flex items-center gap-3">
                <Switch checked={newTrunk.registrationEnabled} onCheckedChange={(v) => setNewTrunk(p => ({ ...p, registrationEnabled: v }))} />
                <Label>Enable SIP Registration</Label>
              </div>
              {newTrunk.registrationEnabled && (
                <div className="grid grid-cols-2 gap-3 mt-2">
                  <div>
                    <Label>Registration Interval (seconds)</Label>
                    <Input type="number" value={newTrunk.registrationInterval} onChange={(e) => setNewTrunk(p => ({ ...p, registrationInterval: Number(e.target.value) }))} />
                  </div>
                  <div>
                    <Label>Caller ID Name</Label>
                    <Input placeholder="Company Name" value={newTrunk.callerIdName} onChange={(e) => setNewTrunk(p => ({ ...p, callerIdName: e.target.value }))} />
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-1">
              <h4 className="font-medium text-sm flex items-center gap-2"><Server className="h-4 w-4" /> Provider Details</h4>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Account / Customer ID</Label>
                  <Input placeholder="Provider account ID" value={newTrunk.providerConfig.accountId} onChange={(e) => setNewTrunk(p => ({ ...p, providerConfig: { ...p.providerConfig, accountId: e.target.value } }))} />
                </div>
                <div>
                  <Label>Circuit ID</Label>
                  <Input placeholder="Circuit / PRI ID" value={newTrunk.providerConfig.circuitId} onChange={(e) => setNewTrunk(p => ({ ...p, providerConfig: { ...p.providerConfig, circuitId: e.target.value } }))} />
                </div>
                <div>
                  <Label>Contract ID</Label>
                  <Input placeholder="Service contract number" value={newTrunk.providerConfig.contractId} onChange={(e) => setNewTrunk(p => ({ ...p, providerConfig: { ...p.providerConfig, contractId: e.target.value } }))} />
                </div>
                <div>
                  <Label>Support Contact</Label>
                  <Input placeholder="Provider support number" value={newTrunk.providerConfig.supportContact} onChange={(e) => setNewTrunk(p => ({ ...p, providerConfig: { ...p.providerConfig, supportContact: e.target.value } }))} />
                </div>
              </div>
            </div>

            <div>
              <Label>Notes</Label>
              <Input placeholder="Internal notes about this trunk" value={newTrunk.notes} onChange={(e) => setNewTrunk(p => ({ ...p, notes: e.target.value }))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowAddTrunk(false); setEditingTrunk(null); resetTrunkForm(); }}>Cancel</Button>
            <Button
              onClick={() => {
                const payload = { ...newTrunk };
                if (editingTrunk && !payload.password) delete payload.password;
                if (editingTrunk) {
                  updateTrunkMutation.mutate({ id: editingTrunk._id, data: payload });
                } else {
                  createTrunkMutation.mutate(payload);
                }
              }}
              disabled={!newTrunk.name || !newTrunk.host || createTrunkMutation.isPending || updateTrunkMutation.isPending}
              data-testid="button-submit-trunk"
            >
              {editingTrunk ? "Update Trunk" : "Create Trunk"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </VoiceLayout>
  );
}
