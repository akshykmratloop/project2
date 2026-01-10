import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Users, Search, UserPlus, Mail, MessageSquare } from 'lucide-react';

const mockContacts = [
  { id: 1, name: 'John Doe', email: 'john@example.com', channel: 'Web', lastActive: '2 hours ago', tags: ['Premium'] },
  { id: 2, name: 'Sarah Smith', email: 'sarah@example.com', channel: 'Messenger', lastActive: '1 day ago', tags: ['New'] },
  { id: 3, name: 'Mike Johnson', email: 'mike@example.com', channel: 'Instagram', lastActive: '3 days ago', tags: [] },
];

export default function Contacts() {
  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold">Contacts</h1>
            <p className="text-muted-foreground">Manage your bot subscribers and contacts</p>
          </div>
          <Button className="gap-2" data-testid="button-add-contact">
            <UserPlus className="w-4 h-4" />
            Add Contact
          </Button>
        </div>

        <div className="flex gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search contacts..." className="pl-9" data-testid="input-search-contacts" />
          </div>
        </div>

        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left p-4 font-medium text-sm">Name</th>
                    <th className="text-left p-4 font-medium text-sm">Email</th>
                    <th className="text-left p-4 font-medium text-sm">Channel</th>
                    <th className="text-left p-4 font-medium text-sm">Last Active</th>
                    <th className="text-left p-4 font-medium text-sm">Tags</th>
                    <th className="text-left p-4 font-medium text-sm">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {mockContacts.map((contact) => (
                    <tr key={contact.id} className="border-b hover:bg-muted/30 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                            <Users className="w-4 h-4 text-primary" />
                          </div>
                          <span className="font-medium">{contact.name}</span>
                        </div>
                      </td>
                      <td className="p-4 text-muted-foreground">{contact.email}</td>
                      <td className="p-4">
                        <Badge variant="outline">{contact.channel}</Badge>
                      </td>
                      <td className="p-4 text-muted-foreground text-sm">{contact.lastActive}</td>
                      <td className="p-4">
                        <div className="flex gap-1">
                          {contact.tags.map((tag) => (
                            <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
                          ))}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          <Button size="icon" variant="ghost" data-testid={`button-email-${contact.id}`}>
                            <Mail className="w-4 h-4" />
                          </Button>
                          <Button size="icon" variant="ghost" data-testid={`button-message-${contact.id}`}>
                            <MessageSquare className="w-4 h-4" />
                          </Button>
                        </div>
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
