import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { VoiceLayout } from "./VoiceLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Plus,
  Megaphone,
  Play,
  Pause,
  MoreVertical,
  Edit,
  Trash2,
  Users,
  Phone,
  Clock,
  Calendar,
  RefreshCw,
  Zap,
  PhoneCall,
  Timer,
  Globe,
  Hash,
  ChevronDown,
  ChevronUp,
  GitBranch,
  X,
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const STATUS_FILTERS = [
  { label: "All", value: "all" },
  { label: "Draft", value: "draft" },
  { label: "Running", value: "running" },
  { label: "Completed", value: "completed" },
  { label: "Paused", value: "paused" },
];

const TIMEZONES = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Anchorage",
  "Pacific/Honolulu",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Asia/Tokyo",
  "Asia/Shanghai",
  "Asia/Kolkata",
  "Australia/Sydney",
  "UTC",
];

const DEFAULT_CAMPAIGN = {
  name: "",
  description: "",
  type: "outbound",
  callerNumber: "",
  contactsRaw: "",
  scheduledAt: "",
  callWindowStart: "09:00",
  callWindowEnd: "17:00",
  timeZone: "America/New_York",
  maxRetries: 2,
  retryInterval: 60,
  maxConcurrent: 3,
  callsPerMinute: 5,
  flowId: "",
};

