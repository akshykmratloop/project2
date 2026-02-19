import { useState } from 'react';
import { useLocation } from 'wouter';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useBots } from '@/hooks/use-bots';
import { NoBotPrompt } from '@/components/NoBotPrompt';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { 
  Wrench, Search, ArrowRight, Star, Zap, 
  MessageCircle, MessageSquare, Instagram, Facebook, 
  Send, Link2, QrCode, Calendar, ClipboardList, 
  ShoppingCart, MapPin, Vote, Monitor, Webhook,
  FileText, Layers, Target, Clock, GitBranch,
  Users, Globe, Sparkles, BarChart3, Tags,
  Filter, Bell, Download, Upload, UserPlus,
  BookOpen, Brain, Link, Share2, Megaphone,
  Settings, Shuffle, Timer, Split, MessageSquarePlus,
  Mail, Phone, CreditCard, Shield, Lock,
  Repeat, TrendingUp, PieChart, Database, Code2
} from 'lucide-react';
import { SiFacebook, SiInstagram, SiMessenger, SiWhatsapp, SiTelegram, SiSlack, SiZapier, SiShopify } from 'react-icons/si';

interface Tool {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  category: string;
  isNew?: boolean;
  isPro?: boolean;
}

const toolCategories = [
  { id: 'all', name: 'All Tools', icon: <Wrench className="w-4 h-4" /> },
  { id: 'growth', name: 'Growth & Acquisition', icon: <TrendingUp className="w-4 h-4" /> },
  { id: 'automation', name: 'Automation', icon: <Zap className="w-4 h-4" /> },
  { id: 'engagement', name: 'Engagement', icon: <MessageCircle className="w-4 h-4" /> },
  { id: 'analytics', name: 'Analytics & Insights', icon: <BarChart3 className="w-4 h-4" /> },
  { id: 'integrations', name: 'Integrations', icon: <Share2 className="w-4 h-4" /> },
  { id: 'utilities', name: 'Utilities', icon: <Settings className="w-4 h-4" /> },
];

