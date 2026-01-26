import { useRoute, Link } from 'wouter';
import { AppLayout } from '@/components/layout/AppLayout';
import { useBot, useUpdateBot } from '@/hooks/use-bots';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Save, ChevronLeft, ChevronRight, Settings, Users, Palette, Puzzle, MessageCircle, Mail, ArrowLeft } from 'lucide-react';
import { SiFacebook, SiWhatsapp, SiInstagram, SiTelegram } from 'react-icons/si';
import { useToast } from '@/hooks/use-toast';
import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { MessengerConfig } from '@/components/channels/MessengerConfig';
import { WebChatConfig } from '@/components/channels/WebChatConfig';
import CustomizationsTab from '@/components/customizations/CustomizationsTab';

interface Channel {
  id: string;
  name: string;
  icon: React.ReactNode;
  color: string;
  configured?: boolean;
  comingSoon?: boolean;
}

export default function BotSettings() {
  const [, params] = useRoute('/bot/:id/settings');
  const botId = params ? parseInt(params.id) : 0;
  
  const { data: bot, isLoading } = useBot(botId);
  const { mutate: updateBot, isPending: isSaving } = useUpdateBot();
  const { toast } = useToast();
  
  const { data: flows } = useQuery({
    queryKey: ['/api/bots', botId, 'flows'],
    enabled: !!botId,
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
      { id: botId, data: dataToSave },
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
      comingSoon: true,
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
      name: 'Web Chatbot',
      icon: <MessageCircle className="w-5 h-5" />,
      color: 'text-foreground',
      configured: true,
    },
    {
      id: 'sms',
      name: 'SMS',
      icon: <MessageCircle className="w-5 h-5" />,
      color: 'text-purple-500',
      comingSoon: true,
    },
    {
      id: 'telegram',
      name: 'Telegram',
      icon: <SiTelegram className="w-5 h-5" />,
      color: 'text-sky-500',
      comingSoon: true,
    },
    {
      id: 'viber',
      name: 'Viber',
      icon: <MessageCircle className="w-5 h-5" />,
      color: 'text-purple-600',
      comingSoon: true,
    },
    {
      id: 'email',
      name: 'Email',
      icon: <Mail className="w-5 h-5" />,
      color: 'text-foreground',
      comingSoon: true,
    },
  ];

  const [selectedChannel, setSelectedChannel] = useState<string | null>(null);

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

            {selectedChannel === 'facebook' && (
              <Card className="mt-6">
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
                      updateBot(
                        { id: botId, data },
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
              <Card className="mt-6">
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
                      updateBot(
                        { id: botId, data },
                        {
                          onSuccess: () => {
                            toast({ title: 'Saved', description: 'Web chat settings updated successfully.' });
                          },
                          onError: () => {
                            toast({ title: 'Error', description: 'Failed to save settings.', variant: 'destructive' });
                          },
                        }
                      );
                    }}
                    isSaving={isSaving}
                  />

                  <Card className="mt-6">
                    <CardHeader>
                      <CardTitle className="text-sm">Embed Code</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="p-4 bg-muted rounded-lg">
                        <pre className="text-xs bg-background p-3 rounded border overflow-x-auto">
                          {`<script src="${window.location.origin}/widget.js" data-bot-id="${botId}"></script>`}
                        </pre>
                      </div>
                      <p className="text-sm text-muted-foreground mt-3">
                        Copy this code and paste it before the closing &lt;/body&gt; tag on your website.
                      </p>
                    </CardContent>
                  </Card>
                </CardContent>
              </Card>
            )}

            {selectedChannel === 'instagram' && (
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <SiInstagram className="w-5 h-5 text-pink-500" />
                    Instagram Configuration
                  </CardTitle>
                  <CardDescription>Connect your Instagram Business account to receive DMs</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {(bot as any)?.hasMetaIntegration && (
                    <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                      <p className="text-sm text-green-700 dark:text-green-300">Instagram is connected via Meta. Uses the same credentials as Facebook Messenger.</p>
                    </div>
                  )}
                  <p className="text-sm text-muted-foreground">
                    Instagram messaging uses the same Meta Graph API credentials as Facebook Messenger. Configure your Facebook Messenger integration to enable Instagram DMs.
                  </p>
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
                <div className="text-center py-8 text-muted-foreground">
                  <Puzzle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Third-party integrations coming soon</p>
                  <p className="text-sm mt-1">Connect to CRMs, payment processors, and more</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="admins" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Team Admins
                </CardTitle>
                <CardDescription>Manage who can access and edit this bot</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Team management coming soon</p>
                  <p className="text-sm mt-1">Invite team members to collaborate on your bot</p>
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
