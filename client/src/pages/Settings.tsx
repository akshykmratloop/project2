import { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useBots, useBot, useUpdateBot } from '@/hooks/use-bots';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Save, ChevronRight, Settings, Users, Palette, Puzzle, MessageCircle, Mail, Bot, ArrowLeft, Wrench, Phone, Copy, CheckCircle2, XCircle, ExternalLink, AlertTriangle, Globe, Zap, Shield, Info } from 'lucide-react';
import { NoBotPrompt } from '@/components/NoBotPrompt';
import { SiFacebook, SiWhatsapp, SiInstagram, SiTelegram, SiWechat, SiTiktok } from 'react-icons/si';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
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
import IntegrationsTab from '@/components/integrations/IntegrationsTab';
import AdminsTab from '@/components/admin/AdminsTab';
import CustomizationsTab from '@/components/customizations/CustomizationsTab';
import { DataTab } from '@/components/data/DataTab';
import { apiRequest } from '@/lib/queryClient';

interface ChannelDef {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  iconColor: string;
  bgColor: string;
  category: 'messaging' | 'social' | 'business';
  configured?: boolean;
  webhookPath?: string;
  setupGuide: { title: string; steps: string[]; docsUrl?: string };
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

function WebhookInfo({ path, botId }: { path: string; botId: string }) {
  const url = `${window.location.origin}${path}`;
  return (
    <div className="p-3 bg-muted/50 rounded-lg border">
      <div className="flex items-center gap-2 mb-1.5">
        <Globe className="w-3.5 h-3.5 text-muted-foreground" />
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Webhook URL</span>
      </div>
      <div className="flex items-center gap-2">
        <code className="flex-1 text-xs bg-background px-2.5 py-1.5 rounded border font-mono truncate" data-testid="text-webhook-url">{url}</code>
        <CopyButton text={url} label="webhook" />
      </div>
    </div>
  );
}

function SetupGuide({ guide }: { guide: ChannelDef['setupGuide'] }) {
  return (
    <div className="p-4 bg-blue-50/50 dark:bg-blue-950/20 rounded-lg border border-blue-100 dark:border-blue-900/30">
      <div className="flex items-start gap-2.5 mb-3">
        <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
        <div>
          <h4 className="text-sm font-medium text-blue-900 dark:text-blue-300">{guide.title}</h4>
        </div>
      </div>
      <ol className="space-y-2 ml-6">
        {guide.steps.map((step, i) => (
          <li key={i} className="flex gap-2.5 text-sm">
            <span className="shrink-0 w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 flex items-center justify-center text-[10px] font-bold mt-0.5">
              {i + 1}
            </span>
            <span className="text-blue-800/80 dark:text-blue-300/80">{step}</span>
          </li>
        ))}
      </ol>
      {guide.docsUrl && (
        <a href={guide.docsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 hover:underline mt-3 ml-6">
          <ExternalLink className="w-3 h-3" /> View official documentation
        </a>
      )}
    </div>
  );
}

function CredentialForm({ channel, values, onChange, botId }: {
  channel: ChannelDef;
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
  botId: string;
}) {
  if (!channel.credentialFields?.length) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-1">
        <Shield className="w-4 h-4 text-muted-foreground" />
        <h4 className="text-sm font-medium">Connection Credentials</h4>
      </div>
      {channel.credentialFields.map((field) => (
        <div key={field.key} className="space-y-1.5">
          <Label htmlFor={field.key} className="text-sm">{field.label}</Label>
          <Input
            id={field.key}
            type={field.type || 'text'}
            value={values[field.key] || ''}
            onChange={(e) => onChange(field.key, e.target.value)}
            placeholder={field.placeholder}
            data-testid={`input-${field.key}`}
          />
        </div>
      ))}
      {channel.webhookPath && <WebhookInfo path={channel.webhookPath} botId={botId} />}
    </div>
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
        const errMsg = data.details?.error || data.error || 'Could not verify connection.';
        toast({ title: 'Connection failed', description: errMsg, variant: 'destructive' });
      }
    },
    onError: () => {
      toast({ title: 'Verification error', description: 'Could not reach the verification endpoint.', variant: 'destructive' });
    }
  });

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => verifyMutation.mutate()}
      disabled={verifyMutation.isPending}
      className="gap-1.5"
      data-testid={`button-verify-${channelId}`}
    >
      {verifyMutation.isPending ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : verifyMutation.isSuccess ? (
        (verifyMutation.data as any)?.success ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : <XCircle className="w-3.5 h-3.5 text-red-500" />
      ) : (
        <Zap className="w-3.5 h-3.5" />
      )}
      Test Connection
    </Button>
  );
}

