import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Plus, Trash2, Palette, Sparkles, Check, Search, Link2, Settings2, GripVertical } from 'lucide-react';
import {
  SiFacebook,
  SiInstagram,
  SiX,
  SiYoutube,
  SiWhatsapp,
  SiLinkedin,
  SiTiktok,
  SiTwitter,
  SiPinterest,
  SiSnapchat,
  SiTelegram,
  SiDiscord,
  SiReddit,
  SiTwitch,
  SiSpotify,
  SiSoundcloud,
  SiBehance,
  SiDribbble,
  SiGithub,
  SiMedium,
  SiPatreon,
  SiThreads,
  SiWechat,
  SiLine,
  SiViber,
  SiSkype,
  SiSlack,
  SiMastodon,
  SiBluesky,
  SiVimeo,
  SiFlickr,
  SiTumblr,
  SiQuora,
  SiStackoverflow,
  SiProducthunt,
  SiDevdotto,
  SiCodepen,
  SiGitlab,
  SiBitbucket,
  SiSubstack,
  SiOnlyfans,
  SiFiverr,
  SiUpwork,
  SiEtsy,
  SiShopify,
  SiAmazon,
  SiEbay,
  SiAirbnb,
  SiTripadvisor,
  SiYelp,
  SiGoogleplay,
  SiAppstore,
} from 'react-icons/si';
import { cn } from '@/lib/utils';

export interface SocialLinkConfig {
  id: string;
  platform: string;
  url: string;
  enabled: boolean;
  customColor?: string;
  animation?: 'none' | 'pulse' | 'bounce' | 'shake' | 'spin' | 'glow';
  size?: 'sm' | 'md' | 'lg';
}

interface SocialPlatform {
  id: string;
  name: string;
  icon: any;
  defaultColor: string;
  category: 'social' | 'messaging' | 'video' | 'professional' | 'creative' | 'ecommerce' | 'other';
}

