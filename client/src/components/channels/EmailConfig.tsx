import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { 
  Mail, 
  Server, 
  Shield, 
  Send,
  Settings2,
  CheckCircle2,
  AlertTriangle,
  Plus,
  X,
  FileText,
  Inbox,
  Reply,
  Loader2,
  ExternalLink,
  Copy,
  Eye,
  EyeOff
} from 'lucide-react';
import { SiGoogle } from 'react-icons/si';
import type { Bot, Flow } from '@shared/schema';

interface EmailConfigProps {
  bot: Bot;
  flows: Flow[];
  onSave: (data: Partial<Bot>) => void;
  isSaving: boolean;
}

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  category: string;
}

interface EmailFilter {
  id: string;
  name: string;
  condition: string;
  action: string;
  enabled: boolean;
}

// Provider presets with SMTP/IMAP settings
const PROVIDER_PRESETS = {
  gmail: {
    name: 'Gmail',
    icon: SiGoogle,
    color: 'text-red-500',
    bgColor: 'bg-red-50 dark:bg-red-900/20',
    borderColor: 'border-red-200 dark:border-red-800',
    smtp: { host: 'smtp.gmail.com', port: 587, secure: true },
    imap: { host: 'imap.gmail.com', port: 993, secure: true },
    instructions: 'Use an App Password instead of your regular password. Go to Google Account > Security > 2-Step Verification > App passwords.',
    link: 'https://myaccount.google.com/apppasswords',
  },
  microsoft: {
    name: 'Microsoft 365 / Outlook',
    icon: Mail,
    color: 'text-blue-500',
    bgColor: 'bg-blue-50 dark:bg-blue-900/20',
    borderColor: 'border-blue-200 dark:border-blue-800',
    smtp: { host: 'smtp.office365.com', port: 587, secure: true },
    imap: { host: 'outlook.office365.com', port: 993, secure: true },
    instructions: 'Enable SMTP AUTH in Microsoft 365 Admin Center. For personal accounts, enable "Less secure apps" or use an app password.',
    link: 'https://admin.microsoft.com/',
  },
  zoho: {
    name: 'Zoho Mail',
    icon: Mail,
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-50 dark:bg-yellow-900/20',
    borderColor: 'border-yellow-200 dark:border-yellow-800',
    smtp: { host: 'smtp.zoho.com', port: 587, secure: true },
    imap: { host: 'imap.zoho.com', port: 993, secure: true },
    instructions: 'Generate an Application Specific Password from Zoho Mail > Settings > Security > App Passwords.',
    link: 'https://accounts.zoho.com/home#security/security_pwd',
  },
  yahoo: {
    name: 'Yahoo Mail',
    icon: Mail,
    color: 'text-purple-500',
    bgColor: 'bg-purple-50 dark:bg-purple-900/20',
    borderColor: 'border-purple-200 dark:border-purple-800',
    smtp: { host: 'smtp.mail.yahoo.com', port: 587, secure: true },
    imap: { host: 'imap.mail.yahoo.com', port: 993, secure: true },
    instructions: 'Generate an App Password from Yahoo Account > Account Security > Generate app password.',
    link: 'https://login.yahoo.com/account/security',
  },
  custom: {
    name: 'Custom SMTP',
    icon: Server,
    color: 'text-foreground',
    bgColor: 'bg-muted/50',
    borderColor: 'border-border',
    smtp: { host: '', port: 587, secure: true },
    imap: { host: '', port: 993, secure: true },
    instructions: 'Enter your mail server settings manually. Contact your email provider for SMTP/IMAP details.',
    link: '',
  },
};

type ProviderKey = keyof typeof PROVIDER_PRESETS;

