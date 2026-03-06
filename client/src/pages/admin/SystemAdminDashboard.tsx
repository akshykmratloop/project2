import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { useAdminRole } from '@/hooks/use-whitelabel';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import {
  Loader2, Shield, Users, Building2, Activity,
  Search, Crown, BarChart3, CheckCircle2, XCircle,
  AlertTriangle, Clock, Globe, Monitor, FileText,
  ChevronLeft, ChevronRight, ShieldAlert, Ban, UserCheck,
  Settings, Mail, Phone, Smartphone, LogOut
} from 'lucide-react';

export default function SystemAdminDashboard() {
  const { user } = useAuth();
  const { isSystemAdmin, isLoading: roleLoading } = useAdminRole();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('');
  const [userPage, setUserPage] = useState(1);
  const [loginSearch, setLoginSearch] = useState('');
  const [loginStatusFilter, setLoginStatusFilter] = useState('');
  const [loginPage, setLoginPage] = useState(1);
  const [auditSearch, setAuditSearch] = useState('');
  const [auditActionFilter, setAuditActionFilter] = useState('');
  const [auditPage, setAuditPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [pendingRole, setPendingRole] = useState('');
  const [roleChangeTarget, setRoleChangeTarget] = useState<any>(null);

  const { data: stats, isLoading: statsLoading } = useQuery<any>({
    queryKey: ['/api/system-admin/stats'],
    enabled: isSystemAdmin,
  });

  const { data: usersData, isLoading: usersLoading } = useQuery<any>({
    queryKey: ['/api/system-admin/users', `?page=${userPage}&search=${userSearch}&role=${userRoleFilter}`],
    enabled: isSystemAdmin && activeTab === 'users',
  });

  const { data: tenantsData, isLoading: tenantsLoading } = useQuery<any[]>({
    queryKey: ['/api/system-admin/tenants'],
    enabled: isSystemAdmin && activeTab === 'tenants',
  });

  const { data: loginData, isLoading: loginLoading } = useQuery<any>({
    queryKey: ['/api/system-admin/login-activity', `?page=${loginPage}&search=${loginSearch}&status=${loginStatusFilter}`],
    enabled: isSystemAdmin && activeTab === 'login-activity',
  });

  const { data: auditData, isLoading: auditLoading } = useQuery<any>({
    queryKey: ['/api/system-admin/audit-log', `?page=${auditPage}&search=${auditSearch}&action=${auditActionFilter}`],
    enabled: isSystemAdmin && activeTab === 'audit-log',
  });

  const { data: settingsData, isLoading: settingsLoading } = useQuery<any>({
    queryKey: ['/api/system-admin/settings'],
    enabled: isSystemAdmin && activeTab === 'settings',
  });

  const updateSettingMutation = useMutation({
    mutationFn: ({ key, value }: { key: string; value: boolean }) =>
      apiRequest('PATCH', '/api/system-admin/settings', { key, value }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/system-admin/settings'] });
      toast({ title: 'Setting updated' });
    },
    onError: (err: any) => toast({ title: 'Error', description: err.message, variant: 'destructive' }),
  });

  const seedMutation = useMutation({
    mutationFn: () => apiRequest('POST', '/api/system-admin/seed'),
    onSuccess: async (res) => {
      const data = await res.json();
      queryClient.invalidateQueries({ queryKey: ['/api/admin/me'] });
      toast({ title: data.message || 'You are now a system admin' });
    },
    onError: (err: any) => toast({ title: 'Failed', description: err.message, variant: 'destructive' }),
  });

  const changeRoleMutation = useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: string }) =>
      apiRequest('PATCH', `/api/system-admin/users/${userId}/role`, { role }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/system-admin/users'] });
      queryClient.invalidateQueries({ queryKey: ['/api/system-admin/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/system-admin/audit-log'] });
      setRoleDialogOpen(false);
      toast({ title: 'Role updated successfully' });
    },
    onError: (err: any) => toast({ title: 'Failed to update role', description: err.message, variant: 'destructive' }),
  });

  const changeStatusMutation = useMutation({
    mutationFn: ({ userId, status }: { userId: string; status: string }) =>
      apiRequest('PATCH', `/api/system-admin/users/${userId}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/system-admin/users'] });
      queryClient.invalidateQueries({ queryKey: ['/api/system-admin/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/system-admin/audit-log'] });
      toast({ title: 'User status updated' });
    },
    onError: (err: any) => toast({ title: 'Failed', description: err.message, variant: 'destructive' }),
  });

  const forceLogoutMutation = useMutation({
    mutationFn: async (userId: string) => {
      const res = await apiRequest('POST', `/api/system-admin/users/${userId}/force-logout`);
      return res.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/system-admin/audit-log'] });
      toast({ title: 'User logged out', description: `${data.sessionsDestroyed || 0} session(s) terminated` });
    },
    onError: (err: any) => toast({ title: 'Failed to force logout', description: err.message, variant: 'destructive' }),
  });

  const changeTenantStatusMutation = useMutation({
    mutationFn: ({ tenantId, isActive }: { tenantId: string; isActive: boolean }) =>
      apiRequest('PATCH', `/api/system-admin/tenants/${tenantId}/status`, { isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/system-admin/tenants'] });
      queryClient.invalidateQueries({ queryKey: ['/api/system-admin/audit-log'] });
      toast({ title: 'Tenant status updated' });
    },
    onError: (err: any) => toast({ title: 'Failed', description: err.message, variant: 'destructive' }),
  });

  if (roleLoading) {
    return (
      <AppLayout>
        <div className="h-[80vh] flex items-center justify-center" data-testid="loading-spinner">
          <Loader2 className="w-12 h-12 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  if (!isSystemAdmin) {
    return (
      <AppLayout>
        <div className="h-[80vh] flex flex-col items-center justify-center gap-6">
          <div className="w-20 h-20 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
            <ShieldAlert className="w-10 h-10 text-amber-500" />
          </div>
          <div className="text-center">
            <h2 className="text-2xl font-bold font-display" data-testid="text-access-required">System Admin Access Required</h2>
            <p className="text-muted-foreground mt-2 max-w-md">
              You need system admin privileges to access this dashboard. If no system admin exists yet, click below to become the first one.
            </p>
          </div>
          <Button
            onClick={() => seedMutation.mutate()}
            disabled={seedMutation.isPending}
            data-testid="button-seed-system-admin"
          >
            {seedMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            <Crown className="w-4 h-4 mr-2" />
            Become System Admin
          </Button>
        </div>
      </AppLayout>
    );
  }

  const roles = ['SYSTEM_ADMIN', 'SUPER_ADMIN', 'TENANT_OWNER', 'ADMIN', 'CX_MANAGER', 'AGENT', 'ANALYST', 'user'];

  const roleBadgeVariant = (role: string) => {
    switch (role) {
      case 'SYSTEM_ADMIN': return 'destructive';
      case 'SUPER_ADMIN': return 'default';
      default: return 'secondary';
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const Pagination = ({ page, pages, setPage, testIdPrefix }: { page: number; pages: number; setPage: (p: number) => void; testIdPrefix: string }) => {
    if (!pages || pages <= 1) return null;
    return (
      <div className="flex items-center justify-center gap-2 pt-4">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => setPage(page - 1)}
          data-testid={`${testIdPrefix}-prev`}
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <span className="text-sm text-muted-foreground" data-testid={`${testIdPrefix}-info`}>
          Page {page} of {pages}
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= pages}
          onClick={() => setPage(page + 1)}
          data-testid={`${testIdPrefix}-next`}
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    );
  };

  return (
    <AppLayout>
      <div className="flex flex-col gap-6 animate-fade-in">
        <div>
          <h1 className="text-3xl font-display font-bold flex items-center gap-3" data-testid="text-page-title">
            <Shield className="w-8 h-8 text-destructive" />
            System Admin Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">Platform-wide management, login activity, and audit logs</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-muted/50 border h-auto flex-wrap" data-testid="system-admin-tabs">
            <TabsTrigger value="overview" className="gap-2" data-testid="tab-overview">
              <BarChart3 className="w-4 h-4" /> Overview
            </TabsTrigger>
            <TabsTrigger value="users" className="gap-2" data-testid="tab-users">
              <Users className="w-4 h-4" /> Users
            </TabsTrigger>
            <TabsTrigger value="tenants" className="gap-2" data-testid="tab-tenants">
              <Building2 className="w-4 h-4" /> Tenants
            </TabsTrigger>
            <TabsTrigger value="login-activity" className="gap-2" data-testid="tab-login-activity">
              <Activity className="w-4 h-4" /> Login Activity
            </TabsTrigger>
            <TabsTrigger value="audit-log" className="gap-2" data-testid="tab-audit-log">
              <FileText className="w-4 h-4" /> Audit Log
            </TabsTrigger>
            <TabsTrigger value="settings" className="gap-2" data-testid="tab-settings">
              <Settings className="w-4 h-4" /> Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-6 space-y-6">
            {statsLoading ? (
              <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 text-muted-foreground mb-2">
                        <Users className="w-4 h-4" />
                        <span className="text-xs font-medium uppercase tracking-wider">Total Users</span>
                      </div>
                      <div className="text-2xl font-bold font-display" data-testid="stat-total-users">{stats?.totalUsers || 0}</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 text-muted-foreground mb-2">
                        <Building2 className="w-4 h-4" />
                        <span className="text-xs font-medium uppercase tracking-wider">Tenants</span>
                      </div>
                      <div className="text-2xl font-bold font-display" data-testid="stat-total-tenants">{stats?.totalTenants || 0}</div>
                      <div className="text-xs text-muted-foreground">{stats?.activeTenants || 0} active</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 mb-2">
                        <CheckCircle2 className="w-4 h-4" />
                        <span className="text-xs font-medium uppercase tracking-wider">Logins (24h)</span>
                      </div>
                      <div className="text-2xl font-bold font-display" data-testid="stat-success-logins">{stats?.successLogins24h || 0}</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 text-destructive mb-2">
                        <XCircle className="w-4 h-4" />
                        <span className="text-xs font-medium uppercase tracking-wider">Failed (24h)</span>
                      </div>
                      <div className="text-2xl font-bold font-display" data-testid="stat-failed-logins">{stats?.failedLogins24h || 0}</div>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Users className="w-5 h-5" />
                        Role Distribution
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {stats?.roleDistribution && Object.entries(stats.roleDistribution).map(([role, count]: [string, any]) => (
                          <div key={role} className="flex items-center justify-between p-2 rounded-md" data-testid={`role-dist-${role}`}>
                            <Badge variant={roleBadgeVariant(role)}>{role}</Badge>
                            <span className="text-sm font-medium">{count}</span>
                          </div>
                        ))}
                        {(!stats?.roleDistribution || Object.keys(stats.roleDistribution).length === 0) && (
                          <p className="text-sm text-muted-foreground text-center py-4">No data</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Activity className="w-5 h-5" />
                        Recent Logins
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {stats?.recentLogins?.map((login: any, i: number) => (
                          <div key={i} className="flex items-center justify-between p-2 rounded-md" data-testid={`recent-login-${i}`}>
                            <div className="flex items-center gap-3 min-w-0">
                              <div className={`w-2 h-2 rounded-full shrink-0 ${login.status === 'success' ? 'bg-emerald-500' : 'bg-destructive'}`} />
                              <div className="min-w-0">
                                <div className="text-sm font-medium truncate">{login.email || login.userId}</div>
                                <div className="text-xs text-muted-foreground">{login.ipAddress || '-'}</div>
                              </div>
                            </div>
                            <span className="text-xs text-muted-foreground shrink-0 ml-2">{formatDate(login.createdAt)}</span>
                          </div>
                        ))}
                        {(!stats?.recentLogins || stats.recentLogins.length === 0) && (
                          <p className="text-sm text-muted-foreground text-center py-4">No recent logins</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="p-4">
                      <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Bots</div>
                      <div className="text-xl font-bold" data-testid="stat-total-bots">{stats?.totalBots || 0}</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Flows</div>
                      <div className="text-xl font-bold" data-testid="stat-total-flows">{stats?.totalFlows || 0}</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Contacts</div>
                      <div className="text-xl font-bold" data-testid="stat-total-contacts">{stats?.totalContacts || 0}</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Conversations</div>
                      <div className="text-xl font-bold" data-testid="stat-total-conversations">{stats?.totalConversations || 0}</div>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="users" className="mt-6 space-y-4">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by email, name, or ID..."
                  value={userSearch}
                  onChange={(e) => { setUserSearch(e.target.value); setUserPage(1); }}
                  className="pl-9"
                  data-testid="input-user-search"
                />
              </div>
              <Select value={userRoleFilter} onValueChange={(v) => { setUserRoleFilter(v === 'all' ? '' : v); setUserPage(1); }}>
                <SelectTrigger className="w-[180px]" data-testid="select-user-role-filter">
                  <SelectValue placeholder="All Roles" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  {roles.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            {usersLoading ? (
              <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
            ) : (
              <>
                <Card>
                  <CardContent className="p-0">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b text-left">
                            <th className="p-3 text-xs font-medium text-muted-foreground uppercase">User</th>
                            <th className="p-3 text-xs font-medium text-muted-foreground uppercase">Role</th>
                            <th className="p-3 text-xs font-medium text-muted-foreground uppercase">Verification</th>
                            <th className="p-3 text-xs font-medium text-muted-foreground uppercase">Tenant</th>
                            <th className="p-3 text-xs font-medium text-muted-foreground uppercase">Status</th>
                            <th className="p-3 text-xs font-medium text-muted-foreground uppercase">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {usersData?.users?.map((u: any) => (
                            <tr key={u.id || u._id} className="border-b last:border-0" data-testid={`row-user-${u.id || u._id}`}>
                              <td className="p-3">
                                <div className="text-sm font-medium">{u.firstName} {u.lastName}</div>
                                <div className="text-xs text-muted-foreground">{u.email}</div>
                              </td>
                              <td className="p-3">
                                <Badge variant={roleBadgeVariant(u.role)} data-testid={`badge-role-${u.id || u._id}`}>{u.role || 'user'}</Badge>
                              </td>
                              <td className="p-3">
                                <div className="flex flex-wrap gap-1">
                                  <Badge variant={u.emailVerified ? 'default' : 'outline'} className="text-xs gap-1" data-testid={`badge-email-verified-${u.id || u._id}`}>
                                    {u.emailVerified ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />} Email
                                  </Badge>
                                  <Badge variant={u.phoneVerified ? 'default' : 'outline'} className="text-xs gap-1" data-testid={`badge-phone-verified-${u.id || u._id}`}>
                                    {u.phoneVerified ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />} Phone
                                  </Badge>
                                  <Badge variant={u.twoFactorEnabled ? 'default' : 'outline'} className="text-xs gap-1" data-testid={`badge-2fa-${u.id || u._id}`}>
                                    {u.twoFactorEnabled ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />} 2FA
                                  </Badge>
                                </div>
                              </td>
                              <td className="p-3">
                                <span className="text-sm text-muted-foreground">{u.tenantId || '-'}</span>
                              </td>
                              <td className="p-3">
                                {u.suspendedAt ? (
                                  <Badge variant="destructive" className="gap-1">
                                    <Ban className="w-3 h-3" /> Suspended
                                  </Badge>
                                ) : (
                                  <Badge variant="secondary" className="gap-1">
                                    <CheckCircle2 className="w-3 h-3" /> Active
                                  </Badge>
                                )}
                              </td>
                              <td className="p-3">
                                <div className="flex items-center gap-1">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      setRoleChangeTarget(u);
                                      setPendingRole(u.role || 'user');
                                      setRoleDialogOpen(true);
                                    }}
                                    data-testid={`button-change-role-${u.id || u._id}`}
                                  >
                                    <Shield className="w-4 h-4 mr-1" /> Role
                                  </Button>
                                  {u.suspendedAt ? (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => changeStatusMutation.mutate({ userId: u.id, status: 'active' })}
                                      disabled={changeStatusMutation.isPending}
                                      data-testid={`button-activate-${u.id || u._id}`}
                                    >
                                      <UserCheck className="w-4 h-4 mr-1" /> Activate
                                    </Button>
                                  ) : (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="text-destructive"
                                      onClick={() => changeStatusMutation.mutate({ userId: u.id, status: 'suspended' })}
                                      disabled={changeStatusMutation.isPending || u.id === user?.id}
                                      data-testid={`button-suspend-${u.id || u._id}`}
                                    >
                                      <Ban className="w-4 h-4 mr-1" /> Suspend
                                    </Button>
                                  )}
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-orange-600 dark:text-orange-400"
                                    onClick={() => forceLogoutMutation.mutate(u.id)}
                                    disabled={forceLogoutMutation.isPending || u.id === user?.id}
                                    title="Force logout this user"
                                    data-testid={`button-force-logout-${u.id || u._id}`}
                                  >
                                    <LogOut className="w-4 h-4 mr-1" /> Logout
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          ))}
                          {(!usersData?.users || usersData.users.length === 0) && (
                            <tr>
                              <td colSpan={6} className="p-8 text-center text-muted-foreground">No users found</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
                <Pagination page={userPage} pages={usersData?.pages || 1} setPage={setUserPage} testIdPrefix="users-page" />
              </>
            )}
          </TabsContent>

          <TabsContent value="tenants" className="mt-6 space-y-4">
            {tenantsLoading ? (
              <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
            ) : (
              <div className="grid gap-4">
                {(tenantsData as any[])?.map((t: any) => (
                  <Card key={t._id} data-testid={`card-tenant-${t._id}`}>
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between gap-4 flex-wrap">
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="w-10 h-10 rounded-md bg-muted flex items-center justify-center shrink-0">
                            <Building2 className="w-5 h-5 text-muted-foreground" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold">{t.name || t._id}</h3>
                              {t.isActive ? (
                                <Badge variant="secondary" className="gap-1">
                                  <CheckCircle2 className="w-3 h-3" /> Active
                                </Badge>
                              ) : (
                                <Badge variant="destructive" className="gap-1">
                                  <XCircle className="w-3 h-3" /> Suspended
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1 flex-wrap">
                              <span>{t.userCount || 0} users</span>
                              <span>{t.botCount || 0} bots</span>
                              <span>{t.flowCount || 0} flows</span>
                              <span>{t.contactCount || 0} contacts</span>
                            </div>
                          </div>
                        </div>
                        <Button
                          variant={t.isActive ? "ghost" : "outline"}
                          size="sm"
                          className={t.isActive ? "text-destructive" : ""}
                          onClick={() => changeTenantStatusMutation.mutate({ tenantId: t._id, isActive: !t.isActive })}
                          disabled={changeTenantStatusMutation.isPending}
                          data-testid={`button-toggle-tenant-${t._id}`}
                        >
                          {t.isActive ? (
                            <><Ban className="w-4 h-4 mr-1" /> Suspend</>
                          ) : (
                            <><CheckCircle2 className="w-4 h-4 mr-1" /> Activate</>
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {(!tenantsData || (tenantsData as any[]).length === 0) && (
                  <Card className="border-dashed">
                    <CardContent className="py-12 text-center">
                      <Building2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="font-semibold text-lg">No tenants found</h3>
                      <p className="text-muted-foreground mt-1">Tenants will appear here once created</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </TabsContent>

          <TabsContent value="login-activity" className="mt-6 space-y-4">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by email, user ID, or IP..."
                  value={loginSearch}
                  onChange={(e) => { setLoginSearch(e.target.value); setLoginPage(1); }}
                  className="pl-9"
                  data-testid="input-login-search"
                />
              </div>
              <Select value={loginStatusFilter} onValueChange={(v) => { setLoginStatusFilter(v === 'all' ? '' : v); setLoginPage(1); }}>
                <SelectTrigger className="w-[180px]" data-testid="select-login-status-filter">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="success">Success</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {loginLoading ? (
              <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
            ) : (
              <>
                <Card>
                  <CardContent className="p-0">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b text-left">
                            <th className="p-3 text-xs font-medium text-muted-foreground uppercase">Status</th>
                            <th className="p-3 text-xs font-medium text-muted-foreground uppercase">User</th>
                            <th className="p-3 text-xs font-medium text-muted-foreground uppercase">IP Address</th>
                            <th className="p-3 text-xs font-medium text-muted-foreground uppercase">User Agent</th>
                            <th className="p-3 text-xs font-medium text-muted-foreground uppercase">Timestamp</th>
                          </tr>
                        </thead>
                        <tbody>
                          {loginData?.activities?.map((a: any, i: number) => (
                            <tr key={a._id || i} className="border-b last:border-0" data-testid={`row-login-${i}`}>
                              <td className="p-3">
                                {a.status === 'success' ? (
                                  <Badge variant="secondary" className="gap-1">
                                    <CheckCircle2 className="w-3 h-3" /> Success
                                  </Badge>
                                ) : (
                                  <Badge variant="destructive" className="gap-1">
                                    <XCircle className="w-3 h-3" /> Failed
                                  </Badge>
                                )}
                              </td>
                              <td className="p-3">
                                <div className="text-sm font-medium">{a.email || '-'}</div>
                                <div className="text-xs text-muted-foreground">{a.userId || '-'}</div>
                              </td>
                              <td className="p-3">
                                <div className="flex items-center gap-1 text-sm">
                                  <Globe className="w-3 h-3 text-muted-foreground" />
                                  {a.ipAddress || '-'}
                                </div>
                              </td>
                              <td className="p-3">
                                <div className="flex items-center gap-1 text-xs text-muted-foreground max-w-[200px] truncate" title={a.userAgent}>
                                  <Monitor className="w-3 h-3 shrink-0" />
                                  {a.userAgent ? a.userAgent.substring(0, 60) : '-'}
                                </div>
                              </td>
                              <td className="p-3">
                                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                  <Clock className="w-3 h-3" />
                                  {formatDate(a.createdAt)}
                                </div>
                              </td>
                            </tr>
                          ))}
                          {(!loginData?.activities || loginData.activities.length === 0) && (
                            <tr>
                              <td colSpan={5} className="p-8 text-center text-muted-foreground">No login activity found</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
                <Pagination page={loginPage} pages={loginData?.pages || 1} setPage={setLoginPage} testIdPrefix="login-page" />
              </>
            )}
          </TabsContent>

          <TabsContent value="audit-log" className="mt-6 space-y-4">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by email, user ID, or target..."
                  value={auditSearch}
                  onChange={(e) => { setAuditSearch(e.target.value); setAuditPage(1); }}
                  className="pl-9"
                  data-testid="input-audit-search"
                />
              </div>
              <Select value={auditActionFilter} onValueChange={(v) => { setAuditActionFilter(v === 'all' ? '' : v); setAuditPage(1); }}>
                <SelectTrigger className="w-[220px]" data-testid="select-audit-action-filter">
                  <SelectValue placeholder="All Actions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Actions</SelectItem>
                  <SelectItem value="USER_ROLE_CHANGE">Role Change</SelectItem>
                  <SelectItem value="USER_SUSPENDED">User Suspended</SelectItem>
                  <SelectItem value="USER_ACTIVATED">User Activated</SelectItem>
                  <SelectItem value="TENANT_SUSPENDED">Tenant Suspended</SelectItem>
                  <SelectItem value="TENANT_ACTIVATED">Tenant Activated</SelectItem>
                  <SelectItem value="SYSTEM_ADMIN_SEED">System Admin Seed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {auditLoading ? (
              <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
            ) : (
              <>
                <Card>
                  <CardContent className="p-0">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b text-left">
                            <th className="p-3 text-xs font-medium text-muted-foreground uppercase">Action</th>
                            <th className="p-3 text-xs font-medium text-muted-foreground uppercase">Performed By</th>
                            <th className="p-3 text-xs font-medium text-muted-foreground uppercase">Target</th>
                            <th className="p-3 text-xs font-medium text-muted-foreground uppercase">Details</th>
                            <th className="p-3 text-xs font-medium text-muted-foreground uppercase">IP</th>
                            <th className="p-3 text-xs font-medium text-muted-foreground uppercase">Timestamp</th>
                          </tr>
                        </thead>
                        <tbody>
                          {auditData?.logs?.map((log: any, i: number) => (
                            <tr key={log._id || i} className="border-b last:border-0" data-testid={`row-audit-${i}`}>
                              <td className="p-3">
                                <Badge variant="outline">{log.action}</Badge>
                              </td>
                              <td className="p-3">
                                <div className="text-sm">{log.email || log.userId || '-'}</div>
                              </td>
                              <td className="p-3">
                                <div className="text-sm text-muted-foreground">
                                  {log.targetType && <span className="capitalize">{log.targetType}: </span>}
                                  {log.targetId || '-'}
                                </div>
                              </td>
                              <td className="p-3">
                                <div className="text-xs text-muted-foreground max-w-[200px] truncate" title={JSON.stringify(log.details)}>
                                  {log.details ? JSON.stringify(log.details) : '-'}
                                </div>
                              </td>
                              <td className="p-3">
                                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                  <Globe className="w-3 h-3" />
                                  {log.ipAddress || '-'}
                                </div>
                              </td>
                              <td className="p-3">
                                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                  <Clock className="w-3 h-3" />
                                  {formatDate(log.createdAt)}
                                </div>
                              </td>
                            </tr>
                          ))}
                          {(!auditData?.logs || auditData.logs.length === 0) && (
                            <tr>
                              <td colSpan={6} className="p-8 text-center text-muted-foreground">No audit logs found</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
                <Pagination page={auditPage} pages={auditData?.pages || 1} setPage={setAuditPage} testIdPrefix="audit-page" />
              </>
            )}
          </TabsContent>

          <TabsContent value="settings" className="mt-6 space-y-6">
            {settingsLoading ? (
              <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
            ) : (
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Settings className="w-5 h-5" />
                      Verification & Security Settings
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                          <Mail className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-sm" data-testid="text-email-verification-label">Email Verification</p>
                          <p className="text-xs text-muted-foreground">When enabled, users must verify their email address with a 6-digit code sent to their inbox.</p>
                        </div>
                      </div>
                      <Switch
                        checked={settingsData?.emailVerificationEnabled || false}
                        onCheckedChange={(checked) => updateSettingMutation.mutate({ key: 'emailVerificationEnabled', value: checked })}
                        disabled={updateSettingMutation.isPending}
                        data-testid="switch-email-verification"
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                          <Phone className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium text-sm" data-testid="text-phone-verification-label">Phone Verification</p>
                          <p className="text-xs text-muted-foreground">When enabled, users can verify their phone number via SMS. Requires SMS gateway configuration.</p>
                        </div>
                      </div>
                      <Switch
                        checked={settingsData?.phoneVerificationEnabled || false}
                        onCheckedChange={(checked) => updateSettingMutation.mutate({ key: 'phoneVerificationEnabled', value: checked })}
                        disabled={updateSettingMutation.isPending}
                        data-testid="switch-phone-verification"
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                          <Smartphone className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                          <p className="font-medium text-sm" data-testid="text-2fa-label">Two-Factor Authentication (2FA)</p>
                          <p className="text-xs text-muted-foreground">When enabled, users can set up TOTP-based 2FA using an authenticator app like Google Authenticator.</p>
                        </div>
                      </div>
                      <Switch
                        checked={settingsData?.twoFactorEnabled || false}
                        onCheckedChange={(checked) => updateSettingMutation.mutate({ key: 'twoFactorEnabled', value: checked })}
                        disabled={updateSettingMutation.isPending}
                        data-testid="switch-2fa"
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={roleDialogOpen} onOpenChange={setRoleDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change User Role</DialogTitle>
            <DialogDescription>
              Changing the role for {roleChangeTarget?.email || roleChangeTarget?.firstName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <Select value={pendingRole} onValueChange={setPendingRole}>
              <SelectTrigger data-testid="select-new-role">
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                {roles.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
              </SelectContent>
            </Select>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setRoleDialogOpen(false)} data-testid="button-cancel-role">
                Cancel
              </Button>
              <Button
                onClick={() => {
                  if (roleChangeTarget?.id) {
                    changeRoleMutation.mutate({ userId: roleChangeTarget.id, role: pendingRole });
                  }
                }}
                disabled={changeRoleMutation.isPending || pendingRole === roleChangeTarget?.role}
                data-testid="button-confirm-role"
              >
                {changeRoleMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Confirm Role Change
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}