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
  Square,
  MoreVertical,
  Edit,
  Trash2,
  Users,
  Phone,
  Clock,
  Calendar,
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function VoiceCampaigns() {
  const { toast } = useToast();
  const [createOpen, setCreateOpen] = useState(false);
  const [newCampaign, setNewCampaign] = useState({
    name: '', description: '', type: 'outbound', callerNumber: ''
  });

  const { data: campaigns = [], isLoading } = useQuery({
    queryKey: ['/api/voice/campaigns'],
  });

  const createMutation = useMutation({
    mutationFn: (data) => apiRequest('POST', '/api/voice/campaigns', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/voice/campaigns'] });
      setCreateOpen(false);
      setNewCampaign({ name: '', description: '', type: 'outbound', callerNumber: '' });
      toast({ title: "Campaign created" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => apiRequest('DELETE', `/api/voice/campaigns/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/voice/campaigns'] });
      toast({ title: "Campaign deleted" });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }) => apiRequest('PATCH', `/api/voice/campaigns/${id}`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/voice/campaigns'] });
    },
  });

  const statusColor = (status) => {
    switch (status) {
      case 'running': return 'default';
      case 'completed': return 'secondary';
      case 'scheduled': return 'outline';
      case 'paused': return 'outline';
      case 'draft': return 'secondary';
      default: return 'secondary';
    }
  };

  const typeLabel = (type) => {
    switch (type) {
      case 'outbound': return 'Outbound';
      case 'blast': return 'Voice Blast';
      case 'survey': return 'Survey';
      case 'reminder': return 'Reminder';
      default: return type;
    }
  };

  return (
    <VoiceLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold" data-testid="text-campaigns-title">Campaigns</h1>
            <p className="text-muted-foreground mt-1">Manage your outbound voice campaigns</p>
          </div>
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-campaign">
                <Plus className="w-4 h-4 mr-2" />
                New Campaign
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Voice Campaign</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div>
                  <Label>Campaign Name</Label>
                  <Input
                    value={newCampaign.name}
                    onChange={e => setNewCampaign({...newCampaign, name: e.target.value})}
                    placeholder="e.g., Q4 Customer Follow-up"
                    data-testid="input-campaign-name"
                  />
                </div>
                <div>
                  <Label>Description</Label>
                  <Textarea
                    value={newCampaign.description}
                    onChange={e => setNewCampaign({...newCampaign, description: e.target.value})}
                    placeholder="Campaign description..."
                    data-testid="input-campaign-description"
                  />
                </div>
                <div>
                  <Label>Campaign Type</Label>
                  <Select value={newCampaign.type} onValueChange={v => setNewCampaign({...newCampaign, type: v})}>
                    <SelectTrigger data-testid="select-campaign-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="outbound">Outbound Calls</SelectItem>
                      <SelectItem value="blast">Voice Blast</SelectItem>
                      <SelectItem value="survey">Phone Survey</SelectItem>
                      <SelectItem value="reminder">Appointment Reminder</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Caller Number</Label>
                  <Input
                    value={newCampaign.callerNumber}
                    onChange={e => setNewCampaign({...newCampaign, callerNumber: e.target.value})}
                    placeholder="+1 (555) 123-4567"
                    data-testid="input-campaign-caller"
                  />
                </div>
                <Button
                  className="w-full"
                  onClick={() => createMutation.mutate(newCampaign)}
                  disabled={!newCampaign.name || createMutation.isPending}
                  data-testid="button-save-campaign"
                >
                  {createMutation.isPending ? "Creating..." : "Create Campaign"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1,2,3].map(i => (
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
        ) : campaigns.length === 0 ? (
          <Card className="p-12 text-center">
            <Megaphone className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No Campaigns Yet</h3>
            <p className="text-muted-foreground mb-4">Create your first voice campaign to reach customers</p>
            <Button onClick={() => setCreateOpen(true)} data-testid="button-create-campaign-empty">
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Campaign
            </Button>
          </Card>
        ) : (
          <div className="space-y-4">
            {campaigns.map((campaign) => {
              const progress = campaign.totalContacts > 0
                ? Math.round((campaign.contactsReached / campaign.totalContacts) * 100)
                : 0;
              return (
                <Card key={campaign._id} className="p-6" data-testid={`card-campaign-${campaign._id}`}>
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                        <Megaphone className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold">{campaign.name}</h3>
                          <Badge variant={statusColor(campaign.status)}>{campaign.status}</Badge>
                          <Badge variant="outline" className="text-xs">{typeLabel(campaign.type)}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{campaign.description || 'No description'}</p>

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
                              {new Date(campaign.scheduledAt).toLocaleDateString()}
                            </span>
                          )}
                        </div>

                        {campaign.totalContacts > 0 && (
                          <div className="mt-3">
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span className="text-muted-foreground">Progress</span>
                              <span className="font-medium">{progress}%</span>
                            </div>
                            <Progress value={progress} className="h-1.5" />
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      {campaign.status === 'draft' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => updateStatusMutation.mutate({ id: campaign._id, status: 'running' })}
                        >
                          <Play className="w-3.5 h-3.5 mr-1" />
                          Start
                        </Button>
                      )}
                      {campaign.status === 'running' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => updateStatusMutation.mutate({ id: campaign._id, status: 'paused' })}
                        >
                          <Pause className="w-3.5 h-3.5 mr-1" />
                          Pause
                        </Button>
                      )}
                      {campaign.status === 'paused' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => updateStatusMutation.mutate({ id: campaign._id, status: 'running' })}
                        >
                          <Play className="w-3.5 h-3.5 mr-1" />
                          Resume
                        </Button>
                      )}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <Edit className="w-4 h-4 mr-2" />
                            Edit Campaign
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => deleteMutation.mutate(campaign._id)}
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
      </div>
    </VoiceLayout>
  );
}
