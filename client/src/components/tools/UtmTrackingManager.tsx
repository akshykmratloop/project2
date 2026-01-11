import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Target, Copy, Link2, BarChart3, TrendingUp, Users, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Bot {
  id: number;
  name: string;
}

interface UtmCampaign {
  id: number;
  botId: number;
  name: string;
  source: string;
  medium: string;
  content?: string;
  term?: string;
  clicks: number;
  conversions: number;
  createdAt: string;
}

export default function UtmTrackingManager() {
  const { toast } = useToast();
  const [selectedBotId, setSelectedBotId] = useState<number | null>(null);
  const [utmSource, setUtmSource] = useState('');
  const [utmMedium, setUtmMedium] = useState('');
  const [utmCampaign, setUtmCampaign] = useState('');
  const [utmContent, setUtmContent] = useState('');
  const [utmTerm, setUtmTerm] = useState('');
  const [baseUrl, setBaseUrl] = useState('');

  const { data: bots } = useQuery<Bot[]>({
    queryKey: ['/api/bots'],
  });

  const { data: campaigns, isLoading } = useQuery<UtmCampaign[]>({
    queryKey: ['/api/bots', selectedBotId, 'utm-campaigns'],
    enabled: !!selectedBotId,
  });

  const createCampaignMutation = useMutation({
    mutationFn: async () => {
      return apiRequest('POST', `/api/bots/${selectedBotId}/utm-campaigns`, {
        name: utmCampaign,
        source: utmSource,
        medium: utmMedium,
        content: utmContent || undefined,
        term: utmTerm || undefined,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'utm-campaigns'] });
      toast({ title: 'Campaign saved successfully' });
    },
    onError: () => {
      toast({ title: 'Failed to save campaign', variant: 'destructive' });
    },
  });

  const deleteCampaignMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest('DELETE', `/api/utm-campaigns/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'utm-campaigns'] });
      toast({ title: 'Campaign deleted' });
    },
  });

  const generateUtmUrl = () => {
    if (!baseUrl) return '';
    const params = new URLSearchParams();
    if (utmSource) params.set('utm_source', utmSource);
    if (utmMedium) params.set('utm_medium', utmMedium);
    if (utmCampaign) params.set('utm_campaign', utmCampaign);
    if (utmContent) params.set('utm_content', utmContent);
    if (utmTerm) params.set('utm_term', utmTerm);
    const query = params.toString();
    return query ? `${baseUrl}${baseUrl.includes('?') ? '&' : '?'}${query}` : baseUrl;
  };

  const copyToClipboard = () => {
    const url = generateUtmUrl();
    if (url) {
      navigator.clipboard.writeText(url);
      toast({ title: 'URL copied to clipboard!' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Select
          value={selectedBotId?.toString() || ''}
          onValueChange={(v) => setSelectedBotId(parseInt(v))}
        >
          <SelectTrigger className="w-64" data-testid="select-bot-utm">
            <SelectValue placeholder="Select a bot" />
          </SelectTrigger>
          <SelectContent>
            {bots?.map((bot) => (
              <SelectItem key={bot.id} value={bot.id.toString()}>{bot.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {!selectedBotId ? (
        <p className="text-muted-foreground">Select a bot to manage UTM tracking</p>
      ) : (
        <Tabs defaultValue="builder">
          <TabsList>
            <TabsTrigger value="builder" data-testid="tab-utm-builder">
              <Link2 className="w-4 h-4 mr-2" />
              URL Builder
            </TabsTrigger>
            <TabsTrigger value="analytics" data-testid="tab-utm-analytics">
              <BarChart3 className="w-4 h-4 mr-2" />
              Campaign Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="builder" className="mt-6">
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>UTM Parameters</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Base URL</Label>
                    <Input
                      value={baseUrl}
                      onChange={(e) => setBaseUrl(e.target.value)}
                      placeholder="https://yoursite.com/landing"
                      data-testid="input-base-url"
                    />
                  </div>
                  <div>
                    <Label>Campaign Source (utm_source) *</Label>
                    <Input
                      value={utmSource}
                      onChange={(e) => setUtmSource(e.target.value)}
                      placeholder="e.g., facebook, google, newsletter"
                      data-testid="input-utm-source"
                    />
                  </div>
                  <div>
                    <Label>Campaign Medium (utm_medium) *</Label>
                    <Input
                      value={utmMedium}
                      onChange={(e) => setUtmMedium(e.target.value)}
                      placeholder="e.g., cpc, social, email"
                      data-testid="input-utm-medium"
                    />
                  </div>
                  <div>
                    <Label>Campaign Name (utm_campaign) *</Label>
                    <Input
                      value={utmCampaign}
                      onChange={(e) => setUtmCampaign(e.target.value)}
                      placeholder="e.g., summer_sale, product_launch"
                      data-testid="input-utm-campaign"
                    />
                  </div>
                  <div>
                    <Label>Campaign Content (utm_content)</Label>
                    <Input
                      value={utmContent}
                      onChange={(e) => setUtmContent(e.target.value)}
                      placeholder="e.g., banner_ad, text_link"
                      data-testid="input-utm-content"
                    />
                  </div>
                  <div>
                    <Label>Campaign Term (utm_term)</Label>
                    <Input
                      value={utmTerm}
                      onChange={(e) => setUtmTerm(e.target.value)}
                      placeholder="e.g., running_shoes, chatbot"
                      data-testid="input-utm-term"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Generated URL</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-muted p-4 rounded-md font-mono text-sm break-all mb-4">
                    {generateUtmUrl() || 'Enter a base URL to generate tracking link'}
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={copyToClipboard} disabled={!baseUrl} className="flex-1" data-testid="button-copy-utm-url">
                      <Copy className="w-4 h-4 mr-2" />
                      Copy URL
                    </Button>
                    <Button 
                      variant="secondary"
                      onClick={() => createCampaignMutation.mutate()}
                      disabled={!utmSource || !utmMedium || !utmCampaign}
                      data-testid="button-save-campaign"
                    >
                      Save Campaign
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="mt-6">
            <div className="grid gap-4 md:grid-cols-3 mb-6">
              <Card>
                <CardContent className="py-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 text-blue-600 rounded-full">
                      <Target className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{campaigns?.reduce((acc, c) => acc + c.clicks, 0).toLocaleString() || 0}</p>
                      <p className="text-sm text-muted-foreground">Total Clicks</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="py-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 text-green-600 rounded-full">
                      <TrendingUp className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{campaigns?.reduce((acc, c) => acc + c.conversions, 0) || 0}</p>
                      <p className="text-sm text-muted-foreground">Conversions</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="py-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 text-purple-600 rounded-full">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">
                        {campaigns && campaigns.length > 0 
                          ? ((campaigns.reduce((acc, c) => acc + c.conversions, 0) / campaigns.reduce((acc, c) => acc + c.clicks, 0) * 100) || 0).toFixed(1) + '%'
                          : '0%'}
                      </p>
                      <p className="text-sm text-muted-foreground">Avg. Conversion Rate</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Campaign Performance</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <p className="text-muted-foreground">Loading campaigns...</p>
                ) : campaigns && campaigns.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Campaign</TableHead>
                        <TableHead>Source</TableHead>
                        <TableHead>Medium</TableHead>
                        <TableHead className="text-right">Clicks</TableHead>
                        <TableHead className="text-right">Conversions</TableHead>
                        <TableHead className="text-right">Conv. Rate</TableHead>
                        <TableHead></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {campaigns.map((campaign) => {
                        const rate = campaign.clicks > 0 ? (campaign.conversions / campaign.clicks * 100) : 0;
                        return (
                          <TableRow key={campaign.id}>
                            <TableCell className="font-medium">{campaign.name}</TableCell>
                            <TableCell>
                              <Badge variant="outline">{campaign.source}</Badge>
                            </TableCell>
                            <TableCell>{campaign.medium}</TableCell>
                            <TableCell className="text-right">{campaign.clicks.toLocaleString()}</TableCell>
                            <TableCell className="text-right">{campaign.conversions}</TableCell>
                            <TableCell className="text-right">
                              <Badge variant={rate > 5 ? 'default' : 'secondary'}>
                                {rate.toFixed(1)}%
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Button 
                                size="icon" 
                                variant="ghost"
                                onClick={() => deleteCampaignMutation.mutate(campaign.id)}
                                data-testid={`button-delete-campaign-${campaign.id}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                ) : (
                  <p className="text-muted-foreground">No campaigns yet. Create one using the URL Builder.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
