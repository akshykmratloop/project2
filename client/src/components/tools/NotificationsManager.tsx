import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bell, Check, CheckCheck, AlertTriangle, Info, MessageSquare, Users, ShoppingCart } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';

interface Notification {
  id: number;
  userId: string;
  type: string;
  title: string;
  message: string;
  data?: Record<string, unknown>;
  isRead: boolean;
  createdAt: string;
}

const notificationIcons: Record<string, React.ReactNode> = {
  'info': <Info className="w-4 h-4" />,
  'warning': <AlertTriangle className="w-4 h-4" />,
  'message': <MessageSquare className="w-4 h-4" />,
  'lead': <Users className="w-4 h-4" />,
  'sale': <ShoppingCart className="w-4 h-4" />,
};

const notificationColors: Record<string, string> = {
  'info': 'bg-blue-100 text-blue-600',
  'warning': 'bg-yellow-100 text-yellow-600',
  'message': 'bg-green-100 text-green-600',
  'lead': 'bg-purple-100 text-purple-600',
  'sale': 'bg-emerald-100 text-emerald-600',
};

export default function NotificationsManager() {
  const { toast } = useToast();

  const { data: notifications, isLoading } = useQuery<Notification[]>({
    queryKey: ['/api/notifications'],
  });

  const markReadMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest('POST', `/api/notifications/${id}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notifications'] });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: async () => {
      const unread = notifications?.filter(n => !n.isRead) || [];
      await Promise.all(unread.map(n => apiRequest('POST', `/api/notifications/${n.id}/read`)));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notifications'] });
      toast({ title: 'All notifications marked as read' });
    },
  });

  const unreadCount = notifications?.filter(n => !n.isRead).length || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Bell className="w-5 h-5" />
          <span className="text-lg font-medium">Notification Center</span>
          {unreadCount > 0 && (
            <Badge variant="destructive">{unreadCount} unread</Badge>
          )}
        </div>
        {unreadCount > 0 && (
          <Button 
            variant="outline" 
            onClick={() => markAllReadMutation.mutate()}
            disabled={markAllReadMutation.isPending}
            data-testid="button-mark-all-read"
          >
            <CheckCheck className="w-4 h-4 mr-2" />
            Mark All Read
          </Button>
        )}
      </div>

      {isLoading ? (
        <p className="text-muted-foreground">Loading notifications...</p>
      ) : notifications?.length === 0 ? (
        <div className="text-center py-12">
          <Bell className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground">No notifications yet</p>
          <p className="text-sm text-muted-foreground mt-1">
            You'll receive alerts for leads, sales, and support requests here
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications?.map((notification) => (
            <Card 
              key={notification.id} 
              className={notification.isRead ? 'opacity-60' : ''}
              data-testid={`card-notification-${notification.id}`}
            >
              <CardContent className="py-4">
                <div className="flex items-start gap-4">
                  <div className={`p-2 rounded-full ${notificationColors[notification.type] || 'bg-gray-100 text-gray-600'}`}>
                    {notificationIcons[notification.type] || <Bell className="w-4 h-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-medium">{notification.title}</h4>
                        <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
                      </div>
                      {!notification.isRead && (
                        <Button 
                          size="sm" 
                          variant="ghost"
                          onClick={() => markReadMutation.mutate(notification.id)}
                          data-testid={`button-mark-read-${notification.id}`}
                        >
                          <Check className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
