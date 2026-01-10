import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { 
  MessageSquare, 
  Shield, 
  Clock, 
  Zap,
  Plus,
  X,
  Phone,
  CheckCircle2,
  AlertTriangle,
  Ban,
  HelpCircle,
  Bell,
  Moon,
  FileText,
  Send,
  Loader2
} from 'lucide-react';
import type { Bot, Flow } from '@shared/schema';

interface SMSConfigProps {
  bot: Bot;
  flows: Flow[];
  onSave: (data: Partial<Bot>) => void;
  isSaving: boolean;
}

interface AutoReply {
  id: string;
  keyword: string;
  response: string;
  enabled: boolean;
}

interface MessageTemplate {
  id: string;
  name: string;
  content: string;
  category: string;
}

const TIMEZONES = [
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Phoenix',
  'America/Anchorage',
  'Pacific/Honolulu',
  'Europe/London',
  'Europe/Paris',
  'Asia/Tokyo',
  'Asia/Shanghai',
  'Australia/Sydney',
];

export function SMSConfig({ bot, flows = [], onSave, isSaving }: SMSConfigProps) {
  const { toast } = useToast();

  // Connection settings
  const [twilioAccountSid, setTwilioAccountSid] = useState('');
  const [twilioAuthToken, setTwilioAuthToken] = useState('');
  const [twilioPhoneNumber, setTwilioPhoneNumber] = useState('');

  // Welcome settings
  const [welcomeFlowId, setWelcomeFlowId] = useState('');
  const [welcomeMessage, setWelcomeMessage] = useState('');

  // Compliance keywords
  const [optInKeywords, setOptInKeywords] = useState<string[]>(['START', 'SUBSCRIBE', 'YES']);
  const [optOutKeywords, setOptOutKeywords] = useState<string[]>(['STOP', 'UNSUBSCRIBE', 'CANCEL']);
  const [helpKeywords, setHelpKeywords] = useState<string[]>(['HELP', 'INFO']);

  // Compliance messages
  const [optInMessage, setOptInMessage] = useState('You are now subscribed! Reply STOP to unsubscribe.');
  const [optOutMessage, setOptOutMessage] = useState('You have been unsubscribed. Reply START to subscribe again.');
  const [helpMessage, setHelpMessage] = useState('Reply STOP to unsubscribe or START to subscribe.');
  const [complianceDisclaimer, setComplianceDisclaimer] = useState('');

  // Quiet hours
  const [quietHoursEnabled, setQuietHoursEnabled] = useState(false);
  const [quietHoursStart, setQuietHoursStart] = useState('21:00');
  const [quietHoursEnd, setQuietHoursEnd] = useState('09:00');
  const [quietHoursTimezone, setQuietHoursTimezone] = useState('America/New_York');

  // Auto replies
  const [autoReplies, setAutoReplies] = useState<AutoReply[]>([]);

  // Templates
  const [messageTemplates, setMessageTemplates] = useState<MessageTemplate[]>([]);

  // Rate limiting
  const [maxMessagesPerDay, setMaxMessagesPerDay] = useState(100);

  // UI state
  const [newKeyword, setNewKeyword] = useState('');
  const [activeKeywordType, setActiveKeywordType] = useState<'optIn' | 'optOut' | 'help' | null>(null);
  const [testMessage, setTestMessage] = useState('');
  const [simulatedResponse, setSimulatedResponse] = useState<string | null>(null);

  // Sync state with bot prop
  useEffect(() => {
    if (bot) {
      setTwilioAccountSid(bot.smsTwilioAccountSid || '');
      setTwilioAuthToken(''); // Never populate tokens for security
      setTwilioPhoneNumber(bot.smsTwilioPhoneNumber || '');
      setWelcomeFlowId(bot.smsWelcomeFlowId?.toString() || '');
      setWelcomeMessage(bot.smsWelcomeMessage || '');
      setOptInKeywords((bot.smsOptInKeywords as string[]) || ['START', 'SUBSCRIBE', 'YES']);
      setOptOutKeywords((bot.smsOptOutKeywords as string[]) || ['STOP', 'UNSUBSCRIBE', 'CANCEL']);
      setHelpKeywords((bot.smsHelpKeywords as string[]) || ['HELP', 'INFO']);
      setOptInMessage(bot.smsOptInMessage || 'You are now subscribed! Reply STOP to unsubscribe.');
      setOptOutMessage(bot.smsOptOutMessage || 'You have been unsubscribed. Reply START to subscribe again.');
      setHelpMessage(bot.smsHelpMessage || 'Reply STOP to unsubscribe or START to subscribe.');
      setComplianceDisclaimer(bot.smsComplianceDisclaimer || '');
      setQuietHoursEnabled(bot.smsQuietHoursEnabled ?? false);
      setQuietHoursStart(bot.smsQuietHoursStart || '21:00');
      setQuietHoursEnd(bot.smsQuietHoursEnd || '09:00');
      setQuietHoursTimezone(bot.smsQuietHoursTimezone || 'America/New_York');
      setAutoReplies((bot.smsAutoReplies as AutoReply[]) || []);
      setMessageTemplates((bot.smsMessageTemplates as MessageTemplate[]) || []);
      setMaxMessagesPerDay(bot.smsMaxMessagesPerDay || 100);
    }
  }, [bot]);

  const handleSaveAll = () => {
    const data: Partial<Bot> = {
      smsEnabled: true,
      smsTwilioAccountSid: twilioAccountSid || undefined,
      smsTwilioPhoneNumber: twilioPhoneNumber || undefined,
      smsWelcomeFlowId: welcomeFlowId ? parseInt(welcomeFlowId) : undefined,
      smsWelcomeMessage: welcomeMessage || undefined,
      smsOptInKeywords: optInKeywords,
      smsOptOutKeywords: optOutKeywords,
      smsHelpKeywords: helpKeywords,
      smsOptInMessage: optInMessage,
      smsOptOutMessage: optOutMessage,
      smsHelpMessage: helpMessage,
      smsComplianceDisclaimer: complianceDisclaimer || undefined,
      smsQuietHoursEnabled: quietHoursEnabled,
      smsQuietHoursStart: quietHoursStart,
      smsQuietHoursEnd: quietHoursEnd,
      smsQuietHoursTimezone: quietHoursTimezone,
      smsAutoReplies: autoReplies,
      smsMessageTemplates: messageTemplates,
      smsMaxMessagesPerDay: maxMessagesPerDay,
    };

    // Only include auth token if it was changed
    if (twilioAuthToken) {
      data.smsTwilioAuthToken = twilioAuthToken;
    }

    onSave(data);
  };

  const addKeyword = (type: 'optIn' | 'optOut' | 'help') => {
    if (!newKeyword.trim()) return;
    const keyword = newKeyword.trim().toUpperCase();
    
    switch (type) {
      case 'optIn':
        if (!optInKeywords.includes(keyword)) {
          setOptInKeywords([...optInKeywords, keyword]);
        }
        break;
      case 'optOut':
        if (!optOutKeywords.includes(keyword)) {
          setOptOutKeywords([...optOutKeywords, keyword]);
        }
        break;
      case 'help':
        if (!helpKeywords.includes(keyword)) {
          setHelpKeywords([...helpKeywords, keyword]);
        }
        break;
    }
    setNewKeyword('');
    setActiveKeywordType(null);
  };

  const removeKeyword = (type: 'optIn' | 'optOut' | 'help', keyword: string) => {
    switch (type) {
      case 'optIn':
        setOptInKeywords(optInKeywords.filter(k => k !== keyword));
        break;
      case 'optOut':
        setOptOutKeywords(optOutKeywords.filter(k => k !== keyword));
        break;
      case 'help':
        setHelpKeywords(helpKeywords.filter(k => k !== keyword));
        break;
    }
  };

  const addAutoReply = () => {
    const newReply: AutoReply = {
      id: Date.now().toString(),
      keyword: '',
      response: '',
      enabled: true,
    };
    setAutoReplies([...autoReplies, newReply]);
  };

  const updateAutoReply = (id: string, updates: Partial<AutoReply>) => {
    setAutoReplies(autoReplies.map(r => r.id === id ? { ...r, ...updates } : r));
  };

  const removeAutoReply = (id: string) => {
    setAutoReplies(autoReplies.filter(r => r.id !== id));
  };

  const simulateMessage = () => {
    if (!testMessage.trim()) return;
    
    const upperMessage = testMessage.trim().toUpperCase();
    
    if (optInKeywords.includes(upperMessage)) {
      setSimulatedResponse(optInMessage);
    } else if (optOutKeywords.includes(upperMessage)) {
      setSimulatedResponse(optOutMessage);
    } else if (helpKeywords.includes(upperMessage)) {
      setSimulatedResponse(helpMessage);
    } else {
      const matchedReply = autoReplies.find(r => 
        r.enabled && r.keyword.toUpperCase() === upperMessage
      );
      if (matchedReply) {
        setSimulatedResponse(matchedReply.response);
      } else {
        setSimulatedResponse(welcomeMessage || 'No matching auto-reply found. Message will be processed by flow.');
      }
    }
  };

  const isConnected = !!bot?.smsTwilioAccountSid && !!bot?.smsTwilioPhoneNumber;

  return (
    <div className="space-y-6">
      {/* Header with Connection Status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg">
            <MessageSquare className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold">SMS Configuration</h2>
            <p className="text-sm text-muted-foreground">Twilio-powered text messaging</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={isConnected ? 'default' : 'secondary'} className="gap-1">
            {isConnected ? <CheckCircle2 className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
            {isConnected ? 'Connected' : 'Not Connected'}
          </Badge>
          <Button onClick={handleSaveAll} disabled={isSaving} data-testid="button-save-sms">
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Save Changes
          </Button>
        </div>
      </div>

      {/* Main Layout: 2-column compliance dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Configuration */}
        <div className="lg:col-span-2 space-y-6">
          {/* Connection Card */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <Phone className="w-4 h-4" />
                Twilio Connection
              </CardTitle>
              <CardDescription>Connect your Twilio account to send and receive SMS</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="twilioSid">Account SID</Label>
                  <Input
                    id="twilioSid"
                    value={twilioAccountSid}
                    onChange={(e) => setTwilioAccountSid(e.target.value)}
                    placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                    data-testid="input-twilio-sid"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="twilioToken">Auth Token</Label>
                  <Input
                    id="twilioToken"
                    type="password"
                    value={twilioAuthToken}
                    onChange={(e) => setTwilioAuthToken(e.target.value)}
                    placeholder={bot?.smsTwilioAccountSid ? '••••••••' : 'Enter auth token'}
                    data-testid="input-twilio-token"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="twilioPhone">Phone Number</Label>
                <Input
                  id="twilioPhone"
                  value={twilioPhoneNumber}
                  onChange={(e) => setTwilioPhoneNumber(e.target.value)}
                  placeholder="+1234567890"
                  data-testid="input-twilio-phone"
                />
                <p className="text-xs text-muted-foreground">Your Twilio phone number in E.164 format</p>
              </div>
            </CardContent>
          </Card>

          {/* Compliance Keywords - Horizontal Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Opt-In Keywords */}
            <Card className="border-green-200 dark:border-green-900">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
                  <CheckCircle2 className="w-4 h-4" />
                  Opt-In Keywords
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap gap-1">
                  {optInKeywords.map((keyword) => (
                    <Badge key={keyword} variant="secondary" className="gap-1 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                      {keyword}
                      <button onClick={() => removeKeyword('optIn', keyword)} className="ml-1 hover:text-green-900">
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                {activeKeywordType === 'optIn' ? (
                  <div className="flex gap-2">
                    <Input
                      value={newKeyword}
                      onChange={(e) => setNewKeyword(e.target.value)}
                      placeholder="Keyword"
                      className="h-8 text-sm"
                      onKeyDown={(e) => e.key === 'Enter' && addKeyword('optIn')}
                      data-testid="input-opt-in-keyword"
                    />
                    <Button size="sm" onClick={() => addKeyword('optIn')} data-testid="button-add-opt-in">
                      Add
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full text-green-600"
                    onClick={() => setActiveKeywordType('optIn')}
                    data-testid="button-new-opt-in"
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Add Keyword
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Opt-Out Keywords */}
            <Card className="border-red-200 dark:border-red-900">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400">
                  <Ban className="w-4 h-4" />
                  Opt-Out Keywords
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap gap-1">
                  {optOutKeywords.map((keyword) => (
                    <Badge key={keyword} variant="secondary" className="gap-1 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">
                      {keyword}
                      <button onClick={() => removeKeyword('optOut', keyword)} className="ml-1 hover:text-red-900">
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                {activeKeywordType === 'optOut' ? (
                  <div className="flex gap-2">
                    <Input
                      value={newKeyword}
                      onChange={(e) => setNewKeyword(e.target.value)}
                      placeholder="Keyword"
                      className="h-8 text-sm"
                      onKeyDown={(e) => e.key === 'Enter' && addKeyword('optOut')}
                      data-testid="input-opt-out-keyword"
                    />
                    <Button size="sm" onClick={() => addKeyword('optOut')} data-testid="button-add-opt-out">
                      Add
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full text-red-600"
                    onClick={() => setActiveKeywordType('optOut')}
                    data-testid="button-new-opt-out"
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Add Keyword
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Help Keywords */}
            <Card className="border-blue-200 dark:border-blue-900">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400">
                  <HelpCircle className="w-4 h-4" />
                  Help Keywords
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap gap-1">
                  {helpKeywords.map((keyword) => (
                    <Badge key={keyword} variant="secondary" className="gap-1 bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                      {keyword}
                      <button onClick={() => removeKeyword('help', keyword)} className="ml-1 hover:text-blue-900">
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                {activeKeywordType === 'help' ? (
                  <div className="flex gap-2">
                    <Input
                      value={newKeyword}
                      onChange={(e) => setNewKeyword(e.target.value)}
                      placeholder="Keyword"
                      className="h-8 text-sm"
                      onKeyDown={(e) => e.key === 'Enter' && addKeyword('help')}
                      data-testid="input-help-keyword"
                    />
                    <Button size="sm" onClick={() => addKeyword('help')} data-testid="button-add-help">
                      Add
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full text-blue-600"
                    onClick={() => setActiveKeywordType('help')}
                    data-testid="button-new-help"
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Add Keyword
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Compliance Messages */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <Shield className="w-4 h-4" />
                Compliance Messages
              </CardTitle>
              <CardDescription>TCPA-compliant auto-responses for subscription management</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="optInMsg" className="flex items-center gap-2">
                  <CheckCircle2 className="w-3 h-3 text-green-500" />
                  Opt-In Confirmation
                </Label>
                <Textarea
                  id="optInMsg"
                  value={optInMessage}
                  onChange={(e) => setOptInMessage(e.target.value)}
                  placeholder="Message sent when user subscribes..."
                  rows={2}
                  data-testid="textarea-opt-in-message"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="optOutMsg" className="flex items-center gap-2">
                  <Ban className="w-3 h-3 text-red-500" />
                  Opt-Out Confirmation
                </Label>
                <Textarea
                  id="optOutMsg"
                  value={optOutMessage}
                  onChange={(e) => setOptOutMessage(e.target.value)}
                  placeholder="Message sent when user unsubscribes..."
                  rows={2}
                  data-testid="textarea-opt-out-message"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="helpMsg" className="flex items-center gap-2">
                  <HelpCircle className="w-3 h-3 text-blue-500" />
                  Help Response
                </Label>
                <Textarea
                  id="helpMsg"
                  value={helpMessage}
                  onChange={(e) => setHelpMessage(e.target.value)}
                  placeholder="Message sent when user requests help..."
                  rows={2}
                  data-testid="textarea-help-message"
                />
              </div>
            </CardContent>
          </Card>

          {/* Quiet Hours & Rate Limiting */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <Moon className="w-4 h-4" />
                Quiet Hours & Limits
              </CardTitle>
              <CardDescription>Respect user time and prevent message flooding</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">Enable Quiet Hours</p>
                    <p className="text-sm text-muted-foreground">Don't send messages during specified hours</p>
                  </div>
                </div>
                <Switch
                  checked={quietHoursEnabled}
                  onCheckedChange={setQuietHoursEnabled}
                  data-testid="switch-quiet-hours"
                />
              </div>

              {quietHoursEnabled && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pl-4 border-l-2 border-muted">
                  <div className="space-y-2">
                    <Label>Start Time</Label>
                    <Input
                      type="time"
                      value={quietHoursStart}
                      onChange={(e) => setQuietHoursStart(e.target.value)}
                      data-testid="input-quiet-start"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>End Time</Label>
                    <Input
                      type="time"
                      value={quietHoursEnd}
                      onChange={(e) => setQuietHoursEnd(e.target.value)}
                      data-testid="input-quiet-end"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Timezone</Label>
                    <Select value={quietHoursTimezone} onValueChange={setQuietHoursTimezone}>
                      <SelectTrigger data-testid="select-timezone">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TIMEZONES.map((tz) => (
                          <SelectItem key={tz} value={tz}>{tz}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  <Bell className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">Daily Message Limit</p>
                    <p className="text-sm text-muted-foreground">Maximum messages per contact per day</p>
                  </div>
                </div>
                <Input
                  type="number"
                  value={maxMessagesPerDay}
                  onChange={(e) => setMaxMessagesPerDay(parseInt(e.target.value) || 100)}
                  className="w-24 text-center"
                  min={1}
                  max={1000}
                  data-testid="input-max-messages"
                />
              </div>
            </CardContent>
          </Card>

          {/* Auto Replies */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <Zap className="w-4 h-4" />
                Keyword Auto-Replies
              </CardTitle>
              <CardDescription>Instant responses for common questions</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {autoReplies.map((reply) => (
                <div key={reply.id} className="flex items-start gap-3 p-4 rounded-lg border bg-card">
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Trigger Keyword</Label>
                      <Input
                        value={reply.keyword}
                        onChange={(e) => updateAutoReply(reply.id, { keyword: e.target.value })}
                        placeholder="e.g., HOURS, PRICE"
                        data-testid={`input-auto-reply-keyword-${reply.id}`}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Response</Label>
                      <Input
                        value={reply.response}
                        onChange={(e) => updateAutoReply(reply.id, { response: e.target.value })}
                        placeholder="Auto-reply message..."
                        data-testid={`input-auto-reply-response-${reply.id}`}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={reply.enabled}
                      onCheckedChange={(checked) => updateAutoReply(reply.id, { enabled: checked })}
                      data-testid={`switch-auto-reply-${reply.id}`}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeAutoReply(reply.id)}
                      data-testid={`button-remove-auto-reply-${reply.id}`}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
              <Button
                variant="outline"
                onClick={addAutoReply}
                className="w-full"
                data-testid="button-add-auto-reply"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Auto-Reply
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Message Simulator */}
        <div className="space-y-6">
          <Card className="sticky top-4">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <Send className="w-4 h-4" />
                Message Simulator
              </CardTitle>
              <CardDescription>Test how your bot responds to messages</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Phone mockup */}
              <div className="mx-auto w-full max-w-[280px]">
                <div className="bg-slate-900 rounded-[2rem] p-3 shadow-2xl">
                  <div className="bg-slate-800 rounded-[1.5rem] overflow-hidden">
                    {/* Status bar */}
                    <div className="bg-slate-800 px-4 py-2 flex items-center justify-between text-white text-xs">
                      <span>9:41</span>
                      <div className="flex items-center gap-1">
                        <div className="w-4 h-2 border border-white rounded-sm">
                          <div className="w-3 h-1 bg-white m-px" />
                        </div>
                      </div>
                    </div>
                    
                    {/* Chat header */}
                    <div className="bg-slate-700 px-4 py-3 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
                        <MessageSquare className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <p className="text-white text-sm font-medium">{twilioPhoneNumber || 'Your Bot'}</p>
                        <p className="text-slate-400 text-xs">SMS</p>
                      </div>
                    </div>

                    {/* Messages area */}
                    <div className="bg-slate-100 dark:bg-slate-900 h-64 p-4 space-y-3">
                      {testMessage && (
                        <div className="flex justify-end">
                          <div className="bg-blue-500 text-white px-3 py-2 rounded-2xl rounded-br-sm max-w-[80%] text-sm">
                            {testMessage}
                          </div>
                        </div>
                      )}
                      {simulatedResponse && (
                        <div className="flex justify-start">
                          <div className="bg-white dark:bg-slate-800 px-3 py-2 rounded-2xl rounded-bl-sm max-w-[80%] text-sm shadow-sm">
                            {simulatedResponse}
                          </div>
                        </div>
                      )}
                      {!testMessage && !simulatedResponse && (
                        <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                          Try sending a test message
                        </div>
                      )}
                    </div>

                    {/* Input area */}
                    <div className="bg-slate-200 dark:bg-slate-800 px-3 py-2 flex items-center gap-2">
                      <Input
                        value={testMessage}
                        onChange={(e) => {
                          setTestMessage(e.target.value);
                          setSimulatedResponse(null);
                        }}
                        placeholder="Type a message..."
                        className="flex-1 h-8 text-sm bg-white dark:bg-slate-700 border-0"
                        onKeyDown={(e) => e.key === 'Enter' && simulateMessage()}
                        data-testid="input-test-message"
                      />
                      <Button
                        size="icon"
                        className="h-8 w-8 rounded-full bg-green-500 hover:bg-green-600"
                        onClick={simulateMessage}
                        data-testid="button-send-test"
                      >
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick test buttons */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">Quick Tests</p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => { setTestMessage('START'); setSimulatedResponse(null); }}
                    data-testid="button-test-start"
                  >
                    START
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => { setTestMessage('STOP'); setSimulatedResponse(null); }}
                    data-testid="button-test-stop"
                  >
                    STOP
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => { setTestMessage('HELP'); setSimulatedResponse(null); }}
                    data-testid="button-test-help"
                  >
                    HELP
                  </Button>
                </div>
              </div>

              {/* Compliance status */}
              <div className="p-4 rounded-lg bg-muted/50 space-y-2">
                <p className="text-xs font-medium">Compliance Checklist</p>
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    {optInKeywords.length > 0 ? (
                      <CheckCircle2 className="w-3 h-3 text-green-500" />
                    ) : (
                      <AlertTriangle className="w-3 h-3 text-amber-500" />
                    )}
                    <span>Opt-in keywords configured</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {optOutKeywords.length > 0 ? (
                      <CheckCircle2 className="w-3 h-3 text-green-500" />
                    ) : (
                      <AlertTriangle className="w-3 h-3 text-amber-500" />
                    )}
                    <span>Opt-out keywords configured</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {optOutMessage.toLowerCase().includes('stop') ? (
                      <CheckCircle2 className="w-3 h-3 text-green-500" />
                    ) : (
                      <AlertTriangle className="w-3 h-3 text-amber-500" />
                    )}
                    <span>STOP instruction in messages</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
