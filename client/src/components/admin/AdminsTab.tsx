import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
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
  MessageSquare,
  Plus,
  Save,
  Loader2,
  Copy
} from 'lucide-react';

const PERMISSION_FEATURES = [
  {
    key: 'analytics',
    label: 'Analytics',
    description: 'View and manage analytics dashboards',
    actions: [
      { key: 'view', label: 'View' },
      { key: 'manage', label: 'Manage' }
    ]
  },
  {
    key: 'dashboard',
    label: 'Dashboard',
    description: 'Access to the main dashboard',
    actions: [
      { key: 'view', label: 'View' },
      { key: 'manage', label: 'Manage' }
    ]
  },
  {
    key: 'inbox',
    label: 'Inbox',
    description: 'Access conversations and messages',
    actions: [
      { key: 'view', label: 'View' },
      { key: 'reply', label: 'Reply' },
      { key: 'assign', label: 'Assign' },
      { key: 'manage', label: 'Manage' }
    ]
  },
  {
    key: 'contacts',
    label: 'Contacts',
    description: 'Manage customer contacts',
    actions: [
      { key: 'view', label: 'View' },
      { key: 'create', label: 'Create' },
      { key: 'edit', label: 'Edit' },
      { key: 'delete', label: 'Delete' },
      { key: 'merge', label: 'Merge' },
      { key: 'manage', label: 'Full Access' }
    ]
  },
  {
    key: 'flows',
    label: 'Flows',
    description: 'Visual flow builder access',
    actions: [
      { key: 'view', label: 'View' },
      { key: 'create', label: 'Create' },
      { key: 'edit', label: 'Edit' },
      { key: 'delete', label: 'Delete' },
      { key: 'manage', label: 'Full Access' }
    ]
  },
  {
    key: 'bots',
    label: 'Bots',
    description: 'Bot configuration and management',
    actions: [
      { key: 'view', label: 'View' },
      { key: 'create', label: 'Create' },
      { key: 'edit', label: 'Edit' },
      { key: 'delete', label: 'Delete' },
      { key: 'manage', label: 'Full Access' }
    ]
  },
  {
    key: 'broadcasts',
    label: 'Broadcasts',
    description: 'Send and manage broadcasts',
    actions: [
      { key: 'view', label: 'View' },
      { key: 'create', label: 'Create' },
      { key: 'send', label: 'Send' },
      { key: 'manage', label: 'Full Access' }
    ]
  },
  {
    key: 'aiCenter',
    label: 'AI Center',
    description: 'AI features and configuration',
    actions: [
      { key: 'view', label: 'View' },
      { key: 'manage', label: 'Manage' }
    ]
  },
  {
    key: 'tools',
    label: 'Tools',
    description: 'Automation tools and triggers',
    actions: [
      { key: 'view', label: 'View' },
      { key: 'configure', label: 'Configure' },
      { key: 'manage', label: 'Full Access' }
    ]
  },
  {
    key: 'settings',
    label: 'Settings',
    description: 'Platform settings access',
    actions: [
      { key: 'view', label: 'View' },
      { key: 'manage', label: 'Manage' }
    ]
  },
  {
    key: 'admins',
    label: 'Admin Panel',
    description: 'Team and role management',
    actions: [
      { key: 'view', label: 'View' },
      { key: 'inviteMembers', label: 'Invite Members' },
      { key: 'manageRoles', label: 'Manage Roles' },
      { key: 'manage', label: 'Full Access' }
    ]
  },
  {
    key: 'voice',
    label: 'Voice / IVR',
    description: 'Voice calls and IVR features',
    actions: [
      { key: 'view', label: 'View' },
      { key: 'campaigns', label: 'Campaigns' },
      { key: 'settings', label: 'Settings' },
      { key: 'manage', label: 'Full Access' }
    ]
  },
  {
    key: 'whiteLabel',
    label: 'White-Label',
    description: 'White-label branding controls',
    actions: [
      { key: 'view', label: 'View' },
      { key: 'manage', label: 'Manage' }
    ]
  },
  {
    key: 'integrations',
    label: 'Integrations',
    description: 'Third-party service connections',
    actions: [
      { key: 'view', label: 'View' },
      { key: 'connect', label: 'Connect' },
      { key: 'manage', label: 'Full Access' }
    ]
  },
  {
    key: 'billing',
    label: 'Billing',
    description: 'Billing and subscription access',
    actions: [
      { key: 'view', label: 'View' },
      { key: 'manage', label: 'Manage' }
    ]
  }
];