export const SOCIAL_MEDIA_LIBRARY: SocialPlatform[] = [
  { id: 'facebook', name: 'Facebook', icon: SiFacebook, defaultColor: '#1877F2', category: 'social' },
  { id: 'instagram', name: 'Instagram', icon: SiInstagram, defaultColor: '#E4405F', category: 'social' },
  { id: 'x', name: 'X (Twitter)', icon: SiX, defaultColor: '#000000', category: 'social' },
  { id: 'twitter', name: 'Twitter', icon: SiTwitter, defaultColor: '#1DA1F2', category: 'social' },
  { id: 'threads', name: 'Threads', icon: SiThreads, defaultColor: '#000000', category: 'social' },
  { id: 'bluesky', name: 'Bluesky', icon: SiBluesky, defaultColor: '#0085FF', category: 'social' },
  { id: 'mastodon', name: 'Mastodon', icon: SiMastodon, defaultColor: '#6364FF', category: 'social' },
  { id: 'linkedin', name: 'LinkedIn', icon: SiLinkedin, defaultColor: '#0A66C2', category: 'professional' },
  { id: 'youtube', name: 'YouTube', icon: SiYoutube, defaultColor: '#FF0000', category: 'video' },
  { id: 'tiktok', name: 'TikTok', icon: SiTiktok, defaultColor: '#000000', category: 'video' },
  { id: 'vimeo', name: 'Vimeo', icon: SiVimeo, defaultColor: '#1AB7EA', category: 'video' },
  { id: 'twitch', name: 'Twitch', icon: SiTwitch, defaultColor: '#9146FF', category: 'video' },
  { id: 'whatsapp', name: 'WhatsApp', icon: SiWhatsapp, defaultColor: '#25D366', category: 'messaging' },
  { id: 'telegram', name: 'Telegram', icon: SiTelegram, defaultColor: '#26A5E4', category: 'messaging' },
  { id: 'discord', name: 'Discord', icon: SiDiscord, defaultColor: '#5865F2', category: 'messaging' },
  { id: 'wechat', name: 'WeChat', icon: SiWechat, defaultColor: '#07C160', category: 'messaging' },
  { id: 'line', name: 'LINE', icon: SiLine, defaultColor: '#00C300', category: 'messaging' },
  { id: 'viber', name: 'Viber', icon: SiViber, defaultColor: '#7360F2', category: 'messaging' },
  { id: 'skype', name: 'Skype', icon: SiSkype, defaultColor: '#00AFF0', category: 'messaging' },
  { id: 'slack', name: 'Slack', icon: SiSlack, defaultColor: '#4A154B', category: 'messaging' },
  { id: 'snapchat', name: 'Snapchat', icon: SiSnapchat, defaultColor: '#FFFC00', category: 'social' },
  { id: 'pinterest', name: 'Pinterest', icon: SiPinterest, defaultColor: '#E60023', category: 'social' },
  { id: 'reddit', name: 'Reddit', icon: SiReddit, defaultColor: '#FF4500', category: 'social' },
  { id: 'tumblr', name: 'Tumblr', icon: SiTumblr, defaultColor: '#36465D', category: 'social' },
  { id: 'quora', name: 'Quora', icon: SiQuora, defaultColor: '#B92B27', category: 'social' },
  { id: 'flickr', name: 'Flickr', icon: SiFlickr, defaultColor: '#0063DC', category: 'creative' },
  { id: 'spotify', name: 'Spotify', icon: SiSpotify, defaultColor: '#1DB954', category: 'creative' },
  { id: 'soundcloud', name: 'SoundCloud', icon: SiSoundcloud, defaultColor: '#FF5500', category: 'creative' },
  { id: 'behance', name: 'Behance', icon: SiBehance, defaultColor: '#1769FF', category: 'creative' },
  { id: 'dribbble', name: 'Dribbble', icon: SiDribbble, defaultColor: '#EA4C89', category: 'creative' },
  { id: 'github', name: 'GitHub', icon: SiGithub, defaultColor: '#181717', category: 'professional' },
  { id: 'gitlab', name: 'GitLab', icon: SiGitlab, defaultColor: '#FC6D26', category: 'professional' },
  { id: 'bitbucket', name: 'Bitbucket', icon: SiBitbucket, defaultColor: '#0052CC', category: 'professional' },
  { id: 'stackoverflow', name: 'Stack Overflow', icon: SiStackoverflow, defaultColor: '#F58025', category: 'professional' },
  { id: 'devto', name: 'DEV.to', icon: SiDevdotto, defaultColor: '#0A0A0A', category: 'professional' },
  { id: 'codepen', name: 'CodePen', icon: SiCodepen, defaultColor: '#000000', category: 'professional' },
  { id: 'medium', name: 'Medium', icon: SiMedium, defaultColor: '#000000', category: 'professional' },
  { id: 'substack', name: 'Substack', icon: SiSubstack, defaultColor: '#FF6719', category: 'professional' },
  { id: 'producthunt', name: 'Product Hunt', icon: SiProducthunt, defaultColor: '#DA552F', category: 'professional' },
  { id: 'patreon', name: 'Patreon', icon: SiPatreon, defaultColor: '#FF424D', category: 'ecommerce' },
  { id: 'onlyfans', name: 'OnlyFans', icon: SiOnlyfans, defaultColor: '#00AFF0', category: 'ecommerce' },
  { id: 'fiverr', name: 'Fiverr', icon: SiFiverr, defaultColor: '#1DBF73', category: 'ecommerce' },
  { id: 'upwork', name: 'Upwork', icon: SiUpwork, defaultColor: '#14A800', category: 'ecommerce' },
  { id: 'etsy', name: 'Etsy', icon: SiEtsy, defaultColor: '#F45800', category: 'ecommerce' },
  { id: 'shopify', name: 'Shopify', icon: SiShopify, defaultColor: '#96BF48', category: 'ecommerce' },
  { id: 'amazon', name: 'Amazon', icon: SiAmazon, defaultColor: '#FF9900', category: 'ecommerce' },
  { id: 'ebay', name: 'eBay', icon: SiEbay, defaultColor: '#E53238', category: 'ecommerce' },
  { id: 'airbnb', name: 'Airbnb', icon: SiAirbnb, defaultColor: '#FF5A5F', category: 'other' },
  { id: 'tripadvisor', name: 'TripAdvisor', icon: SiTripadvisor, defaultColor: '#34E0A1', category: 'other' },
  { id: 'yelp', name: 'Yelp', icon: SiYelp, defaultColor: '#D32323', category: 'other' },
  { id: 'googleplay', name: 'Google Play', icon: SiGoogleplay, defaultColor: '#414141', category: 'other' },
  { id: 'appstore', name: 'App Store', icon: SiAppstore, defaultColor: '#0D96F6', category: 'other' },
];

