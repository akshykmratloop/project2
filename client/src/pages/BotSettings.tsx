import { useRoute, Link } from 'wouter';
import { AppLayout } from '@/components/layout/AppLayout';
import { useBot, useUpdateBot } from '@/hooks/use-bots';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Save, ChevronLeft, Facebook, Twitter, Globe, MessageSquare } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';

export default function BotSettings() {
  const [, params] = useRoute('/bot/:id/settings');
  const botId = params ? parseInt(params.id) : 0;
  
  const { data: bot, isLoading } = useBot(botId);
  const { mutate: updateBot, isPending: isSaving } = useUpdateBot();
  const { toast } = useToast();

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
      // Only prefill non-sensitive fields - credentials are write-only
      setFormData({
        name: bot.name || '',
        description: bot.description || '',
        metaPageToken: '', // Never prefill credentials
        metaVerifyToken: '',
        xApiKey: '',
        xApiSecret: '',
        xAccessToken: '',
        xAccessSecret: '',
      });
    }
  }, [bot]);

  const handleSave = () => {
    // Only send non-empty credential fields to avoid overwriting with empty strings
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
          // Clear credential fields after save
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
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="general" className="gap-2" data-testid="tab-general">
              <Globe className="w-4 h-4" />
              General
            </TabsTrigger>
            <TabsTrigger value="webchat" className="gap-2" data-testid="tab-webchat">
              <MessageSquare className="w-4 h-4" />
              Web Chat
            </TabsTrigger>
            <TabsTrigger value="meta" className="gap-2" data-testid="tab-meta">
              <Facebook className="w-4 h-4" />
              Meta
            </TabsTrigger>
            <TabsTrigger value="x" className="gap-2" data-testid="tab-x">
              <Twitter className="w-4 h-4" />
              X (Twitter)
            </TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>General Settings</CardTitle>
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

          <TabsContent value="webchat" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  Web Chat Widget
                </CardTitle>
                <CardDescription>
                  Embed your bot on any website using the chat widget
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm font-medium mb-2">Embed Code</p>
                  <pre className="text-xs bg-background p-3 rounded border overflow-x-auto">
                    {`<script src="${window.location.origin}/widget.js" data-bot-id="${botId}"></script>`}
                  </pre>
                </div>
                <p className="text-sm text-muted-foreground">
                  Copy this code and paste it before the closing &lt;/body&gt; tag on your website.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="meta" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Facebook className="w-5 h-5 text-blue-600" />
                  Meta (Facebook/Instagram)
                  <Badge variant="outline" className="ml-2">Coming Soon</Badge>
                </CardTitle>
                <CardDescription>
                  Connect your Facebook Page or Instagram account to receive messages
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {(bot as any)?.hasMetaIntegration && (
                  <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg mb-4">
                    <p className="text-sm text-green-700 dark:text-green-300">Meta integration is configured. Enter new credentials to update.</p>
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="metaPageToken">Page Access Token</Label>
                  <Input
                    id="metaPageToken"
                    type="password"
                    value={formData.metaPageToken}
                    onChange={(e) => setFormData((prev) => ({ ...prev, metaPageToken: e.target.value }))}
                    placeholder={((bot as any)?.hasMetaIntegration) ? "Enter new token to update" : "EAAxxxxxx..."}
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
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm font-medium mb-2">Webhook URL</p>
                  <code className="text-xs bg-background px-2 py-1 rounded">
                    {window.location.origin}/api/webhooks/meta
                  </code>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="x" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Twitter className="w-5 h-5 text-sky-500" />
                  X (Twitter)
                  <Badge variant="outline" className="ml-2">Coming Soon</Badge>
                </CardTitle>
                <CardDescription>
                  Connect your X account to respond to DMs and mentions
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {(bot as any)?.hasXIntegration && (
                  <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg mb-4">
                    <p className="text-sm text-green-700 dark:text-green-300">X integration is configured. Enter new credentials to update.</p>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="xApiKey">API Key</Label>
                    <Input
                      id="xApiKey"
                      type="password"
                      value={formData.xApiKey}
                      onChange={(e) => setFormData((prev) => ({ ...prev, xApiKey: e.target.value }))}
                      placeholder={((bot as any)?.hasXIntegration) ? "Enter new key to update" : "API Key"}
                      data-testid="input-x-api-key"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="xApiSecret">API Secret</Label>
                    <Input
                      id="xApiSecret"
                      type="password"
                      value={formData.xApiSecret}
                      onChange={(e) => setFormData((prev) => ({ ...prev, xApiSecret: e.target.value }))}
                      placeholder="API Secret"
                      data-testid="input-x-api-secret"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="xAccessToken">Access Token</Label>
                    <Input
                      id="xAccessToken"
                      type="password"
                      value={formData.xAccessToken}
                      onChange={(e) => setFormData((prev) => ({ ...prev, xAccessToken: e.target.value }))}
                      placeholder="Access Token"
                      data-testid="input-x-access-token"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="xAccessSecret">Access Token Secret</Label>
                    <Input
                      id="xAccessSecret"
                      type="password"
                      value={formData.xAccessSecret}
                      onChange={(e) => setFormData((prev) => ({ ...prev, xAccessSecret: e.target.value }))}
                      placeholder="Access Token Secret"
                      data-testid="input-x-access-secret"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
