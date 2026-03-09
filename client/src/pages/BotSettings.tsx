import { useRoute, Link } from 'wouter';
import { AppLayout } from '@/components/layout/AppLayout';
import { useBot, useUpdateBot } from '@/hooks/use-bots';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Save, ChevronLeft, ChevronRight, Settings, Users, Palette, Puzzle, MessageCircle, Mail, ArrowLeft, Phone, Copy, CheckCircle2, Globe, Zap, Shield, Info, AlertTriangle, ExternalLink, XCircle } from 'lucide-react';
import { SiFacebook, SiWhatsapp, SiInstagram, SiTelegram, SiWechat, SiTiktok } from 'react-icons/si';
import { useToast } from '@/hooks/use-toast';
import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { MessengerConfig } from '@/components/channels/MessengerConfig';
import { WhatsAppConfig } from '@/components/channels/WhatsAppConfig';
import { InstagramConfig } from '@/components/channels/InstagramConfig';
import { WebChatConfig } from '@/components/channels/WebChatConfig';
import { SMSConfig } from '@/components/channels/SMSConfig';
import { EmailConfig } from '@/components/channels/EmailConfig';
import { TelegramConfig } from '@/components/channels/TelegramConfig';
import { WeChatConfig } from '@/components/channels/WeChatConfig';
import { TikTokConfig } from '@/components/channels/TikTokConfig';
import { VoiceConfig } from '@/components/channels/VoiceConfig';
import CustomizationsTab from '@/components/customizations/CustomizationsTab';
import { apiRequest } from '@/lib/queryClient';

interface ChannelDef {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  iconColor: string;
  bgColor: string;
  configured?: boolean;
  webhookPath?: string;
  setupSteps: string[];
  docsUrl?: string;
  credentialFields?: { key: string; label: string; placeholder: string; type?: string }[];
  dependsOn?: string;
}

function CopyButton({ text, label }: { text: string; label?: string }) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast({ title: 'Copied to clipboard' });
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <Button variant="outline" size="sm" onClick={handleCopy} className="gap-1.5 shrink-0" data-testid={`button-copy-${label || 'text'}`}>
      {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
      {copied ? 'Copied' : 'Copy'}
    </Button>
  );
}

function ConnectionTestButton({ botId, channelId }: { botId: string; channelId: string }) {
  const { toast } = useToast();
  const verifyMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest('POST', `/api/bots/${botId}/channels/verify`, { channel: channelId });
      return res.json();
    },
    onSuccess: (data: any) => {
      if (data.success) {
        const d = data.details || {};
        const info = d.botUsername ? `@${d.botUsername}` : d.pageName || d.verifiedName || d.phoneNumber || 'Working';
        toast({ title: 'Connection verified', description: `${info} is connected.` });
      } else {
        const errMsg = data.details?.error || data.error || 'Could not verify.';
        toast({ title: 'Connection failed', description: errMsg, variant: 'destructive' });
      }
    },
    onError: () => {
      toast({ title: 'Verification error', variant: 'destructive' });
    }
  });
  return (
    <Button variant="outline" size="sm" onClick={() => verifyMutation.mutate()} disabled={verifyMutation.isPending} className="gap-1.5" data-testid={`button-verify-${channelId}`}>
      {verifyMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
      Test Connection
    </Button>
  );
}

