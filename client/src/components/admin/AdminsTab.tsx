import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import {
  Users,
  UserPlus,
  Shield,
  Clock,
  Inbox,
  Bell,
  Activity,
  Settings,
  Trash2,
  Edit,
  Check,
  X,
  ChevronRight,
  Mail,
  Building2,
  Calendar,
  Crown,
  UserCog,
  Eye,
  MessageSquare
} from 'lucide-react';

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'admin' | 'agent' | 'viewer';
  avatar?: string;
  status: 'active' | 'pending' | 'inactive';
  department?: string;
  lastActive?: string;
}

interface InboxTeam {
  id: string;
  name: string;
  description: string;
  members: string[];
  skills: string[];
  color: string;
}

interface WorkingHours {
  day: string;
  enabled: boolean;
  start: string;
  end: string;
}

const defaultWorkingHours: WorkingHours[] = [
  { day: 'Monday', enabled: true, start: '09:00', end: '17:00' },
  { day: 'Tuesday', enabled: true, start: '09:00', end: '17:00' },
  { day: 'Wednesday', enabled: true, start: '09:00', end: '17:00' },
  { day: 'Thursday', enabled: true, start: '09:00', end: '17:00' },
  { day: 'Friday', enabled: true, start: '09:00', end: '17:00' },
  { day: 'Saturday', enabled: false, start: '10:00', end: '14:00' },
  { day: 'Sunday', enabled: false, start: '10:00', end: '14:00' },
];

