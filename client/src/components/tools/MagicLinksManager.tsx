import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { Copy, Check, Link2, ExternalLink, Plus, Trash2, Loader2, BarChart2, MousePointer, Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { MagicLink } from '@shared/schema';

interface Bot {
  id: number;
  name: string;
}

export default function MagicLinksManager() {
  const { toast } = useToast();
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [selectedBotId, setSelectedBotId] = useState<string>('');
  const [linkName, setLinkName] = useState('');
  const [shortCode, setShortCode] = useState('');
  const [targetFlowId, setTargetFlowId] = useState('');
  const [tagsToAdd, setTagsToAdd] = useState('');

  const { data: bots } = useQuery<Bot[]>({
    queryKey: ['/api/bots'],
  });

  const { data: magicLinks = [], isLoading } = useQuery<MagicLink[]>({
    queryKey: ['/api/bots', selectedBotId, 'magic-links'],
    enabled: !!selectedBotId,
  });

  const generateShortCode = () => {
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setShortCode(code);
  };

  const createMagicLinkMutation = useMutation({
    mutationFn: async (data: { name: string; shortCode: string; targetFlowId?: number; tags?: string[] }) => {
      return apiRequest('POST', `/api/bots/${selectedBotId}/magic-links`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'magic-links'] });
      toast({ title: 'Magic link created successfully!' });
      setLinkName('');
      setShortCode('');
      setTargetFlowId('');
      setTagsToAdd('');
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to create magic link', variant: 'destructive' });
    },
  });

  const deleteMagicLinkMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest('DELETE', `/api/magic-links/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'magic-links'] });
      toast({ title: 'Magic link deleted' });
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to delete magic link', variant: 'destructive' });
    },
  });

  const createMagicLink = () => {
    if (!selectedBotId || !linkName || !shortCode) {
      toast({ title: 'Please fill in all required fields', variant: 'destructive' });
      return;
    }

    const tags = tagsToAdd ? tagsToAdd.split(',').map(t => t.trim()).filter(Boolean) : undefined;

    createMagicLinkMutation.mutate({
      name: linkName,
      shortCode,
      targetFlowId: targetFlowId ? parseInt(targetFlowId) : undefined,
      tags,
    });
  };

  const deleteMagicLink = (id: number) => {
    deleteMagicLinkMutation.mutate(id);
  };

  const getMagicLinkUrl = (shortCode: string) => {
    return `${window.location.origin}/m/${shortCode}`;
  };

  const copyUrl = async (id: number, shortCode: string) => {
    await navigator.clipboard.writeText(getMagicLinkUrl(shortCode));
    setCopiedId(id);
    toast({ title: 'Link copied to clipboard!' });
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
            Create Magic Link
          </CardTitle>
          <CardDescription>
            Generate trackable deep links to specific flows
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
              placeholder="e.g., Summer Sale Campaign"
              value={linkName}
              onChange={(e) => setLinkName(e.target.value)}
              data-testid="input-link-name"
            />
          </div>

          <div className="space-y-2">
            <Label>Short Code</Label>
            <div className="flex gap-2">
              <Input
                placeholder="e.g., summer2024"
                value={shortCode}
                onChange={(e) => setShortCode(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, ''))}
                data-testid="input-short-code"
              />
              <Button variant="outline" onClick={generateShortCode} type="button">
                Generate
              </Button>
            </div>
            {shortCode && (
              <p className="text-xs text-muted-foreground">
                URL: {getMagicLinkUrl(shortCode)}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Tags to Add (comma-separated)</Label>
            <Input
              placeholder="e.g., summer_sale, vip"
              value={tagsToAdd}
              onChange={(e) => setTagsToAdd(e.target.value)}
              data-testid="input-tags"
            />
            <p className="text-xs text-muted-foreground">
              These tags will be added when the link is clicked
            </p>
          </div>

          <Button 
            onClick={createMagicLink} 
            className="w-full" 
            disabled={!selectedBotId || createMagicLinkMutation.isPending}
            data-testid="button-create-magic-link"
          >
            {createMagicLinkMutation.isPending ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Link2 className="w-4 h-4 mr-2" />
            )}
            Create Magic Link
          </Button>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Link2 className="w-5 h-5" />
            Your Magic Links
          </CardTitle>
          <CardDescription>
            Track and manage your deep links
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          ) : magicLinks.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Link2 className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <p>No magic links yet</p>
              <p className="text-sm">Create your first magic link to get started</p>
            </div>
          ) : (
            <div className="space-y-3">
              {magicLinks.map(link => (
                <div 
                  key={link.id}
                  className="p-4 border rounded-lg hover-elevate"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center shrink-0">
                        <Link2 className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium">{link.name}</h4>
                        </div>
                        <code className="text-sm text-muted-foreground bg-muted px-2 py-0.5 rounded">
                          /m/{link.shortCode}
                        </code>
                        <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <MousePointer className="w-3 h-3" />
                            {link.clicks || 0} clicks
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {link.uniqueClicks || 0} unique
                          </span>
                          <span className="flex items-center gap-1">
                            <BarChart2 className="w-3 h-3" />
                            {link.conversions || 0} conversions
                          </span>
                        </div>
                        {link.tags && (link.tags as string[]).length > 0 && (
                          <div className="flex gap-1 mt-2 flex-wrap">
                            {(link.tags as string[]).map((tag, i) => (
                              <Badge key={i} variant="secondary" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Button 
                        variant="outline" 
                        size="icon"
                        onClick={() => copyUrl(link.id, link.shortCode)}
                        data-testid={`button-copy-${link.id}`}
                      >
                        {copiedId === link.id ? (
                          <Check className="w-4 h-4 text-green-500" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </Button>
                      <Button 
                        variant="outline" 
                        size="icon"
                        onClick={() => window.open(getMagicLinkUrl(link.shortCode), '_blank')}
                        data-testid={`button-open-${link.id}`}
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="icon"
                        onClick={() => deleteMagicLink(link.id)}
                        disabled={deleteMagicLinkMutation.isPending}
                        data-testid={`button-delete-${link.id}`}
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
