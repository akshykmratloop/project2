import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Building2, RefreshCw, ArrowUpRight, ArrowDownLeft, CheckCircle2, XCircle, AlertCircle, Clock, Copy, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";

function SyncStatusBadge({ status }: { status: string }) {
  const config: Record<string, { label: string; variant: string; icon: any }> = {
    synced: { label: "Synced", variant: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400", icon: CheckCircle2 },
    success: { label: "Success", variant: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400", icon: CheckCircle2 },
    pending: { label: "Pending", variant: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400", icon: Clock },
    skipped: { label: "Skipped", variant: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400", icon: Clock },
    conflict: { label: "Conflict", variant: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400", icon: AlertCircle },
    failed: { label: "Failed", variant: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400", icon: XCircle },
    not_synced: { label: "Not Synced", variant: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400", icon: AlertCircle },
  };
  const c = config[status] || config.not_synced;
  const Icon = c.icon;
  return (
    <span className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium", c.variant)}>
      <Icon className="w-3 h-3" /> {c.label}
    </span>
  );
}

function ConfigTab() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: config, isLoading } = useQuery({ queryKey: ["/api/crm/config"] });
  const { data: inboundKeyData } = useQuery({ queryKey: ["/api/crm/inbound-key"], enabled: !!config });

  const [crmAppUrl, setCrmAppUrl] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [syncEnabled, setSyncEnabled] = useState(true);
  const [syncDirection, setSyncDirection] = useState("bidirectional");

  useEffect(() => {
    if (config) {
      setCrmAppUrl(config.crmAppUrl || "");
      setApiKey(config.apiKey || "");
      setSyncEnabled(config.syncEnabled !== false);
      setSyncDirection(config.syncDirection || "bidirectional");
    }
  }, [config]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("PUT", "/api/crm/config", { crmAppUrl, apiKey, syncEnabled, syncDirection });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/crm/config"] });
      queryClient.invalidateQueries({ queryKey: ["/api/crm/inbound-key"] });
      toast({ title: "CRM integration saved" });
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });

  const copyKey = () => {
    if (inboundKeyData?.inboundApiKey) {
      navigator.clipboard.writeText(inboundKeyData.inboundApiKey);
      toast({ title: "Copied to clipboard" });
    }
  };

  if (isLoading) {
    return <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg" data-testid="text-crm-config-title">Connection Settings</CardTitle>
          <CardDescription>Connect to your CRMAether-One instance for seamless contact syncing</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>CRM App URL</Label>
            <Input
              value={crmAppUrl}
              onChange={(e) => setCrmAppUrl(e.target.value)}
              placeholder="https://your-crm-app.replit.app"
              data-testid="input-crm-url"
            />
            <p className="text-xs text-muted-foreground">The full URL of your CRMAether-One application</p>
          </div>
          <div className="space-y-2">
            <Label>Outbound API Key</Label>
            <Input
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter the API key from CRMAether-One"
              type="password"
              data-testid="input-crm-api-key"
            />
            <p className="text-xs text-muted-foreground">The API key provided by CRMAether-One for sending data to it</p>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <Label>Enable Sync</Label>
              <p className="text-xs text-muted-foreground">Automatically sync contacts between apps</p>
            </div>
            <Switch checked={syncEnabled} onCheckedChange={setSyncEnabled} data-testid="switch-sync-enabled" />
          </div>
          <div className="space-y-2">
            <Label>Sync Direction</Label>
            <Select value={syncDirection} onValueChange={setSyncDirection}>
              <SelectTrigger data-testid="select-sync-direction">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="bidirectional">Bidirectional (Push & Pull)</SelectItem>
                <SelectItem value="push">Push Only (Send to CRM)</SelectItem>
                <SelectItem value="pull">Pull Only (Receive from CRM)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} data-testid="button-save-crm-config">
            {saveMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Save Configuration
          </Button>
        </CardContent>
      </Card>

      {config && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Inbound API Key</CardTitle>
            <CardDescription>Provide this key to CRMAether-One so it can send contacts to Chatter-Box.ai</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Input
                value={inboundKeyData?.inboundApiKey || "Loading..."}
                readOnly
                className="font-mono text-sm"
                data-testid="input-inbound-key"
              />
              <Button variant="outline" size="icon" onClick={copyKey} data-testid="button-copy-inbound-key">
                <Copy className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-2">This key is used in the <code>X-API-Key</code> header when CRMAether-One pushes contacts to this app</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function ContactsTab() {
  const [search, setSearch] = useState("");
  const [syncFilter, setSyncFilter] = useState("");
  const [page, setPage] = useState(1);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["/api/crm/contacts", page, search, syncFilter],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), limit: "30" });
      if (search) params.set("search", search);
      if (syncFilter) params.set("syncStatus", syncFilter);
      const res = await fetch(`/api/crm/contacts?${params}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    }
  });

  const pushMutation = useMutation({
    mutationFn: async (contactId: string) => {
      return apiRequest("POST", `/api/crm/sync/push/${contactId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/crm/contacts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/crm/sync/status"] });
      toast({ title: "Contact pushed to CRM" });
    },
    onError: (err: any) => {
      toast({ title: "Sync failed", description: err.message, variant: "destructive" });
    }
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search contacts..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="pl-9"
            data-testid="input-crm-search"
          />
        </div>
        <Select value={syncFilter} onValueChange={(v) => { setSyncFilter(v === "all" ? "" : v); setPage(1); }}>
          <SelectTrigger className="w-[180px]" data-testid="select-sync-filter">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="synced">Synced</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
            <SelectItem value="not_synced">Not Synced</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
      ) : !data?.contacts?.length ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No contacts found
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left py-3 px-4 font-medium">Name</th>
                    <th className="text-left py-3 px-4 font-medium">Email</th>
                    <th className="text-left py-3 px-4 font-medium">Phone</th>
                    <th className="text-left py-3 px-4 font-medium">Sync Status</th>
                    <th className="text-left py-3 px-4 font-medium">Last Synced</th>
                    <th className="text-right py-3 px-4 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.contacts.map((c: any) => (
                    <tr key={c._id} className="border-b last:border-0 hover:bg-muted/30" data-testid={`row-crm-contact-${c._id}`}>
                      <td className="py-3 px-4 font-medium">{c.displayName || "—"}</td>
                      <td className="py-3 px-4 text-muted-foreground">{c.email || "—"}</td>
                      <td className="py-3 px-4 text-muted-foreground">{c.phone || "—"}</td>
                      <td className="py-3 px-4"><SyncStatusBadge status={c.crmSyncStatus || "not_synced"} /></td>
                      <td className="py-3 px-4 text-muted-foreground text-xs">
                        {c.crmLastSyncedAt ? new Date(c.crmLastSyncedAt).toLocaleString() : "Never"}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => pushMutation.mutate(c._id)}
                          disabled={pushMutation.isPending}
                          data-testid={`button-push-contact-${c._id}`}
                        >
                          <ArrowUpRight className="w-3.5 h-3.5 mr-1" /> Push
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {data && data.pages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {data.page} of {data.pages} ({data.total} contacts)
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)} data-testid="button-crm-prev">
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm" disabled={page >= data.pages} onClick={() => setPage(p => p + 1)} data-testid="button-crm-next">
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function SyncHistoryTab() {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["/api/crm/sync/status", page],
    queryFn: async () => {
      const res = await fetch(`/api/crm/sync/status?page=${page}&limit=50`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    }
  });

  return (
    <div className="space-y-4">
      {data?.stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="py-4 text-center">
              <p className="text-2xl font-bold text-emerald-600" data-testid="text-synced-count">{data.stats.synced}</p>
              <p className="text-xs text-muted-foreground">Synced</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-4 text-center">
              <p className="text-2xl font-bold text-amber-600" data-testid="text-pending-count">{data.stats.pending}</p>
              <p className="text-xs text-muted-foreground">Pending</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-4 text-center">
              <p className="text-2xl font-bold text-red-600" data-testid="text-failed-count">{data.stats.failed}</p>
              <p className="text-xs text-muted-foreground">Failed</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-4 text-center">
              <p className="text-2xl font-bold text-gray-600" data-testid="text-not-synced-count">{data.stats.notSynced}</p>
              <p className="text-xs text-muted-foreground">Not Synced</p>
            </CardContent>
          </Card>
        </div>
      )}

      {data?.lastSyncAt && (
        <p className="text-sm text-muted-foreground" data-testid="text-last-sync">
          Last sync: {new Date(data.lastSyncAt).toLocaleString()}
        </p>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
      ) : !data?.logs?.length ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No sync activity yet. Push contacts or configure inbound sync to get started.
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left py-3 px-4 font-medium">Direction</th>
                    <th className="text-left py-3 px-4 font-medium">Contact</th>
                    <th className="text-left py-3 px-4 font-medium">Action</th>
                    <th className="text-left py-3 px-4 font-medium">Status</th>
                    <th className="text-left py-3 px-4 font-medium">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {data.logs.map((log: any, i: number) => (
                    <tr key={log._id || i} className="border-b last:border-0 hover:bg-muted/30" data-testid={`row-sync-log-${i}`}>
                      <td className="py-3 px-4">
                        {log.direction === "push" ? (
                          <span className="inline-flex items-center gap-1 text-blue-600"><ArrowUpRight className="w-3.5 h-3.5" /> Push</span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-purple-600"><ArrowDownLeft className="w-3.5 h-3.5" /> Pull</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium">{log.contactName || "—"}</div>
                        <div className="text-xs text-muted-foreground">{log.contactEmail || ""}</div>
                      </td>
                      <td className="py-3 px-4 capitalize">{log.action || "—"}</td>
                      <td className="py-3 px-4"><SyncStatusBadge status={log.status} /></td>
                      <td className="py-3 px-4 text-muted-foreground text-xs">
                        {log.createdAt ? new Date(log.createdAt).toLocaleString() : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {data && data.pages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">Page {data.page} of {data.pages}</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm" disabled={page >= data.pages} onClick={() => setPage(p => p + 1)}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CrmIntegrationPage() {
  const [activeTab, setActiveTab] = useState<"config" | "contacts" | "history">("config");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const bulkSyncMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/crm/sync/bulk");
    },
    onSuccess: async (res) => {
      const data = await res.json();
      queryClient.invalidateQueries({ queryKey: ["/api/crm/contacts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/crm/sync/status"] });
      toast({ title: "Bulk sync complete", description: `Pushed: ${data.pushed}, Pulled: ${data.pulled}` });
    },
    onError: (err: any) => {
      toast({ title: "Sync failed", description: err.message, variant: "destructive" });
    }
  });

  const tabs = [
    { id: "config" as const, label: "Configuration", icon: "⚙️" },
    { id: "contacts" as const, label: "Contacts", icon: "👥" },
    { id: "history" as const, label: "Sync History", icon: "📊" },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Building2 className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold font-display" data-testid="text-crm-title">CRM Integration</h1>
              <p className="text-muted-foreground text-sm">Connect with CRMAether-One for seamless contact management</p>
            </div>
          </div>
          <Button
            onClick={() => bulkSyncMutation.mutate()}
            disabled={bulkSyncMutation.isPending}
            data-testid="button-bulk-sync"
          >
            {bulkSyncMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <RefreshCw className="w-4 h-4 mr-2" />}
            Sync Now
          </Button>
        </div>

        <div className="flex gap-1 bg-muted/50 p-1 rounded-lg w-fit">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-4 py-2 rounded-md text-sm font-medium transition-colors",
                activeTab === tab.id
                  ? "bg-background shadow-sm text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
              data-testid={`tab-crm-${tab.id}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "config" && <ConfigTab />}
        {activeTab === "contacts" && <ContactsTab />}
        {activeTab === "history" && <SyncHistoryTab />}
      </div>
    </AppLayout>
  );
}
