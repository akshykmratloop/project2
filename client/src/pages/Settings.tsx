import { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useBots, useBot, useUpdateBot } from '@/hooks/use-bots';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Save, ChevronRight, Settings, Users, Palette, Puzzle, MessageCircle, Mail, Bot, ArrowLeft, Wrench, Phone } from 'lucide-react';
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

interface Channel {
  id: string;
  name: string;
  icon: React.ReactNode;
  color: string;
  configured?: boolean;
  comingSoon?: boolean;
}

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
    metaPageToken: '',
    metaVerifyToken: '',
    xApiKey: '',
    xApiSecret: '',
    xAccessToken: '',
    xAccessSecret: '',
  });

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
        metaPageToken: '',
        metaVerifyToken: '',
        xApiKey: '',
        xApiSecret: '',
        xAccessToken: '',
        xAccessSecret: '',
      });
    }
  }, [bot]);

  const handleSave = () => {
    if (!selectedBotId) return;
    
    const dataToSave: Record<string, string> = {
      name: formData.name,
      description: formData.description,
    };
    if (formData.metaPageToken) dataToSave.metaPageToken = formData.metaPageToken;
    if (formData.metaVerifyToken) dataToSave.metaVerifyToken = formData.metaVerifyToken;
    if (formData.xApiKey) dataToSave.xApiKey = formData.xApiKey;
    if (formData.xApiSecret) dataToSave.xApiSecret = formData.xApiSecret;
    if (formData.xAccessToken) dataToSave.xAccessToken = formData.xAccessToken;
    if (formData.xAccessSecret) dataToSave.xAccessSecret = formData.xAccessSecret;

    updateBot(
      { id: selectedBotId, data: dataToSave },
      {
        onSuccess: () => {
          toast({ title: 'Settings Saved', description: 'Your bot settings have been updated.' });
          setFormData(prev => ({
            ...prev,
            metaPageToken: '',
            metaVerifyToken: '',
            xApiKey: '',
            xApiSecret: '',
            xAccessToken: '',
            xAccessSecret: '',
          }));
        },
        onError: () => {
          toast({ title: 'Error', description: 'Failed to save settings.', variant: 'destructive' });
        },
      }
    );
  };

  const channels: Channel[] = [
    {
      id: 'facebook',
      name: 'Facebook Messenger',
      icon: <SiFacebook className="w-5 h-5" />,
      color: 'text-blue-600',
      configured: (bot as any)?.hasMetaIntegration,
    },
    {
      id: 'whatsapp',
      name: 'WhatsApp',
      icon: <SiWhatsapp className="w-5 h-5" />,
      color: 'text-green-500',
      configured: !!(bot as any)?.whatsappPhoneNumberId,
    },
    {
      id: 'instagram',
      name: 'Instagram',
      icon: <SiInstagram className="w-5 h-5" />,
      color: 'text-pink-500',
      configured: (bot as any)?.hasMetaIntegration,
    },
    {
      id: 'webchat',
      name: 'Web Chat',
      icon: <MessageCircle className="w-5 h-5" />,
      color: 'text-indigo-500',
      configured: !!(bot as any)?.webchatEnabled,
    },
    {
      id: 'sms',
      name: 'SMS',
      icon: <MessageCircle className="w-5 h-5" />,
      color: 'text-green-500',
      configured: !!(bot as any)?.smsEnabled,
    },
    {
      id: 'telegram',
      name: 'Telegram',
      icon: <SiTelegram className="w-5 h-5" />,
      color: 'text-sky-500',
      configured: !!(bot as any)?.telegramEnabled,
    },
    {
      id: 'wechat',
      name: 'WeChat',
      icon: <SiWechat className="w-5 h-5" />,
      color: 'text-green-500',
      configured: !!(bot as any)?.wechatEnabled,
    },
    {
      id: 'tiktok',
      name: 'TikTok',
      icon: <SiTiktok className="w-5 h-5" />,
      color: 'text-foreground',
      configured: !!(bot as any)?.tiktokEnabled,
    },
    {
      id: 'email',
      name: 'Email',
      icon: <Mail className="w-5 h-5" />,
      color: 'text-cyan-500',
      configured: !!(bot as any)?.emailEnabled,
    },
    {
      id: 'voice',
      name: 'Voice / IVR',
      icon: <Phone className="w-5 h-5" />,
      color: 'text-violet-500',
      configured: !!(bot as any)?.voiceEnabled,
    },
  ];

  const [selectedChannel, setSelectedChannel] = useState<string | null>(null);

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
                  {!selectedChannel && (
                    <Card>
                      <CardContent className="p-0">
                        <div className="divide-y divide-border">
                          {channels.map((channel) => (
                            <button
                              key={channel.id}
                              className="w-full flex items-center justify-between p-4 hover-elevate text-left transition-colors"
                              onClick={() => !channel.comingSoon && setSelectedChannel(channel.id)}
                              data-testid={`channel-${channel.id}`}
                            >
                              <div className="flex items-center gap-4">
                                <div className={`w-10 h-10 rounded-lg bg-muted flex items-center justify-center ${channel.color}`}>
                                  {channel.icon}
                                </div>
                                <span className="font-medium">{channel.name}</span>
                                {channel.configured && (
                                  <Badge variant="secondary" className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                                    Connected
                                  </Badge>
                                )}
                                {channel.comingSoon && (
                                  <Badge variant="outline">Coming Soon</Badge>
                                )}
                              </div>
                              <ChevronRight className="w-5 h-5 text-muted-foreground" />
                            </button>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {selectedChannel === 'facebook' && (
                    <Card>
                      <CardContent className="pt-6">
                        <div className="flex items-center gap-2 mb-6">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSelectedChannel(null)}
                            data-testid="button-back-channels"
                          >
                            <ArrowLeft className="w-4 h-4" />
                          </Button>
                          <span className="text-sm text-muted-foreground">Back to Channels</span>
                        </div>

                        {!(bot as any)?.hasMetaIntegration && (
                          <Card className="mb-6 border-amber-200 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-800">
                            <CardContent className="pt-6">
                              <h3 className="font-medium mb-3">Connect Facebook Page First</h3>
                              <div className="space-y-4">
                                <div className="space-y-2">
                                  <Label htmlFor="metaPageToken">Page Access Token</Label>
                                  <Input
                                    id="metaPageToken"
                                    type="password"
                                    value={formData.metaPageToken}
                                    onChange={(e) => setFormData((prev) => ({ ...prev, metaPageToken: e.target.value }))}
                                    placeholder="EAAxxxxxx..."
                                    data-testid="input-meta-token"
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="metaVerifyToken">Webhook Verify Token</Label>
                                  <Input
                                    id="metaVerifyToken"
                                    value={formData.metaVerifyToken}
                                    onChange={(e) => setFormData((prev) => ({ ...prev, metaVerifyToken: e.target.value }))}
                                    placeholder="your-verify-token"
                                    data-testid="input-meta-verify"
                                  />
                                </div>
                                <div className="p-4 bg-background rounded-lg">
                                  <p className="text-sm font-medium mb-2">Webhook URL</p>
                                  <code className="text-xs bg-muted px-2 py-1 rounded">
                                    {window.location.origin}/api/webhooks/meta
                                  </code>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        )}

                        <MessengerConfig
                          bot={bot}
                          flows={flows as any[] || []}
                          onSave={(data) => {
                            if (!selectedBotId) return;
                            updateBot(
                              { id: selectedBotId, data },
                              {
                                onSuccess: () => {
                                  toast({ title: 'Saved', description: 'Messenger settings updated successfully.' });
                                },
                                onError: () => {
                                  toast({ title: 'Error', description: 'Failed to save settings.', variant: 'destructive' });
                                },
                              }
                            );
                          }}
                          isSaving={isSaving}
                        />
                      </CardContent>
                    </Card>
                  )}

                  {selectedChannel === 'webchat' && (
                    <Card>
                      <CardContent className="pt-6">
                        <div className="flex items-center gap-2 mb-6">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSelectedChannel(null)}
                            data-testid="button-back-webchat"
                          >
                            <ArrowLeft className="w-4 h-4" />
                          </Button>
                          <span className="text-sm text-muted-foreground">Back to Channels</span>
                        </div>
                        <div className="flex items-center gap-3 mb-6">
                          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                            <MessageCircle className="w-6 h-6 text-primary" />
                          </div>
                          <div>
                            <h2 className="text-xl font-semibold">Web Chatbot</h2>
                            <p className="text-sm text-muted-foreground">Embed your bot on any website</p>
                          </div>
                        </div>
                        <div className="p-4 bg-muted rounded-lg">
                          <p className="text-sm font-medium mb-2">Embed Code</p>
                          <pre className="text-xs bg-background p-3 rounded border overflow-x-auto">
                            {`<script src="${window.location.origin}/widget.js" data-bot-id="${selectedBotId}"></script>`}
                          </pre>
                        </div>
                        <p className="text-sm text-muted-foreground mt-4">
                          Copy this code and paste it before the closing &lt;/body&gt; tag on your website.
                        </p>
                      </CardContent>
                    </Card>
                  )}

                  {selectedChannel === 'instagram' && (
                    <Card>
                      <CardContent className="pt-6">
                        <div className="flex items-center gap-2 mb-6">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSelectedChannel(null)}
                            data-testid="button-back-instagram"
                          >
                            <ArrowLeft className="w-4 h-4" />
                          </Button>
                          <span className="text-sm text-muted-foreground">Back to Channels</span>
                        </div>

                        {!(bot as any)?.hasMetaIntegration && (
                          <Card className="mb-6 border-pink-200 bg-pink-50 dark:bg-pink-900/20 dark:border-pink-800">
                            <CardContent className="pt-6">
                              <p className="text-sm text-pink-700 dark:text-pink-300">
                                Instagram uses Meta Graph API. Connect Facebook Messenger first to enable Instagram DMs.
                              </p>
                            </CardContent>
                          </Card>
                        )}

                        <InstagramConfig
                          bot={bot}
                          flows={flows as any[] || []}
                          onSave={(data) => {
                            if (!selectedBotId) return;
                            updateBot(
                              { id: selectedBotId, data },
                              {
                                onSuccess: () => {
                                  toast({ title: 'Saved', description: 'Instagram settings updated successfully.' });
                                },
                                onError: () => {
                                  toast({ title: 'Error', description: 'Failed to save settings.', variant: 'destructive' });
                                },
                              }
                            );
                          }}
                          isSaving={isSaving}
                        />
                      </CardContent>
                    </Card>
                  )}

                  {selectedChannel === 'whatsapp' && (
                    <Card>
                      <CardContent className="pt-6">
                        <div className="flex items-center gap-2 mb-6">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSelectedChannel(null)}
                            data-testid="button-back-whatsapp"
                          >
                            <ArrowLeft className="w-4 h-4" />
                          </Button>
                          <span className="text-sm text-muted-foreground">Back to Channels</span>
                        </div>

                        {!(bot as any)?.whatsappPhoneNumberId && (
                          <Card className="mb-6 border-amber-200 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-800">
                            <CardContent className="pt-6">
                              <h3 className="font-medium mb-3">Connect WhatsApp Business First</h3>
                              <div className="space-y-4">
                                <div className="space-y-2">
                                  <Label htmlFor="whatsappPhoneNumberId">Phone Number ID</Label>
                                  <Input
                                    id="whatsappPhoneNumberId"
                                    placeholder="1234567890..."
                                    data-testid="input-whatsapp-phone-id"
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="whatsappBusinessAccountId">Business Account ID</Label>
                                  <Input
                                    id="whatsappBusinessAccountId"
                                    placeholder="Your WhatsApp Business Account ID"
                                    data-testid="input-whatsapp-business-id"
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="whatsappAccessToken">Access Token</Label>
                                  <Input
                                    id="whatsappAccessToken"
                                    type="password"
                                    placeholder="EAAxxxxxx..."
                                    data-testid="input-whatsapp-token"
                                  />
                                </div>
                                <div className="p-4 bg-background rounded-lg">
                                  <p className="text-sm font-medium mb-2">Webhook URL</p>
                                  <code className="text-xs bg-muted px-2 py-1 rounded">
                                    {window.location.origin}/api/webhooks/whatsapp
                                  </code>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        )}

                        <WhatsAppConfig
                          bot={bot}
                          flows={flows as any[] || []}
                          onSave={(data) => {
                            if (!selectedBotId) return;
                            updateBot(
                              { id: selectedBotId, data },
                              {
                                onSuccess: () => {
                                  toast({ title: 'Saved', description: 'WhatsApp settings updated successfully.' });
                                },
                                onError: () => {
                                  toast({ title: 'Error', description: 'Failed to save settings.', variant: 'destructive' });
                                },
                              }
                            );
                          }}
                          isSaving={isSaving}
                        />
                      </CardContent>
                    </Card>
                  )}

                  {selectedChannel === 'webchat' && (
                    <Card>
                      <CardContent className="pt-6">
                        <div className="flex items-center gap-2 mb-6">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSelectedChannel(null)}
                            data-testid="button-back-webchat"
                          >
                            <ArrowLeft className="w-4 h-4" />
                          </Button>
                          <span className="text-sm text-muted-foreground">Back to Channels</span>
                        </div>

                        <WebChatConfig
                          bot={bot}
                          flows={flows as any[] || []}
                          onSave={(data) => {
                            if (!selectedBotId) return;
                            updateBot(
                              { id: selectedBotId, data },
                              {
                                onSuccess: () => {
                                  toast({ title: 'Saved', description: 'Web Chat widget settings updated successfully.' });
                                },
                                onError: () => {
                                  toast({ title: 'Error', description: 'Failed to save settings.', variant: 'destructive' });
                                },
                              }
                            );
                          }}
                          isSaving={isSaving}
                        />
                      </CardContent>
                    </Card>
                  )}

                  {selectedChannel === 'sms' && (
                    <Card>
                      <CardContent className="pt-6">
                        <div className="flex items-center gap-2 mb-6">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSelectedChannel(null)}
                            data-testid="button-back-sms"
                          >
                            <ArrowLeft className="w-4 h-4" />
                          </Button>
                          <span className="text-sm text-muted-foreground">Back to Channels</span>
                        </div>

                        <SMSConfig
                          bot={bot}
                          flows={flows as any[] || []}
                          onSave={(data) => {
                            if (!selectedBotId) return;
                            updateBot(
                              { id: selectedBotId, data },
                              {
                                onSuccess: () => {
                                  toast({ title: 'Saved', description: 'SMS settings updated successfully.' });
                                },
                                onError: () => {
                                  toast({ title: 'Error', description: 'Failed to save settings.', variant: 'destructive' });
                                },
                              }
                            );
                          }}
                          isSaving={isSaving}
                        />
                      </CardContent>
                    </Card>
                  )}

                  {selectedChannel === 'email' && (
                    <Card>
                      <CardContent className="pt-6">
                        <div className="flex items-center gap-2 mb-6">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSelectedChannel(null)}
                            data-testid="button-back-email"
                          >
                            <ArrowLeft className="w-4 h-4" />
                          </Button>
                          <span className="text-sm text-muted-foreground">Back to Channels</span>
                        </div>

                        <EmailConfig
                          bot={bot}
                          flows={flows as any[] || []}
                          onSave={(data) => {
                            if (!selectedBotId) return;
                            updateBot(
                              { id: selectedBotId, data },
                              {
                                onSuccess: () => {
                                  toast({ title: 'Saved', description: 'Email settings updated successfully.' });
                                },
                                onError: () => {
                                  toast({ title: 'Error', description: 'Failed to save settings.', variant: 'destructive' });
                                },
                              }
                            );
                          }}
                          isSaving={isSaving}
                        />
                      </CardContent>
                    </Card>
                  )}

                  {selectedChannel === 'telegram' && (
                    <Card>
                      <CardContent className="pt-6">
                        <div className="flex items-center gap-2 mb-6">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSelectedChannel(null)}
                            data-testid="button-back-telegram"
                          >
                            <ArrowLeft className="w-4 h-4" />
                          </Button>
                          <span className="text-sm text-muted-foreground">Back to Channels</span>
                        </div>

                        <TelegramConfig
                          bot={bot}
                          flows={flows as any[] || []}
                          onSave={(data) => {
                            if (!selectedBotId) return;
                            updateBot(
                              { id: selectedBotId, data },
                              {
                                onSuccess: () => {
                                  toast({ title: 'Saved', description: 'Telegram settings updated successfully.' });
                                },
                                onError: () => {
                                  toast({ title: 'Error', description: 'Failed to save settings.', variant: 'destructive' });
                                },
                              }
                            );
                          }}
                          isSaving={isSaving}
                        />
                      </CardContent>
                    </Card>
                  )}

                  {selectedChannel === 'wechat' && (
                    <Card>
                      <CardContent className="pt-6">
                        <div className="flex items-center gap-2 mb-6">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSelectedChannel(null)}
                            data-testid="button-back-wechat"
                          >
                            <ArrowLeft className="w-4 h-4" />
                          </Button>
                          <span className="text-sm text-muted-foreground">Back to Channels</span>
                        </div>

                        <WeChatConfig
                          bot={bot}
                          flows={flows as any[] || []}
                          onSave={(data) => {
                            if (!selectedBotId) return;
                            updateBot(
                              { id: selectedBotId, data },
                              {
                                onSuccess: () => {
                                  toast({ title: 'Saved', description: 'WeChat settings updated successfully.' });
                                },
                                onError: () => {
                                  toast({ title: 'Error', description: 'Failed to save settings.', variant: 'destructive' });
                                },
                              }
                            );
                          }}
                          isSaving={isSaving}
                        />
                      </CardContent>
                    </Card>
                  )}

                  {selectedChannel === 'tiktok' && (
                    <Card>
                      <CardContent className="pt-6">
                        <div className="flex items-center gap-2 mb-6">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSelectedChannel(null)}
                            data-testid="button-back-tiktok"
                          >
                            <ArrowLeft className="w-4 h-4" />
                          </Button>
                          <span className="text-sm text-muted-foreground">Back to Channels</span>
                        </div>

                        <TikTokConfig
                          bot={bot}
                          flows={flows as any[] || []}
                          onSave={(data) => {
                            if (!selectedBotId) return;
                            updateBot(
                              { id: selectedBotId, data },
                              {
                                onSuccess: () => {
                                  toast({ title: 'Saved', description: 'TikTok settings updated successfully.' });
                                },
                                onError: () => {
                                  toast({ title: 'Error', description: 'Failed to save settings.', variant: 'destructive' });
                                },
                              }
                            );
                          }}
                          isSaving={isSaving}
                        />
                      </CardContent>
                    </Card>
                  )}

                  {selectedChannel === 'voice' && (
                    <Card>
                      <CardContent className="pt-6">
                        <div className="flex items-center gap-2 mb-6">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSelectedChannel(null)}
                            data-testid="button-back-voice"
                          >
                            <ArrowLeft className="w-4 h-4" />
                          </Button>
                          <span className="text-sm text-muted-foreground">Back to Channels</span>
                        </div>

                        <VoiceConfig
                          bot={bot}
                          flows={flows as any[] || []}
                          onSave={(data) => {
                            if (!selectedBotId) return;
                            updateBot(
                              { id: selectedBotId, data },
                              {
                                onSuccess: () => {
                                  toast({ title: 'Saved', description: 'Voice / IVR settings updated successfully.' });
                                },
                                onError: () => {
                                  toast({ title: 'Error', description: 'Failed to save settings.', variant: 'destructive' });
                                },
                              }
                            );
                          }}
                          isSaving={isSaving}
                        />
                      </CardContent>
                    </Card>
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
