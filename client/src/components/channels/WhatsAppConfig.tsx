import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  MessageSquare,
  User,
  RefreshCw,
  Plus,
  Trash2,
  GripVertical,
  Sparkles,
  Check,
  ChevronRight,
  Zap,
  Building2,
  Globe,
  Phone,
} from 'lucide-react';
import { SiWhatsapp } from 'react-icons/si';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface QuickReply {
  id: string;
  text: string;
  payload: string;
}

interface BusinessProfile {
  about?: string;
  address?: string;
  description?: string;
  email?: string;
  vertical?: string;
  websites?: string[];
}

interface WhatsAppConfigProps {
  bot: any;
  flows?: any[];
  onSave: (data: any) => void;
  isSaving?: boolean;
}

export function WhatsAppConfig({ bot, flows = [], onSave, isSaving }: WhatsAppConfigProps) {
  const { toast } = useToast();
  
  const [greeting, setGreeting] = useState(bot?.whatsappGreeting || '');
  const [welcomeFlowId, setWelcomeFlowId] = useState<string>(bot?.whatsappWelcomeFlowId?.toString() || '');
  const [quickReplies, setQuickReplies] = useState<QuickReply[]>(
    (bot?.whatsappQuickReplies as QuickReply[]) || []
  );
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile>(
    (bot?.whatsappBusinessProfile as BusinessProfile) || {}
  );
  
  const [newReplyText, setNewReplyText] = useState('');

  const hasWhatsAppIntegration = bot?.whatsappPhoneNumberId && bot?.whatsappAccessToken;

  const handleSaveAll = () => {
    onSave({
      whatsappGreeting: greeting,
      whatsappWelcomeFlowId: welcomeFlowId ? parseInt(welcomeFlowId) : null,
      whatsappQuickReplies: quickReplies,
      whatsappBusinessProfile: businessProfile,
    });
  };

  const addQuickReply = () => {
    if (!newReplyText.trim()) return;
    const newReply: QuickReply = {
      id: crypto.randomUUID(),
      text: newReplyText,
      payload: `REPLY_${quickReplies.length + 1}`,
    };
    setQuickReplies([...quickReplies, newReply]);
    setNewReplyText('');
    toast({ title: 'Reply Added', description: 'Quick reply has been added.' });
  };

  const removeQuickReply = (id: string) => {
    setQuickReplies(quickReplies.filter(r => r.id !== id));
  };

  const handleRefreshConnection = () => {
    toast({
      title: 'Refreshing Connection',
      description: 'Reconnecting to WhatsApp Business API...',
    });
  };

  const configSections = [
    {
      id: 'welcome',
      icon: <Zap className="w-5 h-5" />,
      title: 'Welcome Experience',
      description: 'Configure the first message users receive when they message your business',
      gradient: 'from-green-500 to-emerald-500',
    },
    {
      id: 'replies',
      icon: <MessageSquare className="w-5 h-5" />,
      title: 'Quick Replies',
      description: 'Set up pre-defined responses for common questions',
      gradient: 'from-teal-500 to-cyan-500',
    },
    {
      id: 'profile',
      icon: <Building2 className="w-5 h-5" />,
      title: 'Business Profile',
      description: 'Manage your WhatsApp Business profile information',
      gradient: 'from-blue-500 to-indigo-500',
    },
  ];

  const [activeSection, setActiveSection] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b">
        <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center">
          <SiWhatsapp className="w-6 h-6 text-green-500" />
        </div>
        <div className="flex-1">
          <h2 className="text-xl font-semibold">WhatsApp Business</h2>
          <p className="text-sm text-muted-foreground">Configure your WhatsApp Business bot</p>
        </div>
        {hasWhatsAppIntegration && (
          <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
            <Check className="w-3 h-3 mr-1" />
            Connected
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {configSections.map((section) => (
          <Card
            key={section.id}
            className={cn(
              "cursor-pointer transition-all hover-elevate",
              activeSection === section.id && "ring-2 ring-primary"
            )}
            onClick={() => setActiveSection(activeSection === section.id ? null : section.id)}
            data-testid={`whatsapp-section-${section.id}`}
          >
            <CardContent className="p-4">
              <div className="flex flex-col items-center text-center gap-3">
                <div className={cn(
                  "w-12 h-12 rounded-lg bg-gradient-to-br flex items-center justify-center text-white",
                  section.gradient
                )}>
                  {section.icon}
                </div>
                <div>
                  <h3 className="font-medium">{section.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{section.description}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {activeSection === 'welcome' && (
        <Card className="animate-fade-in">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Zap className="w-5 h-5 text-green-500" />
              Welcome Experience
            </CardTitle>
            <CardDescription>
              Set up the initial greeting for new conversations
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <Label className="text-sm font-medium">Welcome Message</Label>
              <Textarea
                value={greeting}
                onChange={(e) => setGreeting(e.target.value)}
                placeholder="Hello! Welcome to our business. How can we help you today?"
                rows={3}
                data-testid="whatsapp-input-greeting"
              />
              <p className="text-xs text-muted-foreground">
                This message is sent when a user first contacts your WhatsApp Business number.
              </p>
            </div>

            <div className="space-y-3">
              <Label className="text-sm font-medium">Welcome Flow</Label>
              <Select value={welcomeFlowId} onValueChange={setWelcomeFlowId}>
                <SelectTrigger data-testid="whatsapp-select-welcome-flow">
                  <SelectValue placeholder="Select a flow to trigger" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">None (use default response)</SelectItem>
                  {flows.map((flow: any) => (
                    <SelectItem key={flow.id} value={flow.id.toString()}>
                      {flow.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      )}

      {activeSection === 'replies' && (
        <Card className="animate-fade-in">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-teal-500" />
              Quick Replies
            </CardTitle>
            <CardDescription>
              Pre-defined responses for common customer questions
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={newReplyText}
                onChange={(e) => setNewReplyText(e.target.value)}
                placeholder="e.g., What are your business hours?"
                onKeyDown={(e) => e.key === 'Enter' && addQuickReply()}
                data-testid="whatsapp-input-new-reply"
              />
              <Button onClick={addQuickReply} data-testid="whatsapp-button-add-reply">
                <Plus className="w-4 h-4" />
              </Button>
            </div>

            <div className="space-y-2">
              {quickReplies.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Sparkles className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No quick replies configured</p>
                  <p className="text-xs">Add common questions to speed up responses</p>
                </div>
              ) : (
                quickReplies.map((reply, index) => (
                  <div
                    key={reply.id}
                    className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg group"
                  >
                    <GripVertical className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 cursor-grab" />
                    <span className="text-sm text-muted-foreground w-6">{index + 1}.</span>
                    <span className="flex-1 text-sm">{reply.text}</span>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="opacity-0 group-hover:opacity-100"
                      onClick={() => removeQuickReply(reply.id)}
                      data-testid={`whatsapp-button-remove-reply-${index}`}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {activeSection === 'profile' && (
        <Card className="animate-fade-in">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Building2 className="w-5 h-5 text-blue-500" />
              Business Profile
            </CardTitle>
            <CardDescription>
              Information visible to customers on WhatsApp
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium">About</Label>
                <Input
                  value={businessProfile.about || ''}
                  onChange={(e) => setBusinessProfile({ ...businessProfile, about: e.target.value })}
                  placeholder="Brief description of your business"
                  data-testid="whatsapp-input-about"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">Business Email</Label>
                <Input
                  type="email"
                  value={businessProfile.email || ''}
                  onChange={(e) => setBusinessProfile({ ...businessProfile, email: e.target.value })}
                  placeholder="contact@business.com"
                  data-testid="whatsapp-input-email"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Address</Label>
              <Input
                value={businessProfile.address || ''}
                onChange={(e) => setBusinessProfile({ ...businessProfile, address: e.target.value })}
                placeholder="123 Business Street, City, Country"
                data-testid="whatsapp-input-address"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Description</Label>
              <Textarea
                value={businessProfile.description || ''}
                onChange={(e) => setBusinessProfile({ ...businessProfile, description: e.target.value })}
                placeholder="Detailed description of your products or services..."
                rows={3}
                data-testid="whatsapp-input-description"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Industry / Vertical</Label>
              <Select 
                value={businessProfile.vertical || ''} 
                onValueChange={(v) => setBusinessProfile({ ...businessProfile, vertical: v })}
              >
                <SelectTrigger data-testid="whatsapp-select-vertical">
                  <SelectValue placeholder="Select your industry" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="retail">Retail</SelectItem>
                  <SelectItem value="ecommerce">E-commerce</SelectItem>
                  <SelectItem value="food">Food & Beverage</SelectItem>
                  <SelectItem value="healthcare">Healthcare</SelectItem>
                  <SelectItem value="finance">Finance</SelectItem>
                  <SelectItem value="education">Education</SelectItem>
                  <SelectItem value="travel">Travel & Tourism</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex items-center justify-between pt-4 border-t">
        <Button
          variant="outline"
          onClick={handleRefreshConnection}
          className="gap-2"
          data-testid="whatsapp-button-refresh"
        >
          <RefreshCw className="w-4 h-4" />
          Reconnect
        </Button>
        <Button onClick={handleSaveAll} disabled={isSaving} data-testid="whatsapp-button-save">
          {isSaving ? 'Saving...' : 'Save WhatsApp Settings'}
        </Button>
      </div>
    </div>
  );
}
