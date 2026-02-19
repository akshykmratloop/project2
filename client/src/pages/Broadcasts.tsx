import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Send, Plus, Clock, CheckCircle2, Users, MessageSquare, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useQuery } from '@tanstack/react-query';
import { SiMessenger, SiWhatsapp, SiInstagram, SiTelegram, SiWechat, SiTiktok } from 'react-icons/si';
import { Mail, MessageCircle, Globe } from 'lucide-react';
import { NoBotPrompt } from '@/components/NoBotPrompt';
interface BotWithComputed {
  id: string;
  hasMetaIntegration?: boolean;
  telegramEnabled?: boolean;
  smsEnabled?: boolean;
  emailEnabled?: boolean;
  webchatEnabled?: boolean;
  wechatEnabled?: boolean;
  tiktokEnabled?: boolean;
}

interface Channel {
  id: string;
  name: string;
  icon: React.ReactNode;
  enabledKey: keyof BotWithComputed;
  color: string;
}

const channels: Channel[] = [
  { id: 'messenger', name: 'Messenger', icon: <SiMessenger className="w-5 h-5" />, enabledKey: 'hasMetaIntegration', color: '#0084FF' },
  { id: 'whatsapp', name: 'WhatsApp', icon: <SiWhatsapp className="w-5 h-5" />, enabledKey: 'hasMetaIntegration', color: '#25D366' },
  { id: 'instagram', name: 'Instagram', icon: <SiInstagram className="w-5 h-5" />, enabledKey: 'hasMetaIntegration', color: '#E4405F' },
  { id: 'telegram', name: 'Telegram', icon: <SiTelegram className="w-5 h-5" />, enabledKey: 'telegramEnabled', color: '#0088CC' },
  { id: 'sms', name: 'SMS', icon: <MessageCircle className="w-5 h-5" />, enabledKey: 'smsEnabled', color: '#6366F1' },
  { id: 'email', name: 'Email', icon: <Mail className="w-5 h-5" />, enabledKey: 'emailEnabled', color: '#EA4335' },
  { id: 'webchat', name: 'Web Chat', icon: <Globe className="w-5 h-5" />, enabledKey: 'webchatEnabled', color: '#10B981' },
  { id: 'wechat', name: 'WeChat', icon: <SiWechat className="w-5 h-5" />, enabledKey: 'wechatEnabled', color: '#07C160' },
  { id: 'tiktok', name: 'TikTok', icon: <SiTiktok className="w-5 h-5" />, enabledKey: 'tiktokEnabled', color: '#000000' },
];

const mockBroadcasts = [
  { id: 1, name: 'Welcome Series', status: 'active', sent: 245, opened: 180, channel: 'All Channels' },
  { id: 2, name: 'Product Update', status: 'scheduled', sent: 0, opened: 0, channel: 'Messenger' },
  { id: 3, name: 'Holiday Promo', status: 'completed', sent: 1250, opened: 890, channel: 'All Channels' },
];

export default function Broadcasts() {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [selectedChannels, setSelectedChannels] = useState<string[]>([]);
  const [broadcastName, setBroadcastName] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('');

  const { data: bots } = useQuery<BotWithComputed[]>({
    queryKey: ['/api/bots'],
  });

  const bot = bots?.[0];

  const isChannelEnabled = (channel: Channel): boolean => {
    if (!bot) return false;
    return bot[channel.enabledKey] === true;
  };

  const toggleChannel = (channelId: string) => {
    const channel = channels.find(c => c.id === channelId);
    if (!channel || !isChannelEnabled(channel)) return;
    
    setSelectedChannels(prev => 
      prev.includes(channelId) 
        ? prev.filter(id => id !== channelId)
        : [...prev, channelId]
    );
  };

  const handleCreateBroadcast = () => {
    setShowCreateDialog(false);
    setBroadcastName('');
    setBroadcastMessage('');
    setSelectedChannels([]);
  };

  if (!bots || bots.length === 0) {
    return (
      <AppLayout>
        <div className="space-y-6 animate-fade-in">
          <div>
            <h1 className="text-2xl font-display font-bold">Broadcasts</h1>
            <p className="text-muted-foreground">Send messages to multiple subscribers at once</p>
          </div>
          <Card>
            <CardContent className="py-8">
              <NoBotPrompt description="Create a bot first to send broadcasts to your subscribers." />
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
            <h1 className="text-2xl font-display font-bold">Broadcasts</h1>
            <p className="text-muted-foreground">Send messages to multiple subscribers at once</p>
          </div>
          <Button 
            className="gap-2" 
            data-testid="button-create-broadcast"
            onClick={() => setShowCreateDialog(true)}
          >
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
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              Channel Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {channels.map((channel) => {
                const enabled = isChannelEnabled(channel);
                return (
                  <div
                    key={channel.id}
                    className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
                      enabled 
                        ? 'bg-card hover-elevate cursor-pointer border-border' 
                        : 'bg-muted/30 cursor-not-allowed opacity-50 border-transparent'
                    }`}
                    data-testid={`channel-${channel.id}`}
                  >
                    <div 
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ 
                        backgroundColor: enabled ? `${channel.color}20` : 'transparent',
                        color: enabled ? channel.color : 'inherit'
                      }}
                    >
                      {channel.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium truncate ${!enabled ? 'text-muted-foreground' : ''}`}>
                        {channel.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {enabled ? 'Active' : 'Not configured'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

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

      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Create Broadcast</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="broadcast-name">Broadcast Name</Label>
              <Input
                id="broadcast-name"
                placeholder="Enter broadcast name"
                value={broadcastName}
                onChange={(e) => setBroadcastName(e.target.value)}
                data-testid="input-broadcast-name"
              />
            </div>

            <div className="space-y-2">
              <Label>Select Channels</Label>
              <p className="text-xs text-muted-foreground">Choose which channels to send this broadcast to. Inactive channels are greyed out.</p>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {channels.map((channel) => {
                  const enabled = isChannelEnabled(channel);
                  const selected = selectedChannels.includes(channel.id);
                  return (
                    <button
                      key={channel.id}
                      type="button"
                      disabled={!enabled}
                      onClick={() => toggleChannel(channel.id)}
                      className={`flex flex-col items-center gap-2 p-3 rounded-lg border transition-all ${
                        !enabled 
                          ? 'bg-muted/30 cursor-not-allowed opacity-40 border-transparent' 
                          : selected
                            ? 'bg-primary/10 border-primary'
                            : 'bg-card hover-elevate border-border'
                      }`}
                      data-testid={`select-channel-${channel.id}`}
                    >
                      <div 
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ 
                          backgroundColor: enabled ? `${channel.color}20` : 'transparent',
                          color: enabled ? channel.color : 'inherit'
                        }}
                      >
                        {channel.icon}
                      </div>
                      <span className={`text-xs font-medium ${!enabled ? 'text-muted-foreground' : ''}`}>
                        {channel.name}
                      </span>
                      {selected && enabled && (
                        <Badge variant="default" className="text-[10px] px-1.5 py-0">Selected</Badge>
                      )}
                      {!enabled && (
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0 text-muted-foreground">Inactive</Badge>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="broadcast-message">Message</Label>
              <Textarea
                id="broadcast-message"
                placeholder="Write your broadcast message..."
                rows={4}
                value={broadcastMessage}
                onChange={(e) => setBroadcastMessage(e.target.value)}
                data-testid="input-broadcast-message"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleCreateBroadcast}
              disabled={!broadcastName || selectedChannels.length === 0}
              data-testid="button-submit-broadcast"
            >
              <Send className="w-4 h-4 mr-2" />
              Create Broadcast
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
