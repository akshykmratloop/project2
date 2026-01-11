import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { buildUrl, api } from '@shared/routes';
import type { ContactWithIdentities, ContactIdentity, ChannelType, Tag as TagType } from '@shared/schema';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useToast } from '@/hooks/use-toast';
import { format, formatDistanceToNow } from 'date-fns';
import { FilterDrawer, FilterBadges, type FilterState } from '@/components/filters/FilterDrawer';
import {
  Search,
  Filter,
  Users,
  MessageCircle,
  Mail,
  Phone,
  Tag,
  Activity,
  Trash2,
  Edit2,
  Copy,
  X,
  User,
  Globe,
  Hash,
  Plus
} from 'lucide-react';
import { 
  SiFacebook, 
  SiWhatsapp, 
  SiInstagram, 
  SiTelegram, 
  SiWechat, 
  SiTiktok 
} from 'react-icons/si';

const channelConfig: Record<ChannelType, { name: string; icon: any; color: string; bg: string }> = {
  messenger: { name: 'Messenger', icon: SiFacebook, color: 'text-blue-600', bg: 'bg-blue-100 dark:bg-blue-900/30' },
  whatsapp: { name: 'WhatsApp', icon: SiWhatsapp, color: 'text-green-600', bg: 'bg-green-100 dark:bg-green-900/30' },
  instagram: { name: 'Instagram', icon: SiInstagram, color: 'text-pink-600', bg: 'bg-pink-100 dark:bg-pink-900/30' },
  webchat: { name: 'Web Chat', icon: Globe, color: 'text-indigo-600', bg: 'bg-indigo-100 dark:bg-indigo-900/30' },
  sms: { name: 'SMS', icon: MessageCircle, color: 'text-purple-600', bg: 'bg-purple-100 dark:bg-purple-900/30' },
  email: { name: 'Email', icon: Mail, color: 'text-amber-600', bg: 'bg-amber-100 dark:bg-amber-900/30' },
  telegram: { name: 'Telegram', icon: SiTelegram, color: 'text-sky-600', bg: 'bg-sky-100 dark:bg-sky-900/30' },
  wechat: { name: 'WeChat', icon: SiWechat, color: 'text-emerald-600', bg: 'bg-emerald-100 dark:bg-emerald-900/30' },
  tiktok: { name: 'TikTok', icon: SiTiktok, color: 'text-neutral-800 dark:text-neutral-200', bg: 'bg-neutral-100 dark:bg-neutral-800' },
};

function ChannelBadge({ channel, small = false }: { channel: ChannelType; small?: boolean }) {
  const config = channelConfig[channel];
  const Icon = config.icon;
  return (
    <Badge variant="secondary" className={`${config.bg} ${small ? 'px-1.5 py-0.5' : 'px-2 py-1'} gap-1`}>
      <Icon className={`${small ? 'w-3 h-3' : 'w-3.5 h-3.5'} ${config.color}`} />
      {!small && <span className="text-xs">{config.name}</span>}
    </Badge>
  );
}

