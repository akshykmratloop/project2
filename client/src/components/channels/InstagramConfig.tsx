import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  MessageCircle,
  Plus,
  Trash2,
  Check,
  Heart,
  Image,
  AtSign,
  Sparkles,
  Zap,
  Send,
} from 'lucide-react';
import { SiInstagram } from 'react-icons/si';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface Icebreaker {
  id: string;
  question: string;
  response: string;
}

interface StoryReply {
  id: string;
  trigger: 'mention' | 'reaction' | 'reply';
  message: string;
}

interface AutoReplyKeyword {
  id: string;
  keyword: string;
  response: string;
}

interface InstagramConfigProps {
  bot: any;
  flows?: any[];
  onSave: (data: any) => void;
  isSaving?: boolean;
}

export function InstagramConfig({ bot, flows = [], onSave, isSaving }: InstagramConfigProps) {
  const { toast } = useToast();
  
  const [welcomeFlowId, setWelcomeFlowId] = useState<string>(bot?.instagramWelcomeFlowId?.toString() || '');
  const [icebreakers, setIcebreakers] = useState<Icebreaker[]>(
    (bot?.instagramIcebreakers as Icebreaker[]) || []
  );
  const [storyReplies, setStoryReplies] = useState<StoryReply[]>(
    (bot?.instagramStoryReplies as StoryReply[]) || []
  );
  const [autoReplyKeywords, setAutoReplyKeywords] = useState<AutoReplyKeyword[]>(
    (bot?.instagramAutoReplyKeywords as AutoReplyKeyword[]) || []
  );
  const [dmAutoReplyEnabled, setDmAutoReplyEnabled] = useState(bot?.instagramDmAutoReplyEnabled || false);
  
  const [newIcebreakerQ, setNewIcebreakerQ] = useState('');
  const [newIcebreakerR, setNewIcebreakerR] = useState('');
  const [newStoryTrigger, setNewStoryTrigger] = useState<'mention' | 'reaction' | 'reply'>('mention');
  const [newStoryMessage, setNewStoryMessage] = useState('');
  const [newKeyword, setNewKeyword] = useState('');
  const [newKeywordResponse, setNewKeywordResponse] = useState('');

  const handleSaveAll = () => {
    onSave({
      instagramWelcomeFlowId: welcomeFlowId && welcomeFlowId !== 'none' ? parseInt(welcomeFlowId) : null,
      instagramIcebreakers: icebreakers,
      instagramStoryReplies: storyReplies,
      instagramAutoReplyKeywords: autoReplyKeywords,
      instagramDmAutoReplyEnabled: dmAutoReplyEnabled,
    });
  };

  const addIcebreaker = () => {
    if (!newIcebreakerQ.trim()) return;
    setIcebreakers([...icebreakers, {
      id: crypto.randomUUID(),
      question: newIcebreakerQ,
      response: newIcebreakerR,
    }]);
    setNewIcebreakerQ('');
    setNewIcebreakerR('');
  };

  const addStoryReply = () => {
    if (!newStoryMessage.trim()) return;
    setStoryReplies([...storyReplies, {
      id: crypto.randomUUID(),
      trigger: newStoryTrigger,
      message: newStoryMessage,
    }]);
    setNewStoryMessage('');
  };

  const addKeyword = () => {
    if (!newKeyword.trim()) return;
    setAutoReplyKeywords([...autoReplyKeywords, {
      id: crypto.randomUUID(),
      keyword: newKeyword,
      response: newKeywordResponse,
    }]);
    setNewKeyword('');
    setNewKeywordResponse('');
  };

  const [activeFeature, setActiveFeature] = useState<string | null>(null);

  const features = [
    { id: 'icebreakers', label: 'Icebreakers', icon: <Sparkles className="w-4 h-4" />, count: icebreakers.length },
    { id: 'stories', label: 'Story Replies', icon: <Image className="w-4 h-4" />, count: storyReplies.length },
    { id: 'keywords', label: 'Auto-Reply', icon: <Zap className="w-4 h-4" />, count: autoReplyKeywords.length },
  ];

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 p-6 text-white">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
        <div className="relative flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
            <SiInstagram className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Instagram DM Automation</h2>
            <p className="text-white/80 text-sm">Engage followers with smart auto-responses</p>
          </div>
          {(bot as any)?.hasMetaIntegration && (
            <Badge className="ml-auto bg-white/20 text-white border-0">
              <Check className="w-3 h-3 mr-1" /> Connected
            </Badge>
          )}
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {features.map((feature) => (
          <button
            key={feature.id}
            onClick={() => setActiveFeature(activeFeature === feature.id ? null : feature.id)}
            className={cn(
              "flex items-center gap-2 px-4 py-2.5 rounded-full border transition-all whitespace-nowrap",
              activeFeature === feature.id
                ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white border-transparent"
                : "bg-card hover-elevate border-border"
            )}
            data-testid={`ig-feature-${feature.id}`}
          >
            {feature.icon}
            <span className="font-medium">{feature.label}</span>
            {feature.count > 0 && (
              <span className={cn(
                "text-xs px-1.5 py-0.5 rounded-full",
                activeFeature === feature.id ? "bg-white/20" : "bg-muted"
              )}>
                {feature.count}
              </span>
            )}
          </button>
        ))}
      </div>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white">
                <Send className="w-5 h-5" />
              </div>
              <div>
                <p className="font-medium">Auto-Reply to DMs</p>
                <p className="text-xs text-muted-foreground">Instantly respond when someone messages you</p>
              </div>
            </div>
            <Switch
              checked={dmAutoReplyEnabled}
              onCheckedChange={setDmAutoReplyEnabled}
              data-testid="ig-switch-auto-reply"
            />
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <Label className="text-sm font-medium">Welcome Flow</Label>
        <Select value={welcomeFlowId} onValueChange={setWelcomeFlowId}>
          <SelectTrigger data-testid="ig-select-welcome-flow">
            <SelectValue placeholder="Choose flow for first-time DMs" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">Default greeting</SelectItem>
            {flows.map((flow: any) => (
              <SelectItem key={flow.id} value={flow.id.toString()}>
                {flow.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {activeFeature === 'icebreakers' && (
        <Card className="animate-fade-in border-purple-200 dark:border-purple-800">
          <CardContent className="p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-500" />
              <h3 className="font-semibold">Icebreaker Questions</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Suggested questions shown to users before they start a conversation
            </p>
            
            <div className="grid gap-3">
              <Input
                value={newIcebreakerQ}
                onChange={(e) => setNewIcebreakerQ(e.target.value)}
                placeholder="Question: e.g., Do you ship internationally?"
                data-testid="ig-input-icebreaker-q"
              />
              <Input
                value={newIcebreakerR}
                onChange={(e) => setNewIcebreakerR(e.target.value)}
                placeholder="Auto-response for this question"
                data-testid="ig-input-icebreaker-r"
              />
              <Button onClick={addIcebreaker} className="w-full" variant="outline" data-testid="ig-button-add-icebreaker">
                <Plus className="w-4 h-4 mr-2" /> Add Icebreaker
              </Button>
            </div>

            {icebreakers.length > 0 && (
              <div className="space-y-2 pt-2">
                {icebreakers.map((ib, i) => (
                  <div key={ib.id} className="p-3 rounded-lg bg-purple-50 dark:bg-purple-900/20 group">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <p className="font-medium text-sm">{ib.question}</p>
                        <p className="text-xs text-muted-foreground mt-1">{ib.response}</p>
                      </div>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="shrink-0 opacity-0 group-hover:opacity-100"
                        onClick={() => setIcebreakers(icebreakers.filter(x => x.id !== ib.id))}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeFeature === 'stories' && (
        <Card className="animate-fade-in border-pink-200 dark:border-pink-800">
          <CardContent className="p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Image className="w-5 h-5 text-pink-500" />
              <h3 className="font-semibold">Story Engagement Replies</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Automatically respond when someone interacts with your stories
            </p>
            
            <div className="grid gap-3">
              <div className="flex gap-2">
                <Select value={newStoryTrigger} onValueChange={(v) => setNewStoryTrigger(v as any)}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mention"><AtSign className="w-3 h-3 inline mr-1" />Mention</SelectItem>
                    <SelectItem value="reaction"><Heart className="w-3 h-3 inline mr-1" />Reaction</SelectItem>
                    <SelectItem value="reply"><MessageCircle className="w-3 h-3 inline mr-1" />Reply</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  value={newStoryMessage}
                  onChange={(e) => setNewStoryMessage(e.target.value)}
                  placeholder="Your auto-response message"
                  className="flex-1"
                  data-testid="ig-input-story-message"
                />
              </div>
              <Button onClick={addStoryReply} className="w-full" variant="outline" data-testid="ig-button-add-story">
                <Plus className="w-4 h-4 mr-2" /> Add Story Reply
              </Button>
            </div>

            {storyReplies.length > 0 && (
              <div className="space-y-2 pt-2">
                {storyReplies.map((sr) => (
                  <div key={sr.id} className="p-3 rounded-lg bg-pink-50 dark:bg-pink-900/20 flex items-center gap-3 group">
                    <div className="w-8 h-8 rounded-full bg-pink-100 dark:bg-pink-800 flex items-center justify-center">
                      {sr.trigger === 'mention' && <AtSign className="w-4 h-4 text-pink-500" />}
                      {sr.trigger === 'reaction' && <Heart className="w-4 h-4 text-pink-500" />}
                      {sr.trigger === 'reply' && <MessageCircle className="w-4 h-4 text-pink-500" />}
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-muted-foreground capitalize">On {sr.trigger}</p>
                      <p className="text-sm">{sr.message}</p>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="opacity-0 group-hover:opacity-100"
                      onClick={() => setStoryReplies(storyReplies.filter(x => x.id !== sr.id))}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeFeature === 'keywords' && (
        <Card className="animate-fade-in border-orange-200 dark:border-orange-800">
          <CardContent className="p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-orange-500" />
              <h3 className="font-semibold">Keyword Auto-Replies</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Trigger responses when messages contain specific keywords
            </p>
            
            <div className="grid gap-3">
              <div className="flex gap-2">
                <Input
                  value={newKeyword}
                  onChange={(e) => setNewKeyword(e.target.value)}
                  placeholder="Keyword"
                  className="w-32"
                  data-testid="ig-input-keyword"
                />
                <Input
                  value={newKeywordResponse}
                  onChange={(e) => setNewKeywordResponse(e.target.value)}
                  placeholder="Response message"
                  className="flex-1"
                  data-testid="ig-input-keyword-response"
                />
              </div>
              <Button onClick={addKeyword} className="w-full" variant="outline" data-testid="ig-button-add-keyword">
                <Plus className="w-4 h-4 mr-2" /> Add Keyword Rule
              </Button>
            </div>

            {autoReplyKeywords.length > 0 && (
              <div className="space-y-2 pt-2">
                {autoReplyKeywords.map((kw) => (
                  <div key={kw.id} className="p-3 rounded-lg bg-orange-50 dark:bg-orange-900/20 flex items-center gap-3 group">
                    <Badge variant="outline" className="bg-orange-100 dark:bg-orange-800 border-0">
                      {kw.keyword}
                    </Badge>
                    <span className="text-muted-foreground">→</span>
                    <p className="text-sm flex-1">{kw.response}</p>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="opacity-0 group-hover:opacity-100"
                      onClick={() => setAutoReplyKeywords(autoReplyKeywords.filter(x => x.id !== kw.id))}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <div className="flex justify-end pt-4 border-t">
        <Button 
          onClick={handleSaveAll} 
          disabled={isSaving}
          className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
          data-testid="ig-button-save"
        >
          {isSaving ? 'Saving...' : 'Save Instagram Settings'}
        </Button>
      </div>
    </div>
  );
}
