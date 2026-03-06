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
import { Loader2, Building2, RefreshCw, ArrowUpRight, ArrowDownLeft, CheckCircle2, XCircle, AlertCircle, Clock, Copy, Search, ChevronLeft, ChevronRight, ArrowLeft, ExternalLink, Star } from "lucide-react";
import { SiHubspot, SiSalesforce, SiZoho, SiOracle } from "react-icons/si";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";

interface CrmProvider {
  id: string;
  name: string;
  description: string;
  icon: any;
  iconColor: string;
  bgColor: string;
  available: boolean;
  recommended?: boolean;
  customIcon?: boolean;
  steps: string[];
}

const CRM_PROVIDERS: CrmProvider[] = [
  {
    id: "aether-one",
    name: "Aether One",
    description: "Native integration with CRMAether-One for seamless bidirectional contact syncing with deduplication.",
    icon: () => (
      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">A1</div>
    ),
    iconColor: "text-indigo-600",
    bgColor: "bg-indigo-50 dark:bg-indigo-950/30",
    available: true,
    recommended: true,
    customIcon: true,
    steps: [
      "Enter your CRMAether-One app URL",
      "Paste the outbound API key from CRMAether-One",
      "Copy the inbound API key and add it to CRMAether-One",
      "Choose sync direction (bidirectional, push-only, or pull-only)",
      "Enable sync and click 'Sync Now' to start"
    ]
  },
  {
    id: "hubspot",
    name: "HubSpot",
    description: "Connect with HubSpot CRM to sync contacts, deals, and company data. Popular for inbound marketing.",
    icon: SiHubspot,
    iconColor: "text-[#ff7a59]",
    bgColor: "bg-orange-50 dark:bg-orange-950/30",
    available: false,
    steps: [
      "Create a private app in your HubSpot account (Settings → Integrations → Private Apps)",
      "Select scopes: crm.objects.contacts.read, crm.objects.contacts.write",
      "Copy the access token and paste it here",
      "Choose sync direction and field mapping",
      "Test connection and enable automatic sync"
    ]
  },
  {
    id: "salesforce",
    name: "Salesforce",
    description: "Enterprise-grade integration with Salesforce CRM. Sync leads, contacts, and accounts.",
    icon: SiSalesforce,
    iconColor: "text-[#00a1e0]",
    bgColor: "bg-blue-50 dark:bg-blue-950/30",
    available: false,
    steps: [
      "Create a Connected App in Salesforce Setup (Apps → App Manager → New Connected App)",
      "Enable OAuth settings with 'Full access' or 'api' scope",
      "Copy Consumer Key and Consumer Secret",
      "Authenticate via OAuth 2.0 flow",
      "Map Salesforce fields to Chatter-Box contact fields",
      "Configure sync frequency and conflict resolution"
    ]
  },
  {
    id: "zoho",
    name: "Zoho CRM",
    description: "Integrate with Zoho CRM to manage leads, contacts, and deals. Part of the Zoho ecosystem.",
    icon: SiZoho,
    iconColor: "text-[#e42527]",
    bgColor: "bg-red-50 dark:bg-red-950/30",
    available: false,
    steps: [
      "Register a Server-based Client in Zoho API Console (api-console.zoho.com)",
      "Set redirect URI and select scope: ZohoCRM.modules.contacts.ALL",
      "Generate and paste Client ID and Client Secret",
      "Complete OAuth consent flow to get refresh token",
      "Map Zoho fields and configure sync rules"
    ]
  },
  {
    id: "gohighlevel",
    name: "GoHighLevel",
    description: "All-in-one marketing and CRM platform. Sync contacts and automate follow-ups.",
    icon: () => (
      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center text-white font-bold text-xs">GHL</div>
    ),
    iconColor: "text-blue-700",
    bgColor: "bg-blue-50 dark:bg-blue-950/30",
    available: false,
    customIcon: true,
    steps: [
      "Go to Settings → Integrations → API Keys in GoHighLevel",
      "Create a new API key with contact read/write permissions",
      "Copy the API key and paste it here",
      "Enter your GoHighLevel location ID",
      "Map contact fields and enable sync"
    ]
  },
  {
    id: "oracle",
    name: "Oracle CX",
    description: "Enterprise CRM suite from Oracle. Sync contacts and accounts for large-scale operations.",
    icon: SiOracle,
    iconColor: "text-[#f80000]",
    bgColor: "bg-red-50 dark:bg-red-950/30",
    available: false,
    steps: [
      "Register an application in Oracle Cloud Identity Console",
      "Enable REST API access for CX Sales contacts",
      "Generate Client Credentials (OAuth 2.0)",
      "Enter the Oracle REST API base URL for your environment",
      "Map Oracle CX fields to Chatter-Box contact fields",
      "Test connection and configure sync frequency"
    ]
  },
  {
    id: "pipedrive",
    name: "Pipedrive",
    description: "Sales-focused CRM built for small teams. Manage deals, contacts, and activities.",
    icon: () => (
      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white font-bold text-xs">PD</div>
    ),
    iconColor: "text-emerald-600",
    bgColor: "bg-emerald-50 dark:bg-emerald-950/30",
    available: false,
    customIcon: true,
    steps: [
      "Go to Personal preferences → API in Pipedrive",
      "Copy your personal API token",
      "Paste the API token here",
      "Select which Pipedrive fields to sync",
      "Choose sync direction and enable"
    ]
  },
  {
    id: "freshsales",
    name: "Freshsales",
    description: "AI-powered CRM by Freshworks. Manage contacts, leads, and deals with built-in AI scoring.",
    icon: () => (
      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold text-xs">FS</div>
    ),
    iconColor: "text-blue-500",
    bgColor: "bg-blue-50 dark:bg-blue-950/30",
    available: false,
    customIcon: true,
    steps: [
      "Go to Settings → API Settings in Freshsales",
      "Generate an API key",
      "Paste the API key and your Freshsales domain",
      "Configure field mapping for contacts",
      "Enable sync and set sync frequency"
    ]
  },
];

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

