import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  MessageSquare,
  HandMetal,
  Menu,
  User,
  RefreshCw,
  Plus,
  Trash2,
  GripVertical,
  Sparkles,
  Edit2,
  Check,
  ChevronRight,
  Zap,
  Settings2,
} from 'lucide-react';
import { SiFacebook } from 'react-icons/si';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface ConversationStarter {
  id: string;
  text: string;
  payload: string;
}

interface MenuItem {
  id: string;
  title: string;
  type: 'postback' | 'web_url';
  payload?: string;
  url?: string;
}

interface MessengerConfigProps {
  bot: any;
  flows?: any[];
  onSave: (data: any) => void;
  isSaving?: boolean;
}

export function MessengerConfig({ bot, flows = [], onSave, isSaving }: MessengerConfigProps) {
  const { toast } = useToast();
  
  const [greeting, setGreeting] = useState(bot?.messengerGreeting || '');
  const [welcomeFlowId, setWelcomeFlowId] = useState<string>(bot?.messengerWelcomeFlowId?.toString() || '');
  const [conversationStarters, setConversationStarters] = useState<ConversationStarter[]>(
    (bot?.messengerConversationStarters as ConversationStarter[]) || []
  );
  const [persistentMenu, setPersistentMenu] = useState<MenuItem[]>(
    (bot?.messengerPersistentMenu as MenuItem[]) || []
  );
  const [botName, setBotName] = useState(bot?.messengerBotName || '');
  const [botImageUrl, setBotImageUrl] = useState(bot?.messengerBotImageUrl || '');
  
  const [editingStarter, setEditingStarter] = useState<ConversationStarter | null>(null);
  const [editingMenuItem, setEditingMenuItem] = useState<MenuItem | null>(null);
  const [newStarterText, setNewStarterText] = useState('');
  const [newMenuTitle, setNewMenuTitle] = useState('');
  const [newMenuType, setNewMenuType] = useState<'postback' | 'web_url'>('postback');
  const [newMenuPayload, setNewMenuPayload] = useState('');
  const [dynamicMenuEnabled, setDynamicMenuEnabled] = useState(false);

  const handleSaveAll = () => {
    onSave({
      messengerGreeting: greeting,
      messengerWelcomeFlowId: welcomeFlowId ? parseInt(welcomeFlowId) : null,
      messengerConversationStarters: conversationStarters,
      messengerPersistentMenu: persistentMenu,
      messengerBotName: botName || null,
      messengerBotImageUrl: botImageUrl || null,
    });
  };

  const addConversationStarter = () => {
    if (!newStarterText.trim()) return;
    const newStarter: ConversationStarter = {
      id: crypto.randomUUID(),
      text: newStarterText,
      payload: `STARTER_${conversationStarters.length + 1}`,
    };
    setConversationStarters([...conversationStarters, newStarter]);
    setNewStarterText('');
    toast({ title: 'Starter Added', description: 'New conversation starter has been added.' });
  };

  const removeConversationStarter = (id: string) => {
    setConversationStarters(conversationStarters.filter(s => s.id !== id));
  };

  const addMenuItem = () => {
    if (!newMenuTitle.trim()) return;
    const newItem: MenuItem = {
      id: crypto.randomUUID(),
      title: newMenuTitle,
      type: newMenuType,
      payload: newMenuType === 'postback' ? newMenuPayload : undefined,
      url: newMenuType === 'web_url' ? newMenuPayload : undefined,
    };
    setPersistentMenu([...persistentMenu, newItem]);
    setNewMenuTitle('');
    setNewMenuPayload('');
    toast({ title: 'Menu Item Added', description: 'New menu item has been added.' });
  };

  const removeMenuItem = (id: string) => {
    setPersistentMenu(persistentMenu.filter(m => m.id !== id));
  };

  const handleRefreshPermissions = () => {
    toast({
      title: 'Refreshing Permissions',
      description: 'Reconnecting to Facebook Messenger...',
    });
  };

  const configSections = [
    {
      id: 'welcome',
      icon: <Zap className="w-5 h-5" />,
      title: 'Welcome Experience',
      description: 'First impressions matter - configure what users see when they start a conversation',
      gradient: 'from-amber-500 to-orange-500',
    },
    {
      id: 'starters',
      icon: <MessageSquare className="w-5 h-5" />,
      title: 'Quick Replies',
      description: 'Pre-defined options that help users start conversations faster',
      gradient: 'from-blue-500 to-cyan-500',
    },
    {
      id: 'menu',
      icon: <Menu className="w-5 h-5" />,
      title: 'Navigation Menu',
      description: 'Always-visible menu with your most important bot actions',
      gradient: 'from-purple-500 to-pink-500',
    },
    {
      id: 'persona',
      icon: <User className="w-5 h-5" />,
      title: 'Bot Identity',
      description: 'Customize how your bot appears to users',
      gradient: 'from-green-500 to-emerald-500',
    },
  ];

  const [activeSection, setActiveSection] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b">
        <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
          <SiFacebook className="w-6 h-6 text-blue-600" />
        </div>
        <div className="flex-1">
          <h2 className="text-xl font-semibold">Facebook Messenger</h2>
          <p className="text-sm text-muted-foreground">Configure your Messenger bot experience</p>
        </div>
        {bot?.hasMetaIntegration && (
          <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
            <Check className="w-3 h-3 mr-1" />
            Connected
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {configSections.map((section) => (
          <Card
            key={section.id}
            className={cn(
              "cursor-pointer transition-all hover-elevate",
              activeSection === section.id && "ring-2 ring-primary"
            )}
            onClick={() => setActiveSection(activeSection === section.id ? null : section.id)}
            data-testid={`section-${section.id}`}
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-4">
                <div className={cn(
                  "w-10 h-10 rounded-lg bg-gradient-to-br flex items-center justify-center text-white shrink-0",
                  section.gradient
                )}>
                  {section.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium">{section.title}</h3>
                    <ChevronRight className={cn(
                      "w-4 h-4 text-muted-foreground transition-transform",
                      activeSection === section.id && "rotate-90"
                    )} />
                  </div>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{section.description}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {activeSection === 'welcome' && (
        <Card className="animate-fade-in">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-500" />
              Welcome Experience
            </CardTitle>
            <CardDescription>
              Set up what users see when they first interact with your bot
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <Label className="text-sm font-medium">Greeting Text</Label>
              <Textarea
                value={greeting}
                onChange={(e) => setGreeting(e.target.value)}
                placeholder="Hi {{user_first_name}}! Welcome to our support. How can we help you today?"
                rows={3}
                data-testid="input-greeting"
              />
              <p className="text-xs text-muted-foreground">
                This appears on the welcome screen before users click "Get Started". Use {"{{user_first_name}}"} to personalize.
              </p>
            </div>

            <div className="space-y-3">
              <Label className="text-sm font-medium">Welcome Flow</Label>
              <Select value={welcomeFlowId} onValueChange={setWelcomeFlowId}>
                <SelectTrigger data-testid="select-welcome-flow">
                  <SelectValue placeholder="Select a flow to trigger on first message" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">None (use default response)</SelectItem>
                  {flows.map((flow: any) => (
                    <SelectItem key={flow.id} value={flow.id.toString()}>
                      {flow.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                This flow triggers when a user clicks "Get Started" or sends their first message.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {activeSection === 'starters' && (
        <Card className="animate-fade-in">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-blue-500" />
              Quick Reply Suggestions
            </CardTitle>
            <CardDescription>
              Add frequently asked questions as quick-tap buttons
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={newStarterText}
                onChange={(e) => setNewStarterText(e.target.value)}
                placeholder="e.g., What are your hours?"
                onKeyDown={(e) => e.key === 'Enter' && addConversationStarter()}
                data-testid="input-new-starter"
              />
              <Button onClick={addConversationStarter} data-testid="button-add-starter">
                <Plus className="w-4 h-4" />
              </Button>
            </div>

            <div className="space-y-2">
              {conversationStarters.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Sparkles className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No quick replies yet</p>
                  <p className="text-xs">Add suggestions to help users start conversations</p>
                </div>
              ) : (
                conversationStarters.map((starter, index) => (
                  <div
                    key={starter.id}
                    className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg group"
                  >
                    <GripVertical className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 cursor-grab" />
                    <span className="text-sm text-muted-foreground w-6">{index + 1}.</span>
                    <span className="flex-1 text-sm">{starter.text}</span>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="opacity-0 group-hover:opacity-100"
                      onClick={() => removeConversationStarter(starter.id)}
                      data-testid={`button-remove-starter-${index}`}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {activeSection === 'menu' && (
        <Card className="animate-fade-in">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Menu className="w-5 h-5 text-purple-500" />
              Persistent Menu
            </CardTitle>
            <CardDescription>
              Create a hamburger menu with quick access to key features
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-3">
                <Settings2 className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Dynamic Menu</p>
                  <p className="text-xs text-muted-foreground">Change menu per user context</p>
                </div>
              </div>
              <Switch
                checked={dynamicMenuEnabled}
                onCheckedChange={setDynamicMenuEnabled}
                data-testid="switch-dynamic-menu"
              />
            </div>

            <div className="space-y-3">
              <div className="flex gap-2">
                <Input
                  value={newMenuTitle}
                  onChange={(e) => setNewMenuTitle(e.target.value)}
                  placeholder="Menu item title"
                  className="flex-1"
                  data-testid="input-menu-title"
                />
                <Select value={newMenuType} onValueChange={(v) => setNewMenuType(v as any)}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="postback">Action</SelectItem>
                    <SelectItem value="web_url">Link</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2">
                <Input
                  value={newMenuPayload}
                  onChange={(e) => setNewMenuPayload(e.target.value)}
                  placeholder={newMenuType === 'postback' ? 'Payload/action name' : 'https://...'}
                  className="flex-1"
                  data-testid="input-menu-payload"
                />
                <Button onClick={addMenuItem} data-testid="button-add-menu">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              {persistentMenu.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Menu className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No menu items yet</p>
                  <p className="text-xs">Add items to create a persistent navigation menu</p>
                </div>
              ) : (
                persistentMenu.map((item, index) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg group"
                  >
                    <GripVertical className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 cursor-grab" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">{item.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.type === 'postback' ? `Action: ${item.payload}` : `Link: ${item.url}`}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {item.type === 'postback' ? 'Action' : 'Link'}
                    </Badge>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="opacity-0 group-hover:opacity-100"
                      onClick={() => removeMenuItem(item.id)}
                      data-testid={`button-remove-menu-${index}`}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {activeSection === 'persona' && (
        <Card className="animate-fade-in">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <User className="w-5 h-5 text-green-500" />
              Bot Identity
            </CardTitle>
            <CardDescription>
              Customize your bot's name and profile picture
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-6">
              <Avatar className="w-20 h-20 border-2 border-muted">
                {botImageUrl ? (
                  <AvatarImage src={botImageUrl} />
                ) : null}
                <AvatarFallback className="bg-primary/10 text-primary text-2xl">
                  {botName?.[0] || bot?.name?.[0] || 'B'}
                </AvatarFallback>
              </Avatar>
              <div className="space-y-2 flex-1">
                <Label className="text-sm font-medium">Profile Image URL</Label>
                <Input
                  value={botImageUrl}
                  onChange={(e) => setBotImageUrl(e.target.value)}
                  placeholder="https://example.com/bot-avatar.png"
                  data-testid="input-bot-image"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-sm font-medium">Display Name</Label>
              <Input
                value={botName}
                onChange={(e) => setBotName(e.target.value)}
                placeholder={bot?.name || 'Custom bot name'}
                data-testid="input-bot-display-name"
              />
              <p className="text-xs text-muted-foreground">
                Leave empty to use your Facebook Page name. Custom names require verification.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex items-center justify-between pt-4 border-t">
        <Button
          variant="outline"
          onClick={handleRefreshPermissions}
          className="gap-2"
          data-testid="button-refresh-permissions"
        >
          <RefreshCw className="w-4 h-4" />
          Reconnect Bot
        </Button>
        <Button onClick={handleSaveAll} disabled={isSaving} data-testid="button-save-messenger">
          {isSaving ? 'Saving...' : 'Save Messenger Settings'}
        </Button>
      </div>
    </div>
  );
}
