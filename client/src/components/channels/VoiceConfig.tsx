import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import {
  Phone, Key, Save, Loader2, Eye, EyeOff,
  Settings2, GitBranch, Volume2, PhoneCall,
  PhoneForwarded, PhoneOff, Clock, Users,
  Headphones, Mic, Globe, Shield, ExternalLink,
  CheckCircle2, AlertTriangle, Copy, MessageSquare,
  Zap, BotMessageSquare, Star, ArrowRight
} from 'lucide-react';
import { useLocation } from 'wouter';
import { SiTwilio, SiVonage, SiAsterisk, SiCisco } from 'react-icons/si';

interface VoiceConfigProps {
  bot: any;
  flows: any[];
  onSave: (data: any) => void;
  isSaving: boolean;
}

interface IVRMenuOption {
  id: string;
  digit: string;
  label: string;
  action: string;
  flowId: string;
}

const ivrPlatforms = [
  { id: 'xclusivedesk', name: 'XclusiveDesk', icon: null, color: '#6366f1', description: 'Cloud IVR & call center solutions with smart routing', featured: true },
  { id: 'twilio', name: 'Twilio', icon: SiTwilio, color: '#F22F46', description: 'Programmable voice with global reach', featured: false },
  { id: 'vonage', name: 'Vonage', icon: SiVonage, color: '#7B2481', description: 'Communication APIs for voice', featured: false },
  { id: 'asterisk', name: 'Asterisk', icon: SiAsterisk, color: '#F47920', description: 'Open-source telephony platform', featured: false },
  { id: 'cisco', name: 'Cisco', icon: SiCisco, color: '#049FD9', description: 'Enterprise contact center', featured: false },
];

