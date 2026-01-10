import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link } from 'wouter';
import { useBots } from '@/hooks/use-bots';
import { Workflow, Plus, Edit, Loader2, Bot } from 'lucide-react';

export default function Flows() {
  const { data: bots, isLoading } = useBots();

  if (isLoading) {
    return (
      <AppLayout>
        <div className="h-[80vh] flex items-center justify-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary" />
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
              <Workflow className="w-6 h-6" />
              Flows
            </h1>
            <p className="text-muted-foreground">Build and manage your bot conversation flows</p>
          </div>
        </div>

        {!bots || bots.length === 0 ? (
          <Card>
            <CardContent className="py-16">
              <div className="text-center text-muted-foreground">
                <Bot className="w-16 h-16 mx-auto mb-4 opacity-30" />
                <h3 className="text-lg font-semibold mb-2">No Bots Yet</h3>
                <p className="text-sm max-w-md mx-auto mb-4">
                  Create a bot first to start building conversation flows.
                </p>
                <Link href="/">
                  <Button data-testid="button-go-dashboard">
                    <Plus className="w-4 h-4 mr-2" />
                    Go to Dashboard
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {bots.map((bot) => (
              <Card key={bot.id} className="hover-elevate transition-all">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Workflow className="w-6 h-6 text-primary" />
                    </div>
                    <Badge variant="outline" className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                      Active
                    </Badge>
                  </div>
                  <h3 className="font-semibold mb-1">{bot.name}</h3>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                    {bot.description || 'No description'}
                  </p>
                  <Link href={`/bot/${bot.id}/flow`}>
                    <Button variant="outline" className="w-full" data-testid={`button-edit-flow-${bot.id}`}>
                      <Edit className="w-4 h-4 mr-2" />
                      Edit Flow
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
