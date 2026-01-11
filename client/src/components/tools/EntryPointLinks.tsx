import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { Copy, Check, Link, ExternalLink, Plus, Trash2, Loader2, BarChart2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { SiMessenger, SiWhatsapp, SiInstagram, SiTelegram } from 'react-icons/si';
import { Globe, MessageCircle } from 'lucide-react';
import type { EntryPoint } from '@shared/schema';

interface Bot {
  id: number;
  name: string;
  telegramBotUsername?: string;
}

const channelIcons: Record<string, React.ReactNode> = {
  messenger: <SiMessenger className="w-4 h-4" />,
  whatsapp: <SiWhatsapp className="w-4 h-4" />,
  instagram: <SiInstagram className="w-4 h-4" />,
  telegram: <SiTelegram className="w-4 h-4" />,
  webchat: <Globe className="w-4 h-4" />,
  sms: <MessageCircle className="w-4 h-4" />,
};

const channelColors: Record<string, string> = {
  messenger: '#0084FF',
  whatsapp: '#25D366',
  instagram: '#E4405F',
  telegram: '#0088CC',
  webchat: '#6366F1',
  sms: '#10B981',
};

export default function EntryPointLinks() {
  const { toast } = useToast();
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [selectedBotId, setSelectedBotId] = useState<string>('');
  const [selectedChannel, setSelectedChannel] = useState<string>('webchat');
  const [linkName, setLinkName] = useState('');
  const [utmSource, setUtmSource] = useState('');
  const [utmMedium, setUtmMedium] = useState('');
  const [utmCampaign, setUtmCampaign] = useState('');

  const { data: bots } = useQuery<Bot[]>({
    queryKey: ['/api/bots'],
  });

  const { data: entryPoints = [], isLoading } = useQuery<EntryPoint[]>({
    queryKey: ['/api/bots', selectedBotId, 'entry-points'],
    enabled: !!selectedBotId,
  });

  const createEntryPointMutation = useMutation({
    mutationFn: async (data: { name: string; channel: string; url: string; utmSource?: string; utmMedium?: string; utmCampaign?: string }) => {
      return apiRequest('POST', `/api/bots/${selectedBotId}/entry-points`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'entry-points'] });
      toast({ title: 'Entry point created successfully!' });
      setLinkName('');
      setUtmSource('');
      setUtmMedium('');
      setUtmCampaign('');
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to create entry point', variant: 'destructive' });
    },
  });

  const deleteEntryPointMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest('DELETE', `/api/entry-points/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'entry-points'] });
      toast({ title: 'Entry point deleted' });
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to delete entry point', variant: 'destructive' });
    },
  });

  const generateUrl = (channel: string, botId: string): string => {
    const bot = bots?.find(b => b.id.toString() === botId);
    const baseUrl = window.location.origin;
    
    let url = '';
    switch (channel) {
      case 'messenger':
        url = `https://m.me/${bot?.name || 'bot'}`;
        break;
      case 'whatsapp':
        url = `https://wa.me/?text=Hi`;
        break;
      case 'instagram':
        url = `https://ig.me/m/${bot?.name || 'bot'}`;
        break;
      case 'telegram':
        url = bot?.telegramBotUsername 
          ? `https://t.me/${bot.telegramBotUsername}`
          : 'https://t.me/';
        break;
      case 'webchat':
        url = `${baseUrl}/chat/${botId}`;
        break;
      case 'sms':
        url = `sms:+1234567890`;
        break;
      default:
        url = baseUrl;
    }

    const params = new URLSearchParams();
    if (utmSource) params.append('utm_source', utmSource);
    if (utmMedium) params.append('utm_medium', utmMedium);
    if (utmCampaign) params.append('utm_campaign', utmCampaign);

    const queryString = params.toString();
    if (queryString && !url.startsWith('sms:')) {
      url += (url.includes('?') ? '&' : '?') + queryString;
    }

    return url;
  };

  const createEntryPoint = () => {
    if (!selectedBotId || !linkName) {
      toast({ title: 'Please fill in all required fields', variant: 'destructive' });
      return;
    }

    createEntryPointMutation.mutate({
      name: linkName,
      channel: selectedChannel,
      url: generateUrl(selectedChannel, selectedBotId),
      utmSource: utmSource || undefined,
      utmMedium: utmMedium || undefined,
      utmCampaign: utmCampaign || undefined,
    });
  };

  const deleteEntryPoint = (id: number) => {
    deleteEntryPointMutation.mutate(id);
  };

  const copyUrl = async (id: number, url: string) => {
    await navigator.clipboard.writeText(url);
    setCopiedId(id);
    toast({ title: 'URL copied to clipboard!' });
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (!selectedBotId && bots?.length) {
    setSelectedBotId(bots[0].id.toString());
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-1">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Create Entry Point
          </CardTitle>
          <CardDescription>
            Generate trackable links for your bot
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Select Bot</Label>
            <Select value={selectedBotId} onValueChange={setSelectedBotId}>
              <SelectTrigger data-testid="select-bot">
                <SelectValue placeholder="Select a bot" />
              </SelectTrigger>
              <SelectContent>
                {bots?.map(bot => (
                  <SelectItem key={bot.id} value={bot.id.toString()}>
                    {bot.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Link Name</Label>
            <Input
              placeholder="e.g., Facebook Ad Campaign"
              value={linkName}
              onChange={(e) => setLinkName(e.target.value)}
              data-testid="input-link-name"
            />
          </div>

          <div className="space-y-2">
            <Label>Channel</Label>
            <Select value={selectedChannel} onValueChange={setSelectedChannel}>
              <SelectTrigger data-testid="select-channel">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="webchat">Web Chat</SelectItem>
                <SelectItem value="messenger">Messenger</SelectItem>
                <SelectItem value="whatsapp">WhatsApp</SelectItem>
                <SelectItem value="instagram">Instagram</SelectItem>
                <SelectItem value="telegram">Telegram</SelectItem>
                <SelectItem value="sms">SMS</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="border-t pt-4 mt-4">
            <p className="text-sm font-medium mb-3">UTM Parameters (Optional)</p>
            <div className="space-y-3">
              <div className="space-y-1">
                <Label className="text-xs">Source</Label>
                <Input
                  placeholder="e.g., facebook"
                  value={utmSource}
                  onChange={(e) => setUtmSource(e.target.value)}
                  className="h-8 text-sm"
                  data-testid="input-utm-source"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Medium</Label>
                <Input
                  placeholder="e.g., social"
                  value={utmMedium}
                  onChange={(e) => setUtmMedium(e.target.value)}
                  className="h-8 text-sm"
                  data-testid="input-utm-medium"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Campaign</Label>
                <Input
                  placeholder="e.g., summer_sale"
                  value={utmCampaign}
                  onChange={(e) => setUtmCampaign(e.target.value)}
                  className="h-8 text-sm"
                  data-testid="input-utm-campaign"
                />
              </div>
            </div>
          </div>

          <Button 
            onClick={createEntryPoint} 
            className="w-full" 
            disabled={!selectedBotId || createEntryPointMutation.isPending}
            data-testid="button-create-entry-point"
          >
            {createEntryPointMutation.isPending ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Link className="w-4 h-4 mr-2" />
            )}
            Create Entry Point
          </Button>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Link className="w-5 h-5" />
            Your Entry Points
          </CardTitle>
          <CardDescription>
            Manage and track your bot entry point links
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          ) : entryPoints.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Link className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <p>No entry points yet</p>
              <p className="text-sm">Create your first entry point to get started</p>
            </div>
          ) : (
            <div className="space-y-3">
              {entryPoints.map(ep => (
                <div 
                  key={ep.id}
                  className="p-4 border rounded-lg hover-elevate"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div 
                        className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 text-white"
                        style={{ backgroundColor: channelColors[ep.channel] }}
                      >
                        {channelIcons[ep.channel]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium">{ep.name}</h4>
                          <Badge variant="outline" className="text-xs capitalize">
                            {ep.channel}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground truncate">
                          {ep.url}
                        </p>
                        <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <BarChart2 className="w-3 h-3" />
                            {ep.clicks || 0} clicks
                          </span>
                          {ep.utmSource && (
                            <Badge variant="secondary" className="text-xs">
                              source: {ep.utmSource}
                            </Badge>
                          )}
                          {ep.utmCampaign && (
                            <Badge variant="secondary" className="text-xs">
                              campaign: {ep.utmCampaign}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Button 
                        variant="outline" 
                        size="icon"
                        onClick={() => copyUrl(ep.id, ep.url)}
                        data-testid={`button-copy-${ep.id}`}
                      >
                        {copiedId === ep.id ? (
                          <Check className="w-4 h-4 text-green-500" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </Button>
                      <Button 
                        variant="outline" 
                        size="icon"
                        onClick={() => window.open(ep.url, '_blank')}
                        data-testid={`button-open-${ep.id}`}
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="icon"
                        onClick={() => deleteEntryPoint(ep.id)}
                        disabled={deleteEntryPointMutation.isPending}
                        data-testid={`button-delete-${ep.id}`}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