export function VoiceConfig({ bot, flows = [], onSave, isSaving }: VoiceConfigProps) {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const [selectedPlatform, setSelectedPlatform] = useState(bot?.voicePlatform || 'xclusivedesk');
  const [activeTab, setActiveTab] = useState('platform');

  const [cbPhoneNumber, setCbPhoneNumber] = useState(bot?.cbVoicePhoneNumber || '');
  const [cbApiKey, setCbApiKey] = useState('');
  const [showCbApiKey, setShowCbApiKey] = useState(false);
  const [cbAiAssistEnabled, setCbAiAssistEnabled] = useState(bot?.cbAiAssistEnabled ?? true);
  const [cbSentimentAnalysis, setCbSentimentAnalysis] = useState(bot?.cbSentimentAnalysis ?? false);
  const [cbSmartRouting, setCbSmartRouting] = useState(bot?.cbSmartRouting ?? true);
  const [cbQueueMusic, setCbQueueMusic] = useState(bot?.cbQueueMusic || 'default');

  const [twilioAccountSid, setTwilioAccountSid] = useState('');
  const [twilioAuthToken, setTwilioAuthToken] = useState('');
  const [twilioPhoneNumber, setTwilioPhoneNumber] = useState(bot?.voicePhoneNumber || '');
  const [showAuthToken, setShowAuthToken] = useState(false);

  const [vonageApiKey, setVonageApiKey] = useState('');
  const [vonageApiSecret, setVonageApiSecret] = useState('');
  const [vonageAppId, setVonageAppId] = useState('');
  const [showVonageSecret, setShowVonageSecret] = useState(false);

  const [asteriskHost, setAsteriskHost] = useState('');
  const [asteriskPort, setAsteriskPort] = useState('5060');
  const [asteriskUsername, setAsteriskUsername] = useState('');
  const [asteriskPassword, setAsteriskPassword] = useState('');
  const [showAsteriskPass, setShowAsteriskPass] = useState(false);

  const [ciscoHost, setCiscoHost] = useState('');
  const [ciscoUsername, setCiscoUsername] = useState('');
  const [ciscoPassword, setCiscoPassword] = useState('');
  const [showCiscoPass, setShowCiscoPass] = useState(false);

  const [welcomeMessage, setWelcomeMessage] = useState(bot?.voiceWelcomeMessage || 'Thank you for calling. Please listen to the following options.');
  const [voiceType, setVoiceType] = useState(bot?.voiceType || 'alice');
  const [language, setLanguage] = useState(bot?.voiceLanguage || 'en-US');
  const [welcomeFlowId, setWelcomeFlowId] = useState(bot?.voiceWelcomeFlowId || '');
  const [recordCalls, setRecordCalls] = useState(bot?.voiceRecordCalls ?? false);
  const [transcribeEnabled, setTranscribeEnabled] = useState(bot?.voiceTranscribeEnabled ?? false);
  const [maxCallDuration, setMaxCallDuration] = useState(bot?.voiceMaxCallDuration || '3600');
  const [fallbackNumber, setFallbackNumber] = useState(bot?.voiceFallbackNumber || '');

  const [menuOptions, setMenuOptions] = useState<IVRMenuOption[]>(
    (bot?.voiceMenuOptions as IVRMenuOption[]) || [
      { id: '1', digit: '1', label: 'Sales', action: 'transfer', flowId: '' },
      { id: '2', digit: '2', label: 'Support', action: 'transfer', flowId: '' },
      { id: '3', digit: '0', label: 'Operator', action: 'transfer', flowId: '' },
    ]
  );

  useEffect(() => {
    if (bot) {
      setSelectedPlatform(bot.voicePlatform || 'xclusivedesk');
      setCbPhoneNumber(bot.cbVoicePhoneNumber || '');
      setCbApiKey('');
      setCbAiAssistEnabled(bot.cbAiAssistEnabled ?? true);
      setCbSentimentAnalysis(bot.cbSentimentAnalysis ?? false);
      setCbSmartRouting(bot.cbSmartRouting ?? true);
      setCbQueueMusic(bot.cbQueueMusic || 'default');
      setTwilioPhoneNumber(bot.voicePhoneNumber || '');
      setTwilioAccountSid('');
      setTwilioAuthToken('');
      setVonageApiKey('');
      setVonageApiSecret('');
      setVonageAppId(bot.vonageAppId || '');
      setAsteriskHost(bot.asteriskHost || '');
      setAsteriskPort(bot.asteriskPort || '5060');
      setAsteriskUsername(bot.asteriskUsername || '');
      setAsteriskPassword('');
      setCiscoHost(bot.ciscoHost || '');
      setCiscoUsername(bot.ciscoUsername || '');
      setCiscoPassword('');
      setWelcomeMessage(bot.voiceWelcomeMessage || 'Thank you for calling. Please listen to the following options.');
      setVoiceType(bot.voiceType || 'alice');
      setLanguage(bot.voiceLanguage || 'en-US');
      setWelcomeFlowId(bot.voiceWelcomeFlowId?.toString() || '');
      setRecordCalls(bot.voiceRecordCalls ?? false);
      setTranscribeEnabled(bot.voiceTranscribeEnabled ?? false);
      setMaxCallDuration(bot.voiceMaxCallDuration?.toString() || '3600');
      setFallbackNumber(bot.voiceFallbackNumber || '');
      setMenuOptions((bot.voiceMenuOptions as IVRMenuOption[]) || [
        { id: '1', digit: '1', label: 'Sales', action: 'transfer', flowId: '' },
        { id: '2', digit: '2', label: 'Support', action: 'transfer', flowId: '' },
        { id: '3', digit: '0', label: 'Operator', action: 'transfer', flowId: '' },
      ]);
    }
  }, [bot]);

  const addMenuOption = () => {
    const nextDigit = (menuOptions.length + 1).toString();
    setMenuOptions([...menuOptions, {
      id: Date.now().toString(),
      digit: nextDigit,
      label: '',
      action: 'transfer',
      flowId: '',
    }]);
  };

  const updateMenuOption = (id: string, updates: Partial<IVRMenuOption>) => {
    setMenuOptions(menuOptions.map(o => o.id === id ? { ...o, ...updates } : o));
  };

  const removeMenuOption = (id: string) => {
    setMenuOptions(menuOptions.filter(o => o.id !== id));
  };

  const handleSaveAll = () => {
    const data: any = {
      voiceEnabled: true,
      voicePlatform: selectedPlatform,
      voiceWelcomeMessage: welcomeMessage,
      voiceType,
      voiceLanguage: language,
      voiceWelcomeFlowId: welcomeFlowId || undefined,
      voiceRecordCalls: recordCalls,
      voiceTranscribeEnabled: transcribeEnabled,
      voiceMaxCallDuration: parseInt(maxCallDuration),
      voiceFallbackNumber: fallbackNumber,
      voiceMenuOptions: menuOptions,
    };

    if (selectedPlatform === 'xclusivedesk') {
      data.cbVoicePhoneNumber = cbPhoneNumber;
      if (cbApiKey) data.cbApiKey = cbApiKey;
      data.cbAiAssistEnabled = cbAiAssistEnabled;
      data.cbSentimentAnalysis = cbSentimentAnalysis;
      data.cbSmartRouting = cbSmartRouting;
      data.cbQueueMusic = cbQueueMusic;
    } else if (selectedPlatform === 'twilio') {
      data.voicePhoneNumber = twilioPhoneNumber;
      if (twilioAccountSid) data.twilioAccountSid = twilioAccountSid;
      if (twilioAuthToken) data.twilioAuthToken = twilioAuthToken;
    } else if (selectedPlatform === 'vonage') {
      if (vonageApiKey) data.vonageApiKey = vonageApiKey;
      if (vonageApiSecret) data.vonageApiSecret = vonageApiSecret;
      if (vonageAppId) data.vonageAppId = vonageAppId;
    } else if (selectedPlatform === 'asterisk') {
      if (asteriskHost) data.asteriskHost = asteriskHost;
      if (asteriskPort) data.asteriskPort = asteriskPort;
      if (asteriskUsername) data.asteriskUsername = asteriskUsername;
      if (asteriskPassword) data.asteriskPassword = asteriskPassword;
    } else if (selectedPlatform === 'cisco') {
      if (ciscoHost) data.ciscoHost = ciscoHost;
      if (ciscoUsername) data.ciscoUsername = ciscoUsername;
      if (ciscoPassword) data.ciscoPassword = ciscoPassword;
    }

    onSave(data);
  };

  const copyWebhookUrl = () => {
    navigator.clipboard.writeText(`${window.location.origin}/api/webhooks/voice`);
    toast({ title: 'Copied', description: 'Webhook URL copied to clipboard.' });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 p-4 rounded-lg bg-gradient-to-r from-violet-500/10 via-purple-500/10 to-violet-500/10 border border-violet-200 dark:border-violet-800">
        <div className="p-3 rounded-full bg-violet-500 text-white">
          <Phone className="w-8 h-8" />
        </div>
        <div className="flex-1">
          <h2 className="text-xl font-bold flex items-center gap-2">
            Voice / IVR
            {bot?.voiceEnabled && (
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400">
                Connected
              </Badge>
            )}
          </h2>
          <p className="text-sm text-muted-foreground">
            Interactive Voice Response system for automated phone support
          </p>
        </div>
        <Button onClick={handleSaveAll} disabled={isSaving} data-testid="button-save-voice">
          {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          Save Changes
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-zinc-900 dark:bg-zinc-950 border border-zinc-700 p-1 h-auto flex-wrap">
          <TabsTrigger
            value="platform"
            className="data-[state=active]:bg-violet-500 data-[state=active]:text-white text-zinc-400 gap-2"
            data-testid="tab-voice-platform"
          >
            <Globe className="w-4 h-4" />
            Platform
          </TabsTrigger>
          <TabsTrigger
            value="credentials"
            className="data-[state=active]:bg-violet-500 data-[state=active]:text-white text-zinc-400 gap-2"
            data-testid="tab-voice-credentials"
          >
            <Key className="w-4 h-4" />
            Credentials
          </TabsTrigger>
          <TabsTrigger
            value="ivr-menu"
            className="data-[state=active]:bg-violet-500 data-[state=active]:text-white text-zinc-400 gap-2"
            data-testid="tab-voice-ivr"
          >
            <GitBranch className="w-4 h-4" />
            IVR Menu
          </TabsTrigger>
          <TabsTrigger
            value="settings"
            className="data-[state=active]:bg-violet-500 data-[state=active]:text-white text-zinc-400 gap-2"
            data-testid="tab-voice-settings"
          >
            <Settings2 className="w-4 h-4" />
            Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="platform" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-violet-500" />
                Select IVR Platform
              </CardTitle>
              <CardDescription>Choose your preferred voice telephony provider</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* XclusiveDesk Featured Platform */}
              <button
                onClick={() => setSelectedPlatform('xclusivedesk')}
                className={`w-full text-left rounded-lg border-2 transition-all ${
                  selectedPlatform === 'xclusivedesk'
                    ? 'border-violet-500 bg-gradient-to-r from-violet-500/10 via-indigo-500/10 to-purple-500/10'
                    : 'border-border hover-elevate'
                }`}
                data-testid="platform-xclusivedesk"
              >
                <div className="p-5">
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shrink-0">
                      <Phone className="w-7 h-7 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-bold text-lg">XclusiveDesk</h4>
                        <Badge variant="default" className="bg-violet-500 text-white text-xs">Recommended</Badge>
                        {selectedPlatform === 'xclusivedesk' && (
                          <CheckCircle2 className="w-5 h-5 text-violet-500" />
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        Cloud IVR & Call Center solution with click-to-call, smart routing, toll-free numbers, and call recording
                      </p>
                      <div className="flex items-center gap-4 mt-3 flex-wrap">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <PhoneCall className="w-3.5 h-3.5 text-violet-500" />
                          <span>Click to Call</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <GitBranch className="w-3.5 h-3.5 text-violet-500" />
                          <span>Multi-level IVR</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Mic className="w-3.5 h-3.5 text-violet-500" />
                          <span>Call Recording</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Shield className="w-3.5 h-3.5 text-violet-500" />
                          <span>API & Webhook</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </button>

              {selectedPlatform === 'xclusivedesk' && (
                <a
                  href="https://www.xclusivedesk.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full"
                >
                  <Button
                    className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 text-white border-violet-700"
                    data-testid="button-open-xclusivedesk"
                  >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Visit XclusiveDesk
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </a>
              )}

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">or connect a third-party provider</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {ivrPlatforms.filter(p => !p.featured).map((platform) => {
                  const Icon = platform.icon;
                  const isSelected = selectedPlatform === platform.id;
                  return (
                    <button
                      key={platform.id}
                      onClick={() => setSelectedPlatform(platform.id)}
                      className={`flex items-center gap-4 p-4 rounded-lg border-2 text-left transition-all ${
                        isSelected
                          ? 'border-violet-500 bg-violet-500/5'
                          : 'border-border hover-elevate'
                      }`}
                      data-testid={`platform-${platform.id}`}
                    >
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: `${platform.color}15` }}
                      >
                        {Icon && <Icon className="w-6 h-6" style={{ color: platform.color }} />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold">{platform.name}</h4>
                          {isSelected && (
                            <CheckCircle2 className="w-4 h-4 text-violet-500" />
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{platform.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="credentials" className="mt-4 space-y-4">
          {selectedPlatform === 'xclusivedesk' && (
            <Card className="bg-gradient-to-br from-violet-950 via-indigo-950 to-purple-950 border-violet-700 text-white">
              <CardHeader className="border-b border-violet-700/50 pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                    <Phone className="w-5 h-5 text-white" />
                  </div>
                  <span className="font-semibold text-lg">XclusiveDesk Voice Configuration</span>
                </div>
              </CardHeader>
              <CardContent className="pt-4 space-y-5">
                <div className="p-3 rounded-lg bg-violet-500/10 border border-violet-500/30">
                  <div className="flex items-start gap-2">
                    <Zap className="w-4 h-4 text-violet-400 mt-0.5 shrink-0" />
                    <div className="text-sm">
                      <p className="font-medium text-violet-300">XclusiveDesk Cloud IVR</p>
                      <p className="text-violet-400/80">
                        Connect your XclusiveDesk account for cloud IVR, click-to-call, toll-free numbers, and call center solutions with 24/7 support.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-violet-300">Phone Number</Label>
                  <Input
                    value={cbPhoneNumber}
                    onChange={(e) => setCbPhoneNumber(e.target.value)}
                    placeholder="+1234567890"
                    className="bg-violet-900/50 border-violet-600 text-white font-mono"
                    data-testid="input-cb-phone"
                  />
                  <p className="text-xs text-violet-400/70">Your XclusiveDesk assigned phone number</p>
                </div>

                <div className="space-y-2">
                  <Label className="text-violet-300">API Key (Optional)</Label>
                  <div className="relative">
                    <Input
                      type={showCbApiKey ? 'text' : 'password'}
                      value={cbApiKey}
                      onChange={(e) => setCbApiKey(e.target.value)}
                      placeholder="cbx_voice_xxxxxxxxxxxxxxxx"
                      className="bg-violet-900/50 border-violet-600 text-white font-mono pr-10"
                      data-testid="input-cb-api-key"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-violet-400 hover:text-white"
                      onClick={() => setShowCbApiKey(!showCbApiKey)}
                      data-testid="button-toggle-cb-key"
                    >
                      {showCbApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  </div>
                  <p className="text-xs text-violet-400/70">Only needed for advanced API access. Standard features work without it.</p>
                </div>

                <div className="border-t border-violet-700/50 pt-4 space-y-4">
                  <h4 className="text-sm font-semibold text-violet-300">AI Features</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 rounded-lg bg-violet-900/30">
                      <div className="flex items-center gap-3">
                        <div className="p-1.5 rounded-md bg-violet-500/20">
                          <BotMessageSquare className="w-4 h-4 text-violet-400" />
                        </div>
                        <div>
                          <h5 className="text-sm font-medium text-white">AI Call Assistant</h5>
                          <p className="text-xs text-violet-400/70">AI handles common questions before routing to agents</p>
                        </div>
                      </div>
                      <Switch
                        checked={cbAiAssistEnabled}
                        onCheckedChange={setCbAiAssistEnabled}
                        data-testid="switch-cb-ai-assist"
                      />
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-lg bg-violet-900/30">
                      <div className="flex items-center gap-3">
                        <div className="p-1.5 rounded-md bg-violet-500/20">
                          <Headphones className="w-4 h-4 text-violet-400" />
                        </div>
                        <div>
                          <h5 className="text-sm font-medium text-white">Sentiment Analysis</h5>
                          <p className="text-xs text-violet-400/70">Detect caller emotion and urgency in real-time</p>
                        </div>
                      </div>
                      <Switch
                        checked={cbSentimentAnalysis}
                        onCheckedChange={setCbSentimentAnalysis}
                        data-testid="switch-cb-sentiment"
                      />
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-lg bg-violet-900/30">
                      <div className="flex items-center gap-3">
                        <div className="p-1.5 rounded-md bg-violet-500/20">
                          <Users className="w-4 h-4 text-violet-400" />
                        </div>
                        <div>
                          <h5 className="text-sm font-medium text-white">Smart Routing</h5>
                          <p className="text-xs text-violet-400/70">Route calls to the best available agent based on skills and load</p>
                        </div>
                      </div>
                      <Switch
                        checked={cbSmartRouting}
                        onCheckedChange={setCbSmartRouting}
                        data-testid="switch-cb-routing"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-violet-300">Queue Hold Music</Label>
                  <Select value={cbQueueMusic} onValueChange={setCbQueueMusic}>
                    <SelectTrigger className="bg-violet-900/50 border-violet-600 text-white" data-testid="select-cb-queue-music">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="default">Default (Jazz)</SelectItem>
                      <SelectItem value="classical">Classical</SelectItem>
                      <SelectItem value="ambient">Ambient</SelectItem>
                      <SelectItem value="upbeat">Upbeat</SelectItem>
                      <SelectItem value="silent">Silent (No Music)</SelectItem>
                      <SelectItem value="custom">Custom Upload</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="border-t border-violet-700/50 pt-4">
                  <Label className="text-violet-300 mb-2 block">Webhook URL</Label>
                  <div className="flex gap-2">
                    <code className="flex-1 text-xs bg-violet-900/50 px-3 py-2 rounded border border-violet-700 text-green-400 flex items-center">
                      {window.location.origin}/api/webhooks/voice
                    </code>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={copyWebhookUrl}
                      className="border-violet-600 text-violet-400 hover:text-white"
                      data-testid="button-copy-cb-webhook"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-violet-400/70 mt-1">Incoming voice calls are automatically routed through this endpoint</p>
                </div>
              </CardContent>
            </Card>
          )}

          {selectedPlatform === 'twilio' && (
            <Card className="bg-zinc-900 dark:bg-zinc-950 border-zinc-700 text-white">
              <CardHeader className="border-b border-zinc-700 pb-3">
                <div className="flex items-center gap-3">
                  <SiTwilio className="w-6 h-6" style={{ color: '#F22F46' }} />
                  <span className="font-semibold">Twilio Configuration</span>
                </div>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                <div className="space-y-2">
                  <Label className="text-zinc-400">Account SID</Label>
                  <Input
                    value={twilioAccountSid}
                    onChange={(e) => setTwilioAccountSid(e.target.value)}
                    placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                    className="bg-zinc-800 border-zinc-600 text-white font-mono"
                    data-testid="input-twilio-account-sid"
                  />
                  <p className="text-xs text-zinc-500">
                    Found in your{' '}
                    <a href="https://console.twilio.com" target="_blank" rel="noopener noreferrer" className="text-violet-400 hover:underline">
                      Twilio Console <ExternalLink className="w-3 h-3 inline" />
                    </a>
                  </p>
                </div>

                <div className="space-y-2">
                  <Label className="text-zinc-400">Auth Token</Label>
                  <div className="relative">
                    <Input
                      type={showAuthToken ? 'text' : 'password'}
                      value={twilioAuthToken}
                      onChange={(e) => setTwilioAuthToken(e.target.value)}
                      placeholder="Your Twilio Auth Token"
                      className="bg-zinc-800 border-zinc-600 text-white font-mono pr-10"
                      data-testid="input-twilio-auth-token"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-zinc-400 hover:text-white"
                      onClick={() => setShowAuthToken(!showAuthToken)}
                      data-testid="button-toggle-twilio-token"
                    >
                      {showAuthToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-zinc-400">Twilio Phone Number</Label>
                  <Input
                    value={twilioPhoneNumber}
                    onChange={(e) => setTwilioPhoneNumber(e.target.value)}
                    placeholder="+1234567890"
                    className="bg-zinc-800 border-zinc-600 text-white font-mono"
                    data-testid="input-twilio-phone"
                  />
                  <p className="text-xs text-zinc-500">Your Twilio phone number with country code</p>
                </div>

                <div className="border-t border-zinc-700 pt-4">
                  <Label className="text-zinc-400 mb-2 block">Webhook URL</Label>
                  <div className="flex gap-2">
                    <code className="flex-1 text-xs bg-zinc-800 px-3 py-2 rounded border border-zinc-700 text-green-400 flex items-center">
                      {window.location.origin}/api/webhooks/voice
                    </code>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={copyWebhookUrl}
                      className="border-zinc-600 text-zinc-400 hover:text-white"
                      data-testid="button-copy-voice-webhook"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-zinc-500 mt-1">Set this as the Voice URL in your Twilio phone number configuration</p>
                </div>
              </CardContent>
            </Card>
          )}

          {selectedPlatform === 'vonage' && (
            <Card className="bg-zinc-900 dark:bg-zinc-950 border-zinc-700 text-white">
              <CardHeader className="border-b border-zinc-700 pb-3">
                <div className="flex items-center gap-3">
                  <SiVonage className="w-6 h-6" style={{ color: '#7B2481' }} />
                  <span className="font-semibold">Vonage Configuration</span>
                </div>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                <div className="space-y-2">
                  <Label className="text-zinc-400">API Key</Label>
                  <Input
                    value={vonageApiKey}
                    onChange={(e) => setVonageApiKey(e.target.value)}
                    placeholder="Your Vonage API Key"
                    className="bg-zinc-800 border-zinc-600 text-white font-mono"
                    data-testid="input-vonage-api-key"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-400">API Secret</Label>
                  <div className="relative">
                    <Input
                      type={showVonageSecret ? 'text' : 'password'}
                      value={vonageApiSecret}
                      onChange={(e) => setVonageApiSecret(e.target.value)}
                      placeholder="Your Vonage API Secret"
                      className="bg-zinc-800 border-zinc-600 text-white font-mono pr-10"
                      data-testid="input-vonage-api-secret"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-zinc-400 hover:text-white"
                      onClick={() => setShowVonageSecret(!showVonageSecret)}
                      data-testid="button-toggle-vonage-secret"
                    >
                      {showVonageSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-400">Application ID</Label>
                  <Input
                    value={vonageAppId}
                    onChange={(e) => setVonageAppId(e.target.value)}
                    placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                    className="bg-zinc-800 border-zinc-600 text-white font-mono"
                    data-testid="input-vonage-app-id"
                  />
                  <p className="text-xs text-zinc-500">
                    Get credentials from{' '}
                    <a href="https://dashboard.nexmo.com" target="_blank" rel="noopener noreferrer" className="text-violet-400 hover:underline">
                      Vonage Dashboard <ExternalLink className="w-3 h-3 inline" />
                    </a>
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {selectedPlatform === 'asterisk' && (
            <Card className="bg-zinc-900 dark:bg-zinc-950 border-zinc-700 text-white">
              <CardHeader className="border-b border-zinc-700 pb-3">
                <div className="flex items-center gap-3">
                  <SiAsterisk className="w-6 h-6" style={{ color: '#F47920' }} />
                  <span className="font-semibold">Asterisk Configuration</span>
                </div>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-zinc-400">Host / IP Address</Label>
                    <Input
                      value={asteriskHost}
                      onChange={(e) => setAsteriskHost(e.target.value)}
                      placeholder="192.168.1.100 or pbx.example.com"
                      className="bg-zinc-800 border-zinc-600 text-white font-mono"
                      data-testid="input-asterisk-host"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-zinc-400">SIP Port</Label>
                    <Input
                      value={asteriskPort}
                      onChange={(e) => setAsteriskPort(e.target.value)}
                      placeholder="5060"
                      className="bg-zinc-800 border-zinc-600 text-white font-mono"
                      data-testid="input-asterisk-port"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-400">AMI Username</Label>
                  <Input
                    value={asteriskUsername}
                    onChange={(e) => setAsteriskUsername(e.target.value)}
                    placeholder="admin"
                    className="bg-zinc-800 border-zinc-600 text-white font-mono"
                    data-testid="input-asterisk-username"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-400">AMI Password</Label>
                  <div className="relative">
                    <Input
                      type={showAsteriskPass ? 'text' : 'password'}
                      value={asteriskPassword}
                      onChange={(e) => setAsteriskPassword(e.target.value)}
                      placeholder="Your AMI Password"
                      className="bg-zinc-800 border-zinc-600 text-white font-mono pr-10"
                      data-testid="input-asterisk-password"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-zinc-400 hover:text-white"
                      onClick={() => setShowAsteriskPass(!showAsteriskPass)}
                      data-testid="button-toggle-asterisk-pass"
                    >
                      {showAsteriskPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-zinc-500">
                  Learn more about{' '}
                  <a href="https://www.asterisk.org/get-started/" target="_blank" rel="noopener noreferrer" className="text-violet-400 hover:underline">
                    Asterisk PBX setup <ExternalLink className="w-3 h-3 inline" />
                  </a>
                </p>
              </CardContent>
            </Card>
          )}

          {selectedPlatform === 'cisco' && (
            <Card className="bg-zinc-900 dark:bg-zinc-950 border-zinc-700 text-white">
              <CardHeader className="border-b border-zinc-700 pb-3">
                <div className="flex items-center gap-3">
                  <SiCisco className="w-6 h-6" style={{ color: '#049FD9' }} />
                  <span className="font-semibold">Cisco Contact Center Configuration</span>
                </div>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                <div className="space-y-2">
                  <Label className="text-zinc-400">CUCM Host / URL</Label>
                  <Input
                    value={ciscoHost}
                    onChange={(e) => setCiscoHost(e.target.value)}
                    placeholder="https://cucm.example.com"
                    className="bg-zinc-800 border-zinc-600 text-white font-mono"
                    data-testid="input-cisco-host"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-400">Admin Username</Label>
                  <Input
                    value={ciscoUsername}
                    onChange={(e) => setCiscoUsername(e.target.value)}
                    placeholder="admin"
                    className="bg-zinc-800 border-zinc-600 text-white font-mono"
                    data-testid="input-cisco-username"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-400">Admin Password</Label>
                  <div className="relative">
                    <Input
                      type={showCiscoPass ? 'text' : 'password'}
                      value={ciscoPassword}
                      onChange={(e) => setCiscoPassword(e.target.value)}
                      placeholder="Your Cisco admin password"
                      className="bg-zinc-800 border-zinc-600 text-white font-mono pr-10"
                      data-testid="input-cisco-password"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-zinc-400 hover:text-white"
                      onClick={() => setShowCiscoPass(!showCiscoPass)}
                      data-testid="button-toggle-cisco-pass"
                    >
                      {showCiscoPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-zinc-500">
                  Connect to{' '}
                  <a href="https://www.cisco.com/c/en/us/products/contact-center/index.html" target="_blank" rel="noopener noreferrer" className="text-violet-400 hover:underline">
                    Cisco Contact Center <ExternalLink className="w-3 h-3 inline" />
                  </a>
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="ivr-menu" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <GitBranch className="w-5 h-5 text-violet-500" />
                    IVR Menu Tree
                  </CardTitle>
                  <CardDescription>
                    Configure keypress options for callers ("Press 1 for Sales, Press 2 for Support...")
                  </CardDescription>
                </div>
                <Button onClick={addMenuOption} size="sm" data-testid="button-add-ivr-option">
                  <Phone className="w-4 h-4 mr-1" />
                  Add Option
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 mb-4">
                <Label>Welcome / Greeting Message</Label>
                <Textarea
                  value={welcomeMessage}
                  onChange={(e) => setWelcomeMessage(e.target.value)}
                  placeholder="Thank you for calling. Please listen to the following options."
                  rows={3}
                  data-testid="input-ivr-welcome"
                />
                <p className="text-xs text-muted-foreground">This message is played when a caller connects</p>
              </div>

              {menuOptions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <PhoneCall className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No IVR menu options configured</p>
                  <p className="text-sm">Add options like "Press 1 for Sales"</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {menuOptions.map((option, index) => (
                    <div
                      key={option.id}
                      className="flex items-start gap-3 p-3 rounded-lg border bg-muted/30"
                    >
                      <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-violet-500/10 text-violet-500 font-bold text-lg shrink-0">
                        {option.digit}
                      </div>
                      <div className="flex-1 grid grid-cols-3 gap-3">
                        <div>
                          <Label className="text-xs text-muted-foreground">Digit</Label>
                          <Select value={option.digit} onValueChange={(v) => updateMenuOption(option.id, { digit: v })}>
                            <SelectTrigger data-testid={`select-ivr-digit-${index}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {['0','1','2','3','4','5','6','7','8','9','*','#'].map(d => (
                                <SelectItem key={d} value={d}>{d}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Label</Label>
                          <Input
                            value={option.label}
                            onChange={(e) => updateMenuOption(option.id, { label: e.target.value })}
                            placeholder="e.g. Sales"
                            data-testid={`input-ivr-label-${index}`}
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Action</Label>
                          <Select value={option.action} onValueChange={(v) => updateMenuOption(option.id, { action: v })}>
                            <SelectTrigger data-testid={`select-ivr-action-${index}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="transfer">Transfer to Agent</SelectItem>
                              <SelectItem value="flow">Trigger Flow</SelectItem>
                              <SelectItem value="voicemail">Voicemail</SelectItem>
                              <SelectItem value="hangup">Hang Up</SelectItem>
                              <SelectItem value="submenu">Sub Menu</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeMenuOption(option.id)}
                        className="text-destructive hover:text-destructive shrink-0"
                        data-testid={`button-remove-ivr-${index}`}
                      >
                        <PhoneOff className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-4 p-3 rounded bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium text-amber-700 dark:text-amber-400">IVR Best Practices</p>
                    <p className="text-amber-600 dark:text-amber-500">
                      Keep menu options under 5 choices. Always include an option to speak with a human agent.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Card className="border-2 hover:border-violet-500/50 transition-colors">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-violet-500/10">
                      <Mic className="w-5 h-5 text-violet-500" />
                    </div>
                    <div>
                      <h4 className="font-medium">Call Recording</h4>
                      <p className="text-sm text-muted-foreground">Record all inbound calls</p>
                    </div>
                  </div>
                  <Switch
                    checked={recordCalls}
                    onCheckedChange={setRecordCalls}
                    data-testid="switch-voice-record"
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-violet-500/50 transition-colors">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-violet-500/10">
                      <Headphones className="w-5 h-5 text-violet-500" />
                    </div>
                    <div>
                      <h4 className="font-medium">Transcription</h4>
                      <p className="text-sm text-muted-foreground">Auto-transcribe calls</p>
                    </div>
                  </div>
                  <Switch
                    checked={transcribeEnabled}
                    onCheckedChange={setTranscribeEnabled}
                    data-testid="switch-voice-transcribe"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings2 className="w-5 h-5 text-violet-500" />
                Voice Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Voice Type</Label>
                  <Select value={voiceType} onValueChange={setVoiceType}>
                    <SelectTrigger data-testid="select-voice-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="alice">Alice (Natural)</SelectItem>
                      <SelectItem value="man">Man</SelectItem>
                      <SelectItem value="woman">Woman</SelectItem>
                      <SelectItem value="polly-joanna">Polly - Joanna</SelectItem>
                      <SelectItem value="polly-matthew">Polly - Matthew</SelectItem>
                      <SelectItem value="neural">Neural (AI)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Language</Label>
                  <Select value={language} onValueChange={setLanguage}>
                    <SelectTrigger data-testid="select-voice-language">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en-US">English (US)</SelectItem>
                      <SelectItem value="en-GB">English (UK)</SelectItem>
                      <SelectItem value="es-ES">Spanish</SelectItem>
                      <SelectItem value="fr-FR">French</SelectItem>
                      <SelectItem value="de-DE">German</SelectItem>
                      <SelectItem value="it-IT">Italian</SelectItem>
                      <SelectItem value="pt-BR">Portuguese (BR)</SelectItem>
                      <SelectItem value="ja-JP">Japanese</SelectItem>
                      <SelectItem value="zh-CN">Chinese (Mandarin)</SelectItem>
                      <SelectItem value="ko-KR">Korean</SelectItem>
                      <SelectItem value="hi-IN">Hindi</SelectItem>
                      <SelectItem value="ar-SA">Arabic</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Max Call Duration (seconds)</Label>
                  <Input
                    type="number"
                    value={maxCallDuration}
                    onChange={(e) => setMaxCallDuration(e.target.value)}
                    placeholder="3600"
                    data-testid="input-voice-max-duration"
                  />
                  <p className="text-xs text-muted-foreground">Maximum allowed call length (default: 1 hour)</p>
                </div>
                <div className="space-y-2">
                  <Label>Fallback Phone Number</Label>
                  <Input
                    value={fallbackNumber}
                    onChange={(e) => setFallbackNumber(e.target.value)}
                    placeholder="+1234567890"
                    data-testid="input-voice-fallback"
                  />
                  <p className="text-xs text-muted-foreground">Transfer calls here if IVR fails</p>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Welcome Flow</Label>
                <Select value={welcomeFlowId} onValueChange={setWelcomeFlowId}>
                  <SelectTrigger data-testid="select-voice-welcome-flow">
                    <SelectValue placeholder="Select a flow" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
                    {flows.map(f => (
                      <SelectItem key={f.id} value={f.id.toString()}>{f.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">Trigger this flow when a call connects</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