function ProviderSelectionGrid({ onSelect }: { onSelect: (id: string) => void }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold mb-1">Choose a CRM Provider</h2>
        <p className="text-sm text-muted-foreground">Select the CRM platform you want to integrate with Chatter-Box.ai</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {CRM_PROVIDERS.map((provider) => {
          const Icon = provider.icon;
          return (
            <Card
              key={provider.id}
              className={cn(
                "relative cursor-pointer transition-all hover:shadow-md hover:border-primary/50",
                !provider.available && "opacity-75"
              )}
              onClick={() => onSelect(provider.id)}
              data-testid={`card-crm-provider-${provider.id}`}
            >
              {provider.recommended && (
                <div className="absolute -top-2 -right-2 z-10">
                  <Badge className="bg-primary text-primary-foreground text-[10px] px-2 py-0.5 flex items-center gap-1">
                    <Star className="w-3 h-3 fill-current" /> Recommended
                  </Badge>
                </div>
              )}
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center shrink-0", provider.bgColor)}>
                    {provider.customIcon ? (
                      <Icon />
                    ) : (
                      <Icon className={cn("w-6 h-6", provider.iconColor)} />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-sm">{provider.name}</h3>
                      {!provider.available && (
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0">Coming Soon</Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{provider.description}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function ProviderSetupGuide({ provider }: { provider: CrmProvider }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Integration Steps</CardTitle>
        <CardDescription>Follow these steps to connect {provider.name}</CardDescription>
      </CardHeader>
      <CardContent>
        <ol className="space-y-3">
          {provider.steps.map((step, i) => (
            <li key={i} className="flex gap-3 text-sm">
              <span className="shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">
                {i + 1}
              </span>
              <span className="text-muted-foreground pt-0.5">{step}</span>
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );
}

function ComingSoonView({ provider, onBack }: { provider: CrmProvider; onBack: () => void }) {
  const Icon = provider.icon;
  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" onClick={onBack} className="gap-1" data-testid="button-back-to-providers">
        <ArrowLeft className="w-4 h-4" /> All CRM Providers
      </Button>

      <div className="flex items-center gap-4">
        <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center", provider.bgColor)}>
          {provider.customIcon ? (
            <Icon />
          ) : (
            <Icon className={cn("w-7 h-7", provider.iconColor)} />
          )}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold font-display">{provider.name}</h1>
            <Badge variant="outline">Coming Soon</Badge>
          </div>
          <p className="text-muted-foreground text-sm">{provider.description}</p>
        </div>
      </div>

      <Card className="border-dashed">
        <CardContent className="py-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
            <Clock className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">Integration Under Development</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto mb-6">
            {provider.name} integration is currently being developed. In the meantime, here's how the setup will work once it's available.
          </p>
        </CardContent>
      </Card>

      <ProviderSetupGuide provider={provider} />
    </div>
  );
}

function AetherOneConfigTab() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: config, isLoading } = useQuery<any>({ queryKey: ["/api/crm/config"] });
  const { data: inboundKeyData } = useQuery<any>({ queryKey: ["/api/crm/inbound-key"], enabled: !!config });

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
              placeholder="https://your-crm-app.example.com"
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

      <ProviderSetupGuide provider={CRM_PROVIDERS[0]} />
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

function AetherOneView({ onBack }: { onBack: () => void }) {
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
    { id: "config" as const, label: "Configuration" },
    { id: "contacts" as const, label: "Contacts" },
    { id: "history" as const, label: "Sync History" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={onBack} data-testid="button-back-to-providers">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">A1</div>
          <div>
            <h1 className="text-xl font-bold font-display" data-testid="text-aether-one-title">Aether One</h1>
            <p className="text-muted-foreground text-sm">Native CRM integration with bidirectional sync</p>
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

      {activeTab === "config" && <AetherOneConfigTab />}
      {activeTab === "contacts" && <ContactsTab />}
      {activeTab === "history" && <SyncHistoryTab />}
    </div>
  );
}

export default function CrmIntegrationPage() {
  const [selectedProvider, setSelectedProvider] = useState<string | null>(null);

  const handleSelect = (id: string) => {
    setSelectedProvider(id);
  };

  const handleBack = () => {
    setSelectedProvider(null);
  };

  const selectedProviderData = CRM_PROVIDERS.find(p => p.id === selectedProvider);

  return (
    <AppLayout>
      <div className="space-y-6">
        {!selectedProvider && (
          <>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Building2 className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold font-display" data-testid="text-crm-title">CRM Integration</h1>
                <p className="text-muted-foreground text-sm">Connect your favorite CRM for seamless contact management</p>
              </div>
            </div>
            <ProviderSelectionGrid onSelect={handleSelect} />
          </>
        )}

        {selectedProvider === "aether-one" && (
          <AetherOneView onBack={handleBack} />
        )}

        {selectedProvider && selectedProvider !== "aether-one" && selectedProviderData && (
          <ComingSoonView provider={selectedProviderData} onBack={handleBack} />
        )}
      </div>
    </AppLayout>
  );
}