const tools: Tool[] = [
  {
    id: 'messenger-list',
    name: 'Messenger List Builder',
    description: 'Build your subscriber list and send daily broadcasts to increase engagement and sales. Perfect for time-sensitive marketing campaigns and promotions.',
    icon: <SiMessenger className="w-6 h-6" />,
    color: '#0084FF',
    category: 'growth',
  },
  {
    id: 'fb-comment-automation',
    name: 'Facebook Comment Automation',
    description: 'Get more customers and increase sales by automatically replying to Facebook comments. Turn every comment into a conversation.',
    icon: <SiFacebook className="w-6 h-6" />,
    color: '#1877F2',
    category: 'automation',
  },
  {
    id: 'ig-comment-automation',
    name: 'Instagram Comment Automation',
    description: 'Boost engagement by auto-replying to Instagram comments. Convert followers into customers with instant responses.',
    icon: <SiInstagram className="w-6 h-6" />,
    color: '#E4405F',
    category: 'automation',
  },
  {
    id: 'ig-story-automation',
    name: 'Instagram Story Automation',
    description: 'Build stronger relationships by automatically replying to people who respond to your stories. Never miss a DM again.',
    icon: <Instagram className="w-6 h-6" />,
    color: '#C13584',
    category: 'automation',
  },
  {
    id: 'fb-lead-ads',
    name: 'Facebook Lead Ads Automation',
    description: 'Auto-qualify your Facebook and Instagram leads on WhatsApp. Get better customers with intelligent lead scoring.',
    icon: <Facebook className="w-6 h-6" />,
    color: '#1877F2',
    category: 'growth',
    isPro: true,
  },
  {
    id: 'triggers-actions',
    name: 'Triggers & Actions',
    description: 'Use powerful triggers to automate tasks when events happen inside your bot. Create sophisticated workflows without code.',
    icon: <Zap className="w-6 h-6" />,
    color: '#F59E0B',
    category: 'automation',
  },
  {
    id: 'drip-campaigns',
    name: 'Drip Campaigns',
    description: 'Send a series of messages over time to build engagement and guide contacts through your sales funnel automatically.',
    icon: <Layers className="w-6 h-6" />,
    color: '#6366F1',
    category: 'engagement',
  },
  {
    id: 'entry-points',
    name: 'Entry Point Links',
    description: 'Share your bot on websites, social media, or messaging apps. Create unlimited entry points to start conversations.',
    icon: <Link className="w-6 h-6" />,
    color: '#10B981',
    category: 'growth',
  },
  {
    id: 'magic-links',
    name: 'Magic Links',
    description: 'Create trackable deep links that take users directly to specific flows. Perfect for campaigns and personalized experiences.',
    icon: <Link2 className="w-6 h-6" />,
    color: '#8B5CF6',
    category: 'growth',
  },
  {
    id: 'qr-generator',
    name: 'QR Code Generator',
    description: 'Generate beautiful QR codes to help customers quickly start a conversation with your business in physical locations.',
    icon: <QrCode className="w-6 h-6" />,
    color: '#1F2937',
    category: 'growth',
  },
  {
    id: 'templates',
    name: 'Flow Templates',
    description: 'Access a library of pre-built templates for common use cases. Copy flows and customize them for your needs.',
    icon: <FileText className="w-6 h-6" />,
    color: '#0EA5E9',
    category: 'utilities',
  },
  {
    id: 'appointment-scheduling',
    name: 'Appointment Scheduling',
    description: 'Let your contacts easily book appointments with you. Syncs with Google Calendar and sends automatic reminders.',
    icon: <Calendar className="w-6 h-6" />,
    color: '#EF4444',
    category: 'engagement',
  },
  {
    id: 'questionnaires',
    name: 'Surveys & Questionnaires',
    description: 'Quickly conduct surveys and quizzes with real-time feedback on results. Collect valuable customer insights.',
    icon: <ClipboardList className="w-6 h-6" />,
    color: '#14B8A6',
    category: 'engagement',
  },
  {
    id: 'ecommerce',
    name: 'E-commerce Store',
    description: 'Let customers browse and buy your products directly inside your bot. Seamless checkout experience with payment integration.',
    icon: <ShoppingCart className="w-6 h-6" />,
    color: '#F97316',
    category: 'engagement',
    isPro: true,
  },
  {
    id: 'places-near-me',
    name: 'Store Locator',
    description: 'Help customers easily find your business locations near them. Display maps, directions, and business hours.',
    icon: <MapPin className="w-6 h-6" />,
    color: '#22C55E',
    category: 'utilities',
  },
  {
    id: 'poll-manager',
    name: 'Poll Manager',
    description: 'Conduct interactive polling or voting. Use it to collect customer opinions and make data-driven decisions.',
    icon: <Vote className="w-6 h-6" />,
    color: '#A855F7',
    category: 'engagement',
  },
  {
    id: 'bot-simulator',
    name: 'Bot Simulator',
    description: 'Preview and test your bot on any website without adding code. Share demos with clients and stakeholders.',
    icon: <Monitor className="w-6 h-6" />,
    color: '#64748B',
    category: 'utilities',
  },
  {
    id: 'webhooks',
    name: 'Webhooks',
    description: 'Notify your systems when events occur inside your bot. Transfer data in real-time to any external service.',
    icon: <Webhook className="w-6 h-6" />,
    color: '#059669',
    category: 'integrations',
  },
  {
    id: 'ab-testing',
    name: 'A/B Testing',
    description: 'Test different message variations to find what works best. Optimize your bot performance with data.',
    icon: <Split className="w-6 h-6" />,
    color: '#EC4899',
    category: 'analytics',
    isNew: true,
  },
  {
    id: 'audience-segments',
    name: 'Audience Segments',
    description: 'Create dynamic audience segments based on behavior, tags, and custom fields. Target the right people with the right message.',
    icon: <Filter className="w-6 h-6" />,
    color: '#6366F1',
    category: 'analytics',
  },
  {
    id: 'tags-manager',
    name: 'Tags Manager',
    description: 'Organize your contacts with custom tags. Segment your audience and trigger automations based on tags.',
    icon: <Tags className="w-6 h-6" />,
    color: '#F59E0B',
    category: 'utilities',
  },
  {
    id: 'custom-fields',
    name: 'Custom Fields',
    description: 'Store unlimited custom data for each contact. Create personalized experiences based on user attributes.',
    icon: <Database className="w-6 h-6" />,
    color: '#0891B2',
    category: 'utilities',
  },
  {
    id: 'live-chat-handoff',
    name: 'Live Chat Handoff',
    description: 'Seamlessly transfer conversations from bot to human agents. Smart routing based on agent availability.',
    icon: <UserPlus className="w-6 h-6" />,
    color: '#10B981',
    category: 'engagement',
  },
  {
    id: 'smart-delays',
    name: 'Smart Delays',
    description: 'Add intelligent timing between messages. Make conversations feel natural with human-like response times.',
    icon: <Timer className="w-6 h-6" />,
    color: '#8B5CF6',
    category: 'automation',
  },
  {
    id: 'conditional-logic',
    name: 'Conditional Logic',
    description: 'Create dynamic flow paths based on user responses, data, or external conditions. Build sophisticated decision trees.',
    icon: <GitBranch className="w-6 h-6" />,
    color: '#F97316',
    category: 'automation',
  },
  {
    id: 'multi-language',
    name: 'Multi-Language Bot',
    description: 'Serve customers in their preferred language. Auto-detect language and serve localized content.',
    icon: <Globe className="w-6 h-6" />,
    color: '#06B6D4',
    category: 'engagement',
    isPro: true,
  },
  {
    id: 'ai-responses',
    name: 'AI Smart Responses',
    description: 'Let AI handle open-ended questions. Train your bot to understand intent and respond intelligently.',
    icon: <Brain className="w-6 h-6" />,
    color: '#7C3AED',
    category: 'automation',
    isNew: true,
  },
  {
    id: 'sentiment-analysis',
    name: 'Sentiment Analysis',
    description: 'Understand customer mood and emotions in real-time. Route frustrated users to human agents automatically.',
    icon: <Sparkles className="w-6 h-6" />,
    color: '#EC4899',
    category: 'analytics',
    isNew: true,
  },
  {
    id: 'knowledge-base',
    name: 'Knowledge Base',
    description: 'Import your FAQ and documentation. AI automatically answers questions from your knowledge base.',
    icon: <BookOpen className="w-6 h-6" />,
    color: '#0EA5E9',
    category: 'utilities',
  },
  {
    id: 'notification-center',
    name: 'Notification Center',
    description: 'Get instant alerts for important events. Customize notifications for leads, sales, and support requests.',
    icon: <Bell className="w-6 h-6" />,
    color: '#EF4444',
    category: 'utilities',
  },
  {
    id: 'data-export',
    name: 'Data Export',
    description: 'Export conversations, contacts, and analytics. Download data in CSV or JSON format for analysis.',
    icon: <Download className="w-6 h-6" />,
    color: '#64748B',
    category: 'utilities',
  },
  {
    id: 'bulk-import',
    name: 'Bulk Import',
    description: 'Import contacts from CSV files or other platforms. Migrate your audience with custom field mapping.',
    icon: <Upload className="w-6 h-6" />,
    color: '#22C55E',
    category: 'utilities',
  },
  {
    id: 'utm-tracking',
    name: 'UTM & Campaign Tracking',
    description: 'Track campaign sources and measure ROI. See which channels drive the most conversions.',
    icon: <Target className="w-6 h-6" />,
    color: '#F59E0B',
    category: 'analytics',
  },
  {
    id: 'conversion-tracking',
    name: 'Conversion Tracking',
    description: 'Track goals and measure conversion rates. Connect with Facebook Pixel and Google Analytics.',
    icon: <TrendingUp className="w-6 h-6" />,
    color: '#10B981',
    category: 'analytics',
  },
  {
    id: 'funnel-analytics',
    name: 'Funnel Analytics',
    description: 'Visualize your customer journey. Identify drop-off points and optimize for better conversions.',
    icon: <PieChart className="w-6 h-6" />,
    color: '#6366F1',
    category: 'analytics',
  },
  {
    id: 'zapier',
    name: 'Zapier Integration',
    description: 'Connect to 5000+ apps with Zapier. Automate workflows between your bot and favorite tools.',
    icon: <SiZapier className="w-6 h-6" />,
    color: '#FF4A00',
    category: 'integrations',
  },
  {
    id: 'slack',
    name: 'Slack Notifications',
    description: 'Get real-time notifications in Slack. Stay updated on leads, sales, and support requests.',
    icon: <SiSlack className="w-6 h-6" />,
    color: '#4A154B',
    category: 'integrations',
  },
  {
    id: 'shopify',
    name: 'Shopify Integration',
    description: 'Connect your Shopify store. Send order updates, abandoned cart reminders, and product recommendations.',
    icon: <SiShopify className="w-6 h-6" />,
    color: '#96BF48',
    category: 'integrations',
    isPro: true,
  },
  {
    id: 'whatsapp-catalog',
    name: 'WhatsApp Catalog',
    description: 'Sync your product catalog with WhatsApp. Let customers browse and buy directly in the chat.',
    icon: <SiWhatsapp className="w-6 h-6" />,
    color: '#25D366',
    category: 'integrations',
  },
  {
    id: 'telegram-bot',
    name: 'Telegram Bot Manager',
    description: 'Manage your Telegram bot settings, commands, and inline keyboards. Full BotFather integration.',
    icon: <SiTelegram className="w-6 h-6" />,
    color: '#0088CC',
    category: 'integrations',
  },
  {
    id: 'broadcasts',
    name: 'Broadcasts',
    description: 'Send messages to all or segmented contacts. Schedule campaigns and track delivery rates.',
    icon: <Megaphone className="w-6 h-6" />,
    color: '#F97316',
    category: 'engagement',
  },
  {
    id: 'keywords',
    name: 'Keyword Triggers',
    description: 'Set up automatic responses based on user keywords. Route conversations to the right flows.',
    icon: <MessageSquarePlus className="w-6 h-6" />,
    color: '#3B82F6',
    category: 'automation',
  },
  {
    id: 'email-sequences',
    name: 'Email Sequences',
    description: 'Create email automation sequences that work alongside your chat flows. Omnichannel engagement.',
    icon: <Mail className="w-6 h-6" />,
    color: '#EA4335',
    category: 'engagement',
  },
  {
    id: 'sms-campaigns',
    name: 'SMS Campaigns',
    description: 'Send SMS messages to your contacts. Perfect for urgent notifications and reminders.',
    icon: <Phone className="w-6 h-6" />,
    color: '#6366F1',
    category: 'engagement',
  },
  {
    id: 'payment-links',
    name: 'Payment Links',
    description: 'Generate secure payment links for products and services. Accept payments via Stripe, PayPal, and more.',
    icon: <CreditCard className="w-6 h-6" />,
    color: '#635BFF',
    category: 'engagement',
    isPro: true,
  },
  {
    id: 'gdpr-tools',
    name: 'GDPR & Privacy Tools',
    description: 'Manage consent, data requests, and privacy compliance. Keep your bot GDPR compliant.',
    icon: <Shield className="w-6 h-6" />,
    color: '#0EA5E9',
    category: 'utilities',
  },
  {
    id: 'api-access',
    name: 'API Access',
    description: 'Full REST API access to your bots, contacts, and conversations. Build custom integrations.',
    icon: <Code2 className="w-6 h-6" />,
    color: '#1F2937',
    category: 'integrations',
    isPro: true,
  },
  {
    id: 'recurring-messages',
    name: 'Recurring Messages',
    description: 'Schedule messages to repeat daily, weekly, or monthly. Perfect for reminders and check-ins.',
    icon: <Repeat className="w-6 h-6" />,
    color: '#8B5CF6',
    category: 'automation',
  },
  {
    id: 'broadcast-scheduler',
    name: 'Broadcast Scheduler',
    description: 'Schedule broadcasts for optimal send times. Use timezone-aware delivery for global audiences.',
    icon: <Clock className="w-6 h-6" />,
    color: '#14B8A6',
    category: 'automation',
  },
  {
    id: 'random-content',
    name: 'Dynamic Content Randomizer',
    description: 'Rotate messages randomly to keep conversations fresh. A/B test without complex setup.',
    icon: <Shuffle className="w-6 h-6" />,
    color: '#F97316',
    category: 'utilities',
  },
  {
    id: 'comment-growth',
    name: 'Comment Growth Tool',
    description: 'Grow your audience by incentivizing comments. Run contests and giveaways that drive engagement.',
    icon: <Megaphone className="w-6 h-6" />,
    color: '#EF4444',
    category: 'growth',
    isNew: true,
  },
  {
    id: 'referral-program',
    name: 'Referral Program',
    description: 'Create viral referral campaigns. Reward users for bringing friends and track referral chains.',
    icon: <Users className="w-6 h-6" />,
    color: '#22C55E',
    category: 'growth',
    isNew: true,
  },
  {
    id: 'keyword-triggers',
    name: 'Keyword Triggers',
    description: 'Trigger flows based on specific keywords or phrases. Create responsive bots that understand context.',
    icon: <MessageSquarePlus className="w-6 h-6" />,
    color: '#0891B2',
    category: 'automation',
  },
  {
    id: 'user-authentication',
    name: 'User Authentication',
    description: 'Verify user identity with OTP, email verification, or social login. Secure your bot interactions.',
    icon: <Lock className="w-6 h-6" />,
    color: '#7C3AED',
    category: 'utilities',
  },
];

