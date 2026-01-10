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
  Video,
  Heart,
  MessageCircle,
  Users,
  Zap,
  Radio,
  Hash,
  AtSign,
  Play,
  Link2,
  RefreshCw,
  CheckCircle2,
  ExternalLink
} from 'lucide-react';
import { SiTiktok } from 'react-icons/si';
import type { Bot, Flow } from '@shared/schema';

interface TikTokConfigProps {
  bot: Bot;
  flows: Flow[];
  onSave: (data: Partial<Bot>) => void;
  isSaving: boolean;
}

interface CommentAutoReply {
  id: string;
  keyword: string;
  reply: string;
  enabled: boolean;
}

interface LiveAutoReply {
  id: string;
  trigger: string;
  message: string;
  enabled: boolean;
}

export function TikTokConfig({ bot, flows = [], onSave, isSaving }: TikTokConfigProps) {
  const { toast } = useToast();

  // Credentials
  const [clientKey, setClientKey] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [refreshToken, setRefreshToken] = useState('');
  const [openId, setOpenId] = useState('');
  const [showSecret, setShowSecret] = useState(false);

  // Auto-reply settings
  const [autoReplyEnabled, setAutoReplyEnabled] = useState(false);
  const [commentAutoReplies, setCommentAutoReplies] = useState<CommentAutoReply[]>([]);
  const [dmAutoReply, setDmAutoReply] = useState('');
  const [followerWelcome, setFollowerWelcome] = useState('');
  const [mentionAutoReply, setMentionAutoReply] = useState('');
  const [liveAutoReplies, setLiveAutoReplies] = useState<LiveAutoReply[]>([]);
  const [videoKeywords, setVideoKeywords] = useState<string[]>([]);

  // Flow settings
  const [welcomeFlowId, setWelcomeFlowId] = useState('');

  // UI state
  const [activeTab, setActiveTab] = useState('connect');
  const [isConnecting, setIsConnecting] = useState(false);
  const [newKeyword, setNewKeyword] = useState('');

  // Sync state with bot prop
  useEffect(() => {
    if (bot) {
      setClientKey(bot.tiktokClientKey || '');
      setClientSecret(''); // Never populate for security
      setAccessToken(''); // Never populate for security
      setRefreshToken(''); // Never populate for security
      setOpenId(bot.tiktokOpenId || '');
      setAutoReplyEnabled(bot.tiktokAutoReplyEnabled ?? false);
      setCommentAutoReplies((bot.tiktokCommentAutoReply as CommentAutoReply[]) || []);
      setDmAutoReply(bot.tiktokDmAutoReply || '');
      setFollowerWelcome(bot.tiktokFollowerWelcome || '');
      setMentionAutoReply(bot.tiktokMentionAutoReply || '');
      setLiveAutoReplies((bot.tiktokLiveAutoReply as LiveAutoReply[]) || []);
      setVideoKeywords((bot.tiktokVideoKeywords as string[]) || []);
      setWelcomeFlowId(bot.tiktokWelcomeFlowId?.toString() || '');
    }
  }, [bot]);

  const handleSaveAll = () => {
    const data: Partial<Bot> = {
      tiktokEnabled: true,
      tiktokClientKey: clientKey || undefined,
      tiktokOpenId: openId || undefined,
      tiktokAutoReplyEnabled: autoReplyEnabled,
      tiktokCommentAutoReply: commentAutoReplies,
      tiktokDmAutoReply: dmAutoReply || undefined,
      tiktokFollowerWelcome: followerWelcome || undefined,
      tiktokMentionAutoReply: mentionAutoReply || undefined,
      tiktokLiveAutoReply: liveAutoReplies,
      tiktokVideoKeywords: videoKeywords,
      tiktokWelcomeFlowId: welcomeFlowId ? parseInt(welcomeFlowId) : undefined,
    };

    // Only include sensitive data if changed
    if (clientSecret) {
      data.tiktokClientSecret = clientSecret;
    }
    if (accessToken) {
      data.tiktokAccessToken = accessToken;
    }
    if (refreshToken) {
      data.tiktokRefreshToken = refreshToken;
    }

    onSave(data);
  };

  const handleConnect = async () => {
    setIsConnecting(true);
    setTimeout(() => {
      setIsConnecting(false);
      toast({
        title: 'OAuth Flow Started',
        description: 'Complete the authorization in the TikTok popup window.',
      });
    }, 1500);
  };

  const addCommentReply = () => {
    const newReply: CommentAutoReply = {
      id: Date.now().toString(),
      keyword: '',
      reply: '',
      enabled: true,
    };
    setCommentAutoReplies([...commentAutoReplies, newReply]);
  };

  const updateCommentReply = (id: string, updates: Partial<CommentAutoReply>) => {
    setCommentAutoReplies(commentAutoReplies.map(r => r.id === id ? { ...r, ...updates } : r));
  };

  const removeCommentReply = (id: string) => {
    setCommentAutoReplies(commentAutoReplies.filter(r => r.id !== id));
  };

  const addLiveReply = () => {
    const newReply: LiveAutoReply = {
      id: Date.now().toString(),
      trigger: '',
      message: '',
      enabled: true,
    };
    setLiveAutoReplies([...liveAutoReplies, newReply]);
  };

  const updateLiveReply = (id: string, updates: Partial<LiveAutoReply>) => {
    setLiveAutoReplies(liveAutoReplies.map(r => r.id === id ? { ...r, ...updates } : r));
  };

  const removeLiveReply = (id: string) => {
    setLiveAutoReplies(liveAutoReplies.filter(r => r.id !== id));
  };

  const addVideoKeyword = () => {
    if (newKeyword && !videoKeywords.includes(newKeyword)) {
      setVideoKeywords([...videoKeywords, newKeyword]);
      setNewKeyword('');
    }
  };

  const removeVideoKeyword = (keyword: string) => {
    setVideoKeywords(videoKeywords.filter(k => k !== keyword));
  };

  return (
    <div className="space-y-6">
      {/* Header with TikTok-style gradient */}
      <div className="relative overflow-hidden rounded-xl bg-black p-6">
        {/* TikTok gradient effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 via-transparent to-pink-500/20" />
        <div className="absolute top-0 left-0 w-32 h-32 bg-cyan-500/30 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-32 h-32 bg-pink-500/30 rounded-full blur-3xl" />
        
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-white/10 backdrop-blur border border-white/20">
              <SiTiktok className="w-10 h-10 text-white" />
            </div>
            <div className="text-white">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                TikTok
                {bot.tiktokEnabled && (
                  <Badge className="bg-gradient-to-r from-cyan-500 to-pink-500 text-white border-0">
                    Connected
                  </Badge>
                )}
              </h2>
              <p className="text-white/70">
                Automate comments, DMs, and live stream interactions
              </p>
            </div>
          </div>
          <Button
            onClick={handleSaveAll}
            disabled={isSaving}
            className="bg-white text-black hover:bg-white/90"
            data-testid="button-save-tiktok"
          >
            {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
            Save Changes
          </Button>
        </div>

        {/* Quick stats row */}
        <div className="relative mt-6 grid grid-cols-4 gap-4">
          <div className="bg-white/10 backdrop-blur rounded-lg p-3 border border-white/10">
            <div className="flex items-center gap-2 text-white/70 text-sm">
              <MessageCircle className="w-4 h-4" />
              Comment Rules
            </div>
            <p className="text-2xl font-bold text-white mt-1">{commentAutoReplies.length}</p>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-lg p-3 border border-white/10">
            <div className="flex items-center gap-2 text-white/70 text-sm">
              <Hash className="w-4 h-4" />
              Keywords
            </div>
            <p className="text-2xl font-bold text-white mt-1">{videoKeywords.length}</p>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-lg p-3 border border-white/10">
            <div className="flex items-center gap-2 text-white/70 text-sm">
              <Radio className="w-4 h-4" />
              Live Rules
            </div>
            <p className="text-2xl font-bold text-white mt-1">{liveAutoReplies.length}</p>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-lg p-3 border border-white/10">
            <div className="flex items-center gap-2 text-white/70 text-sm">
              <Zap className="w-4 h-4" />
              Auto-Reply
            </div>
            <p className="text-2xl font-bold text-white mt-1">
              {autoReplyEnabled ? 'ON' : 'OFF'}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs with TikTok styling */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-zinc-100 dark:bg-zinc-800 p-1 h-auto">
          <TabsTrigger
            value="connect"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500 data-[state=active]:to-pink-500 data-[state=active]:text-white gap-2"
            data-testid="tab-tiktok-connect"
          >
            <Link2 className="w-4 h-4" />
            Connect
          </TabsTrigger>
          <TabsTrigger
            value="comments"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500 data-[state=active]:to-pink-500 data-[state=active]:text-white gap-2"
            data-testid="tab-tiktok-comments"
          >
            <MessageCircle className="w-4 h-4" />
            Comments
          </TabsTrigger>
          <TabsTrigger
            value="dms"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500 data-[state=active]:to-pink-500 data-[state=active]:text-white gap-2"
            data-testid="tab-tiktok-dms"
          >
            <MessageSquare className="w-4 h-4" />
            DMs
          </TabsTrigger>
          <TabsTrigger
            value="live"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500 data-[state=active]:to-pink-500 data-[state=active]:text-white gap-2"
            data-testid="tab-tiktok-live"
          >
            <Radio className="w-4 h-4" />
            Live
          </TabsTrigger>
        </TabsList>

        {/* Connect Tab */}
        <TabsContent value="connect" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="w-5 h-5" />
                TikTok Developer Credentials
              </CardTitle>
              <CardDescription>
                Connect your TikTok for Developers app to enable automation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Client Key</Label>
                  <Input
                    value={clientKey}
                    onChange={(e) => setClientKey(e.target.value)}
                    placeholder="awxyz123abc..."
                    data-testid="input-tiktok-client-key"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Client Secret</Label>
                  <div className="relative">
                    <Input
                      type={showSecret ? 'text' : 'password'}
                      value={clientSecret}
                      onChange={(e) => setClientSecret(e.target.value)}
                      placeholder="Enter client secret"
                      className="pr-10"
                      data-testid="input-tiktok-client-secret"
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
                </div>
              </div>

              <div className="flex gap-4">
                <Button
                  onClick={handleConnect}
                  disabled={isConnecting || !clientKey}
                  className="flex-1 bg-gradient-to-r from-cyan-500 to-pink-500 hover:from-cyan-600 hover:to-pink-600 text-white"
                  data-testid="button-connect-tiktok"
                >
                  {isConnecting ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Link2 className="w-4 h-4 mr-2" />
                  )}
                  Connect with TikTok
                </Button>
                <Button variant="outline" className="gap-2">
                  <RefreshCw className="w-4 h-4" />
                  Refresh Token
                </Button>
              </div>

              <div className="p-3 rounded-lg bg-muted/50 text-sm">
                <p className="flex items-center gap-2 text-muted-foreground">
                  <ExternalLink className="w-4 h-4" />
                  Get your credentials from{' '}
                  <a
                    href="https://developers.tiktok.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cyan-500 hover:underline"
                  >
                    TikTok for Developers
                  </a>
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Comments Tab */}
        <TabsContent value="comments" className="mt-4 space-y-4">
          {/* Master toggle */}
          <Card className="border-2 border-dashed">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-gradient-to-r from-cyan-500/10 to-pink-500/10">
                    <Zap className="w-5 h-5 text-pink-500" />
                  </div>
                  <div>
                    <h4 className="font-medium">Auto-Reply to Comments</h4>
                    <p className="text-sm text-muted-foreground">Automatically respond to video comments</p>
                  </div>
                </div>
                <Switch
                  checked={autoReplyEnabled}
                  onCheckedChange={setAutoReplyEnabled}
                  data-testid="switch-tiktok-autoreply"
                />
              </div>
            </CardContent>
          </Card>

          {/* Keyword triggers */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Hash className="w-5 h-5 text-cyan-500" />
                    Video Keywords
                  </CardTitle>
                  <CardDescription>
                    Keywords that trigger auto-replies on your videos
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2 mb-4">
                {videoKeywords.map((keyword) => (
                  <Badge
                    key={keyword}
                    variant="secondary"
                    className="gap-1 pl-3 pr-1 py-1.5 bg-gradient-to-r from-cyan-500/10 to-pink-500/10"
                  >
                    #{keyword}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-4 w-4 ml-1 hover:bg-destructive/20"
                      onClick={() => removeVideoKeyword(keyword)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  value={newKeyword}
                  onChange={(e) => setNewKeyword(e.target.value.replace(/[^a-zA-Z0-9]/g, ''))}
                  placeholder="Add keyword..."
                  onKeyDown={(e) => e.key === 'Enter' && addVideoKeyword()}
                  data-testid="input-tiktok-new-keyword"
                />
                <Button onClick={addVideoKeyword} size="icon" data-testid="button-add-tiktok-keyword">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Comment reply rules */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <MessageCircle className="w-5 h-5 text-pink-500" />
                    Comment Reply Rules
                  </CardTitle>
                  <CardDescription>
                    Define keyword-based auto-replies for comments
                  </CardDescription>
                </div>
                <Button onClick={addCommentReply} size="sm" data-testid="button-add-tiktok-comment-rule">
                  <Plus className="w-4 h-4 mr-1" />
                  Add Rule
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {commentAutoReplies.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <MessageCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No comment rules configured</p>
                  <p className="text-sm">Add rules to auto-reply to specific comments</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {commentAutoReplies.map((rule, index) => (
                    <div
                      key={rule.id}
                      className="flex items-start gap-3 p-4 rounded-lg border bg-gradient-to-r from-cyan-500/5 to-pink-500/5"
                    >
                      <Switch
                        checked={rule.enabled}
                        onCheckedChange={(v) => updateCommentReply(rule.id, { enabled: v })}
                        data-testid={`switch-tiktok-comment-rule-${index}`}
                      />
                      <div className="flex-1 grid grid-cols-2 gap-3">
                        <div>
                          <Label className="text-xs text-muted-foreground">When comment contains</Label>
                          <Input
                            value={rule.keyword}
                            onChange={(e) => updateCommentReply(rule.id, { keyword: e.target.value })}
                            placeholder="e.g., link, price, how"
                            data-testid={`input-tiktok-comment-keyword-${index}`}
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Reply with</Label>
                          <Input
                            value={rule.reply}
                            onChange={(e) => updateCommentReply(rule.id, { reply: e.target.value })}
                            placeholder="Your auto-reply..."
                            data-testid={`input-tiktok-comment-reply-${index}`}
                          />
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeCommentReply(rule.id)}
                        className="text-destructive hover:text-destructive"
                        data-testid={`button-remove-tiktok-comment-rule-${index}`}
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

        {/* DMs Tab */}
        <TabsContent value="dms" className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Users className="w-5 h-5 text-cyan-500" />
                  New Follower Welcome
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={followerWelcome}
                  onChange={(e) => setFollowerWelcome(e.target.value)}
                  placeholder="Thanks for following! Check out my latest video..."
                  rows={4}
                  data-testid="input-tiktok-follower-welcome"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  Sent automatically when someone follows you
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <AtSign className="w-5 h-5 text-pink-500" />
                  Mention Auto-Reply
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={mentionAutoReply}
                  onChange={(e) => setMentionAutoReply(e.target.value)}
                  placeholder="Thanks for the mention! I'll check it out..."
                  rows={4}
                  data-testid="input-tiktok-mention-reply"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  Reply when someone mentions you in a video
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-cyan-500" />
                DM Auto-Reply
              </CardTitle>
              <CardDescription>
                Default response for incoming direct messages
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                value={dmAutoReply}
                onChange={(e) => setDmAutoReply(e.target.value)}
                placeholder="Thanks for your message! I'll get back to you soon..."
                rows={4}
                data-testid="input-tiktok-dm-autoreply"
              />

              <div className="space-y-2">
                <Label>Welcome Flow</Label>
                <Select value={welcomeFlowId} onValueChange={setWelcomeFlowId}>
                  <SelectTrigger data-testid="select-tiktok-welcome-flow">
                    <SelectValue placeholder="Select a flow for new DMs" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
                    {flows.map(f => (
                      <SelectItem key={f.id} value={f.id.toString()}>{f.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Live Tab */}
        <TabsContent value="live" className="mt-4 space-y-4">
          <Card className="border-2 border-red-500/30 bg-gradient-to-r from-red-500/5 to-transparent">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Radio className="w-6 h-6 text-red-500" />
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                </div>
                <div>
                  <CardTitle>Live Stream Automation</CardTitle>
                  <CardDescription>
                    Auto-respond to comments during your live streams
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-muted-foreground">Live auto-reply rules</span>
                <Button onClick={addLiveReply} size="sm" data-testid="button-add-tiktok-live-rule">
                  <Plus className="w-4 h-4 mr-1" />
                  Add Rule
                </Button>
              </div>

              {liveAutoReplies.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-lg">
                  <Radio className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No live rules configured</p>
                  <p className="text-sm">Add rules for automated live chat responses</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {liveAutoReplies.map((rule, index) => (
                    <div
                      key={rule.id}
                      className="flex items-start gap-3 p-4 rounded-lg border"
                    >
                      <Switch
                        checked={rule.enabled}
                        onCheckedChange={(v) => updateLiveReply(rule.id, { enabled: v })}
                        data-testid={`switch-tiktok-live-rule-${index}`}
                      />
                      <div className="flex-1 grid grid-cols-2 gap-3">
                        <div>
                          <Label className="text-xs text-muted-foreground">Trigger word</Label>
                          <Input
                            value={rule.trigger}
                            onChange={(e) => updateLiveReply(rule.id, { trigger: e.target.value })}
                            placeholder="e.g., hi, hello"
                            data-testid={`input-tiktok-live-trigger-${index}`}
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Response</Label>
                          <Input
                            value={rule.message}
                            onChange={(e) => updateLiveReply(rule.id, { message: e.target.value })}
                            placeholder="Welcome to the stream!"
                            data-testid={`input-tiktok-live-message-${index}`}
                          />
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeLiveReply(rule.id)}
                        className="text-destructive hover:text-destructive"
                        data-testid={`button-remove-tiktok-live-rule-${index}`}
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
      </Tabs>
    </div>
  );
}