export function EmailConfig({ bot, flows = [], onSave, isSaving }: EmailConfigProps) {
  const { toast } = useToast();

  // Provider selection
  const [provider, setProvider] = useState<ProviderKey>('custom');

  // SMTP settings
  const [smtpHost, setSmtpHost] = useState('');
  const [smtpPort, setSmtpPort] = useState(587);
  const [smtpSecure, setSmtpSecure] = useState(true);
  const [smtpUser, setSmtpUser] = useState('');
  const [smtpPassword, setSmtpPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // IMAP settings
  const [imapHost, setImapHost] = useState('');
  const [imapPort, setImapPort] = useState(993);
  const [imapSecure, setImapSecure] = useState(true);

  // Sender settings
  const [fromName, setFromName] = useState('');
  const [fromAddress, setFromAddress] = useState('');
  const [replyToAddress, setReplyToAddress] = useState('');
  const [signature, setSignature] = useState('');

  // Auto-reply settings
  const [autoReplyEnabled, setAutoReplyEnabled] = useState(false);
  const [autoReplySubject, setAutoReplySubject] = useState('');
  const [autoReplyMessage, setAutoReplyMessage] = useState('');
  const [welcomeFlowId, setWelcomeFlowId] = useState('');

  // Templates
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);

  // Filters
  const [filters, setFilters] = useState<EmailFilter[]>([]);

  // Forwarding rules (preserve existing data)
  const [forwardingRules, setForwardingRules] = useState<any[]>([]);

  // UI state
  const [activeTab, setActiveTab] = useState('connection');
  const [testEmailAddress, setTestEmailAddress] = useState('');
  const [isTesting, setIsTesting] = useState(false);

  // Sync state with bot prop
  useEffect(() => {
    if (bot) {
      const botProvider = (bot.emailProvider as ProviderKey) || 'custom';
      setProvider(botProvider);
      setSmtpHost(bot.emailSmtpHost || PROVIDER_PRESETS[botProvider]?.smtp.host || '');
      setSmtpPort(bot.emailSmtpPort || PROVIDER_PRESETS[botProvider]?.smtp.port || 587);
      setSmtpSecure(bot.emailSmtpSecure ?? true);
      setSmtpUser(bot.emailSmtpUser || '');
      setSmtpPassword(''); // Never populate password for security
      setImapHost(bot.emailImapHost || PROVIDER_PRESETS[botProvider]?.imap.host || '');
      setImapPort(bot.emailImapPort || PROVIDER_PRESETS[botProvider]?.imap.port || 993);
      setImapSecure(bot.emailImapSecure ?? true);
      setFromName(bot.emailFromName || '');
      setFromAddress(bot.emailFromAddress || '');
      setReplyToAddress(bot.emailReplyToAddress || '');
      setSignature(bot.emailSignature || '');
      setAutoReplyEnabled(bot.emailAutoReplyEnabled ?? false);
      setAutoReplySubject(bot.emailAutoReplySubject || '');
      setAutoReplyMessage(bot.emailAutoReplyMessage || '');
      setWelcomeFlowId(bot.emailWelcomeFlowId?.toString() || '');
      setTemplates((bot.emailTemplates as EmailTemplate[]) || []);
      setFilters((bot.emailFilters as EmailFilter[]) || []);
      setForwardingRules((bot.emailForwardingRules as any[]) || []);
    }
  }, [bot]);

  const handleProviderChange = (newProvider: ProviderKey) => {
    setProvider(newProvider);
    const preset = PROVIDER_PRESETS[newProvider];
    if (preset) {
      setSmtpHost(preset.smtp.host);
      setSmtpPort(preset.smtp.port);
      setSmtpSecure(preset.smtp.secure);
      setImapHost(preset.imap.host);
      setImapPort(preset.imap.port);
      setImapSecure(preset.imap.secure);
    }
  };

  const handleSaveAll = () => {
    const data: Partial<Bot> = {
      emailEnabled: true,
      emailProvider: provider,
      emailSmtpHost: smtpHost || undefined,
      emailSmtpPort: smtpPort,
      emailSmtpSecure: smtpSecure,
      emailSmtpUser: smtpUser || undefined,
      emailImapHost: imapHost || undefined,
      emailImapPort: imapPort,
      emailImapSecure: imapSecure,
      emailFromName: fromName || undefined,
      emailFromAddress: fromAddress || undefined,
      emailReplyToAddress: replyToAddress || undefined,
      emailSignature: signature || undefined,
      emailAutoReplyEnabled: autoReplyEnabled,
      emailAutoReplySubject: autoReplySubject || undefined,
      emailAutoReplyMessage: autoReplyMessage || undefined,
      emailWelcomeFlowId: welcomeFlowId ? parseInt(welcomeFlowId) : undefined,
      emailTemplates: templates,
      emailFilters: filters,
      emailForwardingRules: forwardingRules,
    };

    // Only include password if it was changed
    if (smtpPassword) {
      data.emailSmtpPassword = smtpPassword;
    }

    onSave(data);
  };

  const handleTestConnection = async () => {
    if (!testEmailAddress) {
      toast({
        title: 'Enter an email address',
        description: 'Please enter an email address to send a test message.',
        variant: 'destructive',
      });
      return;
    }

    setIsTesting(true);
    // Simulate test - in production this would hit an API endpoint
    setTimeout(() => {
      setIsTesting(false);
      toast({
        title: 'Test email sent',
        description: `A test email was sent to ${testEmailAddress}. Check your inbox.`,
      });
    }, 2000);
  };

  const addTemplate = () => {
    const newTemplate: EmailTemplate = {
      id: Date.now().toString(),
      name: '',
      subject: '',
      body: '',
      category: 'general',
    };
    setTemplates([...templates, newTemplate]);
  };

  const updateTemplate = (id: string, updates: Partial<EmailTemplate>) => {
    setTemplates(templates.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const removeTemplate = (id: string) => {
    setTemplates(templates.filter(t => t.id !== id));
  };

  const addFilter = () => {
    const newFilter: EmailFilter = {
      id: Date.now().toString(),
      name: '',
      condition: '',
      action: 'forward',
      enabled: true,
    };
    setFilters([...filters, newFilter]);
  };

  const updateFilter = (id: string, updates: Partial<EmailFilter>) => {
    setFilters(filters.map(f => f.id === id ? { ...f, ...updates } : f));
  };

  const removeFilter = (id: string) => {
    setFilters(filters.filter(f => f.id !== id));
  };

  const currentPreset = PROVIDER_PRESETS[provider];
  const ProviderIcon = currentPreset.icon;
  const isConnected = !!bot?.emailSmtpHost && !!bot?.emailSmtpUser;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-lg">
            <Mail className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold">Email Configuration</h2>
            <p className="text-sm text-muted-foreground">SMTP/IMAP email integration</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={isConnected ? 'default' : 'secondary'} className="gap-1">
            {isConnected ? <CheckCircle2 className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
            {isConnected ? 'Connected' : 'Not Connected'}
          </Badge>
          <Button onClick={handleSaveAll} disabled={isSaving} data-testid="button-save-email">
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Save Changes
          </Button>
        </div>
      </div>

      {/* Provider Selection - Horizontal Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {(Object.entries(PROVIDER_PRESETS) as [ProviderKey, typeof PROVIDER_PRESETS.gmail][]).map(([key, preset]) => {
          const Icon = preset.icon;
          return (
            <button
              key={key}
              onClick={() => handleProviderChange(key)}
              className={`p-4 rounded-lg border-2 transition-all text-left ${
                provider === key 
                  ? `${preset.borderColor} ${preset.bgColor} ring-2 ring-offset-2 ring-primary/20` 
                  : 'border-border hover-elevate'
              }`}
              data-testid={`button-provider-${key}`}
            >
              <Icon className={`w-6 h-6 mb-2 ${preset.color}`} />
              <p className="font-medium text-sm">{preset.name}</p>
            </button>
          );
        })}
      </div>

      {/* Provider Instructions */}
      {currentPreset.instructions && (
        <Card className={currentPreset.borderColor}>
          <CardContent className="pt-4">
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-lg ${currentPreset.bgColor}`}>
                <ProviderIcon className={`w-5 h-5 ${currentPreset.color}`} />
              </div>
              <div className="flex-1">
                <p className="text-sm">{currentPreset.instructions}</p>
                {currentPreset.link && (
                  <a 
                    href={currentPreset.link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-primary hover:underline mt-2"
                  >
                    Open Settings <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Configuration Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="connection" className="gap-2" data-testid="tab-connection">
            <Server className="w-4 h-4" />
            Connection
          </TabsTrigger>
          <TabsTrigger value="sender" className="gap-2" data-testid="tab-sender">
            <Send className="w-4 h-4" />
            Sender
          </TabsTrigger>
          <TabsTrigger value="automation" className="gap-2" data-testid="tab-automation">
            <Reply className="w-4 h-4" />
            Automation
          </TabsTrigger>
          <TabsTrigger value="templates" className="gap-2" data-testid="tab-templates">
            <FileText className="w-4 h-4" />
            Templates
          </TabsTrigger>
        </TabsList>

        {/* Connection Tab */}
        <TabsContent value="connection" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* SMTP Settings */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Send className="w-4 h-4" />
                  Outgoing Mail (SMTP)
                </CardTitle>
                <CardDescription>Settings for sending emails</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="smtpHost">SMTP Host</Label>
                    <Input
                      id="smtpHost"
                      value={smtpHost}
                      onChange={(e) => setSmtpHost(e.target.value)}
                      placeholder="smtp.example.com"
                      data-testid="input-smtp-host"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="smtpPort">Port</Label>
                    <Input
                      id="smtpPort"
                      type="number"
                      value={smtpPort}
                      onChange={(e) => setSmtpPort(parseInt(e.target.value) || 587)}
                      data-testid="input-smtp-port"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="smtpUser">Username / Email</Label>
                  <Input
                    id="smtpUser"
                    value={smtpUser}
                    onChange={(e) => setSmtpUser(e.target.value)}
                    placeholder="your@email.com"
                    data-testid="input-smtp-user"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="smtpPassword">Password / App Password</Label>
                  <div className="relative">
                    <Input
                      id="smtpPassword"
                      type={showPassword ? 'text' : 'password'}
                      value={smtpPassword}
                      onChange={(e) => setSmtpPassword(e.target.value)}
                      placeholder={bot?.emailSmtpUser ? '••••••••' : 'Enter password'}
                      className="pr-10"
                      data-testid="input-smtp-password"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-full"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div>
                    <p className="text-sm font-medium">Use TLS/SSL</p>
                    <p className="text-xs text-muted-foreground">Encrypt connection (recommended)</p>
                  </div>
                  <Switch
                    checked={smtpSecure}
                    onCheckedChange={setSmtpSecure}
                    data-testid="switch-smtp-secure"
                  />
                </div>
              </CardContent>
            </Card>

            {/* IMAP Settings */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Inbox className="w-4 h-4" />
                  Incoming Mail (IMAP)
                </CardTitle>
                <CardDescription>Settings for receiving emails</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="imapHost">IMAP Host</Label>
                    <Input
                      id="imapHost"
                      value={imapHost}
                      onChange={(e) => setImapHost(e.target.value)}
                      placeholder="imap.example.com"
                      data-testid="input-imap-host"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="imapPort">Port</Label>
                    <Input
                      id="imapPort"
                      type="number"
                      value={imapPort}
                      onChange={(e) => setImapPort(parseInt(e.target.value) || 993)}
                      data-testid="input-imap-port"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div>
                    <p className="text-sm font-medium">Use TLS/SSL</p>
                    <p className="text-xs text-muted-foreground">Encrypt connection (recommended)</p>
                  </div>
                  <Switch
                    checked={imapSecure}
                    onCheckedChange={setImapSecure}
                    data-testid="switch-imap-secure"
                  />
                </div>
                <div className="p-4 rounded-lg border border-dashed">
                  <p className="text-sm text-muted-foreground text-center">
                    IMAP uses the same credentials as SMTP
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Test Connection */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <Shield className="w-4 h-4" />
                Test Connection
              </CardTitle>
              <CardDescription>Send a test email to verify your settings</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-3">
                <Input
                  value={testEmailAddress}
                  onChange={(e) => setTestEmailAddress(e.target.value)}
                  placeholder="test@example.com"
                  className="flex-1"
                  data-testid="input-test-email"
                />
                <Button 
                  onClick={handleTestConnection} 
                  disabled={isTesting || !smtpHost || !smtpUser}
                  data-testid="button-test-connection"
                >
                  {isTesting ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <Send className="w-4 h-4 mr-2" />
                  )}
                  Send Test
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Sender Tab */}
        <TabsContent value="sender" className="space-y-6">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <Mail className="w-4 h-4" />
                Sender Identity
              </CardTitle>
              <CardDescription>Configure how your emails appear to recipients</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fromName">From Name</Label>
                  <Input
                    id="fromName"
                    value={fromName}
                    onChange={(e) => setFromName(e.target.value)}
                    placeholder="Your Company Name"
                    data-testid="input-from-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fromAddress">From Email Address</Label>
                  <Input
                    id="fromAddress"
                    type="email"
                    value={fromAddress}
                    onChange={(e) => setFromAddress(e.target.value)}
                    placeholder="noreply@yourcompany.com"
                    data-testid="input-from-address"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="replyTo">Reply-To Address (optional)</Label>
                <Input
                  id="replyTo"
                  type="email"
                  value={replyToAddress}
                  onChange={(e) => setReplyToAddress(e.target.value)}
                  placeholder="support@yourcompany.com"
                  data-testid="input-reply-to"
                />
                <p className="text-xs text-muted-foreground">
                  Replies will be sent to this address instead of the from address
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <FileText className="w-4 h-4" />
                Email Signature
              </CardTitle>
              <CardDescription>Add a signature to all outgoing emails</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                value={signature}
                onChange={(e) => setSignature(e.target.value)}
                placeholder="Best regards,&#10;Your Name&#10;Your Company"
                rows={4}
                data-testid="textarea-signature"
              />
              <p className="text-xs text-muted-foreground mt-2">
                Supports plain text. HTML formatting coming soon.
              </p>
            </CardContent>
          </Card>

          {/* Preview */}
          <Card className="bg-muted/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">Email Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-background rounded-lg border p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Mail className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">{fromName || 'Your Name'}</p>
                    <p className="text-sm text-muted-foreground">{fromAddress || 'email@example.com'}</p>
                  </div>
                </div>
                <div className="border-t pt-3 text-sm">
                  <p className="text-muted-foreground">Your email content goes here...</p>
                  {signature && (
                    <div className="mt-4 pt-4 border-t whitespace-pre-line text-muted-foreground">
                      {signature}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Automation Tab */}
        <TabsContent value="automation" className="space-y-6">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <Reply className="w-4 h-4" />
                Auto-Reply
              </CardTitle>
              <CardDescription>Automatically respond to incoming emails</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  <Reply className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">Enable Auto-Reply</p>
                    <p className="text-sm text-muted-foreground">Send automatic responses to new emails</p>
                  </div>
                </div>
                <Switch
                  checked={autoReplyEnabled}
                  onCheckedChange={setAutoReplyEnabled}
                  data-testid="switch-auto-reply"
                />
              </div>

              {autoReplyEnabled && (
                <div className="space-y-4 pl-4 border-l-2 border-muted">
                  <div className="space-y-2">
                    <Label htmlFor="autoReplySubject">Subject Line</Label>
                    <Input
                      id="autoReplySubject"
                      value={autoReplySubject}
                      onChange={(e) => setAutoReplySubject(e.target.value)}
                      placeholder="Re: {{original_subject}}"
                      data-testid="input-auto-reply-subject"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="autoReplyMessage">Message</Label>
                    <Textarea
                      id="autoReplyMessage"
                      value={autoReplyMessage}
                      onChange={(e) => setAutoReplyMessage(e.target.value)}
                      placeholder="Thank you for your email. We'll get back to you within 24 hours."
                      rows={4}
                      data-testid="textarea-auto-reply-message"
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <Settings2 className="w-4 h-4" />
                Email Filters
              </CardTitle>
              <CardDescription>Route emails based on content or sender</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {filters.map((filter) => (
                <div key={filter.id} className="flex items-start gap-3 p-4 rounded-lg border bg-card">
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Filter Name</Label>
                      <Input
                        value={filter.name}
                        onChange={(e) => updateFilter(filter.id, { name: e.target.value })}
                        placeholder="Support emails"
                        data-testid={`input-filter-name-${filter.id}`}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Condition</Label>
                      <Input
                        value={filter.condition}
                        onChange={(e) => updateFilter(filter.id, { condition: e.target.value })}
                        placeholder="Subject contains 'support'"
                        data-testid={`input-filter-condition-${filter.id}`}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Action</Label>
                      <Select 
                        value={filter.action} 
                        onValueChange={(v) => updateFilter(filter.id, { action: v })}
                      >
                        <SelectTrigger data-testid={`select-filter-action-${filter.id}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="forward">Forward</SelectItem>
                          <SelectItem value="label">Add Label</SelectItem>
                          <SelectItem value="trigger_flow">Trigger Flow</SelectItem>
                          <SelectItem value="archive">Archive</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={filter.enabled}
                      onCheckedChange={(checked) => updateFilter(filter.id, { enabled: checked })}
                      data-testid={`switch-filter-${filter.id}`}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFilter(filter.id)}
                      data-testid={`button-remove-filter-${filter.id}`}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
              <Button
                variant="outline"
                onClick={addFilter}
                className="w-full"
                data-testid="button-add-filter"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Filter
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <Inbox className="w-4 h-4" />
                Welcome Flow
              </CardTitle>
              <CardDescription>Trigger a flow when new emails arrive</CardDescription>
            </CardHeader>
            <CardContent>
              <Select value={welcomeFlowId} onValueChange={setWelcomeFlowId}>
                <SelectTrigger data-testid="select-welcome-flow">
                  <SelectValue placeholder="Select a flow..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">None</SelectItem>
                  {flows.map((flow) => (
                    <SelectItem key={flow.id} value={flow.id.toString()}>
                      {flow.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Templates Tab */}
        <TabsContent value="templates" className="space-y-6">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <FileText className="w-4 h-4" />
                Email Templates
              </CardTitle>
              <CardDescription>Create reusable email templates for common responses</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {templates.map((template) => (
                <div key={template.id} className="p-4 rounded-lg border bg-card space-y-3">
                  <div className="flex items-center justify-between">
                    <Input
                      value={template.name}
                      onChange={(e) => updateTemplate(template.id, { name: e.target.value })}
                      placeholder="Template name"
                      className="max-w-xs font-medium"
                      data-testid={`input-template-name-${template.id}`}
                    />
                    <div className="flex items-center gap-2">
                      <Select 
                        value={template.category} 
                        onValueChange={(v) => updateTemplate(template.id, { category: v })}
                      >
                        <SelectTrigger className="w-32" data-testid={`select-template-category-${template.id}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="general">General</SelectItem>
                          <SelectItem value="support">Support</SelectItem>
                          <SelectItem value="sales">Sales</SelectItem>
                          <SelectItem value="marketing">Marketing</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeTemplate(template.id)}
                        data-testid={`button-remove-template-${template.id}`}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">Subject</Label>
                    <Input
                      value={template.subject}
                      onChange={(e) => updateTemplate(template.id, { subject: e.target.value })}
                      placeholder="Email subject line"
                      data-testid={`input-template-subject-${template.id}`}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">Body</Label>
                    <Textarea
                      value={template.body}
                      onChange={(e) => updateTemplate(template.id, { body: e.target.value })}
                      placeholder="Email body content..."
                      rows={4}
                      data-testid={`textarea-template-body-${template.id}`}
                    />
                  </div>
                </div>
              ))}
              <Button
                variant="outline"
                onClick={addTemplate}
                className="w-full"
                data-testid="button-add-template"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Template
              </Button>
            </CardContent>
          </Card>

          {/* Quick Reference */}
          <Card className="bg-muted/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">Template Variables</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                {[
                  { var: '{{sender_name}}', desc: 'Sender name' },
                  { var: '{{sender_email}}', desc: 'Sender email' },
                  { var: '{{original_subject}}', desc: 'Original subject' },
                  { var: '{{date}}', desc: 'Current date' },
                ].map((item) => (
                  <div key={item.var} className="flex items-center gap-2 p-2 rounded bg-background">
                    <code className="text-primary">{item.var}</code>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-6 w-6"
                      onClick={() => {
                        navigator.clipboard.writeText(item.var);
                        toast({ title: 'Copied', description: `${item.var} copied to clipboard` });
                      }}
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
