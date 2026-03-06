import { useState, useRef } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { useAdminRole } from '@/hooks/use-whitelabel';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Loader2, Shield, Users, Building2, Bot, GitBranch,
  Contact, Plus, Search, ExternalLink, Trash2, Eye,
  Crown, BarChart3, Settings, Palette, ArrowRight,
  CheckCircle2, XCircle, Clock, AlertTriangle, LogOut,
  Download, Upload, Calendar, UserCog, ArrowLeftRight, Filter
} from 'lucide-react';

export default function SuperAdminDashboard() {
  const { user } = useAuth();
  const { isSuperAdmin, isLoading: roleLoading } = useAdminRole();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState('overview');
  const [showCreatePartner, setShowCreatePartner] = useState(false);
  const [searchCustomers, setSearchCustomers] = useState('');
  const [newPartner, setNewPartner] = useState({ name: '', slug: '', contactEmail: '', companyName: '', companyWebsite: '' });
  const [viewUser, setViewUser] = useState<any>(null);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [importCsv, setImportCsv] = useState('');
  const [activityUser, setActivityUser] = useState<any>(null);
  const [activityDateFrom, setActivityDateFrom] = useState('');
  const [activityDateTo, setActivityDateTo] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/admin/stats'],
    enabled: isSuperAdmin,
  });

  const { data: partners = [], isLoading: partnersLoading } = useQuery({
    queryKey: ['/api/admin/partners'],
    enabled: isSuperAdmin,
  });

  const { data: customersData, isLoading: customersLoading } = useQuery({
    queryKey: ['/api/admin/customers', { search: searchCustomers, startDate: dateFrom, endDate: dateTo }],
    queryFn: () => {
      const params = new URLSearchParams();
      if (searchCustomers) params.set('search', searchCustomers);
      if (dateFrom) params.set('startDate', dateFrom);
      if (dateTo) params.set('endDate', dateTo);
      return fetch(`/api/admin/customers?${params.toString()}`).then(r => r.json());
    },
    enabled: isSuperAdmin,
  });

  const { data: activityData, isLoading: activityLoading } = useQuery({
    queryKey: ['/api/admin/users', activityUser?.id, 'activity', { startDate: activityDateFrom, endDate: activityDateTo }],
    queryFn: () => {
      const params = new URLSearchParams();
      if (activityDateFrom) params.set('startDate', activityDateFrom);
      if (activityDateTo) params.set('endDate', activityDateTo);
      return fetch(`/api/admin/users/${activityUser.id}/activity?${params.toString()}`).then(r => r.json());
    },
    enabled: !!activityUser?.id,
  });

  const promoteMutation = useMutation({
    mutationFn: () => apiRequest('POST', '/api/admin/promote'),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/me'] });
      toast({ title: data.message || 'Promoted to super admin' });
    },
    onError: (err) => toast({ title: 'Failed', description: err.message, variant: 'destructive' }),
  });

  const createPartnerMutation = useMutation({
    mutationFn: (data) => apiRequest('POST', '/api/admin/partners', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/partners'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      setShowCreatePartner(false);
      setNewPartner({ name: '', slug: '', contactEmail: '', companyName: '', companyWebsite: '' });
      toast({ title: 'Partner created successfully' });
    },
    onError: (err) => toast({ title: 'Failed to create partner', description: err.message, variant: 'destructive' }),
  });

  const deletePartnerMutation = useMutation({
    mutationFn: (id) => apiRequest('DELETE', `/api/admin/partners/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/partners'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      toast({ title: 'Partner deleted' });
    },
    onError: (err) => toast({ title: 'Failed', description: err.message, variant: 'destructive' }),
  });

  const updateRoleMutation = useMutation({
    mutationFn: ({ userId, role }) => apiRequest('PATCH', `/api/admin/users/${userId}/role`, { role }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/customers'] });
      toast({ title: 'Role updated' });
    },
    onError: (err) => toast({ title: 'Failed', description: err.message, variant: 'destructive' }),
  });

  const forceLogoutMutation = useMutation({
    mutationFn: async (userId: string) => {
      const res = await apiRequest('POST', `/api/admin/users/${userId}/force-logout`);
      return res.json();
    },
    onSuccess: (data: any) => {
      toast({ title: 'User logged out', description: `${data.sessionsDestroyed || 0} session(s) terminated` });
    },
    onError: (err: any) => toast({ title: 'Failed to force logout', description: err.message, variant: 'destructive' }),
  });

  const impersonateMutation = useMutation({
    mutationFn: async (userId: string) => {
      const res = await apiRequest('POST', `/api/admin/impersonate/${userId}`);
      return res.json();
    },
    onSuccess: (data: any) => {
      toast({ title: 'Switched to user account', description: `Now viewing as ${data.user?.email}` });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      setViewUser(null);
      setLocation('/');
    },
    onError: (err: any) => toast({ title: 'Failed to switch user', description: err.message, variant: 'destructive' }),
  });

  const importMutation = useMutation({
    mutationFn: async (csvData: string) => {
      const res = await apiRequest('POST', '/api/admin/customers/import', { csvData });
      return res.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/customers'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      toast({ title: 'Import complete', description: `${data.created} created, ${data.skipped} skipped` });
      setShowImportDialog(false);
      setImportCsv('');
    },
    onError: (err: any) => toast({ title: 'Import failed', description: err.message, variant: 'destructive' }),
  });

  const handleExport = () => {
    const params = new URLSearchParams();
    if (searchCustomers) params.set('search', searchCustomers);
    if (dateFrom) params.set('startDate', dateFrom);
    if (dateTo) params.set('endDate', dateTo);
    window.open(`/api/admin/customers/export?${params.toString()}`, '_blank');
  };

  const handleActivityExport = () => {
    if (!activityUser) return;
    const params = new URLSearchParams();
    if (activityDateFrom) params.set('startDate', activityDateFrom);
    if (activityDateTo) params.set('endDate', activityDateTo);
    window.open(`/api/admin/users/${activityUser.id}/activity/export?${params.toString()}`, '_blank');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImportCsv(ev.target?.result as string);
      setShowImportDialog(true);
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  if (roleLoading) {
    return (
      <AppLayout>
        <div className="h-[80vh] flex items-center justify-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  if (!isSuperAdmin) {
    return (
      <AppLayout>
        <div className="h-[80vh] flex flex-col items-center justify-center gap-6">
          <div className="w-20 h-20 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
            <Shield className="w-10 h-10 text-amber-500" />
          </div>
          <div className="text-center">
            <h2 className="text-2xl font-bold font-display">Admin Access Required</h2>
            <p className="text-muted-foreground mt-2 max-w-md">
              You need super admin privileges to access this dashboard. If this is your first time, click below to become the first admin.
            </p>
          </div>
          <Button
            onClick={() => promoteMutation.mutate()}
            disabled={promoteMutation.isPending}
            className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
            data-testid="button-promote-admin"
          >
            {promoteMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            <Crown className="w-4 h-4 mr-2" />
            Become Super Admin
          </Button>
        </div>
      </AppLayout>
    );
  }

  const statusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400';
      case 'trial': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      case 'suspended': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      case 'inactive': return 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-400';
      default: return 'bg-zinc-100 text-zinc-600';
    }
  };

  const statusIcon = (status) => {
    switch (status) {
      case 'active': return <CheckCircle2 className="w-3.5 h-3.5" />;
      case 'trial': return <Clock className="w-3.5 h-3.5" />;
      case 'suspended': return <XCircle className="w-3.5 h-3.5" />;
      default: return <AlertTriangle className="w-3.5 h-3.5" />;
    }
  };

  return (
    <AppLayout>
      <div className="flex flex-col gap-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold flex items-center gap-3">
              <Shield className="w-8 h-8 text-violet-500" />
              Super Admin Dashboard
            </h1>
            <p className="text-muted-foreground mt-1">Manage partners, customers, and platform settings</p>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-muted/50 border h-auto flex-wrap" data-testid="admin-tabs">
            <TabsTrigger value="overview" className="gap-2" data-testid="tab-overview">
              <BarChart3 className="w-4 h-4" /> Overview
            </TabsTrigger>
            <TabsTrigger value="partners" className="gap-2" data-testid="tab-partners">
              <Building2 className="w-4 h-4" /> White-Label Partners
            </TabsTrigger>
            <TabsTrigger value="customers" className="gap-2" data-testid="tab-customers">
              <Users className="w-4 h-4" /> Direct Customers
            </TabsTrigger>
          </TabsList>

          {/* OVERVIEW TAB */}
          <TabsContent value="overview" className="mt-6 space-y-6">
            {statsLoading ? (
              <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                  <Card
                    className="bg-gradient-to-br from-violet-50 to-white dark:from-violet-950 dark:to-zinc-900 border-violet-200 dark:border-violet-800 cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => setActiveTab('customers')}
                    data-testid="card-total-users"
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 text-violet-600 dark:text-violet-400 mb-2">
                        <Users className="w-4 h-4" />
                        <span className="text-xs font-medium uppercase tracking-wider">Total Users</span>
                      </div>
                      <div className="text-2xl font-bold font-display" data-testid="stat-total-users">{stats?.totalUsers || 0}</div>
                    </CardContent>
                  </Card>
                  <Card
                    className="bg-gradient-to-br from-blue-50 to-white dark:from-blue-950 dark:to-zinc-900 border-blue-200 dark:border-blue-800 cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => setActiveTab('partners')}
                    data-testid="card-partners"
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 mb-2">
                        <Building2 className="w-4 h-4" />
                        <span className="text-xs font-medium uppercase tracking-wider">Partners</span>
                      </div>
                      <div className="text-2xl font-bold font-display" data-testid="stat-total-partners">{stats?.totalPartners || 0}</div>
                      <div className="text-xs text-muted-foreground">{stats?.activePartners || 0} active</div>
                    </CardContent>
                  </Card>
                  <Card
                    className="bg-gradient-to-br from-emerald-50 to-white dark:from-emerald-950 dark:to-zinc-900 border-emerald-200 dark:border-emerald-800 cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => setActiveTab('customers')}
                    data-testid="card-direct-users"
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 mb-2">
                        <Users className="w-4 h-4" />
                        <span className="text-xs font-medium uppercase tracking-wider">Direct</span>
                      </div>
                      <div className="text-2xl font-bold font-display" data-testid="stat-direct-users">{stats?.directUsers || 0}</div>
                    </CardContent>
                  </Card>
                  <Card className="bg-gradient-to-br from-amber-50 to-white dark:from-amber-950 dark:to-zinc-900 border-amber-200 dark:border-amber-800">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 mb-2">
                        <Users className="w-4 h-4" />
                        <span className="text-xs font-medium uppercase tracking-wider">Partner Users</span>
                      </div>
                      <div className="text-2xl font-bold font-display" data-testid="stat-partner-users">{stats?.partnerUsers || 0}</div>
                    </CardContent>
                  </Card>
                  <Card className="bg-gradient-to-br from-cyan-50 to-white dark:from-cyan-950 dark:to-zinc-900 border-cyan-200 dark:border-cyan-800">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 text-cyan-600 dark:text-cyan-400 mb-2">
                        <Bot className="w-4 h-4" />
                        <span className="text-xs font-medium uppercase tracking-wider">Bots</span>
                      </div>
                      <div className="text-2xl font-bold font-display">{stats?.totalBots || 0}</div>
                    </CardContent>
                  </Card>
                  <Card className="bg-gradient-to-br from-pink-50 to-white dark:from-pink-950 dark:to-zinc-900 border-pink-200 dark:border-pink-800">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 text-pink-600 dark:text-pink-400 mb-2">
                        <Contact className="w-4 h-4" />
                        <span className="text-xs font-medium uppercase tracking-wider">Contacts</span>
                      </div>
                      <div className="text-2xl font-bold font-display">{stats?.totalContacts || 0}</div>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Users className="w-5 h-5 text-violet-500" />
                        Recent Users
                      </CardTitle>
                      <Button variant="ghost" size="sm" onClick={() => setActiveTab('customers')} data-testid="button-view-all-users">
                        View All <ArrowRight className="w-4 h-4 ml-1" />
                      </Button>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {stats?.recentUsers?.map((u, i) => (
                          <div key={i} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center text-sm font-medium text-violet-600">
                                {u.firstName?.[0] || u.email?.[0] || '?'}
                              </div>
                              <div>
                                <div className="text-sm font-medium">{u.firstName} {u.lastName}</div>
                                <div className="text-xs text-muted-foreground">{u.email}</div>
                              </div>
                            </div>
                            <Badge variant="outline" className="text-xs">{u.role || 'user'}</Badge>
                          </div>
                        ))}
                        {(!stats?.recentUsers || stats.recentUsers.length === 0) && (
                          <p className="text-sm text-muted-foreground text-center py-4">No users yet</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Building2 className="w-5 h-5 text-blue-500" />
                        Recent Partners
                      </CardTitle>
                      <Button variant="ghost" size="sm" onClick={() => setActiveTab('partners')} data-testid="button-view-all-partners">
                        View All <ArrowRight className="w-4 h-4 ml-1" />
                      </Button>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {stats?.recentPartners?.map((p, i) => (
                          <div key={i} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-sm font-medium text-blue-600">
                                {p.name?.[0] || '?'}
                              </div>
                              <div>
                                <div className="text-sm font-medium">{p.name}</div>
                                <div className="text-xs text-muted-foreground">{p.slug}</div>
                              </div>
                            </div>
                            <Badge className={statusColor(p.status)}>{p.status}</Badge>
                          </div>
                        ))}
                        {(!stats?.recentPartners || stats.recentPartners.length === 0) && (
                          <p className="text-sm text-muted-foreground text-center py-4">No partners yet</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}
          </TabsContent>

          {/* PARTNERS TAB */}
          <TabsContent value="partners" className="mt-6 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-display font-bold">White-Label Partners</h2>
              <Dialog open={showCreatePartner} onOpenChange={setShowCreatePartner}>
                <DialogTrigger asChild>
                  <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white" data-testid="button-create-partner">
                    <Plus className="w-4 h-4 mr-2" /> Add Partner
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg">
                  <DialogHeader>
                    <DialogTitle>Create White-Label Partner</DialogTitle>
                    <DialogDescription>Set up a new partner with their own branded experience</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 pt-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Partner Name</Label>
                        <Input
                          value={newPartner.name}
                          onChange={(e) => setNewPartner({ ...newPartner, name: e.target.value })}
                          placeholder="Acme Corp"
                          data-testid="input-partner-name"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Slug (URL identifier)</Label>
                        <Input
                          value={newPartner.slug}
                          onChange={(e) => setNewPartner({ ...newPartner, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
                          placeholder="acme-corp"
                          data-testid="input-partner-slug"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Company Name</Label>
                      <Input
                        value={newPartner.companyName}
                        onChange={(e) => setNewPartner({ ...newPartner, companyName: e.target.value })}
                        placeholder="Acme Corporation Pvt Ltd"
                        data-testid="input-partner-company"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Contact Email</Label>
                        <Input
                          value={newPartner.contactEmail}
                          onChange={(e) => setNewPartner({ ...newPartner, contactEmail: e.target.value })}
                          placeholder="admin@acme.com"
                          data-testid="input-partner-email"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Company Website</Label>
                        <Input
                          value={newPartner.companyWebsite}
                          onChange={(e) => setNewPartner({ ...newPartner, companyWebsite: e.target.value })}
                          placeholder="https://acme.com"
                          data-testid="input-partner-website"
                        />
                      </div>
                    </div>
                    <Button
                      className="w-full"
                      onClick={() => createPartnerMutation.mutate(newPartner)}
                      disabled={!newPartner.name || !newPartner.slug || createPartnerMutation.isPending}
                      data-testid="button-submit-partner"
                    >
                      {createPartnerMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                      Create Partner
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {partnersLoading ? (
              <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
            ) : (
              <div className="grid gap-4">
                {partners.map((partner) => (
                  <Card key={partner._id} className="hover:shadow-md transition-shadow" data-testid={`card-partner-${partner._id}`}>
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-lg font-bold">
                            {partner.name?.[0] || '?'}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold text-lg">{partner.name}</h3>
                              <Badge className={`${statusColor(partner.status)} flex items-center gap-1`}>
                                {statusIcon(partner.status)}
                                {partner.status}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                              <span>{partner.slug}</span>
                              {partner.companyName && <span>{partner.companyName}</span>}
                              <span>{partner.userCount || 0} users</span>
                              <span>{partner.botCount || 0} bots</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setLocation(`/admin/partners/${partner._id}`)}
                            data-testid={`button-view-partner-${partner._id}`}
                          >
                            <Eye className="w-4 h-4 mr-1" /> View
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setLocation(`/admin/partners/${partner._id}/customize`)}
                            data-testid={`button-customize-partner-${partner._id}`}
                          >
                            <Palette className="w-4 h-4 mr-1" /> Customize
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-500 hover:text-red-700 hover:bg-red-50"
                            onClick={() => {
                              if (confirm('Are you sure you want to delete this partner? All associated users will be unlinked.')) {
                                deletePartnerMutation.mutate(partner._id);
                              }
                            }}
                            data-testid={`button-delete-partner-${partner._id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {partners.length === 0 && (
                  <Card className="border-dashed">
                    <CardContent className="py-12 text-center">
                      <Building2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="font-semibold text-lg">No partners yet</h3>
                      <p className="text-muted-foreground mt-1">Create your first white-label partner to get started</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </TabsContent>

          {/* CUSTOMERS TAB */}
          <TabsContent value="customers" className="mt-6 space-y-6">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-display font-bold">Direct Customers</h2>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={handleExport} data-testid="button-export-customers">
                    <Download className="w-4 h-4 mr-1" /> Export
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv"
                    onChange={handleFileUpload}
                    className="hidden"
                    data-testid="input-import-file"
                  />
                  <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} data-testid="button-import-customers">
                    <Upload className="w-4 h-4 mr-1" /> Import
                  </Button>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[200px] max-w-xs">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search customers..."
                    value={searchCustomers}
                    onChange={(e) => setSearchCustomers(e.target.value)}
                    className="pl-9"
                    data-testid="input-search-customers"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <Input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="w-40"
                    placeholder="From date"
                    data-testid="input-date-from"
                  />
                  <span className="text-muted-foreground text-sm">to</span>
                  <Input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="w-40"
                    placeholder="To date"
                    data-testid="input-date-to"
                  />
                  {(dateFrom || dateTo) && (
                    <Button variant="ghost" size="sm" onClick={() => { setDateFrom(''); setDateTo(''); }} data-testid="button-clear-dates">
                      <XCircle className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {customersLoading ? (
              <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
            ) : (
              <>
                <div className="bg-card border rounded-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b bg-muted/30">
                          <th className="text-left p-4 text-sm font-medium text-muted-foreground">User</th>
                          <th className="text-left p-4 text-sm font-medium text-muted-foreground">Email</th>
                          <th className="text-left p-4 text-sm font-medium text-muted-foreground">Role</th>
                          <th className="text-left p-4 text-sm font-medium text-muted-foreground">Verification</th>
                          <th className="text-left p-4 text-sm font-medium text-muted-foreground">Bots</th>
                          <th className="text-left p-4 text-sm font-medium text-muted-foreground">Joined</th>
                          <th className="text-left p-4 text-sm font-medium text-muted-foreground">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {customersData?.users?.map((customer) => (
                          <tr key={customer._id} className="border-b last:border-0 hover:bg-muted/20" data-testid={`row-customer-${customer.id}`}>
                            <td className="p-4">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium text-primary">
                                  {customer.firstName?.[0] || customer.email?.[0] || '?'}
                                </div>
                                <span className="font-medium">{customer.firstName} {customer.lastName}</span>
                              </div>
                            </td>
                            <td className="p-4 text-sm text-muted-foreground">{customer.email}</td>
                            <td className="p-4">
                              <Select
                                value={customer.role || 'user'}
                                onValueChange={(role) => updateRoleMutation.mutate({ userId: customer.id, role })}
                              >
                                <SelectTrigger className="w-36 h-8 text-xs" data-testid={`select-role-${customer.id}`}>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="SUPER_ADMIN">Super Admin</SelectItem>
                                  <SelectItem value="TENANT_OWNER">Tenant Owner</SelectItem>
                                  <SelectItem value="ADMIN">Admin</SelectItem>
                                  <SelectItem value="CX_MANAGER">CX Manager</SelectItem>
                                  <SelectItem value="AGENT">Agent</SelectItem>
                                  <SelectItem value="ANALYST">Analyst</SelectItem>
                                  <SelectItem value="user">User</SelectItem>
                                </SelectContent>
                              </Select>
                            </td>
                            <td className="p-4">
                              <div className="flex flex-wrap gap-1">
                                <Badge variant={customer.emailVerified ? 'default' : 'outline'} className="text-xs gap-1" data-testid={`badge-email-verified-${customer.id}`}>
                                  {customer.emailVerified ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />} Email
                                </Badge>
                                <Badge variant={customer.phoneVerified ? 'default' : 'outline'} className="text-xs gap-1" data-testid={`badge-phone-verified-${customer.id}`}>
                                  {customer.phoneVerified ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />} Phone
                                </Badge>
                                <Badge variant={customer.twoFactorEnabled ? 'default' : 'outline'} className="text-xs gap-1" data-testid={`badge-2fa-${customer.id}`}>
                                  {customer.twoFactorEnabled ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />} 2FA
                                </Badge>
                              </div>
                            </td>
                            <td className="p-4 text-sm">{customer.botCount || 0}</td>
                            <td className="p-4 text-sm text-muted-foreground">
                              {customer.createdAt ? new Date(customer.createdAt).toLocaleDateString() : '-'}
                            </td>
                            <td className="p-4">
                              <div className="flex items-center gap-1">
                                <Button variant="ghost" size="sm" onClick={() => { setActivityUser(customer); setActivityDateFrom(''); setActivityDateTo(''); }} title="View activity" data-testid={`button-view-customer-${customer.id}`}>
                                  <Eye className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-blue-600 dark:text-blue-400"
                                  onClick={() => impersonateMutation.mutate(customer.id)}
                                  disabled={impersonateMutation.isPending || customer.id === user?.id}
                                  title="Switch to this user's account"
                                  data-testid={`button-switch-user-${customer.id}`}
                                >
                                  <ArrowLeftRight className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-destructive"
                                  onClick={() => forceLogoutMutation.mutate(customer.id)}
                                  disabled={forceLogoutMutation.isPending || customer.id === user?.id}
                                  title="Force logout this user"
                                  data-testid={`button-force-logout-${customer.id}`}
                                >
                                  <LogOut className="w-4 h-4" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {(!customersData?.users || customersData.users.length === 0) && (
                    <div className="py-12 text-center text-muted-foreground">
                      No customers found
                    </div>
                  )}
                </div>
                {customersData?.pages > 1 && (
                  <div className="flex justify-center">
                    <p className="text-sm text-muted-foreground">
                      Showing {customersData.users?.length} of {customersData.total} customers
                    </p>
                  </div>
                )}
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* USER ACTIVITY DIALOG */}
      <Dialog open={!!activityUser} onOpenChange={(open) => { if (!open) setActivityUser(null); }}>
        <DialogContent className="sm:max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5" />
              User Activity — {activityUser?.firstName} {activityUser?.lastName}
            </DialogTitle>
            <DialogDescription>{activityUser?.email}</DialogDescription>
          </DialogHeader>
          {activityUser && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-muted/50 rounded-lg p-3">
                  <div className="text-xs text-muted-foreground mb-1">Role</div>
                  <Badge variant="outline">{activityUser.role || 'user'}</Badge>
                </div>
                <div className="bg-muted/50 rounded-lg p-3">
                  <div className="text-xs text-muted-foreground mb-1">Auth Provider</div>
                  <div className="font-medium capitalize">{activityUser.authProvider || 'email'}</div>
                </div>
                <div className="bg-muted/50 rounded-lg p-3">
                  <div className="text-xs text-muted-foreground mb-1">Email Verified</div>
                  <Badge variant={activityUser.emailVerified ? 'default' : 'outline'} className="gap-1">
                    {activityUser.emailVerified ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                    {activityUser.emailVerified ? 'Verified' : 'Not Verified'}
                  </Badge>
                </div>
                <div className="bg-muted/50 rounded-lg p-3">
                  <div className="text-xs text-muted-foreground mb-1">Phone Verified</div>
                  <Badge variant={activityUser.phoneVerified ? 'default' : 'outline'} className="gap-1">
                    {activityUser.phoneVerified ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                    {activityUser.phoneVerified ? 'Verified' : 'Not Verified'}
                  </Badge>
                </div>
                <div className="bg-muted/50 rounded-lg p-3">
                  <div className="text-xs text-muted-foreground mb-1">Two-Factor Auth (Google Authenticator)</div>
                  <Badge variant={activityUser.twoFactorEnabled ? 'default' : 'outline'} className="gap-1">
                    {activityUser.twoFactorEnabled ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                    {activityUser.twoFactorEnabled ? 'Enabled' : 'Not Enabled'}
                  </Badge>
                </div>
                <div className="bg-muted/50 rounded-lg p-3">
                  <div className="text-xs text-muted-foreground mb-1">Joined</div>
                  <div className="font-medium">{activityUser.createdAt ? new Date(activityUser.createdAt).toLocaleDateString() : '-'}</div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t">
                <Button
                  variant="outline"
                  size="sm"
                  className="text-blue-600"
                  onClick={() => impersonateMutation.mutate(activityUser.id)}
                  disabled={impersonateMutation.isPending || activityUser.id === user?.id}
                  data-testid="button-switch-user-detail"
                >
                  <ArrowLeftRight className="w-4 h-4 mr-1" /> Switch to User
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => forceLogoutMutation.mutate(activityUser.id, { onSuccess: () => setActivityUser(null) })}
                  disabled={forceLogoutMutation.isPending || activityUser.id === user?.id}
                  data-testid="button-force-logout-detail"
                >
                  <LogOut className="w-4 h-4 mr-1" /> Force Logout
                </Button>
              </div>

              <div className="border-t pt-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-sm">Activity Log</h3>
                  <Button variant="ghost" size="sm" onClick={handleActivityExport} data-testid="button-export-activity">
                    <Download className="w-4 h-4 mr-1" /> Export
                  </Button>
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <Input
                    type="date"
                    value={activityDateFrom}
                    onChange={(e) => setActivityDateFrom(e.target.value)}
                    className="w-36 h-8 text-xs"
                    data-testid="input-activity-date-from"
                  />
                  <span className="text-muted-foreground text-xs">to</span>
                  <Input
                    type="date"
                    value={activityDateTo}
                    onChange={(e) => setActivityDateTo(e.target.value)}
                    className="w-36 h-8 text-xs"
                    data-testid="input-activity-date-to"
                  />
                  {(activityDateFrom || activityDateTo) && (
                    <Button variant="ghost" size="sm" onClick={() => { setActivityDateFrom(''); setActivityDateTo(''); }}>
                      <XCircle className="w-3 h-3" />
                    </Button>
                  )}
                </div>

                {activityLoading ? (
                  <div className="flex justify-center py-6"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
                ) : (
                  <div className="space-y-2 max-h-[300px] overflow-y-auto">
                    {activityData?.activity?.length > 0 ? (
                      activityData.activity.map((item: any, idx: number) => (
                        <div key={idx} className="flex items-start gap-3 p-2 rounded-lg bg-muted/30 text-sm" data-testid={`activity-item-${idx}`}>
                          <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${item.type === 'login' ? (item.status === 'success' ? 'bg-emerald-500' : 'bg-red-500') : 'bg-blue-500'}`} />
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-xs">
                              {item.type === 'login' ? (
                                <span>Login {item.status === 'success' ? 'successful' : 'failed'}</span>
                              ) : (
                                <span>{item.action}</span>
                              )}
                            </div>
                            <div className="text-xs text-muted-foreground mt-0.5">
                              {item.ipAddress && <span>IP: {item.ipAddress}</span>}
                              {item.type === 'action' && item.targetType && (
                                <span> | {item.targetType}: {item.targetId}</span>
                              )}
                              {item.type === 'login' && item.userAgent && (
                                <span className="block truncate">{item.userAgent.slice(0, 80)}</span>
                              )}
                            </div>
                          </div>
                          <div className="text-xs text-muted-foreground whitespace-nowrap">
                            {item.createdAt ? new Date(item.createdAt).toLocaleString() : '-'}
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-4">No activity found</p>
                    )}
                  </div>
                )}
                {activityData?.total > 0 && (
                  <p className="text-xs text-muted-foreground mt-2 text-center">{activityData.total} total entries</p>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* IMPORT DIALOG */}
      <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Import Users</DialogTitle>
            <DialogDescription>
              Import users from a CSV file. The CSV must have an "Email" column. Optional columns: "First Name", "Last Name", "Role", "Phone". Existing emails will be skipped.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-muted/50 rounded-lg p-3 max-h-40 overflow-y-auto">
              <pre className="text-xs whitespace-pre-wrap">{importCsv.slice(0, 500)}{importCsv.length > 500 ? '...' : ''}</pre>
            </div>
            <div className="flex gap-2">
              <Button
                className="flex-1"
                onClick={() => importMutation.mutate(importCsv)}
                disabled={importMutation.isPending}
                data-testid="button-confirm-import"
              >
                {importMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Import Users
              </Button>
              <Button variant="outline" onClick={() => { setShowImportDialog(false); setImportCsv(''); }}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