const roleConfig = {
  owner: { label: 'Owner', color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400', icon: Crown },
  admin: { label: 'Admin', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400', icon: Shield },
  agent: { label: 'Agent', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400', icon: MessageSquare },
  viewer: { label: 'Viewer', color: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400', icon: Eye },
};

interface AdminSection {
  id: string;
  title: string;
  description: string;
  icon: any;
}

const adminSections: AdminSection[] = [
  {
    id: 'admins',
    title: 'Admins',
    description: 'Collaborate seamlessly with your team, assign roles, and streamline account management for enhanced productivity.',
    icon: Users
  },
  {
    id: 'inbox-teams',
    title: 'Inbox Teams',
    description: 'Enhance inbox conversation management by grouping team members based on skills, departments, and support levels for streamlined collaboration.',
    icon: Inbox
  },
  {
    id: 'working-hours',
    title: 'Working Hours',
    description: 'Track employee performance based on their working hours.',
    icon: Clock
  },
  {
    id: 'roles',
    title: 'Roles & Permissions',
    description: 'Define custom roles and granular permissions for team members to control access levels.',
    icon: Shield
  },
  {
    id: 'activity',
    title: 'Activity Log',
    description: 'Monitor all team actions and changes made to your bot configuration and conversations.',
    icon: Activity
  },
  {
    id: 'notifications',
    title: 'Notification Settings',
    description: 'Configure how and when team members receive alerts about conversations and system events.',
    icon: Bell
  }
];

export default function AdminsTab() {
  const { toast } = useToast();
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [createTeamDialogOpen, setCreateTeamDialogOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'admin' | 'agent' | 'viewer'>('agent');
  
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([
    { id: '1', name: 'You', email: 'owner@example.com', role: 'owner', status: 'active', lastActive: 'Now' }
  ]);

  const [inboxTeams, setInboxTeams] = useState<InboxTeam[]>([
    { id: '1', name: 'Sales Team', description: 'Handle sales inquiries', members: ['1'], skills: ['Sales', 'Pricing'], color: 'bg-green-500' },
    { id: '2', name: 'Support Team', description: 'Technical support', members: ['1'], skills: ['Technical', 'Troubleshooting'], color: 'bg-blue-500' }
  ]);

  const [workingHours, setWorkingHours] = useState<WorkingHours[]>(defaultWorkingHours);
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamDescription, setNewTeamDescription] = useState('');

  const handleInvite = () => {
    if (!inviteEmail) return;
    
    const newMember: TeamMember = {
      id: Date.now().toString(),
      name: inviteEmail.split('@')[0],
      email: inviteEmail,
      role: inviteRole,
      status: 'pending'
    };
    
    setTeamMembers([...teamMembers, newMember]);
    setInviteDialogOpen(false);
    setInviteEmail('');
    toast({
      title: 'Invitation Sent',
      description: `Invitation sent to ${inviteEmail}`
    });
  };

  const handleCreateTeam = () => {
    if (!newTeamName) return;
    
    const colors = ['bg-green-500', 'bg-blue-500', 'bg-purple-500', 'bg-amber-500', 'bg-pink-500', 'bg-cyan-500'];
    const newTeam: InboxTeam = {
      id: Date.now().toString(),
      name: newTeamName,
      description: newTeamDescription,
      members: [],
      skills: [],
      color: colors[Math.floor(Math.random() * colors.length)]
    };
    
    setInboxTeams([...inboxTeams, newTeam]);
    setCreateTeamDialogOpen(false);
    setNewTeamName('');
    setNewTeamDescription('');
    toast({
      title: 'Team Created',
      description: `${newTeamName} has been created`
    });
  };

  const handleRemoveMember = (memberId: string) => {
    setTeamMembers(teamMembers.filter(m => m.id !== memberId));
    toast({
      title: 'Member Removed',
      description: 'Team member has been removed'
    });
  };

  const handleToggleWorkingDay = (index: number) => {
    const updated = [...workingHours];
    updated[index].enabled = !updated[index].enabled;
    setWorkingHours(updated);
  };

  const handleUpdateWorkingHours = (index: number, field: 'start' | 'end', value: string) => {
    const updated = [...workingHours];
    updated[index][field] = value;
    setWorkingHours(updated);
  };

  const renderSectionList = () => (
    <Card>
      <CardContent className="p-0">
        <div className="divide-y divide-border">
          {adminSections.map((section) => {
            const Icon = section.icon;
            return (
              <button
                key={section.id}
                className="w-full flex items-center justify-between p-4 hover-elevate text-left transition-colors"
                onClick={() => setActiveSection(section.id)}
                data-testid={`admin-section-${section.id}`}
              >
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium">{section.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2">{section.description}</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="ml-4 flex-shrink-0">
                  Manage
                </Button>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );

  const renderAdminsSection = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => setActiveSection(null)} data-testid="button-back-admins">
          <ChevronRight className="w-4 h-4 rotate-180 mr-1" />
          Back
        </Button>
        <Button onClick={() => setInviteDialogOpen(true)} data-testid="button-invite-member">
          <UserPlus className="w-4 h-4 mr-2" />
          Invite Member
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Team Members
          </CardTitle>
          <CardDescription>Manage who has access to your bot</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {teamMembers.map((member) => {
              const roleInfo = roleConfig[member.role];
              const RoleIcon = roleInfo.icon;
              return (
                <div key={member.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={member.avatar} />
                      <AvatarFallback>{member.name.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{member.name}</span>
                        {member.status === 'pending' && (
                          <Badge variant="outline" className="text-xs">Pending</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{member.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={roleInfo.color}>
                      <RoleIcon className="w-3 h-3 mr-1" />
                      {roleInfo.label}
                    </Badge>
                    {member.role !== 'owner' && (
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleRemoveMember(member.id)}
                        data-testid={`button-remove-member-${member.id}`}
                      >
                        <Trash2 className="w-4 h-4 text-muted-foreground" />
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderInboxTeamsSection = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => setActiveSection(null)} data-testid="button-back-inbox-teams">
          <ChevronRight className="w-4 h-4 rotate-180 mr-1" />
          Back
        </Button>
        <Button onClick={() => setCreateTeamDialogOpen(true)} data-testid="button-create-team">
          <UserPlus className="w-4 h-4 mr-2" />
          Create Team
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Inbox className="w-5 h-5" />
            Inbox Teams
          </CardTitle>
          <CardDescription>Organize team members into groups for better conversation routing</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {inboxTeams.map((team) => (
              <div key={team.id} className="flex items-center justify-between p-4 rounded-lg border">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg ${team.color} flex items-center justify-center`}>
                    <Building2 className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h4 className="font-medium">{team.name}</h4>
                    <p className="text-sm text-muted-foreground">{team.description}</p>
                    <div className="flex gap-1 mt-1">
                      {team.skills.map(skill => (
                        <Badge key={skill} variant="secondary" className="text-xs">{skill}</Badge>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{team.members.length} members</Badge>
                  <Button variant="ghost" size="icon" data-testid={`button-edit-team-${team.id}`}>
                    <Edit className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderWorkingHoursSection = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => setActiveSection(null)} data-testid="button-back-working-hours">
          <ChevronRight className="w-4 h-4 rotate-180 mr-1" />
          Back
        </Button>
        <Button onClick={() => toast({ title: 'Saved', description: 'Working hours updated' })} data-testid="button-save-hours">
          <Check className="w-4 h-4 mr-2" />
          Save Changes
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Working Hours
          </CardTitle>
          <CardDescription>Set your team's availability schedule</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {workingHours.map((day, index) => (
              <div key={day.day} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  <Switch
                    checked={day.enabled}
                    onCheckedChange={() => handleToggleWorkingDay(index)}
                    data-testid={`switch-${day.day.toLowerCase()}`}
                  />
                  <span className={`font-medium w-24 ${!day.enabled && 'text-muted-foreground'}`}>
                    {day.day}
                  </span>
                </div>
                {day.enabled ? (
                  <div className="flex items-center gap-2">
                    <Input
                      type="time"
                      value={day.start}
                      onChange={(e) => handleUpdateWorkingHours(index, 'start', e.target.value)}
                      className="w-32"
                      data-testid={`input-${day.day.toLowerCase()}-start`}
                    />
                    <span className="text-muted-foreground">to</span>
                    <Input
                      type="time"
                      value={day.end}
                      onChange={(e) => handleUpdateWorkingHours(index, 'end', e.target.value)}
                      className="w-32"
                      data-testid={`input-${day.day.toLowerCase()}-end`}
                    />
                  </div>
                ) : (
                  <span className="text-muted-foreground">Closed</span>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderRolesSection = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => setActiveSection(null)} data-testid="button-back-roles">
          <ChevronRight className="w-4 h-4 rotate-180 mr-1" />
          Back
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Roles & Permissions
          </CardTitle>
          <CardDescription>Define what each role can access and modify</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Object.entries(roleConfig).map(([key, role]) => {
              const RoleIcon = role.icon;
              const permissions = key === 'owner' 
                ? ['Full access', 'Billing', 'Delete bot', 'Manage admins'] 
                : key === 'admin' 
                ? ['Edit flows', 'Manage channels', 'View analytics', 'Manage agents']
                : key === 'agent'
                ? ['View inbox', 'Reply to messages', 'View contacts']
                : ['View analytics', 'View contacts'];
              
              return (
                <div key={key} className="p-4 rounded-lg border">
                  <div className="flex items-center gap-2 mb-3">
                    <Badge className={role.color}>
                      <RoleIcon className="w-3 h-3 mr-1" />
                      {role.label}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {permissions.map(p => (
                      <Badge key={p} variant="secondary" className="text-xs">{p}</Badge>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderActivitySection = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => setActiveSection(null)} data-testid="button-back-activity">
          <ChevronRight className="w-4 h-4 rotate-180 mr-1" />
          Back
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Activity Log
          </CardTitle>
          <CardDescription>Recent actions by team members</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { action: 'Updated flow "Welcome Message"', user: 'You', time: '2 hours ago' },
              { action: 'Connected Facebook Messenger', user: 'You', time: '1 day ago' },
              { action: 'Created bot', user: 'You', time: '3 days ago' }
            ].map((log, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <Activity className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">{log.action}</p>
                    <p className="text-xs text-muted-foreground">by {log.user}</p>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">{log.time}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderNotificationsSection = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => setActiveSection(null)} data-testid="button-back-notifications">
          <ChevronRight className="w-4 h-4 rotate-180 mr-1" />
          Back
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5" />
            Notification Settings
          </CardTitle>
          <CardDescription>Choose how you want to be notified</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { id: 'new-conversation', label: 'New conversations', description: 'Get notified when a new conversation starts' },
              { id: 'mentions', label: 'Mentions', description: 'Get notified when you are mentioned' },
              { id: 'assignments', label: 'Conversation assignments', description: 'Get notified when a conversation is assigned to you' },
              { id: 'team-updates', label: 'Team updates', description: 'Get notified about team member changes' },
              { id: 'system-alerts', label: 'System alerts', description: 'Get notified about system issues and maintenance' }
            ].map((setting) => (
              <div key={setting.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div>
                  <p className="font-medium">{setting.label}</p>
                  <p className="text-sm text-muted-foreground">{setting.description}</p>
                </div>
                <Switch defaultChecked data-testid={`switch-notification-${setting.id}`} />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderActiveSection = () => {
    switch (activeSection) {
      case 'admins':
        return renderAdminsSection();
      case 'inbox-teams':
        return renderInboxTeamsSection();
      case 'working-hours':
        return renderWorkingHoursSection();
      case 'roles':
        return renderRolesSection();
      case 'activity':
        return renderActivitySection();
      case 'notifications':
        return renderNotificationsSection();
      default:
        return renderSectionList();
    }
  };

  return (
    <div className="space-y-4">
      {renderActiveSection()}

      <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite Team Member</DialogTitle>
            <DialogDescription>Send an invitation to join your bot team</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="invite-email">Email Address</Label>
              <Input
                id="invite-email"
                type="email"
                placeholder="colleague@company.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                data-testid="input-invite-email"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="invite-role">Role</Label>
              <Select value={inviteRole} onValueChange={(v: any) => setInviteRole(v)}>
                <SelectTrigger data-testid="select-invite-role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin - Can edit everything except billing</SelectItem>
                  <SelectItem value="agent">Agent - Can reply to conversations</SelectItem>
                  <SelectItem value="viewer">Viewer - Read-only access</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setInviteDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleInvite} data-testid="button-send-invite">Send Invitation</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={createTeamDialogOpen} onOpenChange={setCreateTeamDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Inbox Team</DialogTitle>
            <DialogDescription>Create a new team for conversation routing</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="team-name">Team Name</Label>
              <Input
                id="team-name"
                placeholder="e.g., Sales Team"
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
                data-testid="input-team-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="team-description">Description</Label>
              <Input
                id="team-description"
                placeholder="What does this team handle?"
                value={newTeamDescription}
                onChange={(e) => setNewTeamDescription(e.target.value)}
                data-testid="input-team-description"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateTeamDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateTeam} data-testid="button-create-team-submit">Create Team</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
