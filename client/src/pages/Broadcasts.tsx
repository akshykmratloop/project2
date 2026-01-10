import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Send, Plus, Clock, CheckCircle2, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const mockBroadcasts = [
  { id: 1, name: 'Welcome Series', status: 'active', sent: 245, opened: 180, channel: 'All Channels' },
  { id: 2, name: 'Product Update', status: 'scheduled', sent: 0, opened: 0, channel: 'Messenger' },
  { id: 3, name: 'Holiday Promo', status: 'completed', sent: 1250, opened: 890, channel: 'All Channels' },
];

export default function Broadcasts() {
  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold">Broadcasts</h1>
            <p className="text-muted-foreground">Send messages to multiple subscribers at once</p>
          </div>
          <Button className="gap-2" data-testid="button-create-broadcast">
            <Plus className="w-4 h-4" />
            Create Broadcast
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Sent</p>
                  <p className="text-2xl font-bold">1,495</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Send className="w-5 h-5 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Open Rate</p>
                  <p className="text-2xl font-bold">71.5%</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Subscribers</p>
                  <p className="text-2xl font-bold">3,200</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                  <Users className="w-5 h-5 text-blue-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left p-4 font-medium text-sm">Broadcast Name</th>
                    <th className="text-left p-4 font-medium text-sm">Status</th>
                    <th className="text-left p-4 font-medium text-sm">Channel</th>
                    <th className="text-left p-4 font-medium text-sm">Sent</th>
                    <th className="text-left p-4 font-medium text-sm">Opened</th>
                    <th className="text-left p-4 font-medium text-sm">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {mockBroadcasts.map((broadcast) => (
                    <tr key={broadcast.id} className="border-b hover:bg-muted/30 transition-colors">
                      <td className="p-4 font-medium">{broadcast.name}</td>
                      <td className="p-4">
                        <Badge 
                          variant={broadcast.status === 'active' ? 'default' : 'outline'}
                          className={broadcast.status === 'completed' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : ''}
                        >
                          {broadcast.status === 'scheduled' && <Clock className="w-3 h-3 mr-1" />}
                          {broadcast.status.charAt(0).toUpperCase() + broadcast.status.slice(1)}
                        </Badge>
                      </td>
                      <td className="p-4 text-muted-foreground">{broadcast.channel}</td>
                      <td className="p-4">{broadcast.sent.toLocaleString()}</td>
                      <td className="p-4">{broadcast.opened.toLocaleString()}</td>
                      <td className="p-4">
                        <Button size="sm" variant="outline" data-testid={`button-view-${broadcast.id}`}>
                          View Details
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