const configurableTools = [
  'qr-generator', 'entry-points', 'webhooks', 'tags-manager', 'custom-fields', 
  'triggers-actions', 'drip-campaigns', 'magic-links', 'audience-segments',
  'poll-manager', 'questionnaires', 'ab-testing', 'broadcasts', 
  'appointment-scheduling', 'keywords', 'live-chat-handoff', 'smart-delays',
  'random-content', 'notification-center', 'fb-comment-automation', 
  'ig-comment-automation', 'api-access', 'knowledge-base', 'templates',
  'data-export', 'bulk-import', 'utm-tracking', 'gdpr-tools'
];

export default function Tools() {
  const { data: bots, isLoading: isBotsLoading } = useBots();
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null);

  const handleConfigureTool = (toolId: string) => {
    setSelectedTool(null);
    if (configurableTools.includes(toolId)) {
      navigate(`/tools/${toolId}`);
    }
  };

  const filteredTools = tools.filter(tool => {
    const matchesSearch = tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          tool.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || tool.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getCategoryCount = (categoryId: string) => {
    if (categoryId === 'all') return tools.length;
    return tools.filter(t => t.category === categoryId).length;
  };

  if (!isBotsLoading && (!bots || bots.length === 0)) {
    return (
      <AppLayout>
        <div className="space-y-6 animate-fade-in">
          <div>
            <h1 className="text-2xl font-display font-bold flex items-center gap-2">
              <Wrench className="w-6 h-6" />
              Tools & Integrations
            </h1>
            <p className="text-muted-foreground">Powerful tools to supercharge your chatbot automation</p>
          </div>
          <Card>
            <CardContent className="py-8">
              <NoBotPrompt description="Create a bot first to access tools and integrations." />
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold flex items-center gap-2">
              <Wrench className="w-6 h-6" />
              Tools & Integrations
            </h1>
            <p className="text-muted-foreground">Powerful tools to supercharge your chatbot automation</p>
          </div>
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search tools..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="input-search-tools"
            />
          </div>
        </div>

        <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
          <TabsList className="flex flex-wrap h-auto gap-1 bg-transparent p-0">
            {toolCategories.map(category => (
              <TabsTrigger
                key={category.id}
                value={category.id}
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground gap-2"
                data-testid={`tab-${category.id}`}
              >
                {category.icon}
                <span className="hidden sm:inline">{category.name}</span>
                <Badge variant="secondary" className="ml-1 text-xs">
                  {getCategoryCount(category.id)}
                </Badge>
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value={selectedCategory} className="mt-6">
            {filteredTools.length === 0 ? (
              <div className="text-center py-12">
                <Wrench className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-medium">No tools found</h3>
                <p className="text-muted-foreground">Try adjusting your search or filter</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredTools.map((tool) => (
                  <Card 
                    key={tool.id} 
                    className="hover-elevate cursor-pointer group relative overflow-visible"
                    onClick={() => setSelectedTool(tool)}
                    data-testid={`tool-card-${tool.id}`}
                  >
                    <CardContent className="p-5">
                      <div className="flex items-start gap-4">
                        <div 
                          className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 text-white"
                          style={{ backgroundColor: tool.color }}
                        >
                          {tool.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-sm truncate">{tool.name}</h3>
                            {tool.isNew && (
                              <Badge className="bg-green-500 text-white text-[10px] px-1.5 py-0">NEW</Badge>
                            )}
                            {tool.isPro && (
                              <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] px-1.5 py-0">
                                <Star className="w-2.5 h-2.5 mr-0.5" />
                                PRO
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-2">{tool.description}</p>
                        </div>
                      </div>
                      <div className="mt-4 flex items-center justify-between">
                        <Badge variant="outline" className="text-xs capitalize">
                          {toolCategories.find(c => c.id === tool.category)?.name || tool.category}
                        </Badge>
                        <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        <div className="mt-8 p-6 rounded-xl bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                Missing a tool?
              </h3>
              <p className="text-muted-foreground text-sm">
                We're always adding new integrations. Let us know what you need!
              </p>
            </div>
            <Button variant="outline" data-testid="button-request-tool">
              Request a Tool
            </Button>
          </div>
        </div>
      </div>

      <Dialog open={!!selectedTool} onOpenChange={() => setSelectedTool(null)}>
        {selectedTool && (
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <div className="flex items-center gap-4 mb-2">
                <div 
                  className="w-14 h-14 rounded-xl flex items-center justify-center text-white"
                  style={{ backgroundColor: selectedTool.color }}
                >
                  {selectedTool.icon}
                </div>
                <div>
                  <DialogTitle className="flex items-center gap-2">
                    {selectedTool.name}
                    {selectedTool.isNew && (
                      <Badge className="bg-green-500 text-white text-[10px]">NEW</Badge>
                    )}
                    {selectedTool.isPro && (
                      <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px]">PRO</Badge>
                    )}
                  </DialogTitle>
                  <Badge variant="outline" className="mt-1 text-xs capitalize">
                    {toolCategories.find(c => c.id === selectedTool.category)?.name}
                  </Badge>
                </div>
              </div>
              <DialogDescription className="text-left">
                {selectedTool.description}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-muted-foreground text-xs">Status</p>
                  <p className="font-medium text-green-600">Available</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-muted-foreground text-xs">Category</p>
                  <p className="font-medium capitalize">{selectedTool.category}</p>
                </div>
              </div>
            </div>
            <DialogFooter className="gap-2 sm:gap-0">
              <Button variant="outline" onClick={() => setSelectedTool(null)}>
                Close
              </Button>
              <Button 
                onClick={() => handleConfigureTool(selectedTool.id)}
                disabled={!configurableTools.includes(selectedTool.id)}
                data-testid="button-configure-tool"
              >
                {configurableTools.includes(selectedTool.id) ? (
                  <>
                    Configure Tool
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                ) : (
                  'Coming Soon'
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </AppLayout>
  );
}
