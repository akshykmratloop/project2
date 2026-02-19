import { useState } from "react";
import { VoiceLayout } from "./VoiceLayout";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Settings2, Volume2, Mic, Clock, Bell, Phone, Save, Globe } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export default function VoiceSettings() {
  const { toast } = useToast();

  const [ttsVoice, setTtsVoice] = useState("alice");
  const [defaultLanguage, setDefaultLanguage] = useState("en-US");
  const [welcomeMessage, setWelcomeMessage] = useState("Thank you for calling. How can we help you today?");
  const [maxCallDuration, setMaxCallDuration] = useState("3600");
  const [fallbackPhone, setFallbackPhone] = useState("");

  const [recordAllCalls, setRecordAllCalls] = useState(true);
  const [enableTranscription, setEnableTranscription] = useState(true);
  const [enableSentiment, setEnableSentiment] = useState(false);
  const [recordingFormat, setRecordingFormat] = useState("mp3");
  const [storageRetention, setStorageRetention] = useState("90");

  const [timezone, setTimezone] = useState("America/New_York");
  const [weekdayStart, setWeekdayStart] = useState("09:00");
  const [weekdayEnd, setWeekdayEnd] = useState("17:00");
  const [weekendStart, setWeekendStart] = useState("10:00");
  const [weekendEnd, setWeekendEnd] = useState("14:00");
  const [acceptOutsideHours, setAcceptOutsideHours] = useState(false);
  const [afterHoursMessage, setAfterHoursMessage] = useState("We are currently closed. Please call back during business hours.");

  const [emailMissedCalls, setEmailMissedCalls] = useState(true);
  const [emailDailySummary, setEmailDailySummary] = useState(false);
  const [slackNotifications, setSlackNotifications] = useState(false);
  const [notificationEmail, setNotificationEmail] = useState("");

  const [callerIdNumber, setCallerIdNumber] = useState("");
  const [morningGreeting, setMorningGreeting] = useState("Good morning! Thanks for calling.");
  const [afternoonGreeting, setAfternoonGreeting] = useState("Good afternoon! How can we assist you?");
  const [eveningGreeting, setEveningGreeting] = useState("Good evening! Thank you for reaching out.");

  const handleSave = () => {
    toast({
      title: "Settings Saved",
      description: "Your voice settings have been updated successfully.",
    });
  };

  return (
    <VoiceLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold" data-testid="text-voice-settings-title">Voice Settings</h1>
            <p className="text-muted-foreground mt-1">Configure your VocalFlow voice system preferences</p>
          </div>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center gap-3 flex-wrap">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Settings2 className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">General Settings</h2>
              <p className="text-sm text-muted-foreground">Core voice system configuration</p>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <Label htmlFor="tts-voice">TTS Voice</Label>
                <Select value={ttsVoice} onValueChange={setTtsVoice}>
                  <SelectTrigger data-testid="select-tts-voice" id="tts-voice">
                    <SelectValue placeholder="Select voice" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="alice">Alice</SelectItem>
                    <SelectItem value="man">Man</SelectItem>
                    <SelectItem value="woman">Woman</SelectItem>
                    <SelectItem value="wavenet-a">Google WaveNet A</SelectItem>
                    <SelectItem value="wavenet-b">Google WaveNet B</SelectItem>
                    <SelectItem value="wavenet-c">Google WaveNet C</SelectItem>
                    <SelectItem value="wavenet-d">Google WaveNet D</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="default-language">Default Language</Label>
                <Select value={defaultLanguage} onValueChange={setDefaultLanguage}>
                  <SelectTrigger data-testid="select-default-language" id="default-language">
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en-US">English (US)</SelectItem>
                    <SelectItem value="en-GB">English (UK)</SelectItem>
                    <SelectItem value="es-ES">Spanish (Spain)</SelectItem>
                    <SelectItem value="fr-FR">French (France)</SelectItem>
                    <SelectItem value="de-DE">German (Germany)</SelectItem>
                    <SelectItem value="pt-BR">Portuguese (Brazil)</SelectItem>
                    <SelectItem value="hi-IN">Hindi (India)</SelectItem>
                    <SelectItem value="ja-JP">Japanese (Japan)</SelectItem>
                    <SelectItem value="zh-CN">Chinese (Simplified)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="welcome-message">Default Welcome Message</Label>
              <Textarea
                id="welcome-message"
                value={welcomeMessage}
                onChange={(e) => setWelcomeMessage(e.target.value)}
                rows={3}
                data-testid="textarea-welcome-message"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <Label htmlFor="max-call-duration">Max Call Duration (seconds)</Label>
                <Input
                  id="max-call-duration"
                  type="number"
                  value={maxCallDuration}
                  onChange={(e) => setMaxCallDuration(e.target.value)}
                  min="60"
                  max="7200"
                  data-testid="input-max-call-duration"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fallback-phone">Fallback Phone Number</Label>
                <Input
                  id="fallback-phone"
                  type="tel"
                  value={fallbackPhone}
                  onChange={(e) => setFallbackPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  data-testid="input-fallback-phone"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center gap-3 flex-wrap">
            <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
              <Mic className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">Recording & Transcription</h2>
              <p className="text-sm text-muted-foreground">Call recording and transcription preferences</p>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <Label>Record All Calls</Label>
                  <p className="text-sm text-muted-foreground">Automatically record every call</p>
                </div>
                <Switch
                  checked={recordAllCalls}
                  onCheckedChange={setRecordAllCalls}
                  data-testid="switch-record-all-calls"
                />
              </div>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <Label>Enable Transcription</Label>
                  <p className="text-sm text-muted-foreground">Transcribe calls to text automatically</p>
                </div>
                <Switch
                  checked={enableTranscription}
                  onCheckedChange={setEnableTranscription}
                  data-testid="switch-enable-transcription"
                />
              </div>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <Label>Enable Sentiment Analysis</Label>
                  <p className="text-sm text-muted-foreground">Analyze caller sentiment in real-time</p>
                </div>
                <Switch
                  checked={enableSentiment}
                  onCheckedChange={setEnableSentiment}
                  data-testid="switch-enable-sentiment"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <Label htmlFor="recording-format">Recording Format</Label>
                <Select value={recordingFormat} onValueChange={setRecordingFormat}>
                  <SelectTrigger data-testid="select-recording-format" id="recording-format">
                    <SelectValue placeholder="Select format" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mp3">MP3</SelectItem>
                    <SelectItem value="wav">WAV</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="storage-retention">Storage Retention</Label>
                <Select value={storageRetention} onValueChange={setStorageRetention}>
                  <SelectTrigger data-testid="select-storage-retention" id="storage-retention">
                    <SelectValue placeholder="Select retention" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30">30 Days</SelectItem>
                    <SelectItem value="90">90 Days</SelectItem>
                    <SelectItem value="365">1 Year</SelectItem>
                    <SelectItem value="forever">Forever</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center gap-3 flex-wrap">
            <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
              <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">Business Hours</h2>
              <p className="text-sm text-muted-foreground">Set your operating hours and after-hours behavior</p>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="timezone">Time Zone</Label>
              <Select value={timezone} onValueChange={setTimezone}>
                <SelectTrigger data-testid="select-timezone" id="timezone">
                  <SelectValue placeholder="Select timezone" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="America/New_York">Eastern Time (ET)</SelectItem>
                  <SelectItem value="America/Chicago">Central Time (CT)</SelectItem>
                  <SelectItem value="America/Denver">Mountain Time (MT)</SelectItem>
                  <SelectItem value="America/Los_Angeles">Pacific Time (PT)</SelectItem>
                  <SelectItem value="Europe/London">Greenwich Mean Time (GMT)</SelectItem>
                  <SelectItem value="Europe/Paris">Central European Time (CET)</SelectItem>
                  <SelectItem value="Asia/Tokyo">Japan Standard Time (JST)</SelectItem>
                  <SelectItem value="Asia/Shanghai">China Standard Time (CST)</SelectItem>
                  <SelectItem value="Asia/Kolkata">India Standard Time (IST)</SelectItem>
                  <SelectItem value="America/Sao_Paulo">Brasilia Time (BRT)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-3">
                <Label className="text-sm font-medium">Weekday Hours</Label>
                <div className="flex items-center gap-3">
                  <div className="flex-1 space-y-1">
                    <Label htmlFor="weekday-start" className="text-xs text-muted-foreground">Start</Label>
                    <Input
                      id="weekday-start"
                      type="time"
                      value={weekdayStart}
                      onChange={(e) => setWeekdayStart(e.target.value)}
                      data-testid="input-weekday-start"
                    />
                  </div>
                  <div className="flex-1 space-y-1">
                    <Label htmlFor="weekday-end" className="text-xs text-muted-foreground">End</Label>
                    <Input
                      id="weekday-end"
                      type="time"
                      value={weekdayEnd}
                      onChange={(e) => setWeekdayEnd(e.target.value)}
                      data-testid="input-weekday-end"
                    />
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <Label className="text-sm font-medium">Weekend Hours</Label>
                <div className="flex items-center gap-3">
                  <div className="flex-1 space-y-1">
                    <Label htmlFor="weekend-start" className="text-xs text-muted-foreground">Start</Label>
                    <Input
                      id="weekend-start"
                      type="time"
                      value={weekendStart}
                      onChange={(e) => setWeekendStart(e.target.value)}
                      data-testid="input-weekend-start"
                    />
                  </div>
                  <div className="flex-1 space-y-1">
                    <Label htmlFor="weekend-end" className="text-xs text-muted-foreground">End</Label>
                    <Input
                      id="weekend-end"
                      type="time"
                      value={weekendEnd}
                      onChange={(e) => setWeekendEnd(e.target.value)}
                      data-testid="input-weekend-end"
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <Label>Accept Calls Outside Business Hours</Label>
                <p className="text-sm text-muted-foreground">Allow callers to leave messages after hours</p>
              </div>
              <Switch
                checked={acceptOutsideHours}
                onCheckedChange={setAcceptOutsideHours}
                data-testid="switch-accept-outside-hours"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="after-hours-message">After-Hours Message</Label>
              <Textarea
                id="after-hours-message"
                value={afterHoursMessage}
                onChange={(e) => setAfterHoursMessage(e.target.value)}
                rows={3}
                data-testid="textarea-after-hours-message"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center gap-3 flex-wrap">
            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <Bell className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">Notifications</h2>
              <p className="text-sm text-muted-foreground">Configure how you receive alerts and updates</p>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <Label>Email on Missed Calls</Label>
                  <p className="text-sm text-muted-foreground">Get notified when a call is missed</p>
                </div>
                <Switch
                  checked={emailMissedCalls}
                  onCheckedChange={setEmailMissedCalls}
                  data-testid="switch-email-missed-calls"
                />
              </div>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <Label>Email Daily Summary</Label>
                  <p className="text-sm text-muted-foreground">Receive a daily report of call activity</p>
                </div>
                <Switch
                  checked={emailDailySummary}
                  onCheckedChange={setEmailDailySummary}
                  data-testid="switch-email-daily-summary"
                />
              </div>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <Label>Slack Notifications</Label>
                  <p className="text-sm text-muted-foreground">Send call alerts to a Slack channel</p>
                </div>
                <Switch
                  checked={slackNotifications}
                  onCheckedChange={setSlackNotifications}
                  data-testid="switch-slack-notifications"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notification-email">Notification Email</Label>
              <Input
                id="notification-email"
                type="email"
                value={notificationEmail}
                onChange={(e) => setNotificationEmail(e.target.value)}
                placeholder="alerts@company.com"
                data-testid="input-notification-email"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center gap-3 flex-wrap">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
              <Phone className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">Caller ID & Number</h2>
              <p className="text-sm text-muted-foreground">Manage your outbound caller identity and greetings</p>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="caller-id-number">Default Caller ID Number</Label>
              <Input
                id="caller-id-number"
                type="tel"
                value={callerIdNumber}
                onChange={(e) => setCallerIdNumber(e.target.value)}
                placeholder="+1 (555) 000-0000"
                data-testid="input-caller-id-number"
              />
            </div>
            <div className="space-y-4">
              <Label className="text-sm font-medium">Custom Greeting by Time of Day</Label>
              <div className="space-y-3">
                <div className="space-y-1">
                  <Label htmlFor="morning-greeting" className="text-xs text-muted-foreground">Morning (6 AM - 12 PM)</Label>
                  <Input
                    id="morning-greeting"
                    value={morningGreeting}
                    onChange={(e) => setMorningGreeting(e.target.value)}
                    data-testid="input-morning-greeting"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="afternoon-greeting" className="text-xs text-muted-foreground">Afternoon (12 PM - 6 PM)</Label>
                  <Input
                    id="afternoon-greeting"
                    value={afternoonGreeting}
                    onChange={(e) => setAfternoonGreeting(e.target.value)}
                    data-testid="input-afternoon-greeting"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="evening-greeting" className="text-xs text-muted-foreground">Evening (6 PM - 6 AM)</Label>
                  <Input
                    id="evening-greeting"
                    value={eveningGreeting}
                    onChange={(e) => setEveningGreeting(e.target.value)}
                    data-testid="input-evening-greeting"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end pb-6">
          <Button onClick={handleSave} data-testid="button-save-settings">
            <Save className="w-4 h-4 mr-2" />
            Save Settings
          </Button>
        </div>
      </div>
    </VoiceLayout>
  );
}