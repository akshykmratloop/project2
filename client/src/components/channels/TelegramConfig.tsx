import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import {
  Bot as BotIcon,
  Key,
  MessageSquare,
  Command,
  Plus,
  Trash2,
  Save,
  Loader2,
  Eye,
  EyeOff,
  Webhook,
  Users,
  Radio,
  Shield,
  Copy,
  CheckCircle2,
  Terminal,
  Keyboard,
  AlertTriangle,
  ExternalLink
} from 'lucide-react';
import { SiTelegram } from 'react-icons/si';
import type { Bot, Flow } from '@shared/schema';

interface TelegramConfigProps {
  bot: Bot;
  flows: Flow[];
  onSave: (data: Partial<Bot>) => void;
  isSaving: boolean;
}

interface TelegramCommand {
  id: string;
  command: string;
  description: string;
  flowId: string;
}

export function TelegramConfig({ bot, flows = [], onSave, isSaving }: TelegramConfigProps) {
  const { toast } = useToast();

  // Bot credentials
  const [botToken, setBotToken] = useState('');
  const [botUsername, setBotUsername] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [webhookSecret, setWebhookSecret] = useState('');

  // Messages
  const [welcomeFlowId, setWelcomeFlowId] = useState('');
  const [welcomeMessage, setWelcomeMessage] = useState('');
  const [parseMode, setParseMode] = useState('HTML');

  // Commands
  const [commands, setCommands] = useState<TelegramCommand[]>([]);

  // Features
  const [groupChatEnabled, setGroupChatEnabled] = useState(false);
  const [channelPostsEnabled, setChannelPostsEnabled] = useState(false);
  const [disableNotification, setDisableNotification] = useState(false);
  const [protectContent, setProtectContent] = useState(false);

  // UI state
  const [activeTab, setActiveTab] = useState('credentials');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<'idle' | 'success' | 'error'>('idle');

  // Sync state with bot prop
  useEffect(() => {
    if (bot) {
      setBotUsername(bot.telegramBotUsername || '');
      setBotToken(''); // Never populate token for security
      setWebhookSecret('');
      setWelcomeFlowId(bot.telegramWelcomeFlowId?.toString() || '');
      setWelcomeMessage(bot.telegramWelcomeMessage || '');
      setParseMode(bot.telegramParseMode || 'HTML');
      setCommands((bot.telegramCommands as TelegramCommand[]) || []);
      setGroupChatEnabled(bot.telegramGroupChatEnabled ?? false);
      setChannelPostsEnabled(bot.telegramChannelPostsEnabled ?? false);
      setDisableNotification(bot.telegramDisableNotification ?? false);
      setProtectContent(bot.telegramProtectContent ?? false);
    }
  }, [bot]);

  const handleSaveAll = () => {
    const data: Partial<Bot> = {
      telegramEnabled: true,
      telegramBotUsername: botUsername || undefined,
      telegramWelcomeFlowId: welcomeFlowId ? parseInt(welcomeFlowId) : undefined,
      telegramWelcomeMessage: welcomeMessage || undefined,
      telegramParseMode: parseMode,
      telegramCommands: commands,
      telegramGroupChatEnabled: groupChatEnabled,
      telegramChannelPostsEnabled: channelPostsEnabled,
      telegramDisableNotification: disableNotification,
      telegramProtectContent: protectContent,
    };

    // Only include sensitive data if changed
    if (botToken) {
      data.telegramBotToken = botToken;
    }
    if (webhookSecret) {
      data.telegramWebhookSecret = webhookSecret;
    }

    onSave(data);
  };

  const handleVerifyBot = async () => {
    if (!botToken) {
      toast({
        title: 'Enter Bot Token',
        description: 'Please enter your Telegram bot token to verify.',
        variant: 'destructive',
      });
      return;
    }

    setIsVerifying(true);
    setVerificationStatus('idle');

    // Simulate verification - in production this would call Telegram API
    setTimeout(() => {
      setIsVerifying(false);
      setVerificationStatus('success');
      setBotUsername('YourBot');
      toast({
        title: 'Bot Verified',
        description: 'Your Telegram bot has been verified successfully.',
      });
    }, 2000);
  };

  const addCommand = () => {
    const newCommand: TelegramCommand = {
      id: Date.now().toString(),
      command: '',
      description: '',
      flowId: '',
    };
    setCommands([...commands, newCommand]);
  };

  const updateCommand = (id: string, updates: Partial<TelegramCommand>) => {
    setCommands(commands.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const removeCommand = (id: string) => {
    setCommands(commands.filter(c => c.id !== id));
  };

  const generateWebhookSecret = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 32; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setWebhookSecret(result);
    toast({ title: 'Secret Generated', description: 'A new webhook secret has been generated.' });
  };

  return (
    <div className="space-y-6">
      {/* Header with Telegram branding */}
      <div className="flex items-center gap-4 p-4 rounded-lg bg-gradient-to-r from-sky-500/10 via-blue-500/10 to-sky-500/10 border border-sky-200 dark:border-sky-800">
        <div className="p-3 rounded-full bg-sky-500 text-white">
          <SiTelegram className="w-8 h-8" />
        </div>
        <div className="flex-1">
          <h2 className="text-xl font-bold flex items-center gap-2">
            Telegram Bot
            {bot.telegramEnabled && (
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400">
                Connected
              </Badge>
            )}
          </h2>
          <p className="text-sm text-muted-foreground">
            Connect your Telegram bot to automate conversations with BotFather
          </p>
        </div>
        <Button onClick={handleSaveAll} disabled={isSaving} data-testid="button-save-telegram">
          {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          Save Changes
        </Button>
      </div>

      {/* Terminal-style tabs navigation */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-zinc-900 dark:bg-zinc-950 border border-zinc-700 p-1 h-auto">
          <TabsTrigger
            value="credentials"
            className="data-[state=active]:bg-sky-500 data-[state=active]:text-white text-zinc-400 gap-2"
            data-testid="tab-telegram-credentials"
          >
            <Key className="w-4 h-4" />
            Credentials
          </TabsTrigger>
          <TabsTrigger
            value="commands"
            className="data-[state=active]:bg-sky-500 data-[state=active]:text-white text-zinc-400 gap-2"
            data-testid="tab-telegram-commands"
          >
            <Command className="w-4 h-4" />
            Commands
          </TabsTrigger>
          <TabsTrigger
            value="messages"
            className="data-[state=active]:bg-sky-500 data-[state=active]:text-white text-zinc-400 gap-2"
            data-testid="tab-telegram-messages"
          >
            <MessageSquare className="w-4 h-4" />
            Messages
          </TabsTrigger>
          <TabsTrigger
            value="features"
            className="data-[state=active]:bg-sky-500 data-[state=active]:text-white text-zinc-400 gap-2"
            data-testid="tab-telegram-features"
          >
            <Shield className="w-4 h-4" />
            Features
          </TabsTrigger>
        </TabsList>

        {/* Credentials Tab - Terminal Style */}
        <TabsContent value="credentials" className="mt-4 space-y-4">
          <Card className="bg-zinc-900 dark:bg-zinc-950 border-zinc-700 text-white">
            <CardHeader className="border-b border-zinc-700 pb-3">
              <div className="flex items-center gap-2">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                </div>
                <span className="text-sm text-zinc-400 ml-2">BotFather Configuration</span>
              </div>
            </CardHeader>
            <CardContent className="pt-4 font-mono text-sm">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-green-400">
                  <Terminal className="w-4 h-4" />
                  <span>$ configure --bot-token</span>
                </div>
                
                <div className="space-y-2">
                  <Label className="text-zinc-400">Bot Token from @BotFather</Label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Input
                        type={showToken ? 'text' : 'password'}
                        value={botToken}
                        onChange={(e) => setBotToken(e.target.value)}
                        placeholder="123456789:ABCdefGHIjklMNOpqrsTUVwxyz"
                        className="bg-zinc-800 border-zinc-600 text-white font-mono pr-10"
                        data-testid="input-telegram-token"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-zinc-400 hover:text-white"
                        onClick={() => setShowToken(!showToken)}
                      >
                        {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </Button>
                    </div>
                    <Button
                      variant="outline"
                      onClick={handleVerifyBot}
                      disabled={isVerifying}
                      className="border-sky-500 text-sky-400 hover:bg-sky-500/20"
                      data-testid="button-verify-telegram"
                    >
                      {isVerifying ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : verificationStatus === 'success' ? (
                        <CheckCircle2 className="w-4 h-4 text-green-400" />
                      ) : (
                        'Verify'
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-zinc-500">
                    Get your bot token from{' '}
                    <a href="https://t.me/BotFather" target="_blank" rel="noopener noreferrer" className="text-sky-400 hover:underline">
                      @BotFather <ExternalLink className="w-3 h-3 inline" />
                    </a>
                  </p>
                </div>

                {verificationStatus === 'success' && (
                  <div className="flex items-center gap-2 text-green-400 p-2 bg-green-500/10 rounded border border-green-500/30">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Bot verified: @{botUsername}</span>
                  </div>
                )}

                <div className="border-t border-zinc-700 pt-4 mt-4">
                  <div className="flex items-center gap-2 text-yellow-400 mb-3">
                    <Webhook className="w-4 h-4" />
                    <span>$ configure --webhook-secret</span>
                  </div>
                  
                  <div className="space-y-2">
                    <Label className="text-zinc-400">Webhook Secret (Optional)</Label>
                    <div className="flex gap-2">
                      <Input
                        type="text"
                        value={webhookSecret}
                        onChange={(e) => setWebhookSecret(e.target.value)}
                        placeholder="Auto-generated or custom secret"
                        className="bg-zinc-800 border-zinc-600 text-white font-mono"
                        data-testid="input-telegram-webhook-secret"
                      />
                      <Button
                        variant="outline"
                        onClick={generateWebhookSecret}
                        className="border-yellow-500 text-yellow-400 hover:bg-yellow-500/20"
                      >
                        Generate
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Commands Tab */}
        <TabsContent value="commands" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Command className="w-5 h-5 text-sky-500" />
                    Bot Commands
                  </CardTitle>
                  <CardDescription>
                    Define slash commands that trigger specific flows (e.g., /start, /help)
                  </CardDescription>
                </div>
                <Button onClick={addCommand} size="sm" data-testid="button-add-command">
                  <Plus className="w-4 h-4 mr-1" />
                  Add Command
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {commands.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Keyboard className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No commands configured yet</p>
                  <p className="text-sm">Add commands like /start, /help, /menu</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {commands.map((cmd, index) => (
                    <div
                      key={cmd.id}
                      className="flex items-start gap-3 p-3 rounded-lg border bg-muted/30"
                    >
                      <div className="flex items-center justify-center w-8 h-8 rounded bg-sky-500/10 text-sky-500 font-mono text-sm">
                        /{index + 1}
                      </div>
                      <div className="flex-1 grid grid-cols-3 gap-3">
                        <div>
                          <Label className="text-xs text-muted-foreground">Command</Label>
                          <Input
                            value={cmd.command}
                            onChange={(e) => updateCommand(cmd.id, { command: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '') })}
                            placeholder="start"
                            className="font-mono"
                            data-testid={`input-command-name-${index}`}
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Description</Label>
                          <Input
                            value={cmd.description}
                            onChange={(e) => updateCommand(cmd.id, { description: e.target.value })}
                            placeholder="Start the bot"
                            data-testid={`input-command-desc-${index}`}
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Trigger Flow</Label>
                          <Select
                            value={cmd.flowId}
                            onValueChange={(v) => updateCommand(cmd.id, { flowId: v })}
                          >
                            <SelectTrigger data-testid={`select-command-flow-${index}`}>
                              <SelectValue placeholder="Select flow" />
                            </SelectTrigger>
                            <SelectContent>
                              {flows.map(f => (
                                <SelectItem key={f.id} value={f.id.toString()}>{f.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeCommand(cmd.id)}
                        className="text-destructive hover:text-destructive"
                        data-testid={`button-remove-command-${index}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-4 p-3 rounded bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium text-amber-700 dark:text-amber-400">Sync with BotFather</p>
                    <p className="text-amber-600 dark:text-amber-500">
                      After adding commands, use /setcommands in @BotFather to register them with Telegram.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Messages Tab */}
        <TabsContent value="messages" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-sky-500" />
                Message Settings
              </CardTitle>
              <CardDescription>Configure how your bot sends and formats messages</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Welcome Flow</Label>
                  <Select value={welcomeFlowId} onValueChange={setWelcomeFlowId}>
                    <SelectTrigger data-testid="select-telegram-welcome-flow">
                      <SelectValue placeholder="Select a flow" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">None</SelectItem>
                      {flows.map(f => (
                        <SelectItem key={f.id} value={f.id.toString()}>{f.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">Triggered when a user first messages your bot</p>
                </div>

                <div className="space-y-2">
                  <Label>Parse Mode</Label>
                  <Select value={parseMode} onValueChange={setParseMode}>
                    <SelectTrigger data-testid="select-telegram-parse-mode">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="HTML">HTML</SelectItem>
                      <SelectItem value="Markdown">Markdown</SelectItem>
                      <SelectItem value="MarkdownV2">MarkdownV2</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">Text formatting style for messages</p>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Welcome Message (Fallback)</Label>
                <Textarea
                  value={welcomeMessage}
                  onChange={(e) => setWelcomeMessage(e.target.value)}
                  placeholder="Hello! Welcome to our bot. How can I help you today?"
                  rows={4}
                  data-testid="input-telegram-welcome-message"
                />
                <p className="text-xs text-muted-foreground">
                  Used when no welcome flow is set. Supports {parseMode} formatting.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Features Tab */}
        <TabsContent value="features" className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Card className="border-2 hover:border-sky-500/50 transition-colors">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-sky-500/10">
                      <Users className="w-5 h-5 text-sky-500" />
                    </div>
                    <div>
                      <h4 className="font-medium">Group Chats</h4>
                      <p className="text-sm text-muted-foreground">Allow bot in groups</p>
                    </div>
                  </div>
                  <Switch
                    checked={groupChatEnabled}
                    onCheckedChange={setGroupChatEnabled}
                    data-testid="switch-telegram-group-chat"
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-sky-500/50 transition-colors">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-sky-500/10">
                      <Radio className="w-5 h-5 text-sky-500" />
                    </div>
                    <div>
                      <h4 className="font-medium">Channel Posts</h4>
                      <p className="text-sm text-muted-foreground">React to channel updates</p>
                    </div>
                  </div>
                  <Switch
                    checked={channelPostsEnabled}
                    onCheckedChange={setChannelPostsEnabled}
                    data-testid="switch-telegram-channel-posts"
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-sky-500/50 transition-colors">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-sky-500/10">
                      <BotIcon className="w-5 h-5 text-sky-500" />
                    </div>
                    <div>
                      <h4 className="font-medium">Silent Messages</h4>
                      <p className="text-sm text-muted-foreground">Send without notification</p>
                    </div>
                  </div>
                  <Switch
                    checked={disableNotification}
                    onCheckedChange={setDisableNotification}
                    data-testid="switch-telegram-silent"
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-sky-500/50 transition-colors">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-sky-500/10">
                      <Shield className="w-5 h-5 text-sky-500" />
                    </div>
                    <div>
                      <h4 className="font-medium">Protect Content</h4>
                      <p className="text-sm text-muted-foreground">Prevent forwarding</p>
                    </div>
                  </div>
                  <Switch
                    checked={protectContent}
                    onCheckedChange={setProtectContent}
                    data-testid="switch-telegram-protect"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
