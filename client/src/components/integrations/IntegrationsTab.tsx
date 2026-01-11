import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { 
  Brain, 
  Zap, 
  Mail, 
  Users, 
  CreditCard, 
  BarChart3, 
  Mic, 
  Database,
  Check,
  X,
  ExternalLink,
  Settings,
  Key,
  Loader2,
  Search,
  Code,
  ShoppingCart,
  MessageSquare,
  Building2,
  FileSpreadsheet,
  Cloud,
  Video,
  Inbox
} from 'lucide-react';
import { 
  SiFacebook,
  SiGoogle,
  SiOpenai,
  SiZapier,
  SiMailchimp,
  SiPaypal,
  SiZoho
} from 'react-icons/si';

interface Integration {
  id: string;
  name: string;
  description: string;
  icon: any;
  iconColor?: string;
  connected: boolean;
  category: string;
  fields: IntegrationField[];
  docsUrl?: string;
}

interface IntegrationField {
  key: string;
  label: string;
  type: 'text' | 'password' | 'url';
  placeholder: string;
  required?: boolean;
}

interface IntegrationCategory {
  id: string;
  name: string;
  description: string;
  icon: any;
  gradient: string;
  borderColor: string;
  iconBg: string;
}

const categories: IntegrationCategory[] = [
  {
    id: 'ai',
    name: 'AI & Language Models',
    description: 'Power your bot with advanced AI capabilities',
    icon: Brain,
    gradient: 'from-violet-500/10 via-purple-500/5 to-transparent',
    borderColor: 'border-violet-500/20',
    iconBg: 'bg-violet-500/10 text-violet-600 dark:text-violet-400'
  },
  {
    id: 'automation',
    name: 'Automation & Workflows',
    description: 'Connect your bot to thousands of apps',
    icon: Zap,
    gradient: 'from-amber-500/10 via-orange-500/5 to-transparent',
    borderColor: 'border-amber-500/20',
    iconBg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
  },
  {
    id: 'email',
    name: 'Email Marketing',
    description: 'Sync contacts and automate email campaigns',
    icon: Mail,
    gradient: 'from-blue-500/10 via-cyan-500/5 to-transparent',
    borderColor: 'border-blue-500/20',
    iconBg: 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
  },
  {
    id: 'crm',
    name: 'CRM & Sales',
    description: 'Manage leads and customer relationships',
    icon: Users,
    gradient: 'from-emerald-500/10 via-green-500/5 to-transparent',
    borderColor: 'border-emerald-500/20',
    iconBg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
  },
  {
    id: 'payments',
    name: 'Payments & Commerce',
    description: 'Accept payments and manage transactions',
    icon: CreditCard,
    gradient: 'from-pink-500/10 via-rose-500/5 to-transparent',
    borderColor: 'border-pink-500/20',
    iconBg: 'bg-pink-500/10 text-pink-600 dark:text-pink-400'
  },
  {
    id: 'analytics',
    name: 'Advertising & Analytics',
    description: 'Track conversions and run targeted ads',
    icon: BarChart3,
    gradient: 'from-indigo-500/10 via-blue-500/5 to-transparent',
    borderColor: 'border-indigo-500/20',
    iconBg: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
  },
  {
    id: 'voice',
    name: 'Voice & Audio',
    description: 'Add voice capabilities to your bot',
    icon: Mic,
    gradient: 'from-red-500/10 via-orange-500/5 to-transparent',
    borderColor: 'border-red-500/20',
    iconBg: 'bg-red-500/10 text-red-600 dark:text-red-400'
  },
  {
    id: 'data',
    name: 'Data & Productivity',
    description: 'Connect spreadsheets and databases',
    icon: Database,
    gradient: 'from-slate-500/10 via-gray-500/5 to-transparent',
    borderColor: 'border-slate-500/20',
    iconBg: 'bg-slate-500/10 text-slate-600 dark:text-slate-400'
  }
];

const integrations: Integration[] = [
  // AI & Language Models
  {
    id: 'chatterbox-api',
    name: 'Chatter-Box API',
    description: 'Access token for Chatter-Box.ai API integration',
    icon: Code,
    category: 'ai',
    connected: false,
    fields: [
      { key: 'accessToken', label: 'Access Token', type: 'password', placeholder: 'Enter your access token', required: true }
    ],
    docsUrl: '/docs/api'
  },
  {
    id: 'openai',
    name: 'OpenAI ChatGPT',
    description: 'GPT-4o, GPT-4, and GPT-3.5 Turbo models',
    icon: SiOpenai,
    category: 'ai',
    connected: false,
    fields: [
      { key: 'apiKey', label: 'API Key', type: 'password', placeholder: 'sk-...', required: true },
      { key: 'orgId', label: 'Organization ID', type: 'text', placeholder: 'org-... (optional)' }
    ],
    docsUrl: 'https://platform.openai.com/docs'
  },
  {
    id: 'google-gemini',
    name: 'Google Gemini',
    description: 'Gemini Pro and Gemini Ultra models',
    icon: SiGoogle,
    iconColor: 'text-blue-500',
    category: 'ai',
    connected: false,
    fields: [
      { key: 'apiKey', label: 'API Key', type: 'password', placeholder: 'Enter your Gemini API key', required: true }
    ],
    docsUrl: 'https://ai.google.dev/docs'
  },
  {
    id: 'claude',
    name: 'Claude AI',
    description: 'Anthropic Claude 3 Opus, Sonnet, and Haiku',
    icon: Brain,
    iconColor: 'text-orange-500',
    category: 'ai',
    connected: false,
    fields: [
      { key: 'apiKey', label: 'API Key', type: 'password', placeholder: 'sk-ant-...', required: true }
    ],
    docsUrl: 'https://docs.anthropic.com'
  },
  {
    id: 'xai',
    name: 'xAI Grok',
    description: 'Grok models from xAI',
    icon: Brain,
    iconColor: 'text-gray-800 dark:text-gray-200',
    category: 'ai',
    connected: false,
    fields: [
      { key: 'apiKey', label: 'API Key', type: 'password', placeholder: 'Enter your xAI API key', required: true }
    ]
  },
  {
    id: 'dialogflow',
    name: 'Google Dialogflow',
    description: 'Natural language understanding for bots',
    icon: MessageSquare,
    iconColor: 'text-blue-600',
    category: 'ai',
    connected: false,
    fields: [
      { key: 'projectId', label: 'Project ID', type: 'text', placeholder: 'your-project-id', required: true },
      { key: 'serviceKey', label: 'Service Account JSON', type: 'password', placeholder: 'Paste your service account JSON', required: true }
    ],
    docsUrl: 'https://cloud.google.com/dialogflow/docs'
  },
  {
    id: 'speech-to-text',
    name: 'Google Speech to Text',
    description: 'Convert voice messages to text',
    icon: Mic,
    iconColor: 'text-blue-500',
    category: 'ai',
    connected: false,
    fields: [
      { key: 'apiKey', label: 'API Key', type: 'password', placeholder: 'Enter your API key', required: true }
    ],
    docsUrl: 'https://cloud.google.com/speech-to-text/docs'
  },

  // Automation & Workflows
  {
    id: 'zapier',
    name: 'Zapier',
    description: 'Connect to 5,000+ apps with automated workflows',
    icon: SiZapier,
    iconColor: 'text-orange-500',
    category: 'automation',
    connected: false,
    fields: [
      { key: 'webhookUrl', label: 'Webhook URL', type: 'url', placeholder: 'https://hooks.zapier.com/...', required: true }
    ],
    docsUrl: 'https://zapier.com/developer'
  },
  {
    id: 'make',
    name: 'Make (Integromat)',
    description: 'Visual automation platform for complex workflows',
    icon: Zap,
    iconColor: 'text-purple-500',
    category: 'automation',
    connected: false,
    fields: [
      { key: 'webhookUrl', label: 'Webhook URL', type: 'url', placeholder: 'https://hook.make.com/...', required: true },
      { key: 'apiKey', label: 'API Key', type: 'password', placeholder: 'Enter your Make API key' }
    ],
    docsUrl: 'https://www.make.com/en/api-documentation'
  },
  {
    id: 'pabbly',
    name: 'Pabbly Connect',
    description: 'Affordable automation for growing businesses',
    icon: Zap,
    iconColor: 'text-blue-600',
    category: 'automation',
    connected: false,
    fields: [
      { key: 'webhookUrl', label: 'Webhook URL', type: 'url', placeholder: 'https://connect.pabbly.com/...', required: true }
    ],
    docsUrl: 'https://www.pabbly.com/connect/'
  },

  // Email Marketing
  {
    id: 'mailchimp',
    name: 'Mailchimp',
    description: 'Email marketing and audience management',
    icon: SiMailchimp,
    iconColor: 'text-yellow-500',
    category: 'email',
    connected: false,
    fields: [
      { key: 'apiKey', label: 'API Key', type: 'password', placeholder: 'xxxxxxxx-us1', required: true },
      { key: 'audienceId', label: 'Audience/List ID', type: 'text', placeholder: 'Enter your list ID' }
    ],
    docsUrl: 'https://mailchimp.com/developer/'
  },
  {
    id: 'activecampaign',
    name: 'ActiveCampaign',
    description: 'Email marketing with CRM and automation',
    icon: Mail,
    iconColor: 'text-blue-600',
    category: 'email',
    connected: false,
    fields: [
      { key: 'apiUrl', label: 'API URL', type: 'url', placeholder: 'https://yourname.api-us1.com', required: true },
      { key: 'apiKey', label: 'API Key', type: 'password', placeholder: 'Enter your API key', required: true }
    ],
    docsUrl: 'https://developers.activecampaign.com/'
  },
  {
    id: 'drip',
    name: 'Drip',
    description: 'E-commerce email marketing automation',
    icon: Mail,
    iconColor: 'text-purple-500',
    category: 'email',
    connected: false,
    fields: [
      { key: 'apiKey', label: 'API Key', type: 'password', placeholder: 'Enter your Drip API key', required: true },
      { key: 'accountId', label: 'Account ID', type: 'text', placeholder: 'Enter your account ID', required: true }
    ],
    docsUrl: 'https://developer.drip.com/'
  },
  {
    id: 'klaviyo',
    name: 'Klaviyo',
    description: 'E-commerce marketing automation platform',
    icon: Mail,
    iconColor: 'text-green-600',
    category: 'email',
    connected: false,
    fields: [
      { key: 'privateApiKey', label: 'Private API Key', type: 'password', placeholder: 'pk_...', required: true },
      { key: 'publicApiKey', label: 'Public API Key', type: 'text', placeholder: 'Enter public key' }
    ],
    docsUrl: 'https://developers.klaviyo.com/'
  },
  {
    id: 'sendgrid',
    name: 'SendGrid',
    description: 'Transactional and marketing email platform',
    icon: Mail,
    iconColor: 'text-blue-500',
    category: 'email',
    connected: false,
    fields: [
      { key: 'apiKey', label: 'API Key', type: 'password', placeholder: 'SG.xxxxx', required: true }
    ],
    docsUrl: 'https://docs.sendgrid.com/'
  },
  {
    id: 'mailerlite',
    name: 'MailerLite',
    description: 'Simple email marketing for small businesses',
    icon: Mail,
    iconColor: 'text-green-500',
    category: 'email',
    connected: false,
    fields: [
      { key: 'apiKey', label: 'API Key', type: 'password', placeholder: 'Enter your MailerLite API key', required: true }
    ],
    docsUrl: 'https://developers.mailerlite.com/'
  },
  {
    id: 'platformly',
    name: 'Platformly',
    description: 'Marketing automation with dashboards',
    icon: Mail,
    iconColor: 'text-indigo-500',
    category: 'email',
    connected: false,
    fields: [
      { key: 'apiKey', label: 'API Key', type: 'password', placeholder: 'Enter your API key', required: true }
    ]
  },
  {
    id: 'getresponse',
    name: 'GetResponse',
    description: 'Email marketing with landing pages',
    icon: Mail,
    iconColor: 'text-cyan-600',
    category: 'email',
    connected: false,
    fields: [
      { key: 'apiKey', label: 'API Key', type: 'password', placeholder: 'Enter your API key', required: true }
    ],
    docsUrl: 'https://apidocs.getresponse.com/'
  },
  {
    id: 'sendfox',
    name: 'SendFox',
    description: 'Email marketing for content creators',
    icon: Mail,
    iconColor: 'text-orange-500',
    category: 'email',
    connected: false,
    fields: [
      { key: 'accessToken', label: 'Access Token', type: 'password', placeholder: 'Enter your access token', required: true }
    ]
  },
  {
    id: 'moosend',
    name: 'Moosend',
    description: 'Affordable email marketing solution',
    icon: Mail,
    iconColor: 'text-teal-500',
    category: 'email',
    connected: false,
    fields: [
      { key: 'apiKey', label: 'API Key', type: 'password', placeholder: 'Enter your API key', required: true }
    ],
    docsUrl: 'https://moosendapp.docs.apiary.io/'
  },
  {
    id: 'zoho-mail',
    name: 'Zoho Mail',
    description: 'Secure business email with calendar and contacts',
    icon: SiZoho,
    iconColor: 'text-yellow-600',
    category: 'email',
    connected: false,
    fields: [
      { key: 'clientId', label: 'Client ID', type: 'text', placeholder: 'Enter Zoho client ID', required: true },
      { key: 'clientSecret', label: 'Client Secret', type: 'password', placeholder: 'Enter Zoho client secret', required: true },
      { key: 'refreshToken', label: 'Refresh Token', type: 'password', placeholder: 'Enter refresh token', required: true },
      { key: 'accountId', label: 'Account ID', type: 'text', placeholder: 'Enter your account ID' }
    ],
    docsUrl: 'https://www.zoho.com/mail/help/api/'
  },
  {
    id: 'zoho-campaigns',
    name: 'Zoho Campaigns',
    description: 'Email marketing with automation workflows',
    icon: SiZoho,
    iconColor: 'text-orange-500',
    category: 'email',
    connected: false,
    fields: [
      { key: 'clientId', label: 'Client ID', type: 'text', placeholder: 'Enter Zoho client ID', required: true },
      { key: 'clientSecret', label: 'Client Secret', type: 'password', placeholder: 'Enter Zoho client secret', required: true },
      { key: 'refreshToken', label: 'Refresh Token', type: 'password', placeholder: 'Enter refresh token', required: true }
    ],
    docsUrl: 'https://www.zoho.com/campaigns/help/api/'
  },

  // CRM & Sales
  {
    id: 'pipedrive',
    name: 'PipeDrive',
    description: 'Sales CRM and pipeline management',
    icon: Users,
    iconColor: 'text-green-600',
    category: 'crm',
    connected: false,
    fields: [
      { key: 'apiToken', label: 'API Token', type: 'password', placeholder: 'Enter your Pipedrive API token', required: true },
      { key: 'companyDomain', label: 'Company Domain', type: 'text', placeholder: 'yourcompany.pipedrive.com', required: true }
    ],
    docsUrl: 'https://developers.pipedrive.com/'
  },
  {
    id: 'leadsquared',
    name: 'LeadSquared',
    description: 'Sales execution and marketing automation',
    icon: Users,
    iconColor: 'text-blue-600',
    category: 'crm',
    connected: false,
    fields: [
      { key: 'accessKey', label: 'Access Key', type: 'password', placeholder: 'Enter access key', required: true },
      { key: 'secretKey', label: 'Secret Key', type: 'password', placeholder: 'Enter secret key', required: true },
      { key: 'host', label: 'API Host', type: 'url', placeholder: 'https://api.leadsquared.com', required: true }
    ],
    docsUrl: 'https://apidocs.leadsquared.com/'
  },
  {
    id: 'zoho-crm',
    name: 'Zoho CRM',
    description: 'Customer relationship management and sales automation',
    icon: SiZoho,
    iconColor: 'text-red-600',
    category: 'crm',
    connected: false,
    fields: [
      { key: 'clientId', label: 'Client ID', type: 'text', placeholder: 'Enter Zoho client ID', required: true },
      { key: 'clientSecret', label: 'Client Secret', type: 'password', placeholder: 'Enter Zoho client secret', required: true },
      { key: 'refreshToken', label: 'Refresh Token', type: 'password', placeholder: 'Enter refresh token', required: true },
      { key: 'dataCenterUrl', label: 'Data Center URL', type: 'url', placeholder: 'https://www.zohoapis.com' }
    ],
    docsUrl: 'https://www.zoho.com/crm/developer/docs/'
  },
  {
    id: 'zoho-desk',
    name: 'Zoho Desk',
    description: 'Help desk and customer support ticketing',
    icon: SiZoho,
    iconColor: 'text-green-600',
    category: 'crm',
    connected: false,
    fields: [
      { key: 'orgId', label: 'Organization ID', type: 'text', placeholder: 'Enter organization ID', required: true },
      { key: 'clientId', label: 'Client ID', type: 'text', placeholder: 'Enter client ID', required: true },
      { key: 'clientSecret', label: 'Client Secret', type: 'password', placeholder: 'Enter client secret', required: true },
      { key: 'refreshToken', label: 'Refresh Token', type: 'password', placeholder: 'Enter refresh token', required: true }
    ],
    docsUrl: 'https://desk.zoho.com/support/api'
  },

  // Payments & Commerce
  {
    id: 'paypal',
    name: 'PayPal',
    description: 'Accept PayPal and credit card payments',
    icon: SiPaypal,
    iconColor: 'text-blue-700',
    category: 'payments',
    connected: false,
    fields: [
      { key: 'clientId', label: 'Client ID', type: 'text', placeholder: 'Enter your Client ID', required: true },
      { key: 'clientSecret', label: 'Client Secret', type: 'password', placeholder: 'Enter your Client Secret', required: true },
      { key: 'sandbox', label: 'Sandbox Mode', type: 'text', placeholder: 'true or false' }
    ],
    docsUrl: 'https://developer.paypal.com/docs/'
  },
  {
    id: 'razorpay',
    name: 'Razorpay',
    description: 'Payment gateway for India',
    icon: CreditCard,
    iconColor: 'text-blue-600',
    category: 'payments',
    connected: false,
    fields: [
      { key: 'keyId', label: 'Key ID', type: 'text', placeholder: 'rzp_test_xxxx or rzp_live_xxxx', required: true },
      { key: 'keySecret', label: 'Key Secret', type: 'password', placeholder: 'Enter your key secret', required: true }
    ],
    docsUrl: 'https://razorpay.com/docs/'
  },
  {
    id: 'woocommerce',
    name: 'WooCommerce',
    description: 'Connect your WordPress e-commerce store',
    icon: ShoppingCart,
    iconColor: 'text-purple-600',
    category: 'payments',
    connected: false,
    fields: [
      { key: 'storeUrl', label: 'Store URL', type: 'url', placeholder: 'https://yourstore.com', required: true },
      { key: 'consumerKey', label: 'Consumer Key', type: 'text', placeholder: 'ck_xxxxx', required: true },
      { key: 'consumerSecret', label: 'Consumer Secret', type: 'password', placeholder: 'cs_xxxxx', required: true }
    ],
    docsUrl: 'https://woocommerce.github.io/woocommerce-rest-api-docs/'
  },

  // Advertising & Analytics
  {
    id: 'facebook-ads',
    name: 'Facebook Ads',
    description: 'Run targeted ads on Facebook and Instagram',
    icon: SiFacebook,
    iconColor: 'text-blue-600',
    category: 'analytics',
    connected: false,
    fields: [
      { key: 'accessToken', label: 'Access Token', type: 'password', placeholder: 'Enter your access token', required: true },
      { key: 'adAccountId', label: 'Ad Account ID', type: 'text', placeholder: 'act_xxxxx', required: true }
    ],
    docsUrl: 'https://developers.facebook.com/docs/marketing-apis'
  },
  {
    id: 'facebook-pixel',
    name: 'Facebook Conversion Tracking',
    description: 'Track conversions and optimize ad targeting',
    icon: SiFacebook,
    iconColor: 'text-blue-600',
    category: 'analytics',
    connected: false,
    fields: [
      { key: 'pixelId', label: 'Pixel ID', type: 'text', placeholder: 'Enter your Pixel ID', required: true },
      { key: 'accessToken', label: 'Access Token', type: 'password', placeholder: 'Enter your access token' }
    ],
    docsUrl: 'https://developers.facebook.com/docs/facebook-pixel'
  },

  // Voice & Audio
  {
    id: 'elevenlabs',
    name: 'ElevenLabs',
    description: 'AI voice generation and text-to-speech',
    icon: Mic,
    iconColor: 'text-gray-800 dark:text-gray-200',
    category: 'voice',
    connected: false,
    fields: [
      { key: 'apiKey', label: 'API Key', type: 'password', placeholder: 'Enter your ElevenLabs API key', required: true },
      { key: 'voiceId', label: 'Default Voice ID', type: 'text', placeholder: 'Enter a voice ID' }
    ],
    docsUrl: 'https://elevenlabs.io/docs/api-reference'
  },

  // Data & Productivity
  {
    id: 'google-sheets',
    name: 'Google Sheets',
    description: 'Sync data with Google Sheets',
    icon: SiGoogle,
    iconColor: 'text-green-600',
    category: 'data',
    connected: false,
    fields: [
      { key: 'spreadsheetId', label: 'Spreadsheet ID', type: 'text', placeholder: 'Enter spreadsheet ID from URL', required: true },
      { key: 'serviceKey', label: 'Service Account JSON', type: 'password', placeholder: 'Paste your service account JSON', required: true }
    ],
    docsUrl: 'https://developers.google.com/sheets/api'
  },
  {
    id: 'microsoft-365',
    name: 'Microsoft 365',
    description: 'Connect to Microsoft 365 suite of applications',
    icon: Building2,
    iconColor: 'text-blue-600',
    category: 'data',
    connected: false,
    fields: [
      { key: 'tenantId', label: 'Tenant ID', type: 'text', placeholder: 'Enter Azure AD tenant ID', required: true },
      { key: 'clientId', label: 'Client ID', type: 'text', placeholder: 'Enter application client ID', required: true },
      { key: 'clientSecret', label: 'Client Secret', type: 'password', placeholder: 'Enter client secret', required: true }
    ],
    docsUrl: 'https://learn.microsoft.com/en-us/graph/overview'
  },
  {
    id: 'outlook',
    name: 'Microsoft Outlook',
    description: 'Email and calendar integration with Outlook',
    icon: Inbox,
    iconColor: 'text-blue-500',
    category: 'data',
    connected: false,
    fields: [
      { key: 'tenantId', label: 'Tenant ID', type: 'text', placeholder: 'Enter Azure AD tenant ID', required: true },
      { key: 'clientId', label: 'Client ID', type: 'text', placeholder: 'Enter application client ID', required: true },
      { key: 'clientSecret', label: 'Client Secret', type: 'password', placeholder: 'Enter client secret', required: true }
    ],
    docsUrl: 'https://learn.microsoft.com/en-us/graph/outlook-mail-concept-overview'
  },
  {
    id: 'teams',
    name: 'Microsoft Teams',
    description: 'Send messages and notifications to Teams channels',
    icon: Video,
    iconColor: 'text-purple-600',
    category: 'data',
    connected: false,
    fields: [
      { key: 'webhookUrl', label: 'Incoming Webhook URL', type: 'url', placeholder: 'https://outlook.office.com/webhook/...', required: true },
      { key: 'tenantId', label: 'Tenant ID (for Bot)', type: 'text', placeholder: 'Enter Azure AD tenant ID' },
      { key: 'botId', label: 'Bot ID', type: 'text', placeholder: 'Enter Teams bot ID' }
    ],
    docsUrl: 'https://learn.microsoft.com/en-us/microsoftteams/platform/'
  },
  {
    id: 'onedrive',
    name: 'Microsoft OneDrive',
    description: 'Store and retrieve files from OneDrive',
    icon: Cloud,
    iconColor: 'text-sky-500',
    category: 'data',
    connected: false,
    fields: [
      { key: 'tenantId', label: 'Tenant ID', type: 'text', placeholder: 'Enter Azure AD tenant ID', required: true },
      { key: 'clientId', label: 'Client ID', type: 'text', placeholder: 'Enter application client ID', required: true },
      { key: 'clientSecret', label: 'Client Secret', type: 'password', placeholder: 'Enter client secret', required: true }
    ],
    docsUrl: 'https://learn.microsoft.com/en-us/onedrive/developer/'
  },
  {
    id: 'excel-online',
    name: 'Microsoft Excel Online',
    description: 'Read and write Excel spreadsheets in the cloud',
    icon: FileSpreadsheet,
    iconColor: 'text-green-600',
    category: 'data',
    connected: false,
    fields: [
      { key: 'tenantId', label: 'Tenant ID', type: 'text', placeholder: 'Enter Azure AD tenant ID', required: true },
      { key: 'clientId', label: 'Client ID', type: 'text', placeholder: 'Enter application client ID', required: true },
      { key: 'clientSecret', label: 'Client Secret', type: 'password', placeholder: 'Enter client secret', required: true },
      { key: 'workbookId', label: 'Workbook ID', type: 'text', placeholder: 'Enter Excel workbook ID' }
    ],
    docsUrl: 'https://learn.microsoft.com/en-us/graph/api/resources/excel'
  }
];

interface IntegrationsTabProps {
  botId: number;
  onSave: (data: any) => void;
  isSaving: boolean;
  connectedIntegrations?: string[];
}

export default function IntegrationsTab({ botId, onSave, isSaving, connectedIntegrations = [] }: IntegrationsTabProps) {
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null);
  const [configDialogOpen, setConfigDialogOpen] = useState(false);
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({});

  const filteredIntegrations = integrations.filter(integration => {
    const matchesCategory = selectedCategory === 'all' || integration.category === selectedCategory;
    const matchesSearch = integration.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         integration.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const groupedIntegrations = categories.map(cat => ({
    ...cat,
    integrations: filteredIntegrations.filter(int => int.category === cat.id)
  })).filter(cat => cat.integrations.length > 0);

  const handleOpenConfig = (integration: Integration) => {
    setSelectedIntegration(integration);
    setFieldValues({});
    setShowSecrets({});
    setConfigDialogOpen(true);
  };

  const handleSaveIntegration = () => {
    if (!selectedIntegration) return;

    const missingRequired = selectedIntegration.fields
      .filter(f => f.required)
      .filter(f => !fieldValues[f.key]);

    if (missingRequired.length > 0) {
      toast({
        title: 'Missing Fields',
        description: `Please fill in: ${missingRequired.map(f => f.label).join(', ')}`,
        variant: 'destructive'
      });
      return;
    }

    // Add to connectedIntegrations if not already there
    const newConnected = connectedIntegrations.includes(selectedIntegration.id)
      ? connectedIntegrations
      : [...connectedIntegrations, selectedIntegration.id];

    // SECURITY: Only store connection status (array of IDs)
    // Credentials should be sent to a dedicated secure endpoint in production
    // For this demo, we only track which integrations are "connected"
    onSave({
      connectedIntegrations: newConnected
    });

    setConfigDialogOpen(false);
    toast({
      title: 'Integration Connected',
      description: `${selectedIntegration.name} has been configured. In production, credentials would be securely stored server-side.`
    });
  };

  const handleDisconnect = (integrationId: string) => {
    // Remove from connectedIntegrations
    const newConnected = connectedIntegrations.filter(id => id !== integrationId);

    // SECURITY: Only update the connection status array
    onSave({
      connectedIntegrations: newConnected
    });
    toast({
      title: 'Disconnected',
      description: 'Integration has been disconnected.'
    });
  };

  const isConnected = (integrationId: string) => connectedIntegrations.includes(integrationId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search integrations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-integrations"
          />
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Check className="w-4 h-4 text-green-500" />
          <span>{connectedIntegrations.length} connected</span>
        </div>
      </div>

      <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
        <TabsList className="flex-wrap h-auto gap-1 p-1">
          <TabsTrigger value="all" data-testid="tab-category-all">
            All
          </TabsTrigger>
          {categories.map(cat => (
            <TabsTrigger 
              key={cat.id} 
              value={cat.id}
              className="gap-1.5"
              data-testid={`tab-category-${cat.id}`}
            >
              <cat.icon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{cat.name.split(' ')[0]}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="all" className="mt-6">
          <div className="space-y-8">
            {groupedIntegrations.map(category => (
              <div key={category.id}>
                <div className={`rounded-lg border ${category.borderColor} bg-gradient-to-r ${category.gradient} p-4 mb-4`}>
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${category.iconBg}`}>
                      <category.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{category.name}</h3>
                      <p className="text-sm text-muted-foreground">{category.description}</p>
                    </div>
                    <Badge variant="secondary" className="ml-auto">
                      {category.integrations.length}
                    </Badge>
                  </div>
                </div>
                
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {category.integrations.map(integration => (
                    <IntegrationCard
                      key={integration.id}
                      integration={integration}
                      isConnected={isConnected(integration.id)}
                      onConfigure={() => handleOpenConfig(integration)}
                      onDisconnect={() => handleDisconnect(integration.id)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        {categories.map(category => (
          <TabsContent key={category.id} value={category.id} className="mt-6">
            <div className={`rounded-lg border ${category.borderColor} bg-gradient-to-r ${category.gradient} p-4 mb-6`}>
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${category.iconBg}`}>
                  <category.icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold">{category.name}</h3>
                  <p className="text-sm text-muted-foreground">{category.description}</p>
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredIntegrations.map(integration => (
                <IntegrationCard
                  key={integration.id}
                  integration={integration}
                  isConnected={isConnected(integration.id)}
                  onConfigure={() => handleOpenConfig(integration)}
                  onDisconnect={() => handleDisconnect(integration.id)}
                />
              ))}
            </div>

            {filteredIntegrations.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <Search className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No integrations found</p>
                <p className="text-sm mt-1">Try adjusting your search</p>
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>

      <Dialog open={configDialogOpen} onOpenChange={setConfigDialogOpen}>
        <DialogContent className="sm:max-w-md">
          {selectedIntegration && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg bg-muted ${selectedIntegration.iconColor || ''}`}>
                    <selectedIntegration.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <DialogTitle>{selectedIntegration.name}</DialogTitle>
                    <DialogDescription>{selectedIntegration.description}</DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-4 py-4">
                {selectedIntegration.fields.map(field => (
                  <div key={field.key} className="space-y-2">
                    <Label htmlFor={field.key} className="flex items-center gap-1">
                      {field.label}
                      {field.required && <span className="text-red-500">*</span>}
                    </Label>
                    <div className="relative">
                      <Input
                        id={field.key}
                        type={field.type === 'password' && !showSecrets[field.key] ? 'password' : 'text'}
                        placeholder={field.placeholder}
                        value={fieldValues[field.key] || ''}
                        onChange={(e) => setFieldValues(prev => ({ ...prev, [field.key]: e.target.value }))}
                        data-testid={`input-${selectedIntegration.id}-${field.key}`}
                      />
                      {field.type === 'password' && (
                        <Button
                          variant="ghost"
                          size="icon"
                          type="button"
                          className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                          onClick={() => setShowSecrets(prev => ({ ...prev, [field.key]: !prev[field.key] }))}
                        >
                          {showSecrets[field.key] ? <X className="w-3.5 h-3.5" /> : <Key className="w-3.5 h-3.5" />}
                        </Button>
                      )}
                    </div>
                  </div>
                ))}

                {selectedIntegration.docsUrl && (
                  <a
                    href={selectedIntegration.docsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-sm text-primary hover:underline"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    View documentation
                  </a>
                )}
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setConfigDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSaveIntegration} disabled={isSaving}>
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Connecting...
                    </>
                  ) : (
                    'Connect'
                  )}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function IntegrationCard({ 
  integration, 
  isConnected, 
  onConfigure, 
  onDisconnect 
}: { 
  integration: Integration; 
  isConnected: boolean;
  onConfigure: () => void;
  onDisconnect: () => void;
}) {
  return (
    <Card className={`transition-all hover-elevate ${isConnected ? 'border-green-500/30 bg-green-500/5' : ''}`}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className={`p-2 rounded-lg bg-muted shrink-0 ${integration.iconColor || ''}`}>
            <integration.icon className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h4 className="font-medium truncate">{integration.name}</h4>
              {isConnected && (
                <Badge variant="default" className="bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20">
                  <Check className="w-3 h-3 mr-1" />
                  Connected
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
              {integration.description}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-4">
          {isConnected ? (
            <>
              <Button 
                variant="outline" 
                size="sm" 
                className="flex-1"
                onClick={onConfigure}
                data-testid={`button-configure-${integration.id}`}
              >
                <Settings className="w-3.5 h-3.5 mr-1.5" />
                Configure
              </Button>
              <Button 
                variant="ghost" 
                size="sm"
                className="text-red-500 hover:text-red-600 hover:bg-red-500/10"
                onClick={onDisconnect}
                data-testid={`button-disconnect-${integration.id}`}
              >
                <X className="w-3.5 h-3.5" />
              </Button>
            </>
          ) : (
            <Button 
              variant="default" 
              size="sm" 
              className="w-full"
              onClick={onConfigure}
              data-testid={`button-connect-${integration.id}`}
            >
              Connect
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