function ContactCard({ 
  contact, 
  onSelect, 
  isSelected 
}: { 
  contact: ContactWithIdentities; 
  onSelect: () => void;
  isSelected: boolean;
}) {
  const channels = contact.identities.map(i => i.channel);
  const uniqueChannels = Array.from(new Set(channels));
  
  return (
    <Card 
      className={`cursor-pointer hover-elevate transition-all ${isSelected ? 'ring-2 ring-primary' : ''}`}
      onClick={onSelect}
      data-testid={`contact-card-${contact.id}`}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src={contact.avatarUrl || undefined} />
            <AvatarFallback>
              {(contact.displayName || 'U').charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-medium truncate">
                {contact.displayName || 'Unknown Contact'}
              </h3>
              <span className="text-xs text-muted-foreground flex-shrink-0">
                {contact.lastSeenAt && formatDistanceToNow(new Date(contact.lastSeenAt), { addSuffix: true })}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              {contact.email && (
                <span className="text-xs text-muted-foreground truncate">{contact.email}</span>
              )}
              {contact.phone && !contact.email && (
                <span className="text-xs text-muted-foreground">{contact.phone}</span>
              )}
            </div>
            <div className="flex items-center gap-1 mt-2 flex-wrap">
              {uniqueChannels.map(ch => (
                <ChannelBadge key={ch} channel={ch} small />
              ))}
              {!contact.subscribed && (
                <Badge variant="outline" className="text-xs text-red-600 border-red-300">
                  Unsubscribed
                </Badge>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ContactDetail({ 
  contact, 
  botId,
  onClose,
  onUpdate
}: { 
  contact: ContactWithIdentities;
  botId: number;
  onClose: () => void;
  onUpdate: () => void;
}) {
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    displayName: contact.displayName || '',
    email: contact.email || '',
    phone: contact.phone || '',
    notes: contact.notes || '',
  });

  const { data: footprints } = useQuery({
    queryKey: ['/api/contacts', contact.id, 'footprints'],
    queryFn: async () => {
      const res = await fetch(buildUrl(api.contacts.footprints.path, { id: contact.id }));
      return res.json();
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: typeof editData) => {
      return apiRequest('PATCH', buildUrl(api.contacts.update.path, { id: contact.id }), data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', botId, 'contacts'] });
      toast({ title: 'Contact updated' });
      setIsEditing(false);
      onUpdate();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      return apiRequest('DELETE', buildUrl(api.contacts.delete.path, { id: contact.id }));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', botId, 'contacts'] });
      toast({ title: 'Contact deleted' });
      onClose();
    },
  });

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: 'Copied to clipboard' });
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-3">
          <Avatar className="h-12 w-12">
            <AvatarImage src={contact.avatarUrl || undefined} />
            <AvatarFallback className="text-lg">
              {(contact.displayName || 'U').charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <h2 className="font-semibold">{contact.displayName || 'Unknown Contact'}</h2>
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Hash className="w-3 h-3" />
              <span className="font-mono text-xs">{contact.id.slice(0, 8)}</span>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-5 w-5"
                onClick={() => copyToClipboard(contact.id)}
                data-testid="button-copy-id"
              >
                <Copy className="w-3 h-3" />
              </Button>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => setIsEditing(!isEditing)}
            data-testid="button-edit-contact"
          >
            <Edit2 className="w-4 h-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => deleteMutation.mutate()}
            data-testid="button-delete-contact"
          >
            <Trash2 className="w-4 h-4 text-destructive" />
          </Button>
          <Button variant="ghost" size="icon" onClick={onClose} data-testid="button-close-detail">
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <Tabs defaultValue="profile" className="p-4">
          <TabsList className="mb-4">
            <TabsTrigger value="profile" data-testid="tab-profile">Profile</TabsTrigger>
            <TabsTrigger value="channels" data-testid="tab-channels">Channels ({contact.identities.length})</TabsTrigger>
            <TabsTrigger value="activity" data-testid="tab-activity">Activity</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-4">
            {isEditing ? (
              <Card>
                <CardContent className="p-4 space-y-4">
                  <div className="space-y-2">
                    <Label>Display Name</Label>
                    <Input
                      value={editData.displayName}
                      onChange={(e) => setEditData({ ...editData, displayName: e.target.value })}
                      data-testid="input-display-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input
                      type="email"
                      value={editData.email}
                      onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                      data-testid="input-email"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Phone</Label>
                    <Input
                      value={editData.phone}
                      onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                      data-testid="input-phone"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Notes</Label>
                    <Textarea
                      value={editData.notes}
                      onChange={(e) => setEditData({ ...editData, notes: e.target.value })}
                      rows={3}
                      data-testid="textarea-notes"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
                    <Button 
                      onClick={() => updateMutation.mutate(editData)}
                      disabled={updateMutation.isPending}
                      data-testid="button-save-contact"
                    >
                      Save
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Contact Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {contact.email && (
                      <div className="flex items-center gap-3">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                        <span>{contact.email}</span>
                      </div>
                    )}
                    {contact.phone && (
                      <div className="flex items-center gap-3">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        <span>{contact.phone}</span>
                      </div>
                    )}
                    {contact.notes && (
                      <div className="flex items-start gap-3 pt-2 border-t">
                        <span className="text-sm text-muted-foreground">{contact.notes}</span>
                      </div>
                    )}
                    {!contact.email && !contact.phone && !contact.notes && (
                      <span className="text-sm text-muted-foreground">No contact info available</span>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Tags</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {((contact.tags as string[]) || []).map((tag, i) => (
                        <Badge key={i} variant="secondary">
                          <Tag className="w-3 h-3 mr-1" />
                          {tag}
                        </Badge>
                      ))}
                      {(!(contact.tags as string[]) || (contact.tags as string[]).length === 0) && (
                        <span className="text-sm text-muted-foreground">No tags</span>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Status</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span>Subscription</span>
                      <Badge variant={contact.subscribed ? 'secondary' : 'destructive'}>
                        {contact.subscribed ? 'Subscribed' : 'Unsubscribed'}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Status</span>
                      <Badge variant="outline">{contact.status}</Badge>
                    </div>
                    <Separator />
                    <div className="text-xs text-muted-foreground space-y-1">
                      <div className="flex justify-between">
                        <span>First seen</span>
                        <span>{contact.firstSeenAt && format(new Date(contact.firstSeenAt), 'PPp')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Last seen</span>
                        <span>{contact.lastSeenAt && format(new Date(contact.lastSeenAt), 'PPp')}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>

          <TabsContent value="channels" className="space-y-3">
            <p className="text-sm text-muted-foreground mb-4">
              This contact has {contact.identities.length} channel {contact.identities.length === 1 ? 'identity' : 'identities'} linked to their unified profile.
            </p>
            {contact.identities.map((identity) => (
              <IdentityCard key={identity.id} identity={identity} />
            ))}
            {contact.identities.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <Globe className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No channel identities linked</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="activity" className="space-y-3">
            {footprints && footprints.length > 0 ? (
              <div className="space-y-2">
                {footprints.map((fp: any) => (
                  <div key={fp.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                    <Activity className="w-4 h-4 mt-0.5 text-muted-foreground" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium capitalize">
                          {fp.eventType.replace(/_/g, ' ')}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(fp.occurredAt), { addSuffix: true })}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <ChannelBadge channel={fp.channel} small />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No activity recorded yet</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </ScrollArea>
    </div>
  );
}

function IdentityCard({ identity }: { identity: ContactIdentity }) {
  const config = channelConfig[identity.channel];
  const Icon = config.icon;

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className={`w-10 h-10 rounded-lg ${config.bg} flex items-center justify-center`}>
            <Icon className={`w-5 h-5 ${config.color}`} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">{config.name}</h4>
              <Badge variant="outline" className="text-xs">
                {identity.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </div>
            <div className="text-sm text-muted-foreground mt-1 space-y-0.5">
              {identity.channelDisplayName && (
                <div className="flex items-center gap-2">
                  <User className="w-3 h-3" />
                  <span>{identity.channelDisplayName}</span>
                </div>
              )}
              {identity.channelUsername && (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono">@{identity.channelUsername}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Hash className="w-3 h-3" />
                <span className="font-mono text-xs truncate">{identity.channelContactId}</span>
              </div>
            </div>
            <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
              <span>Messages: {identity.messagesReceived} received, {identity.messagesSent} sent</span>
            </div>
            <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
              <span>First: {identity.firstInteractionAt && format(new Date(identity.firstInteractionAt), 'PP')}</span>
              <span>Last: {identity.lastInteractionAt && format(new Date(identity.lastInteractionAt), 'PP')}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Contacts() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [channelFilter, setChannelFilter] = useState<string>('all');
  const [selectedContact, setSelectedContact] = useState<ContactWithIdentities | null>(null);
  const [filters, setFilters] = useState<FilterState>({ tags: [], fields: [] });

  const { data: bots } = useQuery<any[]>({
    queryKey: ['/api/bots'],
  });

  const botId = bots?.[0]?.id;

  const { data, isLoading, refetch } = useQuery<{ contacts: ContactWithIdentities[]; total: number }>({
    queryKey: ['/api/bots', botId, 'contacts', searchQuery, channelFilter],
    queryFn: async () => {
      if (!botId) return { contacts: [], total: 0 };
      const params = new URLSearchParams();
      if (searchQuery) params.append('query', searchQuery);
      if (channelFilter !== 'all') params.append('channel', channelFilter);
      const res = await fetch(buildUrl(api.contacts.list.path, { botId }) + '?' + params.toString());
      return res.json();
    },
    enabled: !!botId,
  });

  const contacts = data?.contacts || [];
  const total = data?.total || 0;

  return (
    <AppLayout>
      <div className="flex h-[calc(100vh-4rem)]">
        <div className={`flex-1 flex flex-col ${selectedContact ? 'hidden md:flex md:max-w-md lg:max-w-lg border-r' : ''}`}>
          <div className="p-4 border-b space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                  <Users className="w-6 h-6" />
                  Contacts
                </h1>
                <p className="text-sm text-muted-foreground">
                  {total} contact{total !== 1 ? 's' : ''} across all channels
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search contacts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                  data-testid="input-search-contacts"
                />
              </div>
              <Select value={channelFilter} onValueChange={setChannelFilter}>
                <SelectTrigger className="w-40" data-testid="select-channel-filter">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="All channels" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Channels</SelectItem>
                  {Object.entries(channelConfig).map(([key, config]) => (
                    <SelectItem key={key} value={key}>
                      <div className="flex items-center gap-2">
                        <config.icon className={`w-4 h-4 ${config.color}`} />
                        {config.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {botId && (
                <FilterDrawer
                  botId={botId}
                  filters={filters}
                  onFiltersChange={setFilters}
                />
              )}
            </div>
            {(filters.tags.length > 0 || filters.fields.length > 0) && (
              <FilterBadges
                filters={filters}
                onRemoveTag={(tagId) => setFilters(f => ({ ...f, tags: f.tags.filter(t => t.tagId !== tagId) }))}
                onRemoveField={(fieldId) => setFilters(f => ({ ...f, fields: f.fields.filter(ff => ff.fieldId !== fieldId) }))}
              />
            )}
          </div>

          <ScrollArea className="flex-1 p-4">
            {!botId ? (
              <div className="text-center py-12">
                <Users className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-medium mb-2">Create a bot first</h3>
                <p className="text-muted-foreground">
                  You need to create a bot before you can manage contacts.
                </p>
              </div>
            ) : isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map(i => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-muted" />
                        <div className="flex-1 space-y-2">
                          <div className="h-4 w-32 bg-muted rounded" />
                          <div className="h-3 w-24 bg-muted rounded" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : contacts.length > 0 ? (
              <div className="space-y-3">
                {contacts.map(contact => (
                  <ContactCard
                    key={contact.id}
                    contact={contact}
                    onSelect={() => setSelectedContact(contact)}
                    isSelected={selectedContact?.id === contact.id}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Users className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-medium mb-2">No contacts yet</h3>
                <p className="text-muted-foreground">
                  Contacts will appear here when users interact with your bot through any connected channel.
                </p>
              </div>
            )}
          </ScrollArea>
        </div>

        {selectedContact && botId && (
          <div className="flex-1 bg-card">
            <ContactDetail
              contact={selectedContact}
              botId={botId}
              onClose={() => setSelectedContact(null)}
              onUpdate={() => refetch()}
            />
          </div>
        )}
      </div>
    </AppLayout>
  );
}
