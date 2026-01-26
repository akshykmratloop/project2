import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  MessageCircle,
  Plus,
  Trash2,
  Globe,
  Palette,
  Layout,
  Clock,
  Link2,
  Type,
  Image as ImageIcon,
  Settings2,
  ChevronRight,
  Check,
  X,
  Eye,
  Code,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { SiFacebook, SiInstagram, SiX, SiYoutube, SiWhatsapp, SiLinkedin, SiTiktok } from 'react-icons/si';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface SocialLink {
  id: string;
  platform: string;
  url: string;
  enabled: boolean;
}

interface BodyShortcut {
  id: string;
  label: string;
  type: 'support' | 'faq' | 'booking' | 'custom';
  enabled: boolean;
}

interface BusinessHour {
  day: string;
  enabled: boolean;
  from: string;
  to: string;
}

interface WebChatConfigProps {
  bot: any;
  flows?: any[];
  onSave: (data: any) => void;
  isSaving?: boolean;
}

const SOCIAL_PLATFORMS = [
  { id: 'facebook', name: 'Facebook', icon: SiFacebook, color: 'text-blue-600' },
  { id: 'instagram', name: 'Instagram', icon: SiInstagram, color: 'text-pink-500' },
  { id: 'twitter', name: 'X / Twitter', icon: SiX, color: 'text-foreground' },
  { id: 'youtube', name: 'YouTube', icon: SiYoutube, color: 'text-red-500' },
  { id: 'whatsapp', name: 'WhatsApp', icon: SiWhatsapp, color: 'text-green-500' },
  { id: 'linkedin', name: 'LinkedIn', icon: SiLinkedin, color: 'text-blue-700' },
  { id: 'tiktok', name: 'TikTok', icon: SiTiktok, color: 'text-foreground' },
];

const DEFAULT_HOURS: BusinessHour[] = [
  { day: 'Monday', enabled: true, from: '09:00', to: '18:00' },
  { day: 'Tuesday', enabled: true, from: '09:00', to: '18:00' },
  { day: 'Wednesday', enabled: true, from: '09:00', to: '18:00' },
  { day: 'Thursday', enabled: true, from: '09:00', to: '18:00' },
  { day: 'Friday', enabled: true, from: '09:00', to: '18:00' },
  { day: 'Saturday', enabled: false, from: '09:00', to: '18:00' },
  { day: 'Sunday', enabled: false, from: '09:00', to: '18:00' },
];