export default function BotSettings() {
  const [, params] = useRoute('/bot/:id/settings');
  const botId = params?.id || '';

  const { data: bot, isLoading } = useBot(botId);
  const { mutate: updateBot, isPending: isSaving } = useUpdateBot();
  const { toast } = useToast();

  const { data: flows } = useQuery({
    queryKey: ['/api/bots', botId, 'flows'],
    enabled: !!botId,
  });

  const [formData, setFormData] = useState({ name: '', description: '' });
  const [credentialValues, setCredentialValues] = useState<Record<string, string>>({});
  const [selectedChannel, setSelectedChannel] = useState<string | null>(null);

  useEffect(() => {
    if (bot) {
      setFormData({ name: bot.name || '', description: bot.description || '' });
      setCredentialValues({});
    }
  }, [bot]);

  const handleSave = () => {
    updateBot(
      { id: botId, data: { name: formData.name, description: formData.description } },
      {
        onSuccess: () => toast({ title: 'Settings Saved', description: 'Your bot settings have been updated.' }),
        onError: () => toast({ title: 'Error', description: 'Failed to save settings.', variant: 'destructive' }),
      }
    );
  };

  const handleSaveCredentials = () => {
    const nonEmpty: Record<string, string> = {};
    for (const [k, v] of Object.entries(credentialValues)) {
      if (v.trim()) nonEmpty[k] = v.trim();
    }
    if (Object.keys(nonEmpty).length === 0) {
      toast({ title: 'No changes', description: 'Enter at least one credential.', variant: 'destructive' });
      return;
    }
    updateBot(
      { id: botId, data: nonEmpty },
      {
        onSuccess: () => { toast({ title: 'Credentials Saved' }); setCredentialValues({}); },
        onError: () => toast({ title: 'Error', description: 'Failed to save credentials.', variant: 'destructive' }),
      }
    );
  };

  const handleChannelSave = (data: any) => {
    updateBot(
      { id: botId, data },
      {
        onSuccess: () => toast({ title: 'Saved', description: 'Channel settings updated.' }),
        onError: () => toast({ title: 'Error', description: 'Failed to save.', variant: 'destructive' }),
      }
    );
  };

  const channels: ChannelDef[] = [
    {
      id: 'facebook', name: 'Facebook Messenger', description: 'Automate Facebook Page conversations.',
      icon: <SiFacebook className="w-5 h-5" />, iconColor: 'text-blue-600', bgColor: 'bg-blue-50 dark:bg-blue-950/30',
      configured: (bot as any)?.hasMetaIntegration, webhookPath: '/api/webhooks/meta',
      setupSteps: ['Create a Meta Business App', 'Add Messenger product', 'Generate Page Access Token', 'Set Webhook Verify Token', 'Paste both below'],
      docsUrl: 'https://developers.facebook.com/docs/messenger-platform/getting-started',
      credentialFields: [
        { key: 'metaPageToken', label: 'Page Access Token', placeholder: 'EAAxxxxxx...', type: 'password' },
        { key: 'metaVerifyToken', label: 'Webhook Verify Token', placeholder: 'your-verify-token' },
      ],
    },
    {
      id: 'whatsapp', name: 'WhatsApp', description: 'WhatsApp Business API messaging.',
      icon: <SiWhatsapp className="w-5 h-5" />, iconColor: 'text-green-500', bgColor: 'bg-green-50 dark:bg-green-950/30',
      configured: !!(bot as any)?.whatsappPhoneNumberId, webhookPath: '/api/webhooks/whatsapp',
      setupSteps: ['Create Meta Business App', 'Add WhatsApp product', 'Get Phone Number ID and Business Account ID', 'Generate Access Token', 'Enter below'],
      docsUrl: 'https://developers.facebook.com/docs/whatsapp/cloud-api/get-started',
      credentialFields: [
        { key: 'whatsappPhoneNumberId', label: 'Phone Number ID', placeholder: '1234567890...' },
        { key: 'whatsappBusinessAccountId', label: 'Business Account ID', placeholder: 'Your WABA ID' },
        { key: 'whatsappAccessToken', label: 'Access Token', placeholder: 'EAAxxxxxx...', type: 'password' },
      ],
    },
    {
      id: 'instagram', name: 'Instagram', description: 'DMs, story mentions, comment automation.',
      icon: <SiInstagram className="w-5 h-5" />, iconColor: 'text-pink-500', bgColor: 'bg-pink-50 dark:bg-pink-950/30',
      configured: (bot as any)?.hasMetaIntegration, dependsOn: 'Facebook Messenger',
      setupSteps: ['Connect Facebook Messenger first', 'Link Instagram Professional to Facebook Page', 'Add Instagram permissions in Meta app'],
      docsUrl: 'https://developers.facebook.com/docs/instagram-api/getting-started',
    },
    {
      id: 'telegram', name: 'Telegram', description: 'Bots with commands and inline keyboards.',
      icon: <SiTelegram className="w-5 h-5" />, iconColor: 'text-sky-500', bgColor: 'bg-sky-50 dark:bg-sky-950/30',
      configured: !!(bot as any)?.telegramEnabled,
      setupSteps: ['Search @BotFather on Telegram', 'Send /newbot', 'Copy the API token', 'Paste below'],
      docsUrl: 'https://core.telegram.org/bots#how-do-i-create-a-bot',
      credentialFields: [{ key: 'telegramBotToken', label: 'Bot Token', placeholder: '123456:ABC-DEF...', type: 'password' }],
    },
    {
      id: 'webchat', name: 'Web Chat', description: 'Embeddable chat widget for any website.',
      icon: <MessageCircle className="w-5 h-5" />, iconColor: 'text-indigo-500', bgColor: 'bg-indigo-50 dark:bg-indigo-950/30',
      configured: !!(bot as any)?.webchatEnabled,
      setupSteps: ['Copy the embed code', 'Paste before </body> on your site', 'Customize appearance'],
    },
    {
      id: 'tiktok', name: 'TikTok', description: 'Comment and DM automation.',
      icon: <SiTiktok className="w-5 h-5" />, iconColor: 'text-foreground', bgColor: 'bg-gray-50 dark:bg-gray-950/30',
      configured: !!(bot as any)?.tiktokEnabled,
      setupSteps: ['Create TikTok Developer account', 'Create app with Login Kit', 'Copy Client Key and Secret', 'Enter below'],
      docsUrl: 'https://developers.tiktok.com/doc/getting-started',
      credentialFields: [
        { key: 'tiktokClientKey', label: 'Client Key', placeholder: 'Your Client Key' },
        { key: 'tiktokClientSecret', label: 'Client Secret', placeholder: 'Your Client Secret', type: 'password' },
      ],
    },
    {
      id: 'wechat', name: 'WeChat', description: 'Official Account or Mini Program.',
      icon: <SiWechat className="w-5 h-5" />, iconColor: 'text-green-500', bgColor: 'bg-green-50 dark:bg-green-950/30',
      configured: !!(bot as any)?.wechatEnabled,
      setupSteps: ['Register WeChat Official Account', 'Get AppID and AppSecret', 'Set Token and EncodingAESKey', 'Enter below'],
      credentialFields: [
        { key: 'wechatAppId', label: 'AppID', placeholder: 'wx...' },
        { key: 'wechatAppSecret', label: 'AppSecret', placeholder: 'Secret', type: 'password' },
        { key: 'wechatToken', label: 'Token', placeholder: 'Verify token' },
        { key: 'wechatEncodingAesKey', label: 'EncodingAESKey', placeholder: '43 chars' },
      ],
    },
    {
      id: 'sms', name: 'SMS', description: 'Twilio-powered text messaging.',
      icon: <MessageCircle className="w-5 h-5" />, iconColor: 'text-emerald-500', bgColor: 'bg-emerald-50 dark:bg-emerald-950/30',
      configured: !!(bot as any)?.smsEnabled,
      setupSteps: ['Sign up at twilio.com', 'Get a phone number', 'Copy Account SID and Auth Token', 'Enter below'],
      docsUrl: 'https://www.twilio.com/docs/sms/quickstart',
      credentialFields: [
        { key: 'smsTwilioAccountSid', label: 'Account SID', placeholder: 'ACxxxxxx...' },
        { key: 'smsTwilioAuthToken', label: 'Auth Token', placeholder: 'Token', type: 'password' },
        { key: 'smsTwilioPhoneNumber', label: 'Phone Number', placeholder: '+1234567890' },
      ],
    },
    {
      id: 'email', name: 'Email', description: 'SMTP/IMAP email automation.',
      icon: <Mail className="w-5 h-5" />, iconColor: 'text-cyan-500', bgColor: 'bg-cyan-50 dark:bg-cyan-950/30',
      configured: !!(bot as any)?.emailEnabled,
      setupSteps: ['Choose provider (Gmail, Outlook, Zoho)', 'Get SMTP credentials', 'Configure in the settings below'],
    },
    {
      id: 'voice', name: 'Voice / IVR', description: 'IVR menus and AI voice assistants.',
      icon: <Phone className="w-5 h-5" />, iconColor: 'text-violet-500', bgColor: 'bg-violet-50 dark:bg-violet-950/30',
      configured: !!(bot as any)?.voiceEnabled,
      setupSteps: ['Choose voice platform', 'Enter API credentials', 'Configure IVR menu'],
    },
  ];

  const selectedChannelDef = channels.find(c => c.id === selectedChannel);

  const renderChannelConfig = () => {
    if (!selectedChannelDef) return null;
    const props = { bot, flows: flows as any[] || [], onSave: handleChannelSave, isSaving };
    switch (selectedChannelDef.id) {
      case 'facebook': return <MessengerConfig {...props} />;
      case 'whatsapp': return <WhatsAppConfig {...props} />;
      case 'instagram': return <InstagramConfig {...props} />;
      case 'webchat': return <WebChatConfig {...props} />;
      case 'sms': return <SMSConfig {...props} />;
      case 'email': return <EmailConfig {...props} />;
      case 'telegram': return <TelegramConfig {...props} />;
      case 'wechat': return <WeChatConfig {...props} />;
      case 'tiktok': return <TikTokConfig {...props} />;
      case 'voice': return <VoiceConfig {...props} />;
      default: return null;
    }
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className="h-[80vh] flex items-center justify-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon">
                <ChevronLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-display font-bold">{bot?.name} Settings</h1>
              <p className="text-muted-foreground text-sm">Configure your bot and connect channels</p>
            </div>
          </div>
          <Button onClick={handleSave} disabled={isSaving} className="gap-2">
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Changes
          </Button>
        </div>

        <Tabs defaultValue="general" className="w-full">
          <TabsList className="w-full justify-start border-b rounded-none bg-transparent h-auto p-0 gap-0">
            <TabsTrigger value="general" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3" data-testid="tab-general">General</TabsTrigger>
            <TabsTrigger value="channels" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3" data-testid="tab-channels">Channels</TabsTrigger>
            <TabsTrigger value="integrations" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3" data-testid="tab-integrations">Integrations</TabsTrigger>
            <TabsTrigger value="admins" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3" data-testid="tab-admins">Admins</TabsTrigger>
            <TabsTrigger value="customizations" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3" data-testid="tab-customizations">Customizations</TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Settings className="w-5 h-5" /> General Settings</CardTitle>
                <CardDescription>Basic information about your bot</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Bot Name</Label>
                  <Input id="name" value={formData.name} onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))} placeholder="My Awesome Bot" data-testid="input-bot-name" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" value={formData.description} onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))} placeholder="What does your bot do?" rows={4} data-testid="input-bot-description" />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="channels" className="mt-6">
            {!selectedChannel ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold">Channels</h3>
                    <p className="text-sm text-muted-foreground">Connect your bot to communication platforms</p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {channels.filter(c => c.configured).length} / {channels.length} connected
                  </Badge>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {channels.map((channel) => (
                    <Card
                      key={channel.id}
                      className={cn(
                        "cursor-pointer transition-all hover:shadow-md hover:border-primary/30 group",
                        channel.configured && "border-emerald-200 dark:border-emerald-800/50"
                      )}
                      onClick={() => setSelectedChannel(channel.id)}
                      data-testid={`channel-${channel.id}`}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0", channel.bgColor)}>
                              <span className={channel.iconColor}>{channel.icon}</span>
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 mb-0.5">
                                <h4 className="font-medium text-sm">{channel.name}</h4>
                                {channel.configured && <div className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />}
                              </div>
                              <p className="text-xs text-muted-foreground line-clamp-2">{channel.description}</p>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0 mt-1" />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ) : selectedChannelDef ? (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Button variant="ghost" size="icon" onClick={() => setSelectedChannel(null)} data-testid="button-back-channels"><ArrowLeft className="w-4 h-4" /></Button>
                    <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", selectedChannelDef.bgColor)}>
                      <span className={selectedChannelDef.iconColor}>{selectedChannelDef.icon}</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-lg font-semibold">{selectedChannelDef.name}</h2>
                        {selectedChannelDef.configured ? (
                          <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 text-[10px]">Connected</Badge>
                        ) : (
                          <Badge variant="outline" className="text-[10px]">Not Connected</Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{selectedChannelDef.description}</p>
                    </div>
                  </div>
                  {selectedChannelDef.configured && <ConnectionTestButton botId={botId} channelId={selectedChannelDef.id} />}
                </div>

                {selectedChannelDef.dependsOn && !selectedChannelDef.configured && (
                  <div className="flex items-start gap-2.5 p-3 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-800">
                    <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                    <p className="text-sm text-amber-800 dark:text-amber-300">This channel requires {selectedChannelDef.dependsOn} to be configured first.</p>
                  </div>
                )}

                {!selectedChannelDef.configured && selectedChannelDef.credentialFields && selectedChannelDef.credentialFields.length > 0 && (
                  <Card className="border-dashed">
                    <CardContent className="pt-5 space-y-5">
                      <div className="p-4 bg-blue-50/50 dark:bg-blue-950/20 rounded-lg border border-blue-100 dark:border-blue-900/30">
                        <div className="flex items-start gap-2.5 mb-3">
                          <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                          <h4 className="text-sm font-medium text-blue-900 dark:text-blue-300">Setup Guide</h4>
                        </div>
                        <ol className="space-y-2 ml-6">
                          {selectedChannelDef.setupSteps.map((step, i) => (
                            <li key={i} className="flex gap-2.5 text-sm">
                              <span className="shrink-0 w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 flex items-center justify-center text-[10px] font-bold mt-0.5">{i + 1}</span>
                              <span className="text-blue-800/80 dark:text-blue-300/80">{step}</span>
                            </li>
                          ))}
                        </ol>
                        {selectedChannelDef.docsUrl && (
                          <a href={selectedChannelDef.docsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 hover:underline mt-3 ml-6">
                            <ExternalLink className="w-3 h-3" /> Official docs
                          </a>
                        )}
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center gap-2 mb-1">
                          <Shield className="w-4 h-4 text-muted-foreground" />
                          <h4 className="text-sm font-medium">Connection Credentials</h4>
                        </div>
                        {selectedChannelDef.credentialFields.map((field) => (
                          <div key={field.key} className="space-y-1.5">
                            <Label htmlFor={field.key} className="text-sm">{field.label}</Label>
                            <Input
                              id={field.key}
                              type={field.type || 'text'}
                              value={credentialValues[field.key] || ''}
                              onChange={(e) => setCredentialValues(prev => ({ ...prev, [field.key]: e.target.value }))}
                              placeholder={field.placeholder}
                              data-testid={`input-${field.key}`}
                            />
                          </div>
                        ))}
                        {selectedChannelDef.webhookPath && (
                          <div className="p-3 bg-muted/50 rounded-lg border">
                            <div className="flex items-center gap-2 mb-1.5">
                              <Globe className="w-3.5 h-3.5 text-muted-foreground" />
                              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Webhook URL</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <code className="flex-1 text-xs bg-background px-2.5 py-1.5 rounded border font-mono truncate">{window.location.origin}{selectedChannelDef.webhookPath}</code>
                              <CopyButton text={`${window.location.origin}${selectedChannelDef.webhookPath}`} label="webhook" />
                            </div>
                          </div>
                        )}
                      </div>
                      <Button onClick={handleSaveCredentials} disabled={isSaving} className="gap-2" data-testid="button-save-credentials">
                        {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        Save & Connect
                      </Button>
                    </CardContent>
                  </Card>
                )}

                {selectedChannelDef.id === 'webchat' && (
                  <Card>
                    <CardContent className="pt-5">
                      <h4 className="text-sm font-medium mb-3">Embed Code</h4>
                      <div className="flex items-start gap-2">
                        <pre className="flex-1 text-xs bg-muted p-3 rounded border overflow-x-auto font-mono">
                          {`<script src="${window.location.origin}/widget.js" data-bot-id="${botId}"></script>`}
                        </pre>
                        <CopyButton text={`<script src="${window.location.origin}/widget.js" data-bot-id="${botId}"></script>`} label="embed" />
                      </div>
                    </CardContent>
                  </Card>
                )}

                <div>{renderChannelConfig()}</div>
              </div>
            ) : null}
          </TabsContent>

          <TabsContent value="integrations" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Puzzle className="w-5 h-5" /> Integrations</CardTitle>
                <CardDescription>Connect third-party services to enhance your bot</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <Puzzle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Configure integrations from the main Settings page</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="admins" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Users className="w-5 h-5" /> Team Admins</CardTitle>
                <CardDescription>Manage who can access and edit this bot</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Manage team members from the main Settings page</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="customizations" className="mt-6">
            <CustomizationsTab />
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
