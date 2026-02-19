import { useState, useMemo } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import { format, subDays, subMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek } from 'date-fns';
import {
  BarChart3, TrendingUp, TrendingDown, Users, MessageSquare, Clock, Target, Zap,
  Download, FileText, FileSpreadsheet, Presentation, Calendar as CalendarIcon,
  MessageCircle, Send, Eye, MousePointer, Heart, Share2, RefreshCw, Sparkles,
  ArrowUp, ArrowDown, Minus, Bot, CheckCircle, XCircle, AlertCircle, Loader2
} from 'lucide-react';
import { SiWhatsapp, SiMessenger, SiInstagram, SiTelegram, SiWechat, SiTiktok } from 'react-icons/si';
import { MdEmail, MdSms } from 'react-icons/md';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadialBarChart, RadialBar
} from 'recharts';
import { cn } from '@/lib/utils';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useBots } from '@/hooks/use-bots';
import { NoBotPrompt } from '@/components/NoBotPrompt';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import PptxGenJS from 'pptxgenjs';

interface DateRange {
  from: Date;
  to: Date;
}

interface ChannelMetrics {
  totalContacts: number;
  activeContacts: number;
  newContacts: number;
  totalMessages: number;
  messagesSent: number;
  messagesReceived: number;
  avgResponseTime: number;
  engagementRate: number;
  clickThroughRate: number;
  conversionRate: number;
  unsubscribeRate: number;
  bounceRate: number;
  openRate: number;
  deliveryRate: number;
  automationTriggers: number;
  broadcastsSent: number;
  flowsCompleted: number;
  revenue: number;
  costPerMessage: number;
  roi: number;
}

interface TrendData {
  date: string;
  messages: number;
  contacts: number;
  engagement: number;
  conversions: number;
}

interface ChannelConfig {
  id: string;
  name: string;
  icon: React.ElementType;
  color: string;
  bgColor: string;
}

const channels: ChannelConfig[] = [
  { id: 'all', name: 'All Channels', icon: BarChart3, color: 'text-primary', bgColor: 'bg-primary/10' },
  { id: 'whatsapp', name: 'WhatsApp', icon: SiWhatsapp, color: 'text-green-500', bgColor: 'bg-green-500/10' },
  { id: 'messenger', name: 'Messenger', icon: SiMessenger, color: 'text-blue-500', bgColor: 'bg-blue-500/10' },
  { id: 'instagram', name: 'Instagram', icon: SiInstagram, color: 'text-pink-500', bgColor: 'bg-pink-500/10' },
  { id: 'telegram', name: 'Telegram', icon: SiTelegram, color: 'text-sky-500', bgColor: 'bg-sky-500/10' },
  { id: 'wechat', name: 'WeChat', icon: SiWechat, color: 'text-emerald-500', bgColor: 'bg-emerald-500/10' },
  { id: 'tiktok', name: 'TikTok', icon: SiTiktok, color: 'text-foreground', bgColor: 'bg-foreground/10' },
  { id: 'email', name: 'Email', icon: MdEmail, color: 'text-orange-500', bgColor: 'bg-orange-500/10' },
  { id: 'sms', name: 'SMS', icon: MdSms, color: 'text-violet-500', bgColor: 'bg-violet-500/10' },
];

const datePresets = [
  { label: 'Today', getValue: () => ({ from: new Date(), to: new Date() }) },
  { label: 'Yesterday', getValue: () => ({ from: subDays(new Date(), 1), to: subDays(new Date(), 1) }) },
  { label: 'Last 7 days', getValue: () => ({ from: subDays(new Date(), 7), to: new Date() }) },
  { label: 'Last 30 days', getValue: () => ({ from: subDays(new Date(), 30), to: new Date() }) },
  { label: 'This month', getValue: () => ({ from: startOfMonth(new Date()), to: endOfMonth(new Date()) }) },
  { label: 'Last month', getValue: () => ({ from: startOfMonth(subMonths(new Date(), 1)), to: endOfMonth(subMonths(new Date(), 1)) }) },
  { label: 'This week', getValue: () => ({ from: startOfWeek(new Date()), to: endOfWeek(new Date()) }) },
  { label: 'Last 3 months', getValue: () => ({ from: subMonths(new Date(), 3), to: new Date() }) },
];