function ChannelConfigView({
  channel,
  bot,
  flows,
  selectedBotId,
  updateBot,
  isSaving,
  credentialValues,
  onCredentialChange,
  onSaveCredentials,
  onBack,
}: {
  channel: ChannelDef;
  bot: any;
  flows: any[];
  selectedBotId: string;
  updateBot: any;
  isSaving: boolean;
  credentialValues: Record<string, string>;
  onCredentialChange: (key: string, value: string) => void;
  onSaveCredentials: () => void;
  onBack: () => void;
}) {
  const { toast } = useToast();
  const Icon = () => channel.icon;

  const handleChannelSave = (data: any) => {
    if (!selectedBotId) return;
    updateBot(
      { id: selectedBotId, data },
      {
        onSuccess: () => {
          toast({ title: 'Saved', description: `${channel.name} settings updated successfully.` });
        },
        onError: () => {
          toast({ title: 'Error', description: 'Failed to save settings.', variant: 'destructive' });
        },
      }
    );
  };

  const isConnected = channel.configured;
  const hasCredentialFields = channel.credentialFields && channel.credentialFields.length > 0;
  const needsSetup = !isConnected && hasCredentialFields;

  const renderChannelConfig = () => {
    switch (channel.id) {
      case 'facebook':
        return <MessengerConfig bot={bot} flows={flows} onSave={handleChannelSave} isSaving={isSaving} />;
      case 'whatsapp':
        return <WhatsAppConfig bot={bot} flows={flows} onSave={handleChannelSave} isSaving={isSaving} />;
      case 'instagram':
        return <InstagramConfig bot={bot} flows={flows} onSave={handleChannelSave} isSaving={isSaving} />;
      case 'webchat':
        return <WebChatConfig bot={bot} flows={flows} onSave={handleChannelSave} isSaving={isSaving} />;
      case 'sms':
        return <SMSConfig bot={bot} flows={flows} onSave={handleChannelSave} isSaving={isSaving} />;
      case 'email':
        return <EmailConfig bot={bot} flows={flows} onSave={handleChannelSave} isSaving={isSaving} />;
      case 'telegram':
        return <TelegramConfig bot={bot} flows={flows} onSave={handleChannelSave} isSaving={isSaving} />;
      case 'wechat':
        return <WeChatConfig bot={bot} flows={flows} onSave={handleChannelSave} isSaving={isSaving} />;
      case 'tiktok':
        return <TikTokConfig bot={bot} flows={flows} onSave={handleChannelSave} isSaving={isSaving} />;
      case 'voice':
        return <VoiceConfig bot={bot} flows={flows} onSave={handleChannelSave} isSaving={isSaving} />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={onBack} data-testid="button-back-channels" className="shrink-0">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", channel.bgColor)}>
            <span className={channel.iconColor}>{channel.icon}</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold">{channel.name}</h2>
              {isConnected ? (
                <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 text-[10px]">Connected</Badge>
              ) : (
                <Badge variant="outline" className="text-[10px]">Not Connected</Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground">{channel.description}</p>
          </div>
        </div>
        {isConnected && (
          <ConnectionTestButton botId={selectedBotId} channelId={channel.id} />
        )}
      </div>

      {channel.dependsOn && !isConnected && (
        <div className="flex items-start gap-2.5 p-3 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-800">
          <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
          <p className="text-sm text-amber-800 dark:text-amber-300">
            {channel.id === 'instagram'
              ? 'Instagram uses the Meta Graph API. Connect Facebook Messenger first to enable Instagram DMs.'
              : `This channel requires ${channel.dependsOn} to be configured first.`}
          </p>
        </div>
      )}

      {needsSetup && (
        <Card className="border-dashed">
          <CardContent className="pt-5 space-y-5">
            <SetupGuide guide={channel.setupGuide} />
            <CredentialForm
              channel={channel}
              values={credentialValues}
              onChange={onCredentialChange}
              botId={selectedBotId}
            />
            <Button onClick={onSaveCredentials} disabled={isSaving} className="gap-2" data-testid="button-save-credentials">
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save & Connect
            </Button>
          </CardContent>
        </Card>
      )}

      {isConnected && hasCredentialFields && (
        <details className="group">
          <summary className="cursor-pointer text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5 py-1">
            <ChevronRight className="w-3.5 h-3.5 transition-transform group-open:rotate-90" />
            Update credentials
          </summary>
          <Card className="mt-2 border-dashed">
            <CardContent className="pt-5 space-y-4">
              <CredentialForm
                channel={channel}
                values={credentialValues}
                onChange={onCredentialChange}
                botId={selectedBotId}
              />
              <Button onClick={onSaveCredentials} disabled={isSaving} size="sm" className="gap-2" data-testid="button-update-credentials">
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Update Credentials
              </Button>
            </CardContent>
          </Card>
        </details>
      )}

      {channel.id === 'webchat' && !isConnected && (
        <Card>
          <CardContent className="pt-5">
            <h4 className="text-sm font-medium mb-3">Embed Code</h4>
            <div className="flex items-start gap-2">
              <pre className="flex-1 text-xs bg-muted p-3 rounded border overflow-x-auto font-mono" data-testid="text-embed-code">
                {`<script src="${window.location.origin}/widget.js" data-bot-id="${selectedBotId}"></script>`}
              </pre>
              <CopyButton text={`<script src="${window.location.origin}/widget.js" data-bot-id="${selectedBotId}"></script>`} label="embed" />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Paste this before the closing &lt;/body&gt; tag on your website.
            </p>
          </CardContent>
        </Card>
      )}

      <div>{renderChannelConfig()}</div>
    </div>
  );
}

const CATEGORY_LABELS: Record<string, { label: string; icon: React.ReactNode }> = {
  messaging: { label: 'Messaging', icon: <MessageCircle className="w-4 h-4" /> },
  social: { label: 'Social Media', icon: <Globe className="w-4 h-4" /> },
  business: { label: 'Business', icon: <Zap className="w-4 h-4" /> },
};

export default function SettingsPage() {
  const { data: bots, isLoading: isBotsLoading } = useBots();
  const [selectedBotId, setSelectedBotId] = useState<string | null>(null);
  const { data: bot, isLoading: isBotLoading } = useBot(selectedBotId || '');
  const { mutate: updateBot, isPending: isSaving } = useUpdateBot();
  const { toast } = useToast();

  const { data: flows } = useQuery({
    queryKey: ['/api/bots', selectedBotId, 'flows'],
    enabled: !!selectedBotId,
  });

  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });

  const [credentialValues, setCredentialValues] = useState<Record<string, string>>({});

  useEffect(() => {
    if (bots && bots.length > 0 && !selectedBotId) {
      setSelectedBotId(bots[0].id);
    }
  }, [bots, selectedBotId]);

  useEffect(() => {
    if (bot) {
      setFormData({
        name: bot.name || '',
        description: bot.description || '',
      });
      setCredentialValues({});
    }
  }, [bot]);

  const handleSave = () => {
    if (!selectedBotId) return;
    updateBot(
      { id: selectedBotId, data: { name: formData.name, description: formData.description } },
      {
        onSuccess: () => {
          toast({ title: 'Settings Saved', description: 'Your bot settings have been updated.' });
        },
        onError: () => {
          toast({ title: 'Error', description: 'Failed to save settings.', variant: 'destructive' });
        },
      }
    );
  };

  const handleSaveCredentials = () => {
    if (!selectedBotId) return;
    const nonEmpty: Record<string, string> = {};
    for (const [k, v] of Object.entries(credentialValues)) {
      if (v.trim()) nonEmpty[k] = v.trim();
    }
    if (Object.keys(nonEmpty).length === 0) {
      toast({ title: 'No changes', description: 'Enter at least one credential to save.', variant: 'destructive' });
      return;
    }
    updateBot(
      { id: selectedBotId, data: nonEmpty },
      {
        onSuccess: () => {
          toast({ title: 'Credentials Saved', description: 'Channel credentials have been updated.' });
          setCredentialValues({});
        },
        onError: () => {
          toast({ title: 'Error', description: 'Failed to save credentials.', variant: 'destructive' });
        },
      }
    );
  };

  const channels: ChannelDef[] = [
    {
      id: 'facebook',
      name: 'Facebook Messenger',
      description: 'Automate conversations on your Facebook Page via Messenger.',
      icon: <SiFacebook className="w-5 h-5" />,
      iconColor: 'text-blue-600',
      bgColor: 'bg-blue-50 dark:bg-blue-950/30',
      category: 'messaging',
      configured: (bot as any)?.hasMetaIntegration,
      webhookPath: '/api/webhooks/meta',
      setupGuide: {
        title: 'How to connect Facebook Messenger',
        steps: [
          'Go to developers.facebook.com and create a new App (type: Business)',
          'Add the Messenger product to your app',
          'Under Messenger Settings, generate a Page Access Token for your Facebook Page',
          'Set a Webhook Verify Token (any random string you choose)',
          'Paste both tokens below, then configure the webhook URL in Meta\'s dashboard',
        ],
        docsUrl: 'https://developers.facebook.com/docs/messenger-platform/getting-started',
      },
      credentialFields: [
        { key: 'metaPageToken', label: 'Page Access Token', placeholder: 'EAAxxxxxx...', type: 'password' },
        { key: 'metaVerifyToken', label: 'Webhook Verify Token', placeholder: 'your-verify-token' },
      ],
    },
    {
      id: 'whatsapp',
      name: 'WhatsApp',
      description: 'Connect WhatsApp Business API for customer messaging at scale.',
      icon: <SiWhatsapp className="w-5 h-5" />,
      iconColor: 'text-green-500',
      bgColor: 'bg-green-50 dark:bg-green-950/30',
      category: 'messaging',
      configured: !!(bot as any)?.whatsappPhoneNumberId,
      webhookPath: '/api/webhooks/whatsapp',
      setupGuide: {
        title: 'How to connect WhatsApp Business',
        steps: [
          'Go to developers.facebook.com and create or select your Meta Business App',
          'Add the WhatsApp product to your app',
          'In WhatsApp > Getting Started, note your Phone Number ID and Business Account ID',
          'Generate a permanent Access Token (or use the temporary one for testing)',
          'Configure the webhook URL in Meta\'s dashboard with the URL shown below',
        ],
        docsUrl: 'https://developers.facebook.com/docs/whatsapp/cloud-api/get-started',
      },
      credentialFields: [
        { key: 'whatsappPhoneNumberId', label: 'Phone Number ID', placeholder: '1234567890...' },
        { key: 'whatsappBusinessAccountId', label: 'Business Account ID', placeholder: 'Your WhatsApp Business Account ID' },
        { key: 'whatsappAccessToken', label: 'Access Token', placeholder: 'EAAxxxxxx...', type: 'password' },
      ],
    },
    {
      id: 'instagram',
      name: 'Instagram',
      description: 'Handle Instagram DMs, story mentions, and comment automation.',
      icon: <SiInstagram className="w-5 h-5" />,
      iconColor: 'text-pink-500',
      bgColor: 'bg-gradient-to-br from-pink-50 to-purple-50 dark:from-pink-950/30 dark:to-purple-950/30',
      category: 'social',
      configured: (bot as any)?.hasMetaIntegration,
      dependsOn: 'Facebook Messenger',
      setupGuide: {
        title: 'How to connect Instagram',
        steps: [
          'Connect Facebook Messenger first (Instagram uses the same Meta Graph API)',
          'Link your Instagram Professional account to your Facebook Page',
          'In Meta Developer Console, add Instagram permissions to your app',
          'Enable "Allow access to Instagram messages" in Instagram app settings',
        ],
        docsUrl: 'https://developers.facebook.com/docs/instagram-api/getting-started',
      },
      credentialFields: [],
    },
    {
      id: 'telegram',
      name: 'Telegram',
      description: 'Build powerful bots with commands, inline keyboards, and group support.',
      icon: <SiTelegram className="w-5 h-5" />,
      iconColor: 'text-sky-500',
      bgColor: 'bg-sky-50 dark:bg-sky-950/30',
      category: 'messaging',
      configured: !!(bot as any)?.telegramEnabled,
      setupGuide: {
        title: 'How to connect Telegram',
        steps: [
          'Open Telegram and search for @BotFather',
          'Send /newbot and follow the prompts to create your bot',
          'BotFather will give you an API token — copy it',
          'Paste the token below to connect your bot',
        ],
        docsUrl: 'https://core.telegram.org/bots#how-do-i-create-a-bot',
      },
      credentialFields: [
        { key: 'telegramBotToken', label: 'Bot Token', placeholder: '123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11', type: 'password' },
      ],
    },
    {
      id: 'webchat',
      name: 'Web Chat',
      description: 'Embed a customizable chat widget on any website.',
      icon: <MessageCircle className="w-5 h-5" />,
      iconColor: 'text-indigo-500',
      bgColor: 'bg-indigo-50 dark:bg-indigo-950/30',
      category: 'messaging',
      configured: !!(bot as any)?.webchatEnabled,
      setupGuide: {
        title: 'How to add Web Chat',
        steps: [
          'Copy the embed code snippet below',
          'Paste it before the closing </body> tag on your website',
          'Customize the widget appearance in the settings below',
        ],
      },
      credentialFields: [],
    },
    {
      id: 'tiktok',
      name: 'TikTok',
      description: 'Automate comment replies and DM responses on TikTok.',
      icon: <SiTiktok className="w-5 h-5" />,
      iconColor: 'text-foreground',
      bgColor: 'bg-gray-50 dark:bg-gray-950/30',
      category: 'social',
      configured: !!(bot as any)?.tiktokEnabled,
      setupGuide: {
        title: 'How to connect TikTok',
        steps: [
          'Go to developers.tiktok.com and create a developer account',
          'Create a new app and select the Login Kit and Content APIs',
          'Copy your Client Key and Client Secret from the app dashboard',
          'Enter the credentials below to enable TikTok automation',
        ],
        docsUrl: 'https://developers.tiktok.com/doc/getting-started',
      },
      credentialFields: [
        { key: 'tiktokClientKey', label: 'Client Key', placeholder: 'Your TikTok app Client Key' },
        { key: 'tiktokClientSecret', label: 'Client Secret', placeholder: 'Your TikTok app Client Secret', type: 'password' },
      ],
    },
    {
      id: 'wechat',
      name: 'WeChat',
      description: 'Connect Official Account or Mini Program for the Chinese market.',
      icon: <SiWechat className="w-5 h-5" />,
      iconColor: 'text-green-500',
      bgColor: 'bg-green-50 dark:bg-green-950/30',
      category: 'social',
      configured: !!(bot as any)?.wechatEnabled,
      setupGuide: {
        title: 'How to connect WeChat',
        steps: [
          'Register a WeChat Official Account at mp.weixin.qq.com',
          'Go to Development > Basic Configuration to find your AppID and AppSecret',
          'Set a custom Token and EncodingAESKey for server verification',
          'Enter all credentials below, then configure the server URL in WeChat\'s dashboard',
        ],
        docsUrl: 'https://developers.weixin.qq.com/doc/offiaccount/en/Getting_Started/Overview.html',
      },
      credentialFields: [
        { key: 'wechatAppId', label: 'AppID', placeholder: 'wx1234567890abcdef' },
        { key: 'wechatAppSecret', label: 'AppSecret', placeholder: 'Your AppSecret', type: 'password' },
        { key: 'wechatToken', label: 'Token', placeholder: 'Server verification token' },
        { key: 'wechatEncodingAesKey', label: 'EncodingAESKey', placeholder: '43-character key' },
      ],
    },
    {
      id: 'sms',
      name: 'SMS',
      description: 'Send and receive text messages via Twilio or other SMS providers.',
      icon: <MessageCircle className="w-5 h-5" />,
      iconColor: 'text-emerald-500',
      bgColor: 'bg-emerald-50 dark:bg-emerald-950/30',
      category: 'business',
      configured: !!(bot as any)?.smsEnabled,
      setupGuide: {
        title: 'How to connect SMS',
        steps: [
          'Sign up for a Twilio account at twilio.com',
          'Get a phone number from Twilio\'s console',
          'Find your Account SID and Auth Token in the Twilio Dashboard',
          'Enter the credentials below to start sending and receiving SMS',
        ],
        docsUrl: 'https://www.twilio.com/docs/sms/quickstart',
      },
      credentialFields: [
        { key: 'smsTwilioAccountSid', label: 'Twilio Account SID', placeholder: 'ACxxxxxx...' },
        { key: 'smsTwilioAuthToken', label: 'Twilio Auth Token', placeholder: 'Your auth token', type: 'password' },
        { key: 'smsTwilioPhoneNumber', label: 'Twilio Phone Number', placeholder: '+1234567890' },
      ],
    },
    {
      id: 'email',
      name: 'Email',
      description: 'Handle customer emails with SMTP/IMAP, templates, and auto-replies.',
      icon: <Mail className="w-5 h-5" />,
      iconColor: 'text-cyan-500',
      bgColor: 'bg-cyan-50 dark:bg-cyan-950/30',
      category: 'business',
      configured: !!(bot as any)?.emailEnabled,
      setupGuide: {
        title: 'How to connect Email',
        steps: [
          'Choose your email provider (Gmail, Outlook, Zoho, or custom SMTP)',
          'For Gmail: Enable "Less secure app access" or generate an App Password',
          'Enter your SMTP server details and credentials below',
          'Configure sender identity and auto-reply templates in the settings',
        ],
      },
      credentialFields: [],
    },
    {
      id: 'voice',
      name: 'Voice / IVR',
      description: 'Build IVR menus, handle calls, and enable AI voice assistants.',
      icon: <Phone className="w-5 h-5" />,
      iconColor: 'text-violet-500',
      bgColor: 'bg-violet-50 dark:bg-violet-950/30',
      category: 'business',
      configured: !!(bot as any)?.voiceEnabled,
      setupGuide: {
        title: 'How to set up Voice / IVR',
        steps: [
          'Choose your voice platform (XclusiveDesk, Twilio, Vonage, or Asterisk)',
          'Enter the API credentials from your chosen platform',
          'Configure your IVR menu structure and call routing',
          'Enable AI features like call transcription and sentiment analysis',
        ],
      },
      credentialFields: [],
    },
  ];

  const [selectedChannel, setSelectedChannel] = useState<string | null>(null);

  const groupedChannels = {
    messaging: channels.filter(c => c.category === 'messaging'),
    social: channels.filter(c => c.category === 'social'),
    business: channels.filter(c => c.category === 'business'),
  };

  if (isBotsLoading) {
    return (
      <AppLayout>
        <div className="h-[80vh] flex items-center justify-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  if (!bots || bots.length === 0) {
    return (
      <AppLayout>
        <div className="space-y-6 animate-fade-in">
          <div>
            <h1 className="text-2xl font-display font-bold flex items-center gap-2">
              <Wrench className="w-6 h-6" />
              Settings
            </h1>
            <p className="text-muted-foreground">Configure your bot settings and integrations</p>
          </div>
          <Card>
            <CardContent className="py-8">
              <NoBotPrompt description="Create a bot first to configure its settings and integrations." />
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="flex h-[calc(100vh-6rem)] gap-6">
        <div className="w-64 shrink-0">
          <div className="mb-4">
            <h2 className="text-lg font-semibold">Settings</h2>
            <p className="text-sm text-muted-foreground">Select a bot to configure</p>
          </div>
          <ScrollArea className="h-[calc(100%-4rem)]">
            <div className="space-y-2 pr-4">
              {bots.map((b) => (
                <button
                  key={b.id}
                  onClick={() => {
                    setSelectedBotId(b.id);
                    setSelectedChannel(null);
                  }}
                  className={cn(
                    "w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors",
                    selectedBotId === b.id
                      ? "bg-primary text-primary-foreground"
                      : "hover-elevate"
                  )}
                  data-testid={`bot-select-${b.id}`}
                >
                  <div className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center",
                    selectedBotId === b.id ? "bg-primary-foreground/20" : "bg-primary/10"
                  )}>
                    <Bot className={cn(
                      "w-4 h-4",
                      selectedBotId === b.id ? "text-primary-foreground" : "text-primary"
                    )} />
                  </div>
                  <span className="font-medium truncate">{b.name}</span>
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>

        <div className="flex-1 overflow-auto">
          {isBotLoading ? (
            <div className="h-full flex items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : bot ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-display font-bold">{bot.name}</h1>
                  <p className="text-muted-foreground text-sm">Configure your bot settings</p>
                </div>
                <Button onClick={handleSave} disabled={isSaving} className="gap-2">
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Changes
                </Button>
              </div>

              <Tabs defaultValue="general" className="w-full">
                <TabsList className="w-full justify-start border-b rounded-none bg-transparent h-auto p-0 gap-0">
                  <TabsTrigger
                    value="general"
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3"
                    data-testid="tab-general"
                  >
                    General
                  </TabsTrigger>
                  <TabsTrigger
                    value="channels"
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3"
                    data-testid="tab-channels"
                  >
                    Channels
                  </TabsTrigger>
                  <TabsTrigger
                    value="integrations"
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3"
                    data-testid="tab-integrations"
                  >
                    Integrations
                  </TabsTrigger>
                  <TabsTrigger
                    value="admins"
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3"
                    data-testid="tab-admins"
                  >
                    Admins
                  </TabsTrigger>
                  <TabsTrigger
                    value="customizations"
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3"
                    data-testid="tab-customizations"
                  >
                    Customizations
                  </TabsTrigger>
                  <TabsTrigger
                    value="data"
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3"
                    data-testid="tab-data"
                  >
                    Data
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="general" className="mt-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Settings className="w-5 h-5" />
                        General Settings
                      </CardTitle>
                      <CardDescription>Basic information about your bot</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Bot Name</Label>
                        <Input
                          id="name"
                          value={formData.name}
                          onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                          placeholder="My Awesome Bot"
                          data-testid="input-bot-name"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                          id="description"
                          value={formData.description}
                          onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                          placeholder="What does your bot do?"
                          rows={4}
                          data-testid="input-bot-description"
                        />
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="channels" className="mt-6">
                  {!selectedChannel ? (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-semibold">Channels</h3>
                          <p className="text-sm text-muted-foreground">Connect your bot to messaging platforms and communication channels</p>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {channels.filter(c => c.configured).length} / {channels.length} connected
                        </Badge>
                      </div>

                      {(['messaging', 'social', 'business'] as const).map((category) => {
                        const group = groupedChannels[category];
                        if (!group.length) return null;
                        const catInfo = CATEGORY_LABELS[category];
                        return (
                          <div key={category}>
                            <div className="flex items-center gap-2 mb-3">
                              <span className="text-muted-foreground">{catInfo.icon}</span>
                              <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">{catInfo.label}</h4>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {group.map((channel) => (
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
                                            {channel.configured && (
                                              <div className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                                            )}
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
                        );
                      })}
                    </div>
                  ) : (
                    (() => {
                      const channel = channels.find(c => c.id === selectedChannel);
                      if (!channel) return null;
                      return (
                        <ChannelConfigView
                          channel={channel}
                          bot={bot}
                          flows={flows as any[] || []}
                          selectedBotId={selectedBotId!}
                          updateBot={updateBot}
                          isSaving={isSaving}
                          credentialValues={credentialValues}
                          onCredentialChange={(key, val) => setCredentialValues(prev => ({ ...prev, [key]: val }))}
                          onSaveCredentials={handleSaveCredentials}
                          onBack={() => setSelectedChannel(null)}
                        />
                      );
                    })()
                  )}
                </TabsContent>

                <TabsContent value="integrations" className="mt-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Puzzle className="w-5 h-5" />
                        Integrations
                      </CardTitle>
                      <CardDescription>Connect third-party services to enhance your bot</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <IntegrationsTab
                        botId={selectedBotId || 0}
                        onSave={(data) => {
                          if (!selectedBotId) return;
                          updateBot(
                            { id: selectedBotId, data },
                            {
                              onSuccess: () => {
                                toast({ title: 'Saved', description: 'Integration settings updated successfully.' });
                              },
                              onError: () => {
                                toast({ title: 'Error', description: 'Failed to save integration.', variant: 'destructive' });
                              },
                            }
                          );
                        }}
                        isSaving={isSaving}
                        connectedIntegrations={(bot?.connectedIntegrations as string[]) || []}
                      />
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="admins" className="mt-6">
                  <AdminsTab />
                </TabsContent>

                <TabsContent value="customizations" className="mt-6">
                  <CustomizationsTab />
                </TabsContent>

                <TabsContent value="data" className="mt-6">
                  <DataTab botId={selectedBotId || 0} />
                </TabsContent>
              </Tabs>
            </div>
          ) : null}
        </div>
      </div>
    </AppLayout>
  );
}
