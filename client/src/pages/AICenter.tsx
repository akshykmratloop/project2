import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sparkles, Brain, Zap, MessageSquare, Settings2, Lightbulb } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useBots } from '@/hooks/use-bots';
import { NoBotPrompt } from '@/components/NoBotPrompt';

export default function AICenter() {
  const { data: bots, isLoading } = useBots();

  if (!isLoading && (!bots || bots.length === 0)) {
    return (
      <AppLayout>
        <div className="space-y-6 animate-fade-in">
          <div>
            <h1 className="text-2xl font-display font-bold flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-primary" />
              AI Center
            </h1>
            <p className="text-muted-foreground">Supercharge your bots with AI capabilities</p>
          </div>
          <Card>
            <CardContent className="py-8">
              <NoBotPrompt description="Create a bot first to configure AI capabilities and integrations." />
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-primary" />
              AI Center
            </h1>
            <p className="text-muted-foreground">Supercharge your bots with AI capabilities</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="hover-elevate transition-all cursor-pointer">
            <CardHeader>
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mb-4">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <CardTitle className="flex items-center gap-2">
                Smart Replies
                <Badge variant="secondary">Active</Badge>
              </CardTitle>
              <CardDescription>
                AI-powered automatic responses based on conversation context
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full" data-testid="button-configure-smart-replies">
                <Settings2 className="w-4 h-4 mr-2" />
                Configure
              </Button>
            </CardContent>
          </Card>

          <Card className="hover-elevate transition-all cursor-pointer">
            <CardHeader>
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center mb-4">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              <CardTitle className="flex items-center gap-2">
                Intent Detection
                <Badge variant="outline">Beta</Badge>
              </CardTitle>
              <CardDescription>
                Automatically detect user intent and route conversations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full" data-testid="button-configure-intent">
                <Settings2 className="w-4 h-4 mr-2" />
                Configure
              </Button>
            </CardContent>
          </Card>

          <Card className="hover-elevate transition-all cursor-pointer">
            <CardHeader>
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-yellow-500 flex items-center justify-center mb-4">
                <Lightbulb className="w-6 h-6 text-white" />
              </div>
              <CardTitle className="flex items-center gap-2">
                Suggested Actions
                <Badge variant="outline">Coming Soon</Badge>
              </CardTitle>
              <CardDescription>
                AI suggests next best actions for your conversations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full" disabled data-testid="button-configure-suggestions">
                <Settings2 className="w-4 h-4 mr-2" />
                Coming Soon
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-500" />
              AI Usage This Month
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">API Calls</span>
                <span className="font-medium">0 / 10,000</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary w-0 rounded-full" />
              </div>
              <p className="text-sm text-muted-foreground">
                You have 10,000 free AI API calls per month. Upgrade to get more.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
