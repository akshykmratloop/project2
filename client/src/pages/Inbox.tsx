import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Search, MessageSquare, User, Clock, Send } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useBots } from '@/hooks/use-bots';
import { NoBotPrompt } from '@/components/NoBotPrompt';

interface Conversation {
  id: number;
  name: string;
  lastMessage: string;
  time: string;
  unread: boolean;
  channel: string;
}

const mockConversations: Conversation[] = [
  { id: 1, name: 'John Doe', lastMessage: 'Thanks for the help!', time: '2m ago', unread: true, channel: 'Web' },
  { id: 2, name: 'Sarah Smith', lastMessage: 'How do I reset my password?', time: '15m ago', unread: true, channel: 'Messenger' },
  { id: 3, name: 'Mike Johnson', lastMessage: 'Great service!', time: '1h ago', unread: false, channel: 'Instagram' },
];

export default function Inbox() {
  const { data: bots, isLoading: isBotsLoading } = useBots();
  const [selectedConversation, setSelectedConversation] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredConversations = mockConversations.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.lastMessage.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isBotsLoading && (!bots || bots.length === 0)) {
    return (
      <AppLayout>
        <div className="space-y-6 animate-fade-in">
          <div>
            <h2 className="text-2xl font-display font-bold flex items-center gap-2">
              <MessageSquare className="w-6 h-6" />
              Inbox
            </h2>
            <p className="text-muted-foreground">View and manage your conversations</p>
          </div>
          <Card>
            <CardContent className="py-8">
              <NoBotPrompt description="Create a bot first to start receiving and managing conversations." />
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="h-[calc(100vh-6rem)] flex gap-4">
        <div className="w-80 flex flex-col border rounded-lg bg-card">
          <div className="p-4 border-b">
            <h2 className="font-semibold mb-3">Inbox</h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search-inbox"
              />
            </div>
          </div>
          <ScrollArea className="flex-1">
            <div className="divide-y">
              {filteredConversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => setSelectedConversation(conv.id)}
                  className={cn(
                    "w-full p-4 text-left hover-elevate transition-colors",
                    selectedConversation === conv.id && "bg-primary/5"
                  )}
                  data-testid={`conversation-${conv.id}`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0">
                      <User className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className={cn("font-medium truncate", conv.unread && "text-foreground")}>
                          {conv.name}
                        </span>
                        <span className="text-xs text-muted-foreground shrink-0">{conv.time}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <p className={cn(
                          "text-sm truncate",
                          conv.unread ? "text-foreground" : "text-muted-foreground"
                        )}>
                          {conv.lastMessage}
                        </p>
                        {conv.unread && (
                          <div className="w-2 h-2 rounded-full bg-primary shrink-0" />
                        )}
                      </div>
                      <Badge variant="outline" className="mt-2 text-xs">{conv.channel}</Badge>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>

        <Card className="flex-1 flex flex-col">
          {selectedConversation ? (
            <>
              <div className="p-4 border-b flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-medium">
                      {mockConversations.find(c => c.id === selectedConversation)?.name}
                    </p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Active now
                    </p>
                  </div>
                </div>
              </div>
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                  <div className="flex justify-start">
                    <div className="max-w-[70%] bg-muted rounded-2xl px-4 py-2">
                      <p className="text-sm">{mockConversations.find(c => c.id === selectedConversation)?.lastMessage}</p>
                    </div>
                  </div>
                </div>
              </ScrollArea>
              <div className="p-4 border-t">
                <div className="flex gap-2">
                  <Input placeholder="Type a message..." className="flex-1" data-testid="input-reply" />
                  <Button size="icon" data-testid="button-send-reply">
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <CardContent className="flex-1 flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <MessageSquare className="w-16 h-16 mx-auto mb-4 opacity-30" />
                <h3 className="text-lg font-semibold mb-2">Select a Conversation</h3>
                <p className="text-sm">Choose a conversation from the list to view messages</p>
              </div>
            </CardContent>
          )}
        </Card>
      </div>
    </AppLayout>
  );
}