const ANIMATION_OPTIONS = [
  { id: 'none', name: 'None', description: 'No animation' },
  { id: 'pulse', name: 'Pulse', description: 'Gentle pulsing effect' },
  { id: 'bounce', name: 'Bounce', description: 'Bouncy hover effect' },
  { id: 'shake', name: 'Shake', description: 'Quick shake on hover' },
  { id: 'spin', name: 'Spin', description: 'Rotation on hover' },
  { id: 'glow', name: 'Glow', description: 'Glowing shadow effect' },
];

const SIZE_OPTIONS = [
  { id: 'sm', name: 'Small', size: 'w-4 h-4' },
  { id: 'md', name: 'Medium', size: 'w-5 h-5' },
  { id: 'lg', name: 'Large', size: 'w-6 h-6' },
];

const PRESET_COLORS = [
  '#1877F2', '#E4405F', '#25D366', '#FF0000', '#0A66C2', '#9146FF',
  '#000000', '#FFFFFF', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4',
  '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
];

interface SocialMediaIconLibraryProps {
  socialLinks: SocialLinkConfig[];
  onChange: (links: SocialLinkConfig[]) => void;
}

export function SocialMediaIconLibrary({ socialLinks, onChange }: SocialMediaIconLibraryProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<SocialLinkConfig | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const addSocialLink = (platform: SocialPlatform) => {
    const newLink: SocialLinkConfig = {
      id: crypto.randomUUID(),
      platform: platform.id,
      url: '',
      enabled: true,
      customColor: platform.defaultColor,
      animation: 'none',
      size: 'md',
    };
    onChange([...socialLinks, newLink]);
    setIsAddDialogOpen(false);
  };

  const updateSocialLink = (id: string, updates: Partial<SocialLinkConfig>) => {
    onChange(socialLinks.map(link => link.id === id ? { ...link, ...updates } : link));
  };

  const removeSocialLink = (id: string) => {
    onChange(socialLinks.filter(link => link.id !== id));
  };

  const openEditDialog = (link: SocialLinkConfig) => {
    setEditingLink(link);
    setIsEditDialogOpen(true);
  };

  const getPlatformInfo = (platformId: string) => {
    return SOCIAL_MEDIA_LIBRARY.find(p => p.id === platformId);
  };

  const getAnimationClass = (animation: string = 'none') => {
    switch (animation) {
      case 'pulse': return 'animate-pulse';
      case 'bounce': return 'hover:animate-bounce';
      case 'shake': return 'hover:animate-[shake_0.5s_ease-in-out]';
      case 'spin': return 'hover:animate-spin';
      case 'glow': return 'hover:drop-shadow-[0_0_8px_currentColor]';
      default: return '';
    }
  };

  const getSizeClass = (size: string = 'md') => {
    switch (size) {
      case 'sm': return 'w-4 h-4';
      case 'lg': return 'w-6 h-6';
      default: return 'w-5 h-5';
    }
  };

  const filteredPlatforms = SOCIAL_MEDIA_LIBRARY.filter(platform => {
    const matchesSearch = platform.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || platform.category === categoryFilter;
    const notAlreadyAdded = !socialLinks.find(link => link.platform === platform.id);
    return matchesSearch && matchesCategory && notAlreadyAdded;
  });

  const categories = [
    { id: 'all', name: 'All' },
    { id: 'social', name: 'Social Media' },
    { id: 'messaging', name: 'Messaging' },
    { id: 'video', name: 'Video & Streaming' },
    { id: 'professional', name: 'Professional' },
    { id: 'creative', name: 'Creative' },
    { id: 'ecommerce', name: 'E-Commerce' },
    { id: 'other', name: 'Other' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link2 className="w-4 h-4 text-blue-500" />
          <span className="font-medium text-sm">Social Media Links</span>
          <Badge variant="secondary" className="text-xs">{socialLinks.length}</Badge>
        </div>
        <Button size="sm" onClick={() => setIsAddDialogOpen(true)} className="gap-1">
          <Plus className="w-3 h-3" />
          Add Link
        </Button>
      </div>

      {socialLinks.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <Link2 className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No social links added yet</p>
          <p className="text-xs">Add links to display on your chat widget</p>
        </div>
      ) : (
        <div className="space-y-2">
          {socialLinks.map((link) => {
            const platform = getPlatformInfo(link.platform);
            if (!platform) return null;
            const Icon = platform.icon;
            
            return (
              <div
                key={link.id}
                className="flex items-center gap-3 p-3 rounded-lg border bg-card hover-elevate transition-all"
              >
                <div className="cursor-grab text-muted-foreground">
                  <GripVertical className="w-4 h-4" />
                </div>
                <div
                  className={cn(
                    "w-10 h-10 rounded-lg flex items-center justify-center transition-all",
                    getAnimationClass(link.animation)
                  )}
                  style={{ backgroundColor: `${link.customColor || platform.defaultColor}20` }}
                >
                  <Icon
                    className={cn(getSizeClass(link.size), 'transition-all')}
                    style={{ color: link.customColor || platform.defaultColor }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{platform.name}</span>
                    {link.animation !== 'none' && (
                      <Badge variant="outline" className="text-xs gap-1">
                        <Sparkles className="w-2 h-2" />
                        {link.animation}
                      </Badge>
                    )}
                  </div>
                  <Input
                    value={link.url}
                    onChange={(e) => updateSocialLink(link.id, { url: e.target.value })}
                    placeholder={`https://${link.platform}.com/yourpage`}
                    className="mt-1 h-8 text-sm"
                    data-testid={`social-link-url-${link.platform}`}
                  />
                </div>
                <div className="flex items-center gap-1">
                  <Switch
                    checked={link.enabled}
                    onCheckedChange={(checked) => updateSocialLink(link.id, { enabled: checked })}
                    data-testid={`social-link-toggle-${link.platform}`}
                  />
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => openEditDialog(link)}
                    data-testid={`social-link-edit-${link.platform}`}
                  >
                    <Settings2 className="w-4 h-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => removeSocialLink(link.id)}
                    data-testid={`social-link-delete-${link.platform}`}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Link2 className="w-5 h-5 text-primary" />
              Add Social Media Link
            </DialogTitle>
            <DialogDescription>
              Choose from our library of {SOCIAL_MEDIA_LIBRARY.length}+ social media platforms
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search platforms..."
                  className="pl-9"
                  data-testid="social-library-search"
                />
              </div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-[160px]" data-testid="social-library-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <ScrollArea className="h-[400px] pr-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {filteredPlatforms.map((platform) => {
                  const Icon = platform.icon;
                  return (
                    <button
                      key={platform.id}
                      onClick={() => addSocialLink(platform)}
                      className="flex items-center gap-3 p-3 rounded-lg border hover-elevate text-left transition-all"
                      data-testid={`add-social-${platform.id}`}
                    >
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: `${platform.defaultColor}20` }}
                      >
                        <Icon className="w-5 h-5" style={{ color: platform.defaultColor }} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-sm truncate">{platform.name}</p>
                        <p className="text-xs text-muted-foreground capitalize">{platform.category}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
              {filteredPlatforms.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No platforms found</p>
                </div>
              )}
            </ScrollArea>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Palette className="w-5 h-5 text-primary" />
              Customize Icon
            </DialogTitle>
            <DialogDescription>
              Change the color, size, and animation of this icon
            </DialogDescription>
          </DialogHeader>

          {editingLink && (
            <div className="space-y-6">
              <div className="flex items-center justify-center py-4">
                {(() => {
                  const platform = getPlatformInfo(editingLink.platform);
                  if (!platform) return null;
                  const Icon = platform.icon;
                  return (
                    <div
                      className={cn(
                        "w-20 h-20 rounded-xl flex items-center justify-center transition-all",
                        getAnimationClass(editingLink.animation)
                      )}
                      style={{ backgroundColor: `${editingLink.customColor || platform.defaultColor}20` }}
                    >
                      <Icon
                        className={cn(
                          editingLink.size === 'sm' ? 'w-8 h-8' : editingLink.size === 'lg' ? 'w-12 h-12' : 'w-10 h-10',
                          'transition-all'
                        )}
                        style={{ color: editingLink.customColor || platform.defaultColor }}
                      />
                    </div>
                  );
                })()}
              </div>

              <div className="space-y-2">
                <Label>Icon Color</Label>
                <div className="flex flex-wrap gap-2">
                  {PRESET_COLORS.map((color) => (
                    <button
                      key={color}
                      onClick={() => {
                        updateSocialLink(editingLink.id, { customColor: color });
                        setEditingLink({ ...editingLink, customColor: color });
                      }}
                      className={cn(
                        "w-8 h-8 rounded-lg border-2 transition-all hover:scale-110",
                        editingLink.customColor === color ? "border-primary ring-2 ring-primary/20" : "border-transparent"
                      )}
                      style={{ backgroundColor: color }}
                      data-testid={`color-preset-${color.replace('#', '')}`}
                    >
                      {editingLink.customColor === color && (
                        <Check className={cn("w-4 h-4 mx-auto", color === '#FFFFFF' || color === '#FFFC00' || color === '#FFEAA7' ? 'text-black' : 'text-white')} />
                      )}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2 mt-2">
                  <Input
                    type="color"
                    value={editingLink.customColor || '#000000'}
                    onChange={(e) => {
                      updateSocialLink(editingLink.id, { customColor: e.target.value });
                      setEditingLink({ ...editingLink, customColor: e.target.value });
                    }}
                    className="w-12 h-8 p-1 cursor-pointer"
                    data-testid="color-picker-input"
                  />
                  <Input
                    value={editingLink.customColor || ''}
                    onChange={(e) => {
                      updateSocialLink(editingLink.id, { customColor: e.target.value });
                      setEditingLink({ ...editingLink, customColor: e.target.value });
                    }}
                    placeholder="#000000"
                    className="flex-1"
                    data-testid="color-hex-input"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Animation</Label>
                <div className="grid grid-cols-3 gap-2">
                  {ANIMATION_OPTIONS.map((anim) => (
                    <button
                      key={anim.id}
                      onClick={() => {
                        updateSocialLink(editingLink.id, { animation: anim.id as any });
                        setEditingLink({ ...editingLink, animation: anim.id as any });
                      }}
                      className={cn(
                        "p-3 rounded-lg border text-left transition-all hover-elevate",
                        editingLink.animation === anim.id ? "border-primary bg-primary/5" : "border-border"
                      )}
                      data-testid={`animation-${anim.id}`}
                    >
                      <div className="flex items-center gap-2">
                        <Sparkles className={cn("w-4 h-4", editingLink.animation === anim.id ? "text-primary" : "text-muted-foreground")} />
                        <span className="font-medium text-sm">{anim.name}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{anim.description}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Icon Size</Label>
                <div className="flex gap-2">
                  {SIZE_OPTIONS.map((size) => (
                    <Button
                      key={size.id}
                      variant={editingLink.size === size.id ? "default" : "outline"}
                      onClick={() => {
                        updateSocialLink(editingLink.id, { size: size.id as any });
                        setEditingLink({ ...editingLink, size: size.id as any });
                      }}
                      className="flex-1"
                      data-testid={`size-${size.id}`}
                    >
                      {size.name}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button onClick={() => setIsEditDialogOpen(false)}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-3px); }
          75% { transform: translateX(3px); }
        }
      `}</style>
    </div>
  );
}

export function SocialIconPreview({ link }: { link: SocialLinkConfig }) {
  const platform = SOCIAL_MEDIA_LIBRARY.find(p => p.id === link.platform);
  if (!platform) return null;
  
  const Icon = platform.icon;
  
  const getAnimationClass = (animation: string = 'none') => {
    switch (animation) {
      case 'pulse': return 'animate-pulse';
      case 'bounce': return 'hover:animate-bounce';
      case 'shake': return 'hover:animate-[shake_0.5s_ease-in-out]';
      case 'spin': return 'hover:animate-spin';
      case 'glow': return 'hover:drop-shadow-[0_0_8px_currentColor]';
      default: return '';
    }
  };
  
  const getSizeClass = (size: string = 'md') => {
    switch (size) {
      case 'sm': return 'w-4 h-4';
      case 'lg': return 'w-6 h-6';
      default: return 'w-5 h-5';
    }
  };
  
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex items-center justify-center w-8 h-8 rounded-full transition-all hover:scale-110",
        getAnimationClass(link.animation)
      )}
      style={{ backgroundColor: `${link.customColor || platform.defaultColor}20` }}
    >
      <Icon
        className={cn(getSizeClass(link.size), 'transition-all')}
        style={{ color: link.customColor || platform.defaultColor }}
      />
    </a>
  );
}