type PermMap = Record<string, Record<string, boolean>>;

function getEmptyPermissions(): PermMap {
  const perms: PermMap = {};
  PERMISSION_FEATURES.forEach(f => {
    perms[f.key] = {};
    f.actions.forEach(a => {
      perms[f.key][a.key] = false;
    });
  });
  return perms;
}

function getFullPermissions(): PermMap {
  const perms: PermMap = {};
  PERMISSION_FEATURES.forEach(f => {
    perms[f.key] = {};
    f.actions.forEach(a => {
      perms[f.key][a.key] = true;
    });
  });
  return perms;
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
    description: 'Create custom access profiles with granular feature permissions and assign them to team members.',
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
  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<any>(null);
  const [roleName, setRoleName] = useState('');
  const [roleDescription, setRoleDescription] = useState('');
  const [rolePermissions, setRolePermissions] = useState<PermMap>(getEmptyPermissions());
  const [assignRoleDialogOpen, setAssignRoleDialogOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedRoleId, setSelectedRoleId] = useState('');

  const [inboxTeams, setInboxTeams] = useState<InboxTeam[]>([
    { id: '1', name: 'Sales Team', description: 'Handle sales inquiries', members: ['1'], skills: ['Sales', 'Pricing'], color: 'bg-green-500' },
    { id: '2', name: 'Support Team', description: 'Technical support', members: ['1'], skills: ['Technical', 'Troubleshooting'], color: 'bg-blue-500' }
  ]);

  const [workingHours, setWorkingHours] = useState<WorkingHours[]>(defaultWorkingHours);
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamDescription, setNewTeamDescription] = useState('');

  const { data: accessRoles = [], isLoading: rolesLoading } = useQuery<any[]>({
    queryKey: ['/api/access-roles'],
  });

  const { data: allUsers = [], isLoading: usersLoading } = useQuery<any[]>({
    queryKey: ['/api/admin/users'],
  });

  const createRoleMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest('POST', '/api/access-roles', data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/access-roles'] });
      setRoleDialogOpen(false);
      resetRoleForm();
      toast({ title: 'Role Created', description: 'New access role has been created.' });
    },
    onError: (err: any) => {
      toast({ title: 'Error', description: err.message || 'Failed to create role', variant: 'destructive' });
    }
  });

  const updateRoleMutation = useMutation({
    mutationFn: async ({ id, ...data }: any) => {
      const res = await apiRequest('PUT', `/api/access-roles/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/access-roles'] });
      setRoleDialogOpen(false);
      resetRoleForm();
      toast({ title: 'Role Updated', description: 'Access role has been updated.' });
    },
    onError: (err: any) => {
      toast({ title: 'Error', description: err.message || 'Failed to update role', variant: 'destructive' });
    }
  });

  const deleteRoleMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest('DELETE', `/api/access-roles/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/access-roles'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      toast({ title: 'Role Deleted', description: 'Access role has been removed.' });
    },
    onError: (err: any) => {
      toast({ title: 'Error', description: err.message || 'Failed to delete role', variant: 'destructive' });
    }
  });

  const assignRoleMutation = useMutation({
    mutationFn: async ({ userId, roleId }: { userId: string; roleId: string }) => {
      const res = await apiRequest('PUT', `/api/users/${userId}/role`, { roleId: roleId || null });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      setAssignRoleDialogOpen(false);
      setSelectedUserId('');
      setSelectedRoleId('');
      toast({ title: 'Role Assigned', description: 'User role has been updated.' });
    },
    onError: (err: any) => {
      toast({ title: 'Error', description: err.message || 'Failed to assign role', variant: 'destructive' });
    }
  });

  function resetRoleForm() {
    setEditingRole(null);
    setRoleName('');
    setRoleDescription('');
    setRolePermissions(getEmptyPermissions());
  }

  function openCreateRole() {
    resetRoleForm();
    setRoleDialogOpen(true);
  }

  function openEditRole(role: any) {
    setEditingRole(role);
    setRoleName(role.name);
    setRoleDescription(role.description || '');
    const perms = getEmptyPermissions();
    if (role.permissions) {
      Object.keys(role.permissions).forEach(featureKey => {
        if (perms[featureKey]) {
          Object.keys(role.permissions[featureKey]).forEach(actionKey => {
            if (actionKey !== '_id' && perms[featureKey] !== undefined) {
              perms[featureKey][actionKey] = !!role.permissions[featureKey][actionKey];
            }
          });
        }
      });
    }
    setRolePermissions(perms);
    setRoleDialogOpen(true);
  }

  function openDuplicateRole(role: any) {
    setEditingRole(null);
    setRoleName(`${role.name} (Copy)`);
    setRoleDescription(role.description || '');
    const perms = getEmptyPermissions();
    if (role.permissions) {
      Object.keys(role.permissions).forEach(featureKey => {
        if (perms[featureKey]) {
          Object.keys(role.permissions[featureKey]).forEach(actionKey => {
            if (actionKey !== '_id' && perms[featureKey] !== undefined) {
              perms[featureKey][actionKey] = !!role.permissions[featureKey][actionKey];
            }
          });
        }
      });
    }
    setRolePermissions(perms);
    setRoleDialogOpen(true);
  }

  function handleSaveRole() {
    if (!roleName.trim()) return;
    const data = { name: roleName, description: roleDescription, permissions: rolePermissions };
    if (editingRole) {
      updateRoleMutation.mutate({ id: editingRole._id, ...data });
    } else {
      createRoleMutation.mutate(data);
    }
  }

  function togglePermission(featureKey: string, actionKey: string) {
    setRolePermissions(prev => ({
      ...prev,
      [featureKey]: {
        ...prev[featureKey],
        [actionKey]: !prev[featureKey][actionKey]
      }
    }));
  }

  function toggleFeatureAll(featureKey: string) {
    const feature = PERMISSION_FEATURES.find(f => f.key === featureKey);
    if (!feature) return;
    const allChecked = feature.actions.every(a => rolePermissions[featureKey]?.[a.key]);
    const newVal = !allChecked;
    const updated = { ...rolePermissions[featureKey] };
    feature.actions.forEach(a => { updated[a.key] = newVal; });
    setRolePermissions(prev => ({ ...prev, [featureKey]: updated }));
  }

  function selectAllPermissions() {
    setRolePermissions(getFullPermissions());
  }

  function clearAllPermissions() {
    setRolePermissions(getEmptyPermissions());
  }

  function countPermissions(perms: any) {
    if (!perms) return 0;
    let count = 0;
    Object.keys(perms).forEach(fk => {
      if (perms[fk] && typeof perms[fk] === 'object') {
        Object.keys(perms[fk]).forEach(ak => {
          if (ak !== '_id' && perms[fk][ak]) count++;
        });
      }
    });
    return count;
  }

  function getTotalPermissions() {
    return PERMISSION_FEATURES.reduce((sum, f) => sum + f.actions.length, 0);
  }

  const handleInvite = () => {
    if (!inviteEmail) return;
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
                className="w-full flex items-center justify-between p-4 hover:bg-muted/50 text-left transition-colors"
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
          <CardDescription>Manage your team and assign access roles</CardDescription>
        </CardHeader>
        <CardContent>
          {usersLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="space-y-3">
              {allUsers.map((user: any) => {
                const assignedRole = user.assignedRoleId;
                return (
                  <div key={user.id || user._id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50" data-testid={`user-row-${user.id || user._id}`}>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src={user.profileImageUrl} />
                        <AvatarFallback>{(user.firstName?.[0] || user.email?.[0] || 'U').toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{user.firstName ? `${user.firstName} ${user.lastName || ''}` : user.email}</span>
                          {user.role === 'SUPER_ADMIN' && (
                            <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                              <Crown className="w-3 h-3 mr-1" />
                              Super Admin
                            </Badge>
                          )}
                          {user.role === 'TENANT_OWNER' && (
                            <Badge className="bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">
                              <Shield className="w-3 h-3 mr-1" />
                              Tenant Owner
                            </Badge>
                          )}
                          {user.role === 'CX_MANAGER' && (
                            <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                              <Shield className="w-3 h-3 mr-1" />
                              CX Manager
                            </Badge>
                          )}
                          {user.role === 'AGENT' && (
                            <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                              <Shield className="w-3 h-3 mr-1" />
                              Agent
                            </Badge>
                          )}
                          {user.role === 'ANALYST' && (
                            <Badge className="bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400">
                              <Shield className="w-3 h-3 mr-1" />
                              Analyst
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {assignedRole ? (
                        <Badge variant="secondary">
                          <UserCog className="w-3 h-3 mr-1" />
                          {assignedRole.name}
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-muted-foreground">No role</Badge>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedUserId(user.id);
                          setSelectedRoleId(assignedRole?._id || '');
                          setAssignRoleDialogOpen(true);
                        }}
                        data-testid={`button-assign-role-${user.id || user._id}`}
                      >
                        <UserCog className="w-4 h-4 mr-1" />
                        Assign Role
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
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
        <Button onClick={openCreateRole} data-testid="button-create-role">
          <Plus className="w-4 h-4 mr-2" />
          Create New Role
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Access Roles
          </CardTitle>
          <CardDescription>Create custom roles with specific feature permissions, then assign them to team members</CardDescription>
        </CardHeader>
        <CardContent>
          {rolesLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : accessRoles.length === 0 ? (
            <div className="text-center py-12">
              <Shield className="w-12 h-12 mx-auto text-muted-foreground/30 mb-4" />
              <h3 className="font-medium text-lg mb-1">No custom roles yet</h3>
              <p className="text-muted-foreground text-sm mb-4">Create your first access role to define what team members can see and do.</p>
              <Button onClick={openCreateRole} data-testid="button-create-first-role">
                <Plus className="w-4 h-4 mr-2" />
                Create First Role
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {accessRoles.map((role: any) => {
                const permCount = countPermissions(role.permissions);
                const totalPerms = getTotalPermissions();
                const usersWithRole = allUsers.filter((u: any) => u.assignedRoleId?._id === role._id);
                return (
                  <div key={role._id} className="p-4 rounded-lg border hover:border-primary/30 transition-colors" data-testid={`role-card-${role._id}`}>
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-base">{role.name}</h4>
                          {role.isSystem && <Badge variant="outline" className="text-xs">System</Badge>}
                        </div>
                        {role.description && <p className="text-sm text-muted-foreground">{role.description}</p>}
                      </div>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openDuplicateRole(role)} title="Duplicate" data-testid={`button-duplicate-role-${role._id}`}>
                          <Copy className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => openEditRole(role)} title="Edit" data-testid={`button-edit-role-${role._id}`}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        {!role.isSystem && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteRoleMutation.mutate(role._id)}
                            title="Delete"
                            data-testid={`button-delete-role-${role._id}`}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <Badge variant="secondary" className="text-xs">
                        {permCount}/{totalPerms} permissions
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        <Users className="w-3 h-3 mr-1" />
                        {usersWithRole.length} user{usersWithRole.length !== 1 ? 's' : ''}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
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

  const isSaving = createRoleMutation.isPending || updateRoleMutation.isPending;

  return (
    <div className="space-y-4">
      {renderActiveSection()}

      {/* Create / Edit Role Dialog */}
      <Dialog open={roleDialogOpen} onOpenChange={(open) => { if (!open) { setRoleDialogOpen(false); resetRoleForm(); } }}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingRole ? 'Edit Role' : 'Create New Role'}</DialogTitle>
            <DialogDescription>
              {editingRole ? 'Modify role settings and permissions' : 'Define a custom access profile by selecting which features and actions this role can access'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="role-name">Role Name</Label>
                <Input
                  id="role-name"
                  placeholder="e.g., Support Agent, Sales Manager"
                  value={roleName}
                  onChange={(e) => setRoleName(e.target.value)}
                  data-testid="input-role-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role-desc">Description</Label>
                <Input
                  id="role-desc"
                  placeholder="Brief description of this role"
                  value={roleDescription}
                  onChange={(e) => setRoleDescription(e.target.value)}
                  data-testid="input-role-description"
                />
              </div>
            </div>

            <Separator />

            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-base">Feature Permissions</h3>
                  <p className="text-sm text-muted-foreground">Check the boxes to grant access to each feature and action</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={selectAllPermissions} data-testid="button-select-all-perms">
                    Select All
                  </Button>
                  <Button variant="outline" size="sm" onClick={clearAllPermissions} data-testid="button-clear-all-perms">
                    Clear All
                  </Button>
                </div>
              </div>

              <div className="border rounded-lg overflow-hidden">
                <div className="bg-muted/50 px-4 py-3 border-b">
                  <div className="grid grid-cols-[200px_1fr] gap-4 items-center">
                    <span className="font-semibold text-sm">Feature</span>
                    <span className="font-semibold text-sm">Permissions</span>
                  </div>
                </div>

                <div className="divide-y divide-border">
                  {PERMISSION_FEATURES.map((feature) => {
                    const allChecked = feature.actions.every(a => rolePermissions[feature.key]?.[a.key]);
                    const someChecked = feature.actions.some(a => rolePermissions[feature.key]?.[a.key]);
                    return (
                      <div key={feature.key} className="px-4 py-3 hover:bg-muted/30 transition-colors" data-testid={`perm-row-${feature.key}`}>
                        <div className="grid grid-cols-[200px_1fr] gap-4 items-start">
                          <div className="flex items-start gap-3">
                            <Checkbox
                              checked={allChecked}
                              className="mt-0.5"
                              onCheckedChange={() => toggleFeatureAll(feature.key)}
                              data-testid={`checkbox-feature-all-${feature.key}`}
                            />
                            <div>
                              <span className="font-medium text-sm">{feature.label}</span>
                              <p className="text-xs text-muted-foreground">{feature.description}</p>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-x-5 gap-y-2">
                            {feature.actions.map((action) => (
                              <label
                                key={action.key}
                                className="flex items-center gap-2 cursor-pointer"
                              >
                                <Checkbox
                                  checked={!!rolePermissions[feature.key]?.[action.key]}
                                  onCheckedChange={() => togglePermission(feature.key, action.key)}
                                  data-testid={`checkbox-${feature.key}-${action.key}`}
                                />
                                <span className="text-sm">{action.label}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => { setRoleDialogOpen(false); resetRoleForm(); }}>Cancel</Button>
            <Button onClick={handleSaveRole} disabled={!roleName.trim() || isSaving} data-testid="button-save-role">
              {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              {editingRole ? 'Update Role' : 'Create Role'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Assign Role to User Dialog */}
      <Dialog open={assignRoleDialogOpen} onOpenChange={setAssignRoleDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Access Role</DialogTitle>
            <DialogDescription>Choose which access role to assign to this user</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Access Role</Label>
              <Select value={selectedRoleId} onValueChange={setSelectedRoleId}>
                <SelectTrigger data-testid="select-assign-role">
                  <SelectValue placeholder="Select a role..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No Role (Remove)</SelectItem>
                  {accessRoles.map((role: any) => (
                    <SelectItem key={role._id} value={role._id}>
                      {role.name} ({countPermissions(role.permissions)}/{getTotalPermissions()} permissions)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignRoleDialogOpen(false)}>Cancel</Button>
            <Button
              onClick={() => assignRoleMutation.mutate({ userId: selectedUserId, roleId: selectedRoleId === 'none' ? '' : selectedRoleId })}
              disabled={assignRoleMutation.isPending}
              data-testid="button-confirm-assign-role"
            >
              {assignRoleMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Check className="w-4 h-4 mr-2" />}
              Assign Role
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Invite Dialog */}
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

      {/* Create Team Dialog */}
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