export default function VoiceCampaigns() {
  const { toast } = useToast();
  const [createOpen, setCreateOpen] = useState(false);
  const [newCampaign, setNewCampaign] = useState({ ...DEFAULT_CAMPAIGN });
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedCampaignId, setSelectedCampaignId] = useState(null);

  const { data: campaigns = [], isLoading } = useQuery({
    queryKey: ["/api/voice/campaigns"],
  });

  const { data: flows = [] } = useQuery({
    queryKey: ["/api/voice/flows"],
  });

  const createMutation = useMutation({
    mutationFn: (data) => apiRequest("POST", "/api/voice/campaigns", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/voice/campaigns"] });
      setCreateOpen(false);
      setNewCampaign({ ...DEFAULT_CAMPAIGN });
      toast({ title: "Campaign created" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => apiRequest("DELETE", `/api/voice/campaigns/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/voice/campaigns"] });
      if (selectedCampaignId) setSelectedCampaignId(null);
      toast({ title: "Campaign deleted" });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }) =>
      apiRequest("PATCH", `/api/voice/campaigns/${id}`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/voice/campaigns"] });
    },
  });

  const statusColor = (status) => {
    switch (status) {
      case "running":
        return "default";
      case "completed":
        return "secondary";
      case "scheduled":
        return "outline";
      case "paused":
        return "outline";
      case "draft":
        return "secondary";
      default:
        return "secondary";
    }
  };

  const typeLabel = (type) => {
    switch (type) {
      case "outbound":
        return "Outbound";
      case "blast":
        return "Voice Blast";
      case "survey":
        return "Survey";
      case "reminder":
        return "Reminder";
      default:
        return type;
    }
  };

  const contactLines = newCampaign.contactsRaw
    .split("\n")
    .filter((l) => l.trim().length > 0);
  const contactCount = contactLines.length;

  const handleCreate = () => {
    const contacts = contactLines.map((l) => l.trim());
    const payload = {
      name: newCampaign.name,
      description: newCampaign.description,
      type: newCampaign.type,
      callerNumber: newCampaign.callerNumber,
      contacts,
      scheduledAt: newCampaign.scheduledAt || null,
      flowId: newCampaign.flowId || null,
      settings: {
        maxRetries: Number(newCampaign.maxRetries),
        retryInterval: Number(newCampaign.retryInterval),
        callsPerMinute: Number(newCampaign.callsPerMinute),
        maxConcurrent: Number(newCampaign.maxConcurrent),
        timeZone: newCampaign.timeZone,
        callWindowStart: newCampaign.callWindowStart,
        callWindowEnd: newCampaign.callWindowEnd,
      },
    };
    createMutation.mutate(payload);
  };

  const filteredCampaigns =
    statusFilter === "all"
      ? campaigns
      : campaigns.filter((c) => c.status === statusFilter);

  const selectedCampaign = campaigns.find(
    (c) => c._id === selectedCampaignId
  );

  const updateField = (field, value) => {
    setNewCampaign((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <VoiceLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1
              className="text-2xl font-bold"
              data-testid="text-campaigns-title"
            >
              Campaigns
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage your outbound voice campaigns
            </p>
          </div>
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-campaign">
                <Plus className="w-4 h-4 mr-2" />
                New Campaign
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
              <DialogHeader>
                <DialogTitle>Create Voice Campaign</DialogTitle>
              </DialogHeader>
              <ScrollArea className="flex-1 pr-4">
                <div className="space-y-6 mt-2 pb-2">
                  <div className="space-y-4">
                    <div>
                      <Label>Campaign Name</Label>
                      <Input
                        value={newCampaign.name}
                        onChange={(e) => updateField("name", e.target.value)}
                        placeholder="e.g., Q4 Customer Follow-up"
                        data-testid="input-campaign-name"
                      />
                    </div>
                    <div>
                      <Label>Description</Label>
                      <Textarea
                        value={newCampaign.description}
                        onChange={(e) =>
                          updateField("description", e.target.value)
                        }
                        placeholder="Campaign description..."
                        data-testid="input-campaign-description"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Campaign Type</Label>
                        <Select
                          value={newCampaign.type}
                          onValueChange={(v) => updateField("type", v)}
                        >
                          <SelectTrigger data-testid="select-campaign-type">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="outbound">
                              Outbound Calls
                            </SelectItem>
                            <SelectItem value="blast">Voice Blast</SelectItem>
                            <SelectItem value="survey">
                              Phone Survey
                            </SelectItem>
                            <SelectItem value="reminder">
                              Appointment Reminder
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Caller Number</Label>
                        <Input
                          value={newCampaign.callerNumber}
                          onChange={(e) =>
                            updateField("callerNumber", e.target.value)
                          }
                          placeholder="+1 (555) 123-4567"
                          data-testid="input-campaign-caller"
                        />
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-muted-foreground" />
                      <h4 className="font-medium">Contact List</h4>
                      {contactCount > 0 && (
                        <Badge variant="secondary" className="ml-auto">
                          {contactCount} number{contactCount !== 1 ? "s" : ""}
                        </Badge>
                      )}
                    </div>
                    <Textarea
                      value={newCampaign.contactsRaw}
                      onChange={(e) =>
                        updateField("contactsRaw", e.target.value)
                      }
                      placeholder={"+1234567890\n+0987654321\nOne number per line..."}
                      className="min-h-[100px] font-mono text-sm"
                      data-testid="input-campaign-contacts"
                    />
                    <p className="text-xs text-muted-foreground">
                      Paste phone numbers, one per line
                    </p>
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <h4 className="font-medium">Scheduling</h4>
                    </div>
                    <div>
                      <Label>Schedule Date & Time</Label>
                      <Input
                        type="datetime-local"
                        value={newCampaign.scheduledAt}
                        onChange={(e) =>
                          updateField("scheduledAt", e.target.value)
                        }
                        data-testid="input-campaign-scheduled"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Call Window Start</Label>
                        <Input
                          type="time"
                          value={newCampaign.callWindowStart}
                          onChange={(e) =>
                            updateField("callWindowStart", e.target.value)
                          }
                          data-testid="input-campaign-window-start"
                        />
                      </div>
                      <div>
                        <Label>Call Window End</Label>
                        <Input
                          type="time"
                          value={newCampaign.callWindowEnd}
                          onChange={(e) =>
                            updateField("callWindowEnd", e.target.value)
                          }
                          data-testid="input-campaign-window-end"
                        />
                      </div>
                    </div>
                    <div>
                      <Label>Time Zone</Label>
                      <Select
                        value={newCampaign.timeZone}
                        onValueChange={(v) => updateField("timeZone", v)}
                      >
                        <SelectTrigger data-testid="select-campaign-timezone">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {TIMEZONES.map((tz) => (
                            <SelectItem key={tz} value={tz}>
                              {tz}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <RefreshCw className="w-4 h-4 text-muted-foreground" />
                      <h4 className="font-medium">Retry Settings</h4>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Max Retries</Label>
                        <Input
                          type="number"
                          min={0}
                          max={10}
                          value={newCampaign.maxRetries}
                          onChange={(e) =>
                            updateField("maxRetries", e.target.value)
                          }
                          data-testid="input-campaign-max-retries"
                        />
                      </div>
                      <div>
                        <Label>Retry Interval (min)</Label>
                        <Input
                          type="number"
                          min={1}
                          value={newCampaign.retryInterval}
                          onChange={(e) =>
                            updateField("retryInterval", e.target.value)
                          }
                          data-testid="input-campaign-retry-interval"
                        />
                      </div>
                      <div>
                        <Label>Max Concurrent Calls</Label>
                        <Input
                          type="number"
                          min={1}
                          max={50}
                          value={newCampaign.maxConcurrent}
                          onChange={(e) =>
                            updateField("maxConcurrent", e.target.value)
                          }
                          data-testid="input-campaign-max-concurrent"
                        />
                      </div>
                      <div>
                        <Label>Calls Per Minute</Label>
                        <Input
                          type="number"
                          min={1}
                          max={100}
                          value={newCampaign.callsPerMinute}
                          onChange={(e) =>
                            updateField("callsPerMinute", e.target.value)
                          }
                          data-testid="input-campaign-calls-per-minute"
                        />
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <GitBranch className="w-4 h-4 text-muted-foreground" />
                      <h4 className="font-medium">Flow Assignment</h4>
                    </div>
                    <Select
                      value={newCampaign.flowId}
                      onValueChange={(v) => updateField("flowId", v)}
                    >
                      <SelectTrigger data-testid="select-campaign-flow">
                        <SelectValue placeholder="Select a flow..." />
                      </SelectTrigger>
                      <SelectContent>
                        {flows.length === 0 ? (
                          <SelectItem value="__none" disabled>
                            No flows available
                          </SelectItem>
                        ) : (
                          flows.map((flow) => (
                            <SelectItem
                              key={flow._id || flow.id}
                              value={flow._id || flow.id}
                            >
                              {flow.name}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  </div>

                  <Button
                    className="w-full"
                    onClick={handleCreate}
                    disabled={!newCampaign.name || createMutation.isPending}
                    data-testid="button-save-campaign"
                  >
                    {createMutation.isPending
                      ? "Creating..."
                      : "Create Campaign"}
                  </Button>
                </div>
              </ScrollArea>
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {STATUS_FILTERS.map((f) => (
            <Button
              key={f.value}
              variant={statusFilter === f.value ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter(f.value)}
              data-testid={`button-filter-${f.value}`}
              className="toggle-elevate"
            >
              {f.label}
            </Button>
          ))}
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="p-6 animate-pulse">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-muted" />
                  <div className="flex-1">
                    <div className="h-5 w-40 bg-muted rounded" />
                    <div className="h-4 w-56 bg-muted rounded mt-2" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : filteredCampaigns.length === 0 ? (
          <Card className="p-12 text-center">
            <Megaphone className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold mb-2">
              {statusFilter === "all"
                ? "No Campaigns Yet"
                : `No ${statusFilter} campaigns`}
            </h3>
            <p className="text-muted-foreground mb-4">
              {statusFilter === "all"
                ? "Create your first voice campaign to reach customers"
                : "Try a different filter or create a new campaign"}
            </p>
            {statusFilter === "all" && (
              <Button
                onClick={() => setCreateOpen(true)}
                data-testid="button-create-campaign-empty"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Campaign
              </Button>
            )}
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredCampaigns.map((campaign) => {
              const progress =
                campaign.totalContacts > 0
                  ? Math.round(
                      (campaign.contactsReached / campaign.totalContacts) * 100
                    )
                  : 0;
              const isSelected = selectedCampaignId === campaign._id;
              return (
                <Card
                  key={campaign._id}
                  className={`p-6 cursor-pointer transition-colors ${isSelected ? "ring-2 ring-primary" : "hover-elevate"}`}
                  data-testid={`card-campaign-${campaign._id}`}
                  onClick={() =>
                    setSelectedCampaignId(
                      isSelected ? null : campaign._id
                    )
                  }
                >
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                        <Megaphone className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold">{campaign.name}</h3>
                          <Badge variant={statusColor(campaign.status)}>
                            {campaign.status}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {typeLabel(campaign.type)}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          {campaign.description || "No description"}
                        </p>

                        <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground flex-wrap">
                          <span className="flex items-center gap-1">
                            <Users className="w-3.5 h-3.5" />
                            {campaign.totalContacts} contacts
                          </span>
                          <span className="flex items-center gap-1">
                            <Phone className="w-3.5 h-3.5" />
                            {campaign.contactsReached} reached
                          </span>
                          {campaign.scheduledAt && (
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5" />
                              {new Date(
                                campaign.scheduledAt
                              ).toLocaleDateString()}
                            </span>
                          )}
                        </div>

                        {campaign.totalContacts > 0 && (
                          <div className="mt-3">
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span className="text-muted-foreground">
                                Progress
                              </span>
                              <span className="font-medium">{progress}%</span>
                            </div>
                            <Progress value={progress} className="h-1.5" />
                          </div>
                        )}
                      </div>
                    </div>

                    <div
                      className="flex items-center gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {campaign.status === "draft" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            updateStatusMutation.mutate({
                              id: campaign._id,
                              status: "running",
                            })
                          }
                          data-testid={`button-start-${campaign._id}`}
                        >
                          <Play className="w-3.5 h-3.5 mr-1" />
                          Start
                        </Button>
                      )}
                      {campaign.status === "running" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            updateStatusMutation.mutate({
                              id: campaign._id,
                              status: "paused",
                            })
                          }
                          data-testid={`button-pause-${campaign._id}`}
                        >
                          <Pause className="w-3.5 h-3.5 mr-1" />
                          Pause
                        </Button>
                      )}
                      {campaign.status === "paused" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            updateStatusMutation.mutate({
                              id: campaign._id,
                              status: "running",
                            })
                          }
                          data-testid={`button-resume-${campaign._id}`}
                        >
                          <Play className="w-3.5 h-3.5 mr-1" />
                          Resume
                        </Button>
                      )}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            data-testid={`button-menu-${campaign._id}`}
                          >
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() =>
                              setSelectedCampaignId(campaign._id)
                            }
                            data-testid={`button-edit-${campaign._id}`}
                          >
                            <Edit className="w-4 h-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() =>
                              deleteMutation.mutate(campaign._id)
                            }
                            data-testid={`button-delete-${campaign._id}`}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {selectedCampaign && (
          <Card className="p-6" data-testid="panel-campaign-detail">
            <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Megaphone className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold" data-testid="text-detail-name">
                    {selectedCampaign.name}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {selectedCampaign.description || "No description"}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSelectedCampaignId(null)}
                data-testid="button-close-detail"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            <Separator className="mb-4" />

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
                  <Users className="w-4 h-4" />
                  <span className="text-xs">Total Contacts</span>
                </div>
                <p className="text-2xl font-bold" data-testid="text-detail-total-contacts">
                  {selectedCampaign.totalContacts || 0}
                </p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
                  <Phone className="w-4 h-4" />
                  <span className="text-xs">Reached</span>
                </div>
                <p className="text-2xl font-bold" data-testid="text-detail-reached">
                  {selectedCampaign.contactsReached || 0}
                </p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
                  <PhoneCall className="w-4 h-4" />
                  <span className="text-xs">Answered</span>
                </div>
                <p className="text-2xl font-bold" data-testid="text-detail-answered">
                  {selectedCampaign.contactsAnswered || 0}
                </p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
                  <Timer className="w-4 h-4" />
                  <span className="text-xs">Avg Duration</span>
                </div>
                <p className="text-2xl font-bold" data-testid="text-detail-avg-duration">
                  {selectedCampaign.avgDuration
                    ? `${selectedCampaign.avgDuration}s`
                    : "N/A"}
                </p>
              </div>
            </div>

            {(selectedCampaign.totalContacts || 0) > 0 && (
              <div className="mb-6">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Campaign Progress</span>
                  <span className="font-medium" data-testid="text-detail-progress">
                    {Math.round(
                      ((selectedCampaign.contactsReached || 0) /
                        selectedCampaign.totalContacts) *
                        100
                    )}
                    %
                  </span>
                </div>
                <Progress
                  value={Math.round(
                    ((selectedCampaign.contactsReached || 0) /
                      selectedCampaign.totalContacts) *
                      100
                  )}
                  className="h-2"
                  data-testid="progress-detail"
                />
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-3">
                <h4 className="font-medium flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  Schedule Info
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Scheduled</span>
                    <span data-testid="text-detail-scheduled">
                      {selectedCampaign.scheduledAt
                        ? new Date(selectedCampaign.scheduledAt).toLocaleString()
                        : "Not scheduled"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Call Window</span>
                    <span data-testid="text-detail-call-window">
                      {selectedCampaign.settings?.callWindowStart || "09:00"} -{" "}
                      {selectedCampaign.settings?.callWindowEnd || "17:00"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Time Zone</span>
                    <span data-testid="text-detail-timezone">
                      {selectedCampaign.settings?.timeZone || "N/A"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-medium flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 text-muted-foreground" />
                  Retry Settings
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Max Retries</span>
                    <span data-testid="text-detail-max-retries">
                      {selectedCampaign.settings?.maxRetries ?? "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Retry Interval</span>
                    <span data-testid="text-detail-retry-interval">
                      {selectedCampaign.settings?.retryInterval
                        ? `${selectedCampaign.settings.retryInterval} min`
                        : "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Max Concurrent</span>
                    <span data-testid="text-detail-max-concurrent">
                      {selectedCampaign.settings?.maxConcurrent ?? "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Calls/Min</span>
                    <span data-testid="text-detail-calls-per-min">
                      {selectedCampaign.settings?.callsPerMinute ?? "N/A"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-medium flex items-center gap-2">
                  <Hash className="w-4 h-4 text-muted-foreground" />
                  Contact List Preview
                </h4>
                {selectedCampaign.contacts &&
                selectedCampaign.contacts.length > 0 ? (
                  <div className="space-y-1">
                    {selectedCampaign.contacts
                      .slice(0, 10)
                      .map((num, idx) => (
                        <div
                          key={idx}
                          className="text-sm font-mono text-muted-foreground"
                          data-testid={`text-detail-contact-${idx}`}
                        >
                          {num}
                        </div>
                      ))}
                    {selectedCampaign.contacts.length > 10 && (
                      <p className="text-xs text-muted-foreground">
                        +{selectedCampaign.contacts.length - 10} more
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No contacts added
                  </p>
                )}
              </div>
            </div>
          </Card>
        )}
      </div>
    </VoiceLayout>
  );
}