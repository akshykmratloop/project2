import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import {
  Languages,
  Upload,
  ChevronRight,
  Globe,
  ShoppingCart,
  Palette,
  MessageSquare,
  Clock,
  FileText,
  Bell,
  UserCircle,
  Check,
  ExternalLink,
  Mail,
  Tag,
  Package,
  History,
  CreditCard,
  Trash2,
  Plus,
  Eye,
  Type,
  Image,
  Sparkles
} from 'lucide-react';

interface FlowOption {
  id: string;
  name: string;
}

const defaultFlows: FlowOption[] = [
  { id: 'default', name: 'Default' },
  { id: 'custom-1', name: 'Custom Response 1' },
  { id: 'custom-2', name: 'Custom Response 2' }
];

interface CustomizationSection {
  id: string;
  title: string;
  description: string;
  icon: any;
}

const customizationSections: CustomizationSection[] = [
  {
    id: 'translations',
    title: 'Translations',
    description: 'Change any text used by built-in flows. Get the translation file.',
    icon: Languages
  },
  {
    id: 'general',
    title: 'General Responses',
    description: 'Configure default responses for subscribe/unsubscribe and common actions.',
    icon: MessageSquare
  },
  {
    id: 'ecommerce',
    title: 'Ecommerce',
    description: 'Customize cart, order, and shopping experience messages.',
    icon: ShoppingCart
  },
  {
    id: 'branding',
    title: 'Branding & Theme',
    description: 'Customize colors, logos, and visual identity of your bot.',
    icon: Palette
  },
  {
    id: 'custom-fields',
    title: 'Custom Fields',
    description: 'Create custom fields to store additional contact information.',
    icon: Tag
  },
  {
    id: 'templates',
    title: 'Message Templates',
    description: 'Pre-built message templates for quick responses.',
    icon: FileText
  },
  {
    id: 'timezone',
    title: 'Timezone & Locale',
    description: 'Set default timezone and language preferences.',
    icon: Globe
  },
  {
    id: 'ai-personality',
    title: 'AI Personality',
    description: 'Configure your bot\'s tone, style, and response behavior.',
    icon: Sparkles
  }
];

interface CustomField {
  id: string;
  name: string;
  type: 'text' | 'number' | 'date' | 'select';
  options?: string[];
}

export default function CustomizationsTab() {
  const { toast } = useToast();
  const [activeSection, setActiveSection] = useState<string | null>(null);
  
  const [generalSettings, setGeneralSettings] = useState({
    unsubscribeFlow: 'default',
    subscribeFlow: 'default',
    welcomeFlow: 'default',
    fallbackFlow: 'default'
  });

  const [ecommerceSettings, setEcommerceSettings] = useState({
    orderConfirmation: 'default',
    viewCart: 'default',
    itemAdded: 'default',
    itemRemoved: 'default',
    showCartItems: 'default',
    orderHistory: 'default',
    continueShopping: 'default',
    checkoutFlow: 'default',
    abandonedCart: 'default'
  });

  const [brandingSettings, setBrandingSettings] = useState({
    primaryColor: '#6366f1',
    accentColor: '#f59e0b',
    logoUrl: '',
    botName: 'Assistant',
    botAvatar: '',
    fontFamily: 'Inter'
  });

  const [customFields, setCustomFields] = useState<CustomField[]>([
    { id: '1', name: 'Company', type: 'text' },
    { id: '2', name: 'Plan Type', type: 'select', options: ['Free', 'Pro', 'Enterprise'] }
  ]);

  const [aiPersonality, setAiPersonality] = useState({
    tone: 'friendly',
    formality: 'casual',
    responseLength: 'medium',
    useEmojis: true,
    customInstructions: ''
  });

  const [timezoneSettings, setTimezoneSettings] = useState({
    timezone: 'America/New_York',
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12h',
    language: 'en'
  });

  const handleSave = () => {
    toast({
      title: 'Settings Saved',
      description: 'Your customizations have been updated.'
    });
  };

  const handleUploadTranslations = () => {
    toast({
      title: 'Upload Translations',
      description: 'Translation file upload dialog would open here.'
    });
  };

  const handleDownloadTemplate = () => {
    toast({
      title: 'Download Template',
      description: 'Translation template file downloaded.'
    });
  };

  const handleAddCustomField = () => {
    const newField: CustomField = {
      id: Date.now().toString(),
      name: 'New Field',
      type: 'text'
    };
    setCustomFields([...customFields, newField]);
  };

  const handleRemoveCustomField = (id: string) => {
    setCustomFields(customFields.filter(f => f.id !== id));
  };

  const renderSectionList = () => (
    <Card>
      <CardContent className="p-0">
        <div className="divide-y divide-border">
          {customizationSections.map((section) => {
            const Icon = section.icon;
            return (
              <button
                key={section.id}
                className="w-full flex items-center justify-between p-4 hover-elevate text-left transition-colors"
                onClick={() => setActiveSection(section.id)}
                data-testid={`customization-section-${section.id}`}
              >
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium">{section.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2">{section.description}</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="ml-4 flex-shrink-0">
                  {section.id === 'translations' ? 'Upload File' : 'Manage'}
                </Button>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );

  const renderTranslationsSection = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => setActiveSection(null)} data-testid="button-back-translations">
          <ChevronRight className="w-4 h-4 rotate-180 mr-1" />
          Back
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Languages className="w-5 h-5" />
            Translations
          </CardTitle>
          <CardDescription>Change any text used by built-in flows. Upload a translation file to customize messages.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/50 border border-dashed">
            <Upload className="w-8 h-8 text-muted-foreground" />
            <div className="flex-1">
              <p className="font-medium">Upload Translation File</p>
              <p className="text-sm text-muted-foreground">Supported formats: JSON, CSV</p>
            </div>
            <Button onClick={handleUploadTranslations} data-testid="button-upload-translations">
              Choose File
            </Button>
          </div>

          <Separator />

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">Get Translation Template</h4>
              <Button variant="outline" size="sm" onClick={handleDownloadTemplate} data-testid="button-download-template">
                <ExternalLink className="w-4 h-4 mr-2" />
                Download Template
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Download the template file containing all translatable strings, then upload your customized version.
            </p>
          </div>

          <Separator />

          <div className="space-y-3">
            <h4 className="font-medium">Active Languages</h4>
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary">English (Default)</Badge>
              <Button variant="outline" size="sm">
                <Plus className="w-4 h-4 mr-1" />
                Add Language
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderGeneralSection = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => setActiveSection(null)} data-testid="button-back-general">
          <ChevronRight className="w-4 h-4 rotate-180 mr-1" />
          Back
        </Button>
        <Button onClick={handleSave} data-testid="button-save-general">
          <Check className="w-4 h-4 mr-2" />
          Save Changes
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            General Responses
          </CardTitle>
          <CardDescription>Configure how your bot responds to common keywords and actions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 rounded-lg bg-muted/50 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">Unsubscribe</h4>
                <p className="text-sm text-muted-foreground">When a user sends a message 'STOP' or 'UNSUBSCRIBE'.</p>
              </div>
              <Select 
                value={generalSettings.unsubscribeFlow} 
                onValueChange={(v) => setGeneralSettings({...generalSettings, unsubscribeFlow: v})}
              >
                <SelectTrigger className="w-48" data-testid="select-unsubscribe-flow">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {defaultFlows.map(flow => (
                    <SelectItem key={flow.id} value={flow.id}>{flow.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-muted/50 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">Subscribe</h4>
                <p className="text-sm text-muted-foreground">When a user sends a message 'START' or 'SUBSCRIBE'.</p>
              </div>
              <Select 
                value={generalSettings.subscribeFlow} 
                onValueChange={(v) => setGeneralSettings({...generalSettings, subscribeFlow: v})}
              >
                <SelectTrigger className="w-48" data-testid="select-subscribe-flow">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {defaultFlows.map(flow => (
                    <SelectItem key={flow.id} value={flow.id}>{flow.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-muted/50 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">Welcome Message</h4>
                <p className="text-sm text-muted-foreground">First message when a new user starts a conversation.</p>
              </div>
              <Select 
                value={generalSettings.welcomeFlow} 
                onValueChange={(v) => setGeneralSettings({...generalSettings, welcomeFlow: v})}
              >
                <SelectTrigger className="w-48" data-testid="select-welcome-flow">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {defaultFlows.map(flow => (
                    <SelectItem key={flow.id} value={flow.id}>{flow.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-muted/50 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">Fallback Response</h4>
                <p className="text-sm text-muted-foreground">When the bot doesn't understand a message.</p>
              </div>
              <Select 
                value={generalSettings.fallbackFlow} 
                onValueChange={(v) => setGeneralSettings({...generalSettings, fallbackFlow: v})}
              >
                <SelectTrigger className="w-48" data-testid="select-fallback-flow">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {defaultFlows.map(flow => (
                    <SelectItem key={flow.id} value={flow.id}>{flow.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderEcommerceSection = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => setActiveSection(null)} data-testid="button-back-ecommerce">
          <ChevronRight className="w-4 h-4 rotate-180 mr-1" />
          Back
        </Button>
        <Button onClick={handleSave} data-testid="button-save-ecommerce">
          <Check className="w-4 h-4 mr-2" />
          Save Changes
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5" />
            Ecommerce Responses
          </CardTitle>
          <CardDescription>Customize messages for shopping cart and order events</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            { key: 'orderConfirmation', label: 'Order Confirmation', icon: Package, desc: 'Sent after a successful purchase' },
            { key: 'viewCart', label: 'View Shopping Cart', icon: ShoppingCart, desc: 'When user requests to see their cart' },
            { key: 'itemAdded', label: 'Item Added to Cart', icon: Plus, desc: 'Confirmation when item is added' },
            { key: 'itemRemoved', label: 'Item Removed from Cart', icon: Trash2, desc: 'Confirmation when item is removed' },
            { key: 'showCartItems', label: 'Show My Cart Items', icon: Eye, desc: 'Display cart contents to user' },
            { key: 'orderHistory', label: 'Show My Order History', icon: History, desc: 'Display past orders' },
            { key: 'continueShopping', label: 'Continue Shopping Button', icon: ShoppingCart, desc: 'Prompt to browse more products' },
            { key: 'checkoutFlow', label: 'Checkout Flow', icon: CreditCard, desc: 'Payment and checkout process' },
            { key: 'abandonedCart', label: 'Abandoned Cart Reminder', icon: Bell, desc: 'Follow-up for incomplete purchases' }
          ].map(item => {
            const Icon = item.icon;
            return (
              <div key={item.key} className="p-4 rounded-lg bg-muted/50 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <h4 className="font-medium">{item.label}</h4>
                      <p className="text-sm text-muted-foreground">{item.desc}</p>
                    </div>
                  </div>
                  <Select 
                    value={(ecommerceSettings as any)[item.key]} 
                    onValueChange={(v) => setEcommerceSettings({...ecommerceSettings, [item.key]: v})}
                  >
                    <SelectTrigger className="w-48" data-testid={`select-${item.key}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {defaultFlows.map(flow => (
                        <SelectItem key={flow.id} value={flow.id}>{flow.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );

  const renderBrandingSection = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => setActiveSection(null)} data-testid="button-back-branding">
          <ChevronRight className="w-4 h-4 rotate-180 mr-1" />
          Back
        </Button>
        <Button onClick={handleSave} data-testid="button-save-branding">
          <Check className="w-4 h-4 mr-2" />
          Save Changes
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="w-5 h-5" />
            Branding & Theme
          </CardTitle>
          <CardDescription>Customize the visual identity of your bot</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Primary Color</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={brandingSettings.primaryColor}
                  onChange={(e) => setBrandingSettings({...brandingSettings, primaryColor: e.target.value})}
                  className="w-12 h-10 p-1"
                  data-testid="input-primary-color"
                />
                <Input
                  value={brandingSettings.primaryColor}
                  onChange={(e) => setBrandingSettings({...brandingSettings, primaryColor: e.target.value})}
                  placeholder="#6366f1"
                  data-testid="input-primary-color-text"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Accent Color</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={brandingSettings.accentColor}
                  onChange={(e) => setBrandingSettings({...brandingSettings, accentColor: e.target.value})}
                  className="w-12 h-10 p-1"
                  data-testid="input-accent-color"
                />
                <Input
                  value={brandingSettings.accentColor}
                  onChange={(e) => setBrandingSettings({...brandingSettings, accentColor: e.target.value})}
                  placeholder="#f59e0b"
                  data-testid="input-accent-color-text"
                />
              </div>
            </div>
          </div>

          <Separator />

          <div className="space-y-2">
            <Label>Bot Display Name</Label>
            <Input
              value={brandingSettings.botName}
              onChange={(e) => setBrandingSettings({...brandingSettings, botName: e.target.value})}
              placeholder="Assistant"
              data-testid="input-bot-display-name"
            />
          </div>

          <div className="space-y-2">
            <Label>Bot Avatar URL</Label>
            <Input
              value={brandingSettings.botAvatar}
              onChange={(e) => setBrandingSettings({...brandingSettings, botAvatar: e.target.value})}
              placeholder="https://example.com/avatar.png"
              data-testid="input-bot-avatar"
            />
          </div>

          <div className="space-y-2">
            <Label>Logo URL</Label>
            <Input
              value={brandingSettings.logoUrl}
              onChange={(e) => setBrandingSettings({...brandingSettings, logoUrl: e.target.value})}
              placeholder="https://example.com/logo.png"
              data-testid="input-logo-url"
            />
          </div>

          <div className="space-y-2">
            <Label>Font Family</Label>
            <Select 
              value={brandingSettings.fontFamily}
              onValueChange={(v) => setBrandingSettings({...brandingSettings, fontFamily: v})}
            >
              <SelectTrigger data-testid="select-font-family">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Inter">Inter</SelectItem>
                <SelectItem value="Roboto">Roboto</SelectItem>
                <SelectItem value="Open Sans">Open Sans</SelectItem>
                <SelectItem value="Lato">Lato</SelectItem>
                <SelectItem value="System">System Default</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderCustomFieldsSection = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => setActiveSection(null)} data-testid="button-back-custom-fields">
          <ChevronRight className="w-4 h-4 rotate-180 mr-1" />
          Back
        </Button>
        <Button onClick={handleAddCustomField} data-testid="button-add-custom-field">
          <Plus className="w-4 h-4 mr-2" />
          Add Field
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Tag className="w-5 h-5" />
            Custom Fields
          </CardTitle>
          <CardDescription>Create custom fields to store additional contact information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {customFields.map((field) => (
            <div key={field.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
              <div className="flex items-center gap-3">
                <Type className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="font-medium">{field.name}</p>
                  <p className="text-sm text-muted-foreground capitalize">{field.type}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{field.type}</Badge>
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => handleRemoveCustomField(field.id)}
                  data-testid={`button-remove-field-${field.id}`}
                >
                  <Trash2 className="w-4 h-4 text-muted-foreground" />
                </Button>
              </div>
            </div>
          ))}
          {customFields.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Tag className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No custom fields yet</p>
              <p className="text-sm mt-1">Add fields to track additional contact information</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );

  const renderTemplatesSection = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => setActiveSection(null)} data-testid="button-back-templates">
          <ChevronRight className="w-4 h-4 rotate-180 mr-1" />
          Back
        </Button>
        <Button data-testid="button-add-template">
          <Plus className="w-4 h-4 mr-2" />
          Create Template
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Message Templates
          </CardTitle>
          <CardDescription>Create reusable message templates for quick responses</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            { name: 'Greeting', preview: 'Hello! How can I help you today?', category: 'General' },
            { name: 'Thank You', preview: 'Thank you for contacting us!', category: 'General' },
            { name: 'Order Status', preview: 'Your order #{order_id} is currently...', category: 'Ecommerce' }
          ].map((template, i) => (
            <div key={i} className="p-4 rounded-lg bg-muted/50">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">{template.name}</span>
                <Badge variant="outline">{template.category}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{template.preview}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );

  const renderTimezoneSection = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => setActiveSection(null)} data-testid="button-back-timezone">
          <ChevronRight className="w-4 h-4 rotate-180 mr-1" />
          Back
        </Button>
        <Button onClick={handleSave} data-testid="button-save-timezone">
          <Check className="w-4 h-4 mr-2" />
          Save Changes
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="w-5 h-5" />
            Timezone & Locale
          </CardTitle>
          <CardDescription>Configure regional settings for your bot</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Timezone</Label>
            <Select 
              value={timezoneSettings.timezone}
              onValueChange={(v) => setTimezoneSettings({...timezoneSettings, timezone: v})}
            >
              <SelectTrigger data-testid="select-timezone">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="America/New_York">Eastern Time (ET)</SelectItem>
                <SelectItem value="America/Chicago">Central Time (CT)</SelectItem>
                <SelectItem value="America/Denver">Mountain Time (MT)</SelectItem>
                <SelectItem value="America/Los_Angeles">Pacific Time (PT)</SelectItem>
                <SelectItem value="Europe/London">London (GMT)</SelectItem>
                <SelectItem value="Europe/Paris">Paris (CET)</SelectItem>
                <SelectItem value="Asia/Tokyo">Tokyo (JST)</SelectItem>
                <SelectItem value="Asia/Shanghai">Shanghai (CST)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Date Format</Label>
            <Select 
              value={timezoneSettings.dateFormat}
              onValueChange={(v) => setTimezoneSettings({...timezoneSettings, dateFormat: v})}
            >
              <SelectTrigger data-testid="select-date-format">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Time Format</Label>
            <Select 
              value={timezoneSettings.timeFormat}
              onValueChange={(v) => setTimezoneSettings({...timezoneSettings, timeFormat: v})}
            >
              <SelectTrigger data-testid="select-time-format">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="12h">12-hour (1:30 PM)</SelectItem>
                <SelectItem value="24h">24-hour (13:30)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Default Language</Label>
            <Select 
              value={timezoneSettings.language}
              onValueChange={(v) => setTimezoneSettings({...timezoneSettings, language: v})}
            >
              <SelectTrigger data-testid="select-language">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="es">Spanish</SelectItem>
                <SelectItem value="fr">French</SelectItem>
                <SelectItem value="de">German</SelectItem>
                <SelectItem value="pt">Portuguese</SelectItem>
                <SelectItem value="zh">Chinese</SelectItem>
                <SelectItem value="ja">Japanese</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderAiPersonalitySection = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => setActiveSection(null)} data-testid="button-back-ai-personality">
          <ChevronRight className="w-4 h-4 rotate-180 mr-1" />
          Back
        </Button>
        <Button onClick={handleSave} data-testid="button-save-ai-personality">
          <Check className="w-4 h-4 mr-2" />
          Save Changes
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5" />
            AI Personality
          </CardTitle>
          <CardDescription>Configure your bot's communication style and behavior</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Tone</Label>
            <Select 
              value={aiPersonality.tone}
              onValueChange={(v) => setAiPersonality({...aiPersonality, tone: v})}
            >
              <SelectTrigger data-testid="select-ai-tone">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="friendly">Friendly & Warm</SelectItem>
                <SelectItem value="professional">Professional</SelectItem>
                <SelectItem value="casual">Casual & Relaxed</SelectItem>
                <SelectItem value="enthusiastic">Enthusiastic & Energetic</SelectItem>
                <SelectItem value="empathetic">Empathetic & Supportive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Formality Level</Label>
            <Select 
              value={aiPersonality.formality}
              onValueChange={(v) => setAiPersonality({...aiPersonality, formality: v})}
            >
              <SelectTrigger data-testid="select-ai-formality">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="formal">Formal</SelectItem>
                <SelectItem value="neutral">Neutral</SelectItem>
                <SelectItem value="casual">Casual</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Response Length</Label>
            <Select 
              value={aiPersonality.responseLength}
              onValueChange={(v) => setAiPersonality({...aiPersonality, responseLength: v})}
            >
              <SelectTrigger data-testid="select-ai-response-length">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="concise">Concise (Short & Direct)</SelectItem>
                <SelectItem value="medium">Medium (Balanced)</SelectItem>
                <SelectItem value="detailed">Detailed (Thorough)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
            <div>
              <p className="font-medium">Use Emojis</p>
              <p className="text-sm text-muted-foreground">Include emojis in bot responses</p>
            </div>
            <Switch 
              checked={aiPersonality.useEmojis}
              onCheckedChange={(v) => setAiPersonality({...aiPersonality, useEmojis: v})}
              data-testid="switch-use-emojis"
            />
          </div>

          <div className="space-y-2">
            <Label>Custom Instructions</Label>
            <Textarea
              value={aiPersonality.customInstructions}
              onChange={(e) => setAiPersonality({...aiPersonality, customInstructions: e.target.value})}
              placeholder="Add any specific instructions for how your bot should communicate..."
              rows={4}
              data-testid="textarea-custom-instructions"
            />
            <p className="text-xs text-muted-foreground">These instructions will be included in every AI response generation.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderActiveSection = () => {
    switch (activeSection) {
      case 'translations':
        return renderTranslationsSection();
      case 'general':
        return renderGeneralSection();
      case 'ecommerce':
        return renderEcommerceSection();
      case 'branding':
        return renderBrandingSection();
      case 'custom-fields':
        return renderCustomFieldsSection();
      case 'templates':
        return renderTemplatesSection();
      case 'timezone':
        return renderTimezoneSection();
      case 'ai-personality':
        return renderAiPersonalitySection();
      default:
        return renderSectionList();
    }
  };

  return (
    <div className="space-y-4">
      {renderActiveSection()}
    </div>
  );
}