export function WebChatConfig({ bot, flows = [], onSave, isSaving }: WebChatConfigProps) {
  const { toast } = useToast();

  // Widget settings state
  const [widgetName, setWidgetName] = useState('');
  const [welcomeHeading, setWelcomeHeading] = useState('Welcome!');
  const [welcomeTagline, setWelcomeTagline] = useState("We're here to help");
  const [replyTime, setReplyTime] = useState('In a few minutes');
  const [brandColor, setBrandColor] = useState('#6366f1');
  const [brandType, setBrandType] = useState<'color' | 'gradient' | 'image'>('color');
  const [brandGradient, setBrandGradient] = useState('linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)');
  const [brandImageUrl, setBrandImageUrl] = useState('');
  const [colorPickerOpen, setColorPickerOpen] = useState(false);
  const [bubblePosition, setBubblePosition] = useState('right');
  const [bubbleType, setBubbleType] = useState('standard');
  const [bubbleTitle, setBubbleTitle] = useState('Chat with us');
  const [showHeader, setShowHeader] = useState(true);
  const [showComposer, setShowComposer] = useState(true);
  const [liveModeEnabled, setLiveModeEnabled] = useState(true);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [businessHours, setBusinessHours] = useState<BusinessHour[]>(DEFAULT_HOURS);
  const [bodyShortcuts, setBodyShortcuts] = useState<BodyShortcut[]>([]);
  const [authorizedDomains, setAuthorizedDomains] = useState<string[]>([]);
  const [customCss, setCustomCss] = useState('');
  const [welcomeFlowId, setWelcomeFlowId] = useState('');
  const [footerText, setFooterText] = useState('');

  const [newDomain, setNewDomain] = useState('');
  const [previewTab, setPreviewTab] = useState<'default' | 'chat'>('default');

  // Sync state with bot prop when it changes
  useEffect(() => {
    if (bot) {
      setWidgetName(bot.webchatWidgetName || '');
      setWelcomeHeading(bot.webchatWelcomeHeading || 'Welcome!');
      setWelcomeTagline(bot.webchatWelcomeTagline || "We're here to help");
      setReplyTime(bot.webchatReplyTime || 'In a few minutes');
      setBrandColor(bot.webchatBrandColor || '#6366f1');
      setBrandType(bot.webchatBrandType || 'color');
      setBrandGradient(bot.webchatBrandGradient || 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)');
      setBrandImageUrl(bot.webchatBrandImageUrl || '');
      setBubblePosition(bot.webchatBubblePosition || 'right');
      setBubbleType(bot.webchatBubbleType || 'standard');
      setBubbleTitle(bot.webchatBubbleTitle || 'Chat with us');
      setShowHeader(bot.webchatShowHeader ?? true);
      setShowComposer(bot.webchatShowComposer ?? true);
      setLiveModeEnabled(bot.webchatLiveModeEnabled ?? true);
      setSocialLinks((bot.webchatSocialLinks as SocialLink[]) || []);
      setBusinessHours((bot.webchatBusinessHours as BusinessHour[])?.length > 0 
        ? (bot.webchatBusinessHours as BusinessHour[]) 
        : DEFAULT_HOURS);
      setBodyShortcuts((bot.webchatBodyShortcuts as BodyShortcut[]) || []);
      setAuthorizedDomains((bot.webchatAuthorizedDomains as string[]) || []);
      setCustomCss(bot.webchatCustomCss || '');
      setWelcomeFlowId(bot.webchatWelcomeFlowId?.toString() || '');
      setFooterText(bot.webchatFooterText || '');
    }
  }, [bot]);

  const handleSaveAll = () => {
    onSave({
      webchatEnabled: true,
      webchatWidgetName: widgetName,
      webchatWelcomeHeading: welcomeHeading,
      webchatWelcomeTagline: welcomeTagline,
      webchatReplyTime: replyTime,
      webchatBrandColor: brandColor,
      webchatBrandType: brandType,
      webchatBrandGradient: brandGradient,
      webchatBrandImageUrl: brandImageUrl,
      webchatBubblePosition: bubblePosition,
      webchatBubbleType: bubbleType,
      webchatBubbleTitle: bubbleTitle,
      webchatShowHeader: showHeader,
      webchatShowComposer: showComposer,
      webchatLiveModeEnabled: liveModeEnabled,
      webchatSocialLinks: socialLinks,
      webchatBusinessHours: businessHours,
      webchatBodyShortcuts: bodyShortcuts,
      webchatAuthorizedDomains: authorizedDomains,
      webchatCustomCss: customCss,
      webchatWelcomeFlowId: welcomeFlowId && welcomeFlowId !== 'none' ? parseInt(welcomeFlowId) : null,
      webchatFooterText: footerText,
    });
  };

  const addSocialLink = (platform: string) => {
    if (socialLinks.find(s => s.platform === platform)) return;
    setSocialLinks([...socialLinks, { id: crypto.randomUUID(), platform, url: '', enabled: true }]);
  };

  const updateSocialLink = (id: string, url: string) => {
    setSocialLinks(socialLinks.map(s => s.id === id ? { ...s, url } : s));
  };

  const removeSocialLink = (id: string) => {
    setSocialLinks(socialLinks.filter(s => s.id !== id));
  };

  const addDomain = () => {
    if (!newDomain.trim()) return;
    setAuthorizedDomains([...authorizedDomains, newDomain.trim()]);
    setNewDomain('');
  };

  const addShortcut = () => {
    setBodyShortcuts([...bodyShortcuts, {
      id: crypto.randomUUID(),
      label: 'New Tab',
      type: 'custom',
      enabled: true,
    }]);
  };

  const updateBusinessHour = (day: string, field: keyof BusinessHour, value: any) => {
    setBusinessHours(businessHours.map(h => h.day === day ? { ...h, [field]: value } : h));
  };

  // Get icon for platform
  const getPlatformIcon = (platformId: string) => {
    const platform = SOCIAL_PLATFORMS.find(p => p.id === platformId);
    if (!platform) return null;
    const Icon = platform.icon;
    return <Icon className={cn('w-4 h-4', platform.color)} />;
  };

  return (
    <div className="flex gap-6 h-full min-h-[600px]">
      {/* Left Panel - Configuration */}
      <div className="flex-1 overflow-auto space-y-4">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white">
            <MessageCircle className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-semibold">Web Chat Widget</h2>
            <p className="text-sm text-muted-foreground">Build your embeddable chat widget</p>
          </div>
        </div>

        <Tabs defaultValue="appearance" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-4">
            <TabsTrigger value="appearance" className="text-xs">
              <Palette className="w-3 h-3 mr-1" /> Style
            </TabsTrigger>
            <TabsTrigger value="content" className="text-xs">
              <Type className="w-3 h-3 mr-1" /> Content
            </TabsTrigger>
            <TabsTrigger value="behavior" className="text-xs">
              <Settings2 className="w-3 h-3 mr-1" /> Behavior
            </TabsTrigger>
            <TabsTrigger value="advanced" className="text-xs">
              <Code className="w-3 h-3 mr-1" /> Advanced
            </TabsTrigger>
          </TabsList>

          <TabsContent value="appearance" className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Palette className="w-4 h-4 text-indigo-500" />
                  Branding
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Widget Name</Label>
                    <Input
                      value={widgetName}
                      onChange={(e) => setWidgetName(e.target.value)}
                      placeholder="My Chat Widget"
                      maxLength={40}
                      data-testid="webchat-input-name"
                    />
                    <p className="text-xs text-muted-foreground text-right">{widgetName.length}/40</p>
                  </div>
                  <div className="space-y-2">
                    <Label>Brand Style</Label>
                    <Popover open={colorPickerOpen} onOpenChange={setColorPickerOpen}>
                      <PopoverTrigger asChild>
                        <button
                          className="w-full h-10 rounded-lg border border-input flex items-center gap-2 px-3 hover:bg-accent/50 transition-colors"
                          data-testid="webchat-brand-picker-trigger"
                        >
                          <div
                            className="w-6 h-6 rounded-md border flex-shrink-0"
                            style={{
                              background: brandType === 'color' 
                                ? brandColor 
                                : brandType === 'gradient' 
                                  ? brandGradient 
                                  : `url(${brandImageUrl}) center/cover`,
                            }}
                          />
                          <span className="text-sm text-muted-foreground flex-1 text-left truncate">
                            {brandType === 'color' ? brandColor : brandType === 'gradient' ? 'Gradient' : 'Image'}
                          </span>
                        </button>
                      </PopoverTrigger>
                      <PopoverContent className="w-80 p-0" align="start">
                        <Tabs defaultValue={brandType} onValueChange={(v) => setBrandType(v as any)}>
                          <TabsList className="w-full grid grid-cols-3 rounded-none border-b">
                            <TabsTrigger value="color" className="text-xs rounded-none">
                              <Palette className="w-3 h-3 mr-1" /> Color
                            </TabsTrigger>
                            <TabsTrigger value="gradient" className="text-xs rounded-none">
                              <Sparkles className="w-3 h-3 mr-1" /> Gradient
                            </TabsTrigger>
                            <TabsTrigger value="image" className="text-xs rounded-none">
                              <ImageIcon className="w-3 h-3 mr-1" /> Image
                            </TabsTrigger>
                          </TabsList>
                          
                          <TabsContent value="color" className="p-4 space-y-3">
                            <div className="flex gap-2">
                              <input
                                type="color"
                                value={brandColor}
                                onChange={(e) => setBrandColor(e.target.value)}
                                className="w-12 h-10 rounded-lg border cursor-pointer p-1"
                                data-testid="webchat-input-color"
                              />
                              <Input
                                value={brandColor}
                                onChange={(e) => setBrandColor(e.target.value)}
                                placeholder="#6366f1"
                                className="flex-1"
                              />
                            </div>
                            <div className="grid grid-cols-8 gap-1.5">
                              {['#6366f1', '#8b5cf6', '#ec4899', '#ef4444', '#f97316', '#eab308', '#22c55e', '#14b8a6', '#0ea5e9', '#3b82f6', '#1e293b', '#64748b', '#9333ea', '#c026d3', '#db2777', '#f43f5e'].map((color) => (
                                <button
                                  key={color}
                                  className={cn(
                                    "w-7 h-7 rounded-md border-2 transition-transform hover:scale-110",
                                    brandColor === color ? "border-foreground" : "border-transparent"
                                  )}
                                  style={{ backgroundColor: color }}
                                  onClick={() => setBrandColor(color)}
                                />
                              ))}
                            </div>
                          </TabsContent>
                          
                          <TabsContent value="gradient" className="p-4 space-y-3">
                            <div className="grid grid-cols-3 gap-2">
                              {[
                                'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                                'linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)',
                                'linear-gradient(135deg, #f97316 0%, #eab308 100%)',
                                'linear-gradient(135deg, #22c55e 0%, #14b8a6 100%)',
                                'linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%)',
                                'linear-gradient(135deg, #1e293b 0%, #475569 100%)',
                                'linear-gradient(135deg, #f43f5e 0%, #f97316 100%)',
                                'linear-gradient(135deg, #9333ea 0%, #ec4899 100%)',
                                'linear-gradient(135deg, #14b8a6 0%, #0ea5e9 100%)',
                              ].map((gradient) => (
                                <button
                                  key={gradient}
                                  className={cn(
                                    "h-12 rounded-lg border-2 transition-transform hover:scale-105",
                                    brandGradient === gradient ? "border-foreground" : "border-transparent"
                                  )}
                                  style={{ background: gradient }}
                                  onClick={() => setBrandGradient(gradient)}
                                />
                              ))}
                            </div>
                            <div className="space-y-2">
                              <Label className="text-xs">Custom Gradient CSS</Label>
                              <Input
                                value={brandGradient}
                                onChange={(e) => setBrandGradient(e.target.value)}
                                placeholder="linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)"
                                className="text-xs"
                              />
                            </div>
                          </TabsContent>
                          
                          <TabsContent value="image" className="p-4 space-y-3">
                            <div className="space-y-2">
                              <Label className="text-xs">Image URL</Label>
                              <Input
                                value={brandImageUrl}
                                onChange={(e) => setBrandImageUrl(e.target.value)}
                                placeholder="https://example.com/image.jpg"
                                data-testid="webchat-input-brand-image"
                              />
                            </div>
                            {brandImageUrl && (
                              <div 
                                className="h-20 rounded-lg border bg-cover bg-center"
                                style={{ backgroundImage: `url(${brandImageUrl})` }}
                              />
                            )}
                            <p className="text-xs text-muted-foreground">
                              Enter a URL to an image for the widget header background.
                            </p>
                          </TabsContent>
                        </Tabs>
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Bubble Position</Label>
                    <Select value={bubblePosition} onValueChange={setBubblePosition}>
                      <SelectTrigger data-testid="webchat-select-position">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="left">Bottom Left</SelectItem>
                        <SelectItem value="right">Bottom Right</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Bubble Style</Label>
                    <Select value={bubbleType} onValueChange={setBubbleType}>
                      <SelectTrigger data-testid="webchat-select-bubble-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="standard">Standard</SelectItem>
                        <SelectItem value="expanded">Expanded with Text</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {bubbleType === 'expanded' && (
                  <div className="space-y-2">
                    <Label>Bubble Title</Label>
                    <Input
                      value={bubbleTitle}
                      onChange={(e) => setBubbleTitle(e.target.value)}
                      placeholder="Chat with us"
                      data-testid="webchat-input-bubble-title"
                    />
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Link2 className="w-4 h-4 text-blue-500" />
                  Social Media Links
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {socialLinks.map((link) => (
                  <div key={link.id} className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                      {getPlatformIcon(link.platform)}
                    </div>
                    <Input
                      value={link.url}
                      onChange={(e) => updateSocialLink(link.id, e.target.value)}
                      placeholder={`https://${link.platform}.com/...`}
                      className="flex-1"
                    />
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => removeSocialLink(link.id)}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                ))}
                <div className="flex flex-wrap gap-2 pt-2">
                  {SOCIAL_PLATFORMS.filter(p => !socialLinks.find(s => s.platform === p.id)).map((platform) => (
                    <Button
                      key={platform.id}
                      variant="outline"
                      size="sm"
                      onClick={() => addSocialLink(platform.id)}
                      className="gap-1"
                    >
                      <platform.icon className={cn('w-3 h-3', platform.color)} />
                      {platform.name}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Layout className="w-4 h-4 text-purple-500" />
                  Display Options
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Show Header</p>
                    <p className="text-xs text-muted-foreground">Display the widget header bar</p>
                  </div>
                  <Switch checked={showHeader} onCheckedChange={setShowHeader} data-testid="webchat-switch-header" />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Show Message Composer</p>
                    <p className="text-xs text-muted-foreground">Allow users to type messages</p>
                  </div>
                  <Switch checked={showComposer} onCheckedChange={setShowComposer} data-testid="webchat-switch-composer" />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="content" className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Type className="w-4 h-4 text-green-500" />
                  Welcome Message
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Heading</Label>
                  <Input
                    value={welcomeHeading}
                    onChange={(e) => setWelcomeHeading(e.target.value)}
                    placeholder="Welcome!"
                    data-testid="webchat-input-heading"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Tagline</Label>
                  <Input
                    value={welcomeTagline}
                    onChange={(e) => setWelcomeTagline(e.target.value)}
                    placeholder="We're here to help"
                    data-testid="webchat-input-tagline"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Response Time</Label>
                  <Select value={replyTime} onValueChange={setReplyTime}>
                    <SelectTrigger data-testid="webchat-select-reply-time">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="In a few minutes">In a few minutes</SelectItem>
                      <SelectItem value="In a few hours">In a few hours</SelectItem>
                      <SelectItem value="Within 24 hours">Within 24 hours</SelectItem>
                      <SelectItem value="Typically instant">Typically instant</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Welcome Flow</Label>
                  <Select value={welcomeFlowId} onValueChange={setWelcomeFlowId}>
                    <SelectTrigger data-testid="webchat-select-welcome-flow">
                      <SelectValue placeholder="Select a flow" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No automated flow</SelectItem>
                      {flows.map((flow: any) => (
                        <SelectItem key={flow.id} value={flow.id.toString()}>
                          {flow.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  Body Shortcuts (Tabs)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {bodyShortcuts.map((shortcut, idx) => (
                  <div key={shortcut.id} className="flex items-center gap-2">
                    <Input
                      value={shortcut.label}
                      onChange={(e) => {
                        setBodyShortcuts(bodyShortcuts.map((s, i) =>
                          i === idx ? { ...s, label: e.target.value } : s
                        ));
                      }}
                      placeholder="Tab label"
                      className="flex-1"
                    />
                    <Select
                      value={shortcut.type}
                      onValueChange={(v) => {
                        setBodyShortcuts(bodyShortcuts.map((s, i) =>
                          i === idx ? { ...s, type: v as any } : s
                        ));
                      }}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="support">Support</SelectItem>
                        <SelectItem value="faq">FAQ</SelectItem>
                        <SelectItem value="booking">Booking</SelectItem>
                        <SelectItem value="custom">Custom</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => setBodyShortcuts(bodyShortcuts.filter((_, i) => i !== idx))}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                ))}
                <Button onClick={addShortcut} variant="outline" className="w-full" data-testid="webchat-button-add-shortcut">
                  <Plus className="w-4 h-4 mr-2" /> Add Tab
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Footer Text</CardTitle>
              </CardHeader>
              <CardContent>
                <Input
                  value={footerText}
                  onChange={(e) => setFooterText(e.target.value)}
                  placeholder="Powered by Chatter-Box.ai"
                  data-testid="webchat-input-footer"
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="behavior" className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Clock className="w-4 h-4 text-orange-500" />
                  Business Hours
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm font-medium">Live Mode</p>
                    <p className="text-xs text-muted-foreground">Show online/offline status</p>
                  </div>
                  <Switch checked={liveModeEnabled} onCheckedChange={setLiveModeEnabled} data-testid="webchat-switch-live-mode" />
                </div>
                {liveModeEnabled && (
                  <div className="space-y-2">
                    {businessHours.map((hour) => (
                      <div key={hour.day} className="flex items-center gap-3">
                        <Switch
                          checked={hour.enabled}
                          onCheckedChange={(v) => updateBusinessHour(hour.day, 'enabled', v)}
                        />
                        <span className="w-24 text-sm">{hour.day}</span>
                        <Input
                          type="time"
                          value={hour.from}
                          onChange={(e) => updateBusinessHour(hour.day, 'from', e.target.value)}
                          disabled={!hour.enabled}
                          className="w-28"
                        />
                        <span className="text-muted-foreground">to</span>
                        <Input
                          type="time"
                          value={hour.to}
                          onChange={(e) => updateBusinessHour(hour.day, 'to', e.target.value)}
                          disabled={!hour.enabled}
                          className="w-28"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Globe className="w-4 h-4 text-cyan-500" />
                  Authorized Domains
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-xs text-muted-foreground">Only these domains can embed the widget</p>
                <div className="flex gap-2">
                  <Input
                    value={newDomain}
                    onChange={(e) => setNewDomain(e.target.value)}
                    placeholder="example.com"
                    onKeyDown={(e) => e.key === 'Enter' && addDomain()}
                    data-testid="webchat-input-domain"
                  />
                  <Button onClick={addDomain} variant="outline" data-testid="webchat-button-add-domain">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {authorizedDomains.map((domain, i) => (
                    <Badge key={i} variant="secondary" className="gap-1">
                      {domain}
                      <X
                        className="w-3 h-3 cursor-pointer"
                        onClick={() => setAuthorizedDomains(authorizedDomains.filter((_, idx) => idx !== i))}
                      />
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="advanced" className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Code className="w-4 h-4 text-gray-500" />
                  Custom CSS
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={customCss}
                  onChange={(e) => setCustomCss(e.target.value)}
                  placeholder={`.chat-widget {\n  /* Your custom styles */\n}`}
                  className="font-mono text-sm min-h-32"
                  data-testid="webchat-textarea-css"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Embed Code</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-muted rounded-lg p-4 font-mono text-xs overflow-x-auto">
                  <pre>{`<script src="${window.location.origin}/widget.js" data-bot-id="${bot?.id || 'BOT_ID'}"></script>`}</pre>
                </div>
                <Button
                  variant="outline"
                  className="w-full mt-3"
                  onClick={() => {
                    navigator.clipboard.writeText(`<script src="${window.location.origin}/widget.js" data-bot-id="${bot?.id || 'BOT_ID'}"></script>`);
                    toast({ title: 'Copied!', description: 'Embed code copied to clipboard' });
                  }}
                  data-testid="webchat-button-copy-embed"
                >
                  Copy to Clipboard
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end pt-4 border-t">
          <Button
            onClick={handleSaveAll}
            disabled={isSaving}
            className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700"
            data-testid="webchat-button-save"
          >
            {isSaving ? 'Saving...' : 'Save Widget Settings'}
          </Button>
        </div>
      </div>

      {/* Right Panel - Live Preview */}
      <div className="w-80 shrink-0">
        <div className="sticky top-0">
          <div className="flex items-center gap-2 mb-4">
            <Eye className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium">Live Preview</span>
          </div>

          <div className="bg-muted/50 rounded-2xl p-4 relative min-h-[500px]">
            {/* Preview Toggle */}
            <div className="flex justify-center gap-4 mb-4">
              <button
                onClick={() => setPreviewTab('default')}
                className={cn(
                  'text-xs px-3 py-1 rounded-full',
                  previewTab === 'default' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
                )}
              >
                Default
              </button>
              <button
                onClick={() => setPreviewTab('chat')}
                className={cn(
                  'text-xs px-3 py-1 rounded-full',
                  previewTab === 'chat' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
                )}
              >
                Chat
              </button>
            </div>

            {/* Widget Preview */}
            <div className="bg-background rounded-xl shadow-lg overflow-hidden border">
              {/* Social Links Header */}
              {socialLinks.length > 0 && (
                <div className="flex items-center gap-2 px-4 py-2" style={{ backgroundColor: brandColor }}>
                  {socialLinks.map((link) => (
                    <div key={link.id} className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-white">
                      {getPlatformIcon(link.platform)}
                    </div>
                  ))}
                </div>
              )}

              {/* Header */}
              {showHeader && (
                <div className="px-4 py-4" style={{ backgroundColor: brandColor }}>
                  <h3 className="font-bold text-white text-lg">{welcomeHeading || 'Welcome!'}</h3>
                  <p className="text-white/80 text-sm">{welcomeTagline || "We're here to help"}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                      <MessageCircle className="w-4 h-4 text-white" />
                    </div>
                    <div className="w-2 h-2 rounded-full bg-green-400" />
                  </div>
                </div>
              )}

              {/* Body Shortcuts */}
              {bodyShortcuts.length > 0 && (
                <div className="flex border-b">
                  {bodyShortcuts.map((shortcut, i) => (
                    <div
                      key={shortcut.id}
                      className={cn(
                        'px-4 py-2 text-xs font-medium border-b-2',
                        i === 0 ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'
                      )}
                    >
                      {shortcut.label}
                    </div>
                  ))}
                </div>
              )}

              {/* Content Area */}
              <div className="h-40" />

              {/* Footer */}
              <div className="px-4 py-3 border-t">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-sm font-medium">We are {liveModeEnabled ? 'Online' : 'Offline'}</p>
                    <p className="text-xs text-muted-foreground">{replyTime}</p>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm font-medium">
                    J
                  </div>
                </div>
                <Button className="w-full" style={{ backgroundColor: brandColor }}>
                  Start Conversation
                </Button>
                {footerText && (
                  <p className="text-xs text-center text-muted-foreground mt-2">{footerText}</p>
                )}
              </div>
            </div>

            {/* Chat Bubble */}
            <div
              className={cn(
                'absolute bottom-4',
                bubblePosition === 'right' ? 'right-4' : 'left-4'
              )}
            >
              <div
                className={cn(
                  'rounded-full shadow-lg flex items-center justify-center text-white cursor-pointer',
                  bubbleType === 'expanded' ? 'px-4 py-3 gap-2' : 'w-12 h-12'
                )}
                style={{ backgroundColor: brandColor }}
              >
                <X className="w-5 h-5" />
                {bubbleType === 'expanded' && <span className="text-sm font-medium">{bubbleTitle}</span>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