const generateMockMetrics = (channel: string): ChannelMetrics => {
  const base = Math.random() * 1000 + 500;
  return {
    totalContacts: Math.floor(base * 10),
    activeContacts: Math.floor(base * 6),
    newContacts: Math.floor(base * 0.5),
    totalMessages: Math.floor(base * 50),
    messagesSent: Math.floor(base * 25),
    messagesReceived: Math.floor(base * 25),
    avgResponseTime: Math.floor(Math.random() * 300 + 30),
    engagementRate: Math.random() * 30 + 20,
    clickThroughRate: Math.random() * 15 + 5,
    conversionRate: Math.random() * 10 + 2,
    unsubscribeRate: Math.random() * 2,
    bounceRate: Math.random() * 5,
    openRate: Math.random() * 40 + 30,
    deliveryRate: 95 + Math.random() * 5,
    automationTriggers: Math.floor(base * 3),
    broadcastsSent: Math.floor(base * 0.1),
    flowsCompleted: Math.floor(base * 2),
    revenue: Math.floor(base * 50),
    costPerMessage: Math.random() * 0.05 + 0.01,
    roi: Math.random() * 300 + 100,
  };
};

const generateTrendData = (days: number): TrendData[] => {
  const data: TrendData[] = [];
  for (let i = days; i >= 0; i--) {
    const date = subDays(new Date(), i);
    data.push({
      date: format(date, 'MMM dd'),
      messages: Math.floor(Math.random() * 500 + 200),
      contacts: Math.floor(Math.random() * 100 + 50),
      engagement: Math.floor(Math.random() * 40 + 20),
      conversions: Math.floor(Math.random() * 30 + 10),
    });
  }
  return data;
};

const pieColors = ['#22c55e', '#3b82f6', '#ec4899', '#0ea5e9', '#10b981', '#000000', '#f97316', '#8b5cf6'];

