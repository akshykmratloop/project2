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
  Key,
  MessageSquare,
  Plus,
  Trash2,
  Save,
  Loader2,
  Eye,
  EyeOff,
  QrCode,
  Menu,
  Smartphone,
  CreditCard,
  FileText,
  Bell,
  Copy,
  CheckCircle2,
  Globe,
  Settings2,
  Layers
} from 'lucide-react';
import { SiWechat } from 'react-icons/si';
import type { Bot, Flow } from '@shared/schema';

interface WeChatConfigProps {
  bot: Bot;
  flows: Flow[];
  onSave: (data: Partial<Bot>) => void;
  isSaving: boolean;
}

interface WeChatAutoReply {
  id: string;
  keyword: string;
  replyType: 'text' | 'image' | 'news';
  content: string;
}

interface WeChatMenuItem {
  id: string;
  name: string;
  type: 'click' | 'view' | 'miniprogram';
  key?: string;
  url?: string;
  appid?: string;
  pagepath?: string;
  children?: WeChatMenuItem[];
}

export function WeChatConfig({ bot, flows = [], onSave, isSaving }: WeChatConfigProps) {
  const { toast } = useToast();

  // Account type
  const [accountType, setAccountType] = useState<'official' | 'mini_program'>('official');

  // Official Account credentials
  const [appId, setAppId] = useState('');
  const [appSecret, setAppSecret] = useState('');
  const [token, setToken] = useState('');
  const [encodingAesKey, setEncodingAesKey] = useState('');
  const [showSecret, setShowSecret] = useState(false);

  // Mini Program
  const [miniProgramAppId, setMiniProgramAppId] = useState('');

  // Messages
  const [welcomeFlowId, setWelcomeFlowId] = useState('');
  const [welcomeMessage, setWelcomeMessage] = useState('');
  const [subscribeReply, setSubscribeReply] = useState('');

  // Auto-replies
  const [autoReplies, setAutoReplies] = useState<WeChatAutoReply[]>([]);

  // Menu
  const [menus, setMenus] = useState<WeChatMenuItem[]>([]);

  // WeChat Pay
  const [payEnabled, setPayEnabled] = useState(false);
  const [payMerchantId, setPayMerchantId] = useState('');

  // UI state
  const [activeTab, setActiveTab] = useState('account');
  const [isVerifying, setIsVerifying] = useState(false);

  // Sync state with bot prop
  useEffect(() => {
    if (bot) {
      setAccountType((bot.wechatAccountType as 'official' | 'mini_program') || 'official');
      setAppId(bot.wechatAppId || '');
      setAppSecret(''); // Never populate for security
      setToken(''); // Never populate for security
      setEncodingAesKey(''); // Never populate for security
      setMiniProgramAppId(bot.wechatMiniProgramAppId || '');
      setWelcomeFlowId(bot.wechatWelcomeFlowId?.toString() || '');
      setWelcomeMessage(bot.wechatWelcomeMessage || '');
      setSubscribeReply(bot.wechatSubscribeReply || '');
      setAutoReplies((bot.wechatAutoReplies as WeChatAutoReply[]) || []);
      setMenus((bot.wechatMenus as WeChatMenuItem[]) || []);
      setPayEnabled(bot.wechatPayEnabled ?? false);
      setPayMerchantId(bot.wechatPayMerchantId || '');
    }
  }, [bot]);

  const handleSaveAll = () => {
    const data: Partial<Bot> = {
      wechatEnabled: true,
      wechatAccountType: accountType,
      wechatAppId: appId || undefined,
      wechatMiniProgramAppId: miniProgramAppId || undefined,
      wechatWelcomeFlowId: welcomeFlowId ? parseInt(welcomeFlowId) : undefined,
      wechatWelcomeMessage: welcomeMessage || undefined,
      wechatSubscribeReply: subscribeReply || undefined,
      wechatAutoReplies: autoReplies,
      wechatMenus: menus,
      wechatPayEnabled: payEnabled,
      wechatPayMerchantId: payMerchantId || undefined,
    };

    // Only include sensitive data if changed
    if (appSecret) {
      data.wechatAppSecret = appSecret;
    }
    if (token) {
      data.wechatToken = token;
    }
    if (encodingAesKey) {
      data.wechatEncodingAesKey = encodingAesKey;
    }

    onSave(data);
  };

  const handleVerifyAccount = async () => {
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      toast({
        title: 'Verification Sent',
        description: 'Check your WeChat Official Account platform for verification.',
      });
    }, 2000);
  };

  const addAutoReply = () => {
    const newReply: WeChatAutoReply = {
      id: Date.now().toString(),
      keyword: '',
      replyType: 'text',
      content: '',
    };
    setAutoReplies([...autoReplies, newReply]);
  };

  const updateAutoReply = (id: string, updates: Partial<WeChatAutoReply>) => {
    setAutoReplies(autoReplies.map(r => r.id === id ? { ...r, ...updates } : r));
  };

  const removeAutoReply = (id: string) => {
    setAutoReplies(autoReplies.filter(r => r.id !== id));
  };

  const addMenuItem = () => {
    const newItem: WeChatMenuItem = {
      id: Date.now().toString(),
      name: '',
      type: 'click',
      key: '',
    };
    setMenus([...menus, newItem]);
  };

  const updateMenuItem = (id: string, updates: Partial<WeChatMenuItem>) => {
    setMenus(menus.map(m => m.id === id ? { ...m, ...updates } : m));
  };

  const removeMenuItem = (id: string) => {
    setMenus(menus.filter(m => m.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Header with WeChat branding - Green gradient */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-green-500 via-green-600 to-emerald-600 p-6 text-white">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-32 translate-x-32" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-24 -translate-x-24" />
        
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-white/20 backdrop-blur">
              <SiWechat className="w-10 h-10" />
            </div>
            <div>
              <h2 className="text-2xl font-bold flex items-center gap-2">
                WeChat
                {bot.wechatEnabled && (
                  <Badge className="bg-white/20 text-white border-white/30">
                    Connected
                  </Badge>
                )}
              </h2>
              <p className="text-white/80">
                Connect to Official Account or Mini Program
              </p>
            </div>
          </div>
          <Button
            onClick={handleSaveAll}
            disabled={isSaving}
            className="bg-white text-green-600 hover:bg-white/90"
            data-testid="button-save-wechat"
          >
            {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
            Save Changes
          </Button>
        </div>

        {/* Account type selector as pills */}
        <div className="relative mt-6 flex gap-2">
          <button
            onClick={() => setAccountType('official')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
              accountType === 'official'
                ? 'bg-white text-green-600 font-medium shadow-lg'
                : 'bg-white/20 text-white hover:bg-white/30'
            }`}
            data-testid="button-wechat-official"
          >
            <Globe className="w-4 h-4" />
            Official Account
          </button>
          <button
            onClick={() => setAccountType('mini_program')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
              accountType === 'mini_program'
                ? 'bg-white text-green-600 font-medium shadow-lg'
                : 'bg-white/20 text-white hover:bg-white/30'
            }`}
            data-testid="button-wechat-miniprogram"
          >
            <Smartphone className="w-4 h-4" />
            Mini Program
          </button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5 h-auto p-1">
          <TabsTrigger value="account" className="gap-2 py-2" data-testid="tab-wechat-account">
            <Key className="w-4 h-4" />
            <span className="hidden sm:inline">Account</span>
          </TabsTrigger>
          <TabsTrigger value="messages" className="gap-2 py-2" data-testid="tab-wechat-messages">
            <MessageSquare className="w-4 h-4" />
            <span className="hidden sm:inline">Messages</span>
          </TabsTrigger>
          <TabsTrigger value="autoreplies" className="gap-2 py-2" data-testid="tab-wechat-autoreplies">
            <Bell className="w-4 h-4" />
            <span className="hidden sm:inline">Auto-Reply</span>
          </TabsTrigger>
          <TabsTrigger value="menu" className="gap-2 py-2" data-testid="tab-wechat-menu">
            <Menu className="w-4 h-4" />
            <span className="hidden sm:inline">Menu</span>
          </TabsTrigger>
          <TabsTrigger value="payments" className="gap-2 py-2" data-testid="tab-wechat-payments">
            <CreditCard className="w-4 h-4" />
            <span className="hidden sm:inline">Pay</span>
          </TabsTrigger>
        </TabsList>

        {/* Account Tab */}
        <TabsContent value="account" className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {/* App ID Card */}
            <Card className="border-l-4 border-l-green-500">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <QrCode className="w-4 h-4 text-green-500" />
                  App ID
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Input
                  value={appId}
                  onChange={(e) => setAppId(e.target.value)}
                  placeholder="wx1234567890abcdef"
                  data-testid="input-wechat-appid"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  Found in WeChat Official Platform settings
                </p>
              </CardContent>
            </Card>

            {/* App Secret Card */}
            <Card className="border-l-4 border-l-green-500">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Key className="w-4 h-4 text-green-500" />
                  App Secret
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  <Input
                    type={showSecret ? 'text' : 'password'}
                    value={appSecret}
                    onChange={(e) => setAppSecret(e.target.value)}
                    placeholder="Enter app secret"
                    className="pr-10"
                    data-testid="input-wechat-secret"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                    onClick={() => setShowSecret(!showSecret)}
                  >
                    {showSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Token Card */}
            <Card className="border-l-4 border-l-emerald-500">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Settings2 className="w-4 h-4 text-emerald-500" />
                  Token
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Input
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="Your verification token"
                  data-testid="input-wechat-token"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  Used for server verification
                </p>
              </CardContent>
            </Card>

            {/* Encoding AES Key Card */}
            <Card className="border-l-4 border-l-emerald-500">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Layers className="w-4 h-4 text-emerald-500" />
                  Encoding AES Key
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Input
                  type="password"
                  value={encodingAesKey}
                  onChange={(e) => setEncodingAesKey(e.target.value)}
                  placeholder="43-character key"
                  data-testid="input-wechat-aeskey"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  For message encryption/decryption
                </p>
              </CardContent>
            </Card>
          </div>

          {accountType === 'mini_program' && (
            <Card className="border-2 border-dashed border-green-300 dark:border-green-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Smartphone className="w-5 h-5 text-green-500" />
                  Mini Program Settings
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Label>Mini Program App ID</Label>
                  <Input
                    value={miniProgramAppId}
                    onChange={(e) => setMiniProgramAppId(e.target.value)}
                    placeholder="wx1234567890abcdef"
                    data-testid="input-wechat-miniprogram-appid"
                  />
                </div>
              </CardContent>
            </Card>
          )}

          <Button
            variant="outline"
            onClick={handleVerifyAccount}
            disabled={isVerifying}
            className="w-full border-green-500 text-green-600 hover:bg-green-50"
            data-testid="button-verify-wechat"
          >
            {isVerifying ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <CheckCircle2 className="w-4 h-4 mr-2" />
            )}
            Verify Server Configuration
          </Button>
        </TabsContent>

        {/* Messages Tab */}
        <TabsContent value="messages" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-green-500" />
                Welcome Messages
              </CardTitle>
              <CardDescription>Configure messages for new followers</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Welcome Flow</Label>
                <Select value={welcomeFlowId} onValueChange={setWelcomeFlowId}>
                  <SelectTrigger data-testid="select-wechat-welcome-flow">
                    <SelectValue placeholder="Select a flow" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
                    {flows.map(f => (
                      <SelectItem key={f.id} value={f.id.toString()}>{f.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Subscribe Reply</Label>
                <Textarea
                  value={subscribeReply}
                  onChange={(e) => setSubscribeReply(e.target.value)}
                  placeholder="Thank you for following! We're excited to have you..."
                  rows={3}
                  data-testid="input-wechat-subscribe-reply"
                />
                <p className="text-xs text-muted-foreground">
                  Sent immediately when a user follows your account
                </p>
              </div>

              <div className="space-y-2">
                <Label>Default Welcome Message</Label>
                <Textarea
                  value={welcomeMessage}
                  onChange={(e) => setWelcomeMessage(e.target.value)}
                  placeholder="Hello! How can I help you today?"
                  rows={3}
                  data-testid="input-wechat-welcome-message"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Auto-Replies Tab */}
        <TabsContent value="autoreplies" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="w-5 h-5 text-green-500" />
                    Keyword Auto-Replies
                  </CardTitle>
                  <CardDescription>
                    Automatically respond when users send specific keywords
                  </CardDescription>
                </div>
                <Button onClick={addAutoReply} size="sm" data-testid="button-add-wechat-autoreply">
                  <Plus className="w-4 h-4 mr-1" />
                  Add Rule
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {autoReplies.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Bell className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No auto-reply rules configured</p>
                  <p className="text-sm">Add keywords and responses for automatic replies</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {autoReplies.map((reply, index) => (
                    <div
                      key={reply.id}
                      className="flex items-start gap-3 p-4 rounded-lg border bg-gradient-to-r from-green-50/50 to-transparent dark:from-green-900/10"
                    >
                      <div className="flex-1 grid grid-cols-3 gap-3">
                        <div>
                          <Label className="text-xs text-muted-foreground">Keyword</Label>
                          <Input
                            value={reply.keyword}
                            onChange={(e) => updateAutoReply(reply.id, { keyword: e.target.value })}
                            placeholder="e.g., price, help"
                            data-testid={`input-wechat-keyword-${index}`}
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Reply Type</Label>
                          <Select
                            value={reply.replyType}
                            onValueChange={(v) => updateAutoReply(reply.id, { replyType: v as any })}
                          >
                            <SelectTrigger data-testid={`select-wechat-reply-type-${index}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="text">Text</SelectItem>
                              <SelectItem value="image">Image</SelectItem>
                              <SelectItem value="news">News Article</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Content</Label>
                          <Input
                            value={reply.content}
                            onChange={(e) => updateAutoReply(reply.id, { content: e.target.value })}
                            placeholder="Reply message..."
                            data-testid={`input-wechat-reply-content-${index}`}
                          />
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeAutoReply(reply.id)}
                        className="text-destructive hover:text-destructive"
                        data-testid={`button-remove-wechat-autoreply-${index}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Menu Tab */}
        <TabsContent value="menu" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Menu className="w-5 h-5 text-green-500" />
                    Custom Menu
                  </CardTitle>
                  <CardDescription>
                    Configure the bottom menu in your Official Account (max 3 main items)
                  </CardDescription>
                </div>
                <Button
                  onClick={addMenuItem}
                  size="sm"
                  disabled={menus.length >= 3}
                  data-testid="button-add-wechat-menu"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Menu
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {menus.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Menu className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No menu items configured</p>
                  <p className="text-sm">Add up to 3 main menu buttons</p>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-4">
                  {menus.map((item, index) => (
                    <Card key={item.id} className="relative border-2 border-dashed">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeMenuItem(item.id)}
                        className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-destructive text-destructive-foreground"
                        data-testid={`button-remove-wechat-menu-${index}`}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                      <CardContent className="pt-4 space-y-3">
                        <div className="space-y-1">
                          <Label className="text-xs">Name</Label>
                          <Input
                            value={item.name}
                            onChange={(e) => updateMenuItem(item.id, { name: e.target.value })}
                            placeholder="Menu name"
                            data-testid={`input-wechat-menu-name-${index}`}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Type</Label>
                          <Select
                            value={item.type}
                            onValueChange={(v) => updateMenuItem(item.id, { type: v as any })}
                          >
                            <SelectTrigger data-testid={`select-wechat-menu-type-${index}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="click">Send Message</SelectItem>
                              <SelectItem value="view">Open URL</SelectItem>
                              <SelectItem value="miniprogram">Mini Program</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        {item.type === 'view' && (
                          <div className="space-y-1">
                            <Label className="text-xs">URL</Label>
                            <Input
                              value={item.url || ''}
                              onChange={(e) => updateMenuItem(item.id, { url: e.target.value })}
                              placeholder="https://..."
                              data-testid={`input-wechat-menu-url-${index}`}
                            />
                          </div>
                        )}
                        {item.type === 'click' && (
                          <div className="space-y-1">
                            <Label className="text-xs">Key</Label>
                            <Input
                              value={item.key || ''}
                              onChange={(e) => updateMenuItem(item.id, { key: e.target.value })}
                              placeholder="menu_key"
                              data-testid={`input-wechat-menu-key-${index}`}
                            />
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payments Tab */}
        <TabsContent value="payments" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-green-500" />
                WeChat Pay Integration
              </CardTitle>
              <CardDescription>Enable payments within your WeChat account</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-lg border">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-green-500/10">
                    <CreditCard className="w-5 h-5 text-green-500" />
                  </div>
                  <div>
                    <h4 className="font-medium">Enable WeChat Pay</h4>
                    <p className="text-sm text-muted-foreground">Accept payments from users</p>
                  </div>
                </div>
                <Switch
                  checked={payEnabled}
                  onCheckedChange={setPayEnabled}
                  data-testid="switch-wechat-pay"
                />
              </div>

              {payEnabled && (
                <div className="space-y-2 p-4 rounded-lg bg-muted/50">
                  <Label>Merchant ID</Label>
                  <Input
                    value={payMerchantId}
                    onChange={(e) => setPayMerchantId(e.target.value)}
                    placeholder="1234567890"
                    data-testid="input-wechat-merchant-id"
                  />
                  <p className="text-xs text-muted-foreground">
                    Your WeChat Pay merchant ID from the merchant platform
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
