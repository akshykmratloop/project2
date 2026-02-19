import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UserPlus, Search, Loader2, MessageCircle, User, Clock, ArrowRight, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';

interface Bot {
  id: string;
  name: string;
}

interface LiveChatSession {
  id: string;
  botId: string;
  contactId: number;
  assignedAgentId: string | null;
  status: string;
  priority: string;
  startedAt: string;
  endedAt: string | null;
  notes: string | null;
}

export default function LiveChatManager() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBotId, setSelectedBotId] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const { data: bots } = useQuery<Bot[]>({
    queryKey: ['/api/bots'],
  });

  const { data: sessions = [], isLoading } = useQuery<LiveChatSession[]>({
    queryKey: ['/api/bots', selectedBotId, 'live-chat'],
    enabled: !!selectedBotId,
  });

  const endSessionMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('PATCH', `/api/live-chat/${id}`, { status: 'closed' });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', selectedBotId, 'live-chat'] });
      toast({ title: 'Session closed' });
    },
    onError: (error: Error) => {
      toast({ title: error.message || 'Failed to close session', variant: 'destructive' });
    },
  });

  const filteredSessions = sessions.filter(session => {
    if (statusFilter !== 'all' && session.status !== statusFilter) return false;
    return true;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'waiting': return 'bg-yellow-500';
      case 'closed': return 'bg-gray-500';
      default: return 'bg-blue-500';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-500/10">
                <UserPlus className="w-5 h-5 text-green-500" />
              </div>
              <div>
                <h3 className="font-semibold">Live Chat Handoff</h3>
                <p className="text-sm text-muted-foreground">Manage live conversations and agent assignments</p>
              </div>
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <Select value={selectedBotId} onValueChange={setSelectedBotId}>
                <SelectTrigger className="w-[180px]" data-testid="select-bot">
                  <SelectValue placeholder="Select a bot" />
                </SelectTrigger>
                <SelectContent>
                  {bots?.map(bot => (
                    <SelectItem key={bot.id} value={String(bot.id)}>{bot.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px]" data-testid="select-status-filter">
                  <SelectValue placeholder="Filter status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sessions</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="waiting">Waiting</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {selectedBotId && (
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search sessions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-sessions"
              />
            </div>
          )}

          {!selectedBotId ? (
            <div className="text-center py-12 text-muted-foreground">
              <UserPlus className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Select a bot to view live chat sessions</p>
            </div>
          ) : isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : filteredSessions.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p className="mb-2">No live chat sessions</p>
              <p className="text-sm">Sessions will appear when contacts request human support</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredSessions.map(session => (
                <Card key={session.id} className="hover-elevate">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-green-500/10">
                          <User className="w-4 h-4 text-green-500" />
                        </div>
                        <div>
                          <h4 className="font-medium">Contact #{session.contactId}</h4>
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Started {new Date(session.startedAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={getStatusColor(session.status)}>
                          {session.status}
                        </Badge>
                        <Badge className={getPriorityColor(session.priority)}>
                          {session.priority} priority
                        </Badge>
                        {session.assignedAgentId && (
                          <Badge variant="outline">
                            <User className="w-3 h-3 mr-1" />
                            Agent assigned
                          </Badge>
                        )}
                        {session.status !== 'closed' && (
                          <>
                            <Button size="sm" variant="outline" data-testid={`button-view-session-${session.id}`}>
                              <ArrowRight className="w-4 h-4 mr-1" />
                              Open Chat
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              onClick={() => endSessionMutation.mutate(session.id)}
                              data-testid={`button-close-session-${session.id}`}
                            >
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Close
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                    {session.notes && (
                      <p className="mt-2 text-sm text-muted-foreground border-t pt-2">
                        Notes: {session.notes}
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold text-green-500">
              {sessions.filter(s => s.status === 'active').length}
            </div>
            <p className="text-sm text-muted-foreground">Active Sessions</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold text-yellow-500">
              {sessions.filter(s => s.status === 'waiting').length}
            </div>
            <p className="text-sm text-muted-foreground">Waiting for Agent</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold text-muted-foreground">
              {sessions.filter(s => s.status === 'closed').length}
            </div>
            <p className="text-sm text-muted-foreground">Closed Today</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