export default function Analytics() {
  const { data: bots, isLoading: isBotsLoading } = useBots();
  const [selectedChannel, setSelectedChannel] = useState('all');
  const [dateRange, setDateRange] = useState<DateRange>({
    from: subDays(new Date(), 30),
    to: new Date(),
  });
  const [datePreset, setDatePreset] = useState('Last 30 days');
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [isLoadingAI, setIsLoadingAI] = useState(false);

  const currentChannel = channels.find(c => c.id === selectedChannel) || channels[0];
  const metrics = useMemo(() => generateMockMetrics(selectedChannel), [selectedChannel, dateRange]);
  const trendData = useMemo(() => {
    const days = Math.ceil((dateRange.to.getTime() - dateRange.from.getTime()) / (1000 * 60 * 60 * 24));
    return generateTrendData(Math.min(days, 30));
  }, [dateRange]);

  const channelDistribution = useMemo(() => {
    return channels.slice(1).map((channel, idx) => ({
      name: channel.name,
      value: Math.floor(Math.random() * 1000 + 200),
      color: pieColors[idx],
    }));
  }, [dateRange]);

  const hourlyData = useMemo(() => {
    return Array.from({ length: 24 }, (_, i) => ({
      hour: `${i.toString().padStart(2, '0')}:00`,
      messages: Math.floor(Math.random() * 100 + 10),
      engagement: Math.floor(Math.random() * 50 + 5),
    }));
  }, [dateRange]);

  const topFlows = useMemo(() => [
    { name: 'Welcome Flow', completions: 1245, rate: 78 },
    { name: 'Product Inquiry', completions: 892, rate: 65 },
    { name: 'Support Request', completions: 756, rate: 82 },
    { name: 'Order Status', completions: 623, rate: 91 },
    { name: 'Feedback Collection', completions: 445, rate: 54 },
  ], []);

  const handlePresetChange = (preset: string) => {
    const presetConfig = datePresets.find(p => p.label === preset);
    if (presetConfig) {
      setDateRange(presetConfig.getValue());
      setDatePreset(preset);
    }
  };

  const handleDateSelect = (range: { from?: Date; to?: Date } | undefined) => {
    if (range?.from && range?.to) {
      setDateRange({ from: range.from, to: range.to });
      setDatePreset('Custom');
    }
  };

  const generateAISuggestions = async () => {
    setIsLoadingAI(true);
    try {
      const response = await apiRequest('POST', '/api/ai/chat', {
        messages: [{
          role: 'user',
          content: `Analyze these chatbot analytics metrics and provide 5 actionable suggestions to improve performance:
- Channel: ${currentChannel.name}
- Total Contacts: ${metrics.totalContacts.toLocaleString()}
- Active Contacts: ${metrics.activeContacts.toLocaleString()}
- Engagement Rate: ${metrics.engagementRate.toFixed(1)}%
- Click-Through Rate: ${metrics.clickThroughRate.toFixed(1)}%
- Conversion Rate: ${metrics.conversionRate.toFixed(1)}%
- Avg Response Time: ${metrics.avgResponseTime} seconds
- Open Rate: ${metrics.openRate.toFixed(1)}%
- Unsubscribe Rate: ${metrics.unsubscribeRate.toFixed(2)}%

Provide specific, actionable recommendations in a numbered list format.`
        }]
      });
      const data = await response.json() as { message?: string };
      if (data.message) {
        const suggestions = data.message.split(/\d+\.\s+/).filter(s => s.trim().length > 0);
        setAiSuggestions(suggestions.slice(0, 5));
      }
    } catch (error) {
      setAiSuggestions([
        'Increase engagement by sending personalized messages during peak hours (10am-2pm)',
        'Reduce response time by implementing quick reply buttons for common queries',
        'Improve conversion rate by adding clear CTAs in your automated flows',
        'Reduce unsubscribe rate by segmenting your audience and sending relevant content',
        'Boost open rates by A/B testing your message preview text'
      ]);
    } finally {
      setIsLoadingAI(false);
    }
  };

  const exportToPDF = async () => {
    setIsExporting(true);
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      
      doc.setFontSize(24);
      doc.setTextColor(33, 33, 33);
      doc.text('Analytics Report', pageWidth / 2, 20, { align: 'center' });
      
      doc.setFontSize(12);
      doc.setTextColor(100, 100, 100);
      doc.text(`Channel: ${currentChannel.name}`, pageWidth / 2, 30, { align: 'center' });
      doc.text(`Period: ${format(dateRange.from, 'MMM dd, yyyy')} - ${format(dateRange.to, 'MMM dd, yyyy')}`, pageWidth / 2, 38, { align: 'center' });
      doc.text(`Generated: ${format(new Date(), 'PPpp')}`, pageWidth / 2, 46, { align: 'center' });

      autoTable(doc, {
        startY: 60,
        head: [['Metric', 'Value', 'Description']],
        body: [
          ['Total Contacts', metrics.totalContacts.toLocaleString(), 'All contacts in database'],
          ['Active Contacts', metrics.activeContacts.toLocaleString(), 'Contacts active in period'],
          ['New Contacts', metrics.newContacts.toLocaleString(), 'New signups in period'],
          ['Total Messages', metrics.totalMessages.toLocaleString(), 'Messages sent & received'],
          ['Engagement Rate', `${metrics.engagementRate.toFixed(1)}%`, 'Contact engagement percentage'],
          ['Click-Through Rate', `${metrics.clickThroughRate.toFixed(1)}%`, 'Link click percentage'],
          ['Conversion Rate', `${metrics.conversionRate.toFixed(1)}%`, 'Goal completion rate'],
          ['Avg Response Time', `${metrics.avgResponseTime}s`, 'Average reply time'],
          ['Open Rate', `${metrics.openRate.toFixed(1)}%`, 'Message open percentage'],
          ['Delivery Rate', `${metrics.deliveryRate.toFixed(1)}%`, 'Successful delivery rate'],
          ['Revenue', `$${metrics.revenue.toLocaleString()}`, 'Total revenue attributed'],
          ['ROI', `${metrics.roi.toFixed(0)}%`, 'Return on investment'],
        ],
        theme: 'striped',
        headStyles: { fillColor: [59, 130, 246] },
      });

      if (aiSuggestions.length > 0) {
        const finalY = (doc as any).lastAutoTable.finalY || 180;
        doc.setFontSize(14);
        doc.setTextColor(33, 33, 33);
        doc.text('AI Recommendations', 14, finalY + 15);
        
        doc.setFontSize(10);
        doc.setTextColor(80, 80, 80);
        aiSuggestions.forEach((suggestion, idx) => {
          const yPos = finalY + 25 + (idx * 12);
          if (yPos < doc.internal.pageSize.getHeight() - 20) {
            doc.text(`${idx + 1}. ${suggestion.substring(0, 90)}...`, 14, yPos);
          }
        });
      }

      doc.save(`analytics-${currentChannel.id}-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
    } finally {
      setIsExporting(false);
    }
  };

  const exportToExcel = async () => {
    setIsExporting(true);
    try {
      const summaryData = [
        ['Analytics Report'],
        [`Channel: ${currentChannel.name}`],
        [`Period: ${format(dateRange.from, 'MMM dd, yyyy')} - ${format(dateRange.to, 'MMM dd, yyyy')}`],
        [''],
        ['Metric', 'Value'],
        ['Total Contacts', metrics.totalContacts],
        ['Active Contacts', metrics.activeContacts],
        ['New Contacts', metrics.newContacts],
        ['Total Messages', metrics.totalMessages],
        ['Messages Sent', metrics.messagesSent],
        ['Messages Received', metrics.messagesReceived],
        ['Engagement Rate', `${metrics.engagementRate.toFixed(1)}%`],
        ['Click-Through Rate', `${metrics.clickThroughRate.toFixed(1)}%`],
        ['Conversion Rate', `${metrics.conversionRate.toFixed(1)}%`],
        ['Avg Response Time', `${metrics.avgResponseTime}s`],
        ['Open Rate', `${metrics.openRate.toFixed(1)}%`],
        ['Delivery Rate', `${metrics.deliveryRate.toFixed(1)}%`],
        ['Bounce Rate', `${metrics.bounceRate.toFixed(2)}%`],
        ['Unsubscribe Rate', `${metrics.unsubscribeRate.toFixed(2)}%`],
        ['Automation Triggers', metrics.automationTriggers],
        ['Broadcasts Sent', metrics.broadcastsSent],
        ['Flows Completed', metrics.flowsCompleted],
        ['Revenue', `$${metrics.revenue}`],
        ['Cost Per Message', `$${metrics.costPerMessage.toFixed(3)}`],
        ['ROI', `${metrics.roi.toFixed(0)}%`],
      ];

      const trendSheetData = [
        ['Date', 'Messages', 'Contacts', 'Engagement %', 'Conversions'],
        ...trendData.map(d => [d.date, d.messages, d.contacts, d.engagement, d.conversions])
      ];

      const flowsData = [
        ['Flow Name', 'Completions', 'Completion Rate'],
        ...topFlows.map(f => [f.name, f.completions, `${f.rate}%`])
      ];

      const wb = XLSX.utils.book_new();
      
      const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary');
      
      const wsTrend = XLSX.utils.aoa_to_sheet(trendSheetData);
      XLSX.utils.book_append_sheet(wb, wsTrend, 'Daily Trends');
      
      const wsFlows = XLSX.utils.aoa_to_sheet(flowsData);
      XLSX.utils.book_append_sheet(wb, wsFlows, 'Top Flows');

      if (aiSuggestions.length > 0) {
        const aiData = [
          ['AI Recommendations'],
          [''],
          ...aiSuggestions.map((s, i) => [`${i + 1}. ${s}`])
        ];
        const wsAI = XLSX.utils.aoa_to_sheet(aiData);
        XLSX.utils.book_append_sheet(wb, wsAI, 'AI Suggestions');
      }

      XLSX.writeFile(wb, `analytics-${currentChannel.id}-${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
    } finally {
      setIsExporting(false);
    }
  };

  const exportToPPTX = async () => {
    setIsExporting(true);
    try {
      const pptx = new PptxGenJS();
      pptx.title = 'Analytics Report';
      pptx.author = 'Chatter-Box.ai';

      const slide1 = pptx.addSlide();
      slide1.addText('Analytics Report', { x: 0.5, y: 1.5, w: 9, h: 1, fontSize: 44, bold: true, color: '333333', align: 'center' });
      slide1.addText(currentChannel.name, { x: 0.5, y: 2.8, w: 9, h: 0.5, fontSize: 24, color: '3B82F6', align: 'center' });
      slide1.addText(`${format(dateRange.from, 'MMM dd, yyyy')} - ${format(dateRange.to, 'MMM dd, yyyy')}`, { x: 0.5, y: 3.5, w: 9, h: 0.4, fontSize: 16, color: '666666', align: 'center' });

      const slide2 = pptx.addSlide();
      slide2.addText('Key Metrics Overview', { x: 0.5, y: 0.3, w: 9, h: 0.6, fontSize: 28, bold: true, color: '333333' });
      
      const metricsGrid: PptxGenJS.TableRow[] = [
        [{ text: 'Total Contacts', options: { bold: true } }, { text: metrics.totalContacts.toLocaleString() }],
        [{ text: 'Active Contacts', options: { bold: true } }, { text: metrics.activeContacts.toLocaleString() }],
        [{ text: 'Engagement Rate', options: { bold: true } }, { text: `${metrics.engagementRate.toFixed(1)}%` }],
        [{ text: 'Conversion Rate', options: { bold: true } }, { text: `${metrics.conversionRate.toFixed(1)}%` }],
        [{ text: 'Avg Response Time', options: { bold: true } }, { text: `${metrics.avgResponseTime}s` }],
        [{ text: 'Revenue', options: { bold: true } }, { text: `$${metrics.revenue.toLocaleString()}` }],
      ];
      
      slide2.addTable(metricsGrid, { x: 0.5, y: 1.2, w: 9, h: 3, fontSize: 14, color: '333333', border: { pt: 1, color: 'CCCCCC' } });

      const slide3 = pptx.addSlide();
      slide3.addText('Performance Metrics', { x: 0.5, y: 0.3, w: 9, h: 0.6, fontSize: 28, bold: true, color: '333333' });
      
      const perfGrid: PptxGenJS.TableRow[] = [
        [{ text: 'Messages Sent', options: { bold: true } }, { text: metrics.messagesSent.toLocaleString() }],
        [{ text: 'Messages Received', options: { bold: true } }, { text: metrics.messagesReceived.toLocaleString() }],
        [{ text: 'Open Rate', options: { bold: true } }, { text: `${metrics.openRate.toFixed(1)}%` }],
        [{ text: 'Click-Through Rate', options: { bold: true } }, { text: `${metrics.clickThroughRate.toFixed(1)}%` }],
        [{ text: 'Delivery Rate', options: { bold: true } }, { text: `${metrics.deliveryRate.toFixed(1)}%` }],
        [{ text: 'ROI', options: { bold: true } }, { text: `${metrics.roi.toFixed(0)}%` }],
      ];
      
      slide3.addTable(perfGrid, { x: 0.5, y: 1.2, w: 9, h: 3, fontSize: 14, color: '333333', border: { pt: 1, color: 'CCCCCC' } });

      if (aiSuggestions.length > 0) {
        const slide4 = pptx.addSlide();
        slide4.addText('AI Recommendations', { x: 0.5, y: 0.3, w: 9, h: 0.6, fontSize: 28, bold: true, color: '333333' });
        
        aiSuggestions.forEach((suggestion, idx) => {
          slide4.addText(`${idx + 1}. ${suggestion}`, { x: 0.5, y: 1.2 + (idx * 0.8), w: 9, h: 0.7, fontSize: 12, color: '444444', valign: 'top' });
        });
      }

      await pptx.writeFile({ fileName: `analytics-${currentChannel.id}-${format(new Date(), 'yyyy-MM-dd')}.pptx` });
    } finally {
      setIsExporting(false);
    }
  };

  const MetricCard = ({ 
    title, 
    value, 
    change, 
    icon: Icon, 
    color = 'text-primary',
    bgColor = 'bg-primary/10',
    suffix = '',
    prefix = ''
  }: {
    title: string;
    value: string | number;
    change?: number;
    icon: React.ElementType;
    color?: string;
    bgColor?: string;
    suffix?: string;
    prefix?: string;
  }) => (
    <Card data-testid={`metric-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold">{prefix}{typeof value === 'number' ? value.toLocaleString() : value}{suffix}</p>
            {change !== undefined && (
              <div className={cn(
                "flex items-center gap-1 text-xs font-medium",
                change > 0 ? "text-green-500" : change < 0 ? "text-red-500" : "text-muted-foreground"
              )}>
                {change > 0 ? <ArrowUp className="w-3 h-3" /> : change < 0 ? <ArrowDown className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                <span>{Math.abs(change).toFixed(1)}% vs last period</span>
              </div>
            )}
          </div>
          <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", bgColor)}>
            <Icon className={cn("w-6 h-6", color)} />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (!isBotsLoading && (!bots || bots.length === 0)) {
    return (
      <AppLayout>
        <div className="space-y-6 animate-fade-in">
          <div>
            <h1 className="text-2xl font-display font-bold">Analytics</h1>
            <p className="text-muted-foreground">Comprehensive insights across all your channels</p>
          </div>
          <Card>
            <CardContent className="py-8">
              <NoBotPrompt description="Create a bot first to view analytics and performance insights." />
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold">Analytics</h1>
            <p className="text-muted-foreground">Comprehensive insights across all your channels</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <Select value={datePreset} onValueChange={handlePresetChange}>
              <SelectTrigger className="w-[160px]" data-testid="select-date-preset">
                <SelectValue placeholder="Select period" />
              </SelectTrigger>
              <SelectContent>
                {datePresets.map(preset => (
                  <SelectItem key={preset.label} value={preset.label}>{preset.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
              <PopoverTrigger asChild>
                <Button variant="outline" className="gap-2" data-testid="button-date-picker">
                  <CalendarIcon className="w-4 h-4" />
                  <span className="hidden sm:inline">
                    {format(dateRange.from, 'MMM dd')} - {format(dateRange.to, 'MMM dd, yyyy')}
                  </span>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <Calendar
                  mode="range"
                  selected={{ from: dateRange.from, to: dateRange.to }}
                  onSelect={handleDateSelect}
                  numberOfMonths={2}
                />
              </PopoverContent>
            </Popover>

            <Separator orientation="vertical" className="h-8 hidden sm:block" />

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={exportToPDF}
                disabled={isExporting}
                className="gap-2"
                data-testid="button-export-pdf"
              >
                <FileText className="w-4 h-4" />
                <span className="hidden sm:inline">PDF</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={exportToExcel}
                disabled={isExporting}
                className="gap-2"
                data-testid="button-export-excel"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span className="hidden sm:inline">Excel</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={exportToPPTX}
                disabled={isExporting}
                className="gap-2"
                data-testid="button-export-pptx"
              >
                <Presentation className="w-4 h-4" />
                <span className="hidden sm:inline">PPTX</span>
              </Button>
            </div>
          </div>
        </div>

        <Tabs value={selectedChannel} onValueChange={setSelectedChannel} className="space-y-6">
          <ScrollArea className="w-full">
            <TabsList className="inline-flex h-auto p-1 bg-muted/50 gap-1">
              {channels.map(channel => (
                <TabsTrigger
                  key={channel.id}
                  value={channel.id}
                  className="gap-2 px-4 py-2 data-[state=active]:bg-background"
                  data-testid={`tab-${channel.id}`}
                >
                  <channel.icon className={cn("w-4 h-4", channel.color)} />
                  <span className="hidden sm:inline">{channel.name}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </ScrollArea>

          {channels.map(channel => (
            <TabsContent key={channel.id} value={channel.id} className="space-y-6 mt-0">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <MetricCard
                  title="Total Contacts"
                  value={metrics.totalContacts}
                  change={12.5}
                  icon={Users}
                  color="text-blue-500"
                  bgColor="bg-blue-500/10"
                />
                <MetricCard
                  title="Messages"
                  value={metrics.totalMessages}
                  change={8.3}
                  icon={MessageSquare}
                  color="text-green-500"
                  bgColor="bg-green-500/10"
                />
                <MetricCard
                  title="Engagement Rate"
                  value={metrics.engagementRate.toFixed(1)}
                  suffix="%"
                  change={-2.1}
                  icon={Target}
                  color="text-purple-500"
                  bgColor="bg-purple-500/10"
                />
                <MetricCard
                  title="Conversion Rate"
                  value={metrics.conversionRate.toFixed(1)}
                  suffix="%"
                  change={5.7}
                  icon={TrendingUp}
                  color="text-orange-500"
                  bgColor="bg-orange-500/10"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2">
                  <CardHeader>
                    <CardTitle className="text-lg">Message Trends</CardTitle>
                    <CardDescription>Daily message volume over selected period</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={trendData}>
                          <defs>
                            <linearGradient id="colorMessages" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                          <XAxis dataKey="date" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                          <YAxis className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: 'hsl(var(--card))',
                              border: '1px solid hsl(var(--border))',
                              borderRadius: '8px',
                            }}
                          />
                          <Area type="monotone" dataKey="messages" stroke="#3b82f6" fillOpacity={1} fill="url(#colorMessages)" strokeWidth={2} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Channel Distribution</CardTitle>
                    <CardDescription>Messages by channel</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={channelDistribution}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={90}
                            paddingAngle={2}
                            dataKey="value"
                          >
                            {channelDistribution.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={{
                              backgroundColor: 'hsl(var(--card))',
                              border: '1px solid hsl(var(--border))',
                              borderRadius: '8px',
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mt-4">
                      {channelDistribution.slice(0, 4).map((item, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-sm">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                          <span className="text-muted-foreground truncate">{item.name}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <MetricCard
                  title="Avg Response Time"
                  value={metrics.avgResponseTime}
                  suffix="s"
                  change={-15.2}
                  icon={Clock}
                  color="text-cyan-500"
                  bgColor="bg-cyan-500/10"
                />
                <MetricCard
                  title="Open Rate"
                  value={metrics.openRate.toFixed(1)}
                  suffix="%"
                  change={3.4}
                  icon={Eye}
                  color="text-indigo-500"
                  bgColor="bg-indigo-500/10"
                />
                <MetricCard
                  title="Click-Through Rate"
                  value={metrics.clickThroughRate.toFixed(1)}
                  suffix="%"
                  change={7.8}
                  icon={MousePointer}
                  color="text-pink-500"
                  bgColor="bg-pink-500/10"
                />
                <MetricCard
                  title="Delivery Rate"
                  value={metrics.deliveryRate.toFixed(1)}
                  suffix="%"
                  change={0.5}
                  icon={Send}
                  color="text-emerald-500"
                  bgColor="bg-emerald-500/10"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Hourly Activity</CardTitle>
                    <CardDescription>Message volume by hour of day</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[250px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={hourlyData}>
                          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                          <XAxis dataKey="hour" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} interval={3} />
                          <YAxis className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: 'hsl(var(--card))',
                              border: '1px solid hsl(var(--border))',
                              borderRadius: '8px',
                            }}
                          />
                          <Bar dataKey="messages" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Top Performing Flows</CardTitle>
                    <CardDescription>Automation flows by completion rate</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {topFlows.map((flow, idx) => (
                        <div key={idx} className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="font-medium">{flow.name}</span>
                            <span className="text-muted-foreground">{flow.completions.toLocaleString()} completions</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <Progress value={flow.rate} className="flex-1" />
                            <span className="text-sm font-medium w-12 text-right">{flow.rate}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <MetricCard
                  title="Broadcasts Sent"
                  value={metrics.broadcastsSent}
                  change={25.0}
                  icon={Send}
                  color="text-violet-500"
                  bgColor="bg-violet-500/10"
                />
                <MetricCard
                  title="Automation Triggers"
                  value={metrics.automationTriggers}
                  change={18.3}
                  icon={Zap}
                  color="text-amber-500"
                  bgColor="bg-amber-500/10"
                />
                <MetricCard
                  title="Revenue"
                  value={metrics.revenue}
                  prefix="$"
                  change={32.1}
                  icon={TrendingUp}
                  color="text-green-500"
                  bgColor="bg-green-500/10"
                />
                <MetricCard
                  title="ROI"
                  value={metrics.roi.toFixed(0)}
                  suffix="%"
                  change={15.6}
                  icon={Target}
                  color="text-blue-500"
                  bgColor="bg-blue-500/10"
                />
              </div>

              <Card className="border-primary/20 bg-primary/5">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                        <Sparkles className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">AI-Powered Suggestions</CardTitle>
                        <CardDescription>Get personalized recommendations to improve your metrics</CardDescription>
                      </div>
                    </div>
                    <Button
                      onClick={generateAISuggestions}
                      disabled={isLoadingAI}
                      className="gap-2"
                      data-testid="button-generate-ai-suggestions"
                    >
                      {isLoadingAI ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Analyzing...
                        </>
                      ) : (
                        <>
                          <RefreshCw className="w-4 h-4" />
                          Generate Suggestions
                        </>
                      )}
                    </Button>
                  </div>
                </CardHeader>
                {aiSuggestions.length > 0 && (
                  <CardContent>
                    <div className="space-y-3">
                      {aiSuggestions.map((suggestion, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-3 p-3 rounded-lg bg-background border"
                        >
                          <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                            <span className="text-xs font-bold text-primary">{idx + 1}</span>
                          </div>
                          <p className="text-sm leading-relaxed">{suggestion}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                )}
              </Card>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center">
                        <XCircle className="w-6 h-6 text-red-500" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Bounce Rate</p>
                        <p className="text-2xl font-bold">{metrics.bounceRate.toFixed(2)}%</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center">
                        <AlertCircle className="w-6 h-6 text-amber-500" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Unsubscribe Rate</p>
                        <p className="text-2xl font-bold">{metrics.unsubscribeRate.toFixed(2)}%</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                        <Bot className="w-6 h-6 text-blue-500" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Flows Completed</p>
                        <p className="text-2xl font-bold">{metrics.flowsCompleted.toLocaleString()}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </AppLayout>
  );
}
