import { 
  MessageSquare, 
  Send, 
  Image, 
  Video, 
  Music, 
  FileText, 
  MapPin, 
  Phone, 
  List, 
  LayoutGrid, 
  CreditCard,
  Gift,
  ShoppingCart,
  Keyboard,
  MessageCircle,
  AtSign,
  Hash,
  Zap,
  Clock,
  Globe,
  Tag,
  UserPlus,
  UserMinus,
  ArrowRight,
  GitBranch,
  Sparkles,
  Type,
  Mail,
  Smartphone,
  LucideIcon
} from 'lucide-react';
import { SiMessenger, SiInstagram, SiWhatsapp, SiTelegram, SiWechat, SiTiktok } from 'react-icons/si';

export type ChannelType = 
  | 'omnichannel' 
  | 'messenger' 
  | 'instagram' 
  | 'whatsapp' 
  | 'telegram' 
  | 'wechat' 
  | 'tiktok' 
  | 'sms' 
  | 'email' 
  | 'webchat';

export type MessageSubtype = 
  | 'text'
  | 'quick_replies'
  | 'button_template'
  | 'generic_template'
  | 'media_template'
  | 'attachment'
  | 'template_message'
  | 'multi_product'
  | 'catalog'
  | 'coupon_code'
  | 'carousel'
  | 'interactive_list'
  | 'reply_buttons'
  | 'location'
  | 'inline_keyboard'
  | 'reply_keyboard'
  | 'poll'
  | 'contact'
  | 'sticker'
  | 'voice'
  | 'music_card'
  | 'news_article'
  | 'message_menu'
  | 'mms'
  | 'html_email';

export type TriggerType = 
  | 'welcome'
  | 'keyword'
  | 'comment_reply'
  | 'story_reply'
  | 'story_mention'
  | 'post_purchase'
  | 'event_update'
  | 'account_update';

export type ActionType = 
  | 'set_tag'
  | 'remove_tag'
  | 'set_custom_field'
  | 'subscribe'
  | 'unsubscribe'
  | 'notify_admin'
  | 'add_to_sequence';

export interface ChannelConfig {
  id: ChannelType;
  name: string;
  icon: any;
  color: string;
  bgColor: string;
  textLimit: number;
  supportedSubtypes: MessageSubtype[];
  requiresApproval?: boolean;
  messagingWindow?: number;
}

export const CHANNEL_CONFIGS: Record<ChannelType, ChannelConfig> = {
  omnichannel: {
    id: 'omnichannel',
    name: 'Omnichannel',
    icon: Globe,
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-500',
    textLimit: 640,
    supportedSubtypes: ['text', 'quick_replies', 'attachment'],
  },
  messenger: {
    id: 'messenger',
    name: 'Messenger',
    icon: SiMessenger,
    color: 'text-blue-600',
    bgColor: 'bg-blue-500',
    textLimit: 640,
    supportedSubtypes: [
      'text', 'quick_replies', 'button_template', 'generic_template',
      'media_template', 'attachment'
    ],
    messagingWindow: 24,
  },
  instagram: {
    id: 'instagram',
    name: 'Instagram',
    icon: SiInstagram,
    color: 'text-pink-600',
    bgColor: 'bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400',
    textLimit: 1000,
    supportedSubtypes: ['text', 'quick_replies', 'attachment'],
    messagingWindow: 24,
  },
  whatsapp: {
    id: 'whatsapp',
    name: 'WhatsApp',
    icon: SiWhatsapp,
    color: 'text-green-600',
    bgColor: 'bg-green-500',
    textLimit: 1600,
    supportedSubtypes: [
      'text', 'template_message', 'multi_product', 'catalog',
      'coupon_code', 'carousel', 'interactive_list', 'reply_buttons',
      'location', 'attachment'
    ],
    requiresApproval: true,
    messagingWindow: 24,
  },
  telegram: {
    id: 'telegram',
    name: 'Telegram',
    icon: SiTelegram,
    color: 'text-sky-600',
    bgColor: 'bg-sky-500',
    textLimit: 4096,
    supportedSubtypes: [
      'text', 'inline_keyboard', 'reply_keyboard', 'attachment',
      'poll', 'location', 'contact', 'sticker', 'voice'
    ],
  },
  wechat: {
    id: 'wechat',
    name: 'WeChat',
    icon: SiWechat,
    color: 'text-green-600',
    bgColor: 'bg-green-600',
    textLimit: 2048,
    supportedSubtypes: [
      'text', 'attachment', 'voice', 'music_card',
      'news_article', 'message_menu', 'location'
    ],
    messagingWindow: 48,
  },
  tiktok: {
    id: 'tiktok',
    name: 'TikTok',
    icon: SiTiktok,
    color: 'text-black dark:text-white',
    bgColor: 'bg-black',
    textLimit: 1000,
    supportedSubtypes: ['text'],
  },
  sms: {
    id: 'sms',
    name: 'SMS',
    icon: Smartphone,
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-500',
    textLimit: 160,
    supportedSubtypes: ['text', 'mms'],
  },
  email: {
    id: 'email',
    name: 'Email',
    icon: Mail,
    color: 'text-red-600',
    bgColor: 'bg-red-500',
    textLimit: 100000,
    supportedSubtypes: ['html_email', 'attachment'],
  },
  webchat: {
    id: 'webchat',
    name: 'Web Chat',
    icon: MessageCircle,
    color: 'text-violet-600',
    bgColor: 'bg-violet-500',
    textLimit: 10000,
    supportedSubtypes: [
      'text', 'quick_replies', 'button_template', 'generic_template',
      'attachment', 'carousel'
    ],
  },
};

export const CHANNEL_LIST = Object.values(CHANNEL_CONFIGS);

export interface MessageSubtypeConfig {
  id: MessageSubtype;
  name: string;
  icon: LucideIcon;
  description: string;
  channels: ChannelType[];
}

export const MESSAGE_SUBTYPE_CONFIGS: Record<MessageSubtype, MessageSubtypeConfig> = {
  text: {
    id: 'text',
    name: 'Text',
    icon: MessageSquare,
    description: 'Simple text message',
    channels: ['omnichannel', 'messenger', 'instagram', 'whatsapp', 'telegram', 'wechat', 'tiktok', 'sms', 'webchat'],
  },
  quick_replies: {
    id: 'quick_replies',
    name: 'Quick Replies',
    icon: Keyboard,
    description: 'Up to 10 tap-to-reply buttons',
    channels: ['omnichannel', 'messenger', 'instagram', 'webchat'],
  },
  button_template: {
    id: 'button_template',
    name: 'Button Template',
    icon: LayoutGrid,
    description: 'Text with up to 3 buttons',
    channels: ['messenger', 'webchat'],
  },
  generic_template: {
    id: 'generic_template',
    name: 'Generic Template',
    icon: CreditCard,
    description: 'Cards with image, title, buttons',
    channels: ['messenger', 'webchat'],
  },
  media_template: {
    id: 'media_template',
    name: 'Media Template',
    icon: Image,
    description: 'Image/video with optional button',
    channels: ['messenger'],
  },
  attachment: {
    id: 'attachment',
    name: 'Attachment',
    icon: FileText,
    description: 'Image, video, audio, or file',
    channels: ['omnichannel', 'messenger', 'instagram', 'whatsapp', 'telegram', 'wechat', 'email', 'webchat'],
  },
  template_message: {
    id: 'template_message',
    name: 'Template Message',
    icon: FileText,
    description: 'Pre-approved message template',
    channels: ['whatsapp'],
  },
  multi_product: {
    id: 'multi_product',
    name: 'Multi-Product',
    icon: ShoppingCart,
    description: 'Up to 30 products in 10 categories',
    channels: ['whatsapp'],
  },
  catalog: {
    id: 'catalog',
    name: 'Catalog',
    icon: LayoutGrid,
    description: 'Product catalog with buttons',
    channels: ['whatsapp'],
  },
  coupon_code: {
    id: 'coupon_code',
    name: 'Coupon Code',
    icon: Gift,
    description: 'One-click copy coupon',
    channels: ['whatsapp'],
  },
  carousel: {
    id: 'carousel',
    name: 'Carousel',
    icon: LayoutGrid,
    description: 'Swipeable cards',
    channels: ['whatsapp', 'webchat'],
  },
  interactive_list: {
    id: 'interactive_list',
    name: 'Interactive List',
    icon: List,
    description: 'Expandable list menu',
    channels: ['whatsapp'],
  },
  reply_buttons: {
    id: 'reply_buttons',
    name: 'Reply Buttons',
    icon: Keyboard,
    description: 'Up to 3 quick action buttons',
    channels: ['whatsapp'],
  },
  location: {
    id: 'location',
    name: 'Location',
    icon: MapPin,
    description: 'Share GPS coordinates',
    channels: ['whatsapp', 'telegram', 'wechat'],
  },
  inline_keyboard: {
    id: 'inline_keyboard',
    name: 'Inline Keyboard',
    icon: Keyboard,
    description: 'Buttons with callbacks/URLs',
    channels: ['telegram'],
  },
  reply_keyboard: {
    id: 'reply_keyboard',
    name: 'Reply Keyboard',
    icon: Keyboard,
    description: 'Custom keyboard buttons',
    channels: ['telegram'],
  },
  poll: {
    id: 'poll',
    name: 'Poll',
    icon: List,
    description: 'Poll or quiz',
    channels: ['telegram'],
  },
  contact: {
    id: 'contact',
    name: 'Contact',
    icon: Phone,
    description: 'Share phone contact',
    channels: ['telegram'],
  },
  sticker: {
    id: 'sticker',
    name: 'Sticker',
    icon: Image,
    description: 'WebP/animated sticker',
    channels: ['telegram'],
  },
  voice: {
    id: 'voice',
    name: 'Voice',
    icon: Music,
    description: 'Voice message',
    channels: ['telegram', 'wechat'],
  },
  music_card: {
    id: 'music_card',
    name: 'Music Card',
    icon: Music,
    description: 'Music with album art',
    channels: ['wechat'],
  },
  news_article: {
    id: 'news_article',
    name: 'News Article',
    icon: FileText,
    description: 'Up to 10 rich articles',
    channels: ['wechat'],
  },
  message_menu: {
    id: 'message_menu',
    name: 'Message Menu',
    icon: List,
    description: 'Interactive menu options',
    channels: ['wechat'],
  },
  mms: {
    id: 'mms',
    name: 'MMS',
    icon: Image,
    description: 'Text with media attachment',
    channels: ['sms'],
  },
  html_email: {
    id: 'html_email',
    name: 'HTML Email',
    icon: Mail,
    description: 'Rich HTML email content',
    channels: ['email'],
  },
};

export interface TriggerConfig {
  id: TriggerType;
  name: string;
  icon: LucideIcon;
  description: string;
  channels: ChannelType[];
}

export const TRIGGER_CONFIGS: Record<TriggerType, TriggerConfig> = {
  welcome: {
    id: 'welcome',
    name: 'Welcome Message',
    icon: MessageCircle,
    description: 'First message from new user',
    channels: ['omnichannel', 'messenger', 'instagram', 'whatsapp', 'telegram', 'webchat'],
  },
  keyword: {
    id: 'keyword',
    name: 'Keyword Trigger',
    icon: Hash,
    description: 'Matches specific words/phrases',
    channels: ['omnichannel', 'messenger', 'instagram', 'whatsapp', 'telegram', 'tiktok', 'webchat'],
  },
  comment_reply: {
    id: 'comment_reply',
    name: 'Comment Reply',
    icon: AtSign,
    description: 'User comments on post',
    channels: ['messenger', 'instagram'],
  },
  story_reply: {
    id: 'story_reply',
    name: 'Story Reply',
    icon: MessageCircle,
    description: 'User replies to story',
    channels: ['instagram'],
  },
  story_mention: {
    id: 'story_mention',
    name: 'Story Mention',
    icon: AtSign,
    description: 'User mentions in story',
    channels: ['instagram'],
  },
  post_purchase: {
    id: 'post_purchase',
    name: 'Post-Purchase',
    icon: ShoppingCart,
    description: 'After order completion',
    channels: ['messenger', 'whatsapp'],
  },
  event_update: {
    id: 'event_update',
    name: 'Event Update',
    icon: Clock,
    description: 'Confirmed event notification',
    channels: ['messenger'],
  },
  account_update: {
    id: 'account_update',
    name: 'Account Update',
    icon: UserPlus,
    description: 'Account status change',
    channels: ['messenger'],
  },
};

export interface ActionConfig {
  id: ActionType;
  name: string;
  icon: LucideIcon;
  description: string;
}

export const ACTION_CONFIGS: Record<ActionType, ActionConfig> = {
  set_tag: {
    id: 'set_tag',
    name: 'Add Tag',
    icon: Tag,
    description: 'Add tag to contact',
  },
  remove_tag: {
    id: 'remove_tag',
    name: 'Remove Tag',
    icon: Tag,
    description: 'Remove tag from contact',
  },
  set_custom_field: {
    id: 'set_custom_field',
    name: 'Set Custom Field',
    icon: Type,
    description: 'Update contact data',
  },
  subscribe: {
    id: 'subscribe',
    name: 'Subscribe',
    icon: UserPlus,
    description: 'Subscribe to sequence',
  },
  unsubscribe: {
    id: 'unsubscribe',
    name: 'Unsubscribe',
    icon: UserMinus,
    description: 'Unsubscribe from bot',
  },
  notify_admin: {
    id: 'notify_admin',
    name: 'Notify Admin',
    icon: Send,
    description: 'Send notification to team',
  },
  add_to_sequence: {
    id: 'add_to_sequence',
    name: 'Add to Sequence',
    icon: ArrowRight,
    description: 'Enroll in message sequence',
  },
};

export type FlowNodeType = 
  | 'start'
  | 'message'
  | 'input'
  | 'ai'
  | 'condition'
  | 'trigger'
  | 'action'
  | 'delay'
  | 'http_request'
  | 'go_to_flow'
  | 'split'
  | 'random';

export interface NodeTypeConfig {
  id: FlowNodeType;
  name: string;
  icon: LucideIcon;
  color: string;
  description: string;
  category: 'trigger' | 'message' | 'action' | 'logic';
}

export const NODE_TYPE_CONFIGS: Record<FlowNodeType, NodeTypeConfig> = {
  start: {
    id: 'start',
    name: 'Start',
    icon: Zap,
    color: 'bg-green-500',
    description: 'Flow entry point',
    category: 'trigger',
  },
  trigger: {
    id: 'trigger',
    name: 'Trigger',
    icon: Zap,
    color: 'bg-amber-500',
    description: 'Event-based trigger',
    category: 'trigger',
  },
  message: {
    id: 'message',
    name: 'Send Message',
    icon: MessageSquare,
    color: 'bg-blue-500',
    description: 'Send channel message',
    category: 'message',
  },
  input: {
    id: 'input',
    name: 'Collect Input',
    icon: Type,
    color: 'bg-orange-500',
    description: 'Ask user for input',
    category: 'message',
  },
  ai: {
    id: 'ai',
    name: 'AI Response',
    icon: Sparkles,
    color: 'bg-purple-600',
    description: 'AI-generated reply',
    category: 'message',
  },
  condition: {
    id: 'condition',
    name: 'Condition',
    icon: GitBranch,
    color: 'bg-gray-600',
    description: 'Logic branching',
    category: 'logic',
  },
  action: {
    id: 'action',
    name: 'Action',
    icon: Zap,
    color: 'bg-emerald-500',
    description: 'Perform action',
    category: 'action',
  },
  delay: {
    id: 'delay',
    name: 'Delay',
    icon: Clock,
    color: 'bg-slate-500',
    description: 'Wait before continuing',
    category: 'logic',
  },
  http_request: {
    id: 'http_request',
    name: 'HTTP Request',
    icon: Globe,
    color: 'bg-cyan-500',
    description: 'Call external API',
    category: 'action',
  },
  go_to_flow: {
    id: 'go_to_flow',
    name: 'Go to Flow',
    icon: ArrowRight,
    color: 'bg-indigo-500',
    description: 'Jump to another flow',
    category: 'logic',
  },
  split: {
    id: 'split',
    name: 'A/B Split',
    icon: GitBranch,
    color: 'bg-pink-500',
    description: 'Random path split',
    category: 'logic',
  },
  random: {
    id: 'random',
    name: 'Randomize',
    icon: GitBranch,
    color: 'bg-rose-500',
    description: 'Random message variant',
    category: 'message',
  },
};

export interface FlowNodeData {
  label?: string;
  channel: ChannelType;
  channelContent?: Record<ChannelType, ChannelMessageContent>;
  subtype?: MessageSubtype;
  triggerType?: TriggerType;
  actionType?: ActionType;
  question?: string;
  variable?: string;
  prompt?: string;
  value?: string;
  delayMinutes?: number;
  httpConfig?: HttpRequestConfig;
  targetFlowId?: number;
  keywords?: string[];
  splitPercentage?: number;
}

export interface ChannelMessageContent {
  text?: string;
  attachmentUrl?: string;
  attachmentType?: 'image' | 'video' | 'audio' | 'file';
  quickReplies?: QuickReply[];
  buttons?: Button[];
  cards?: Card[];
  templateId?: string;
  templateParams?: Record<string, string>;
  subject?: string;
  htmlBody?: string;
  pollQuestion?: string;
  pollOptions?: string[];
  location?: { lat: number; lng: number; label?: string };
}

export interface QuickReply {
  title: string;
  payload: string;
  imageUrl?: string;
}

export interface Button {
  type: 'url' | 'postback' | 'phone' | 'share';
  title: string;
  value: string;
}

export interface Card {
  title: string;
  subtitle?: string;
  imageUrl?: string;
  buttons?: Button[];
}

export interface HttpRequestConfig {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  url: string;
  headers?: Record<string, string>;
  body?: string;
  saveResponseTo?: string;
}

export function getChannelIcon(channel: ChannelType) {
  return CHANNEL_CONFIGS[channel]?.icon || Globe;
}

export function getChannelColor(channel: ChannelType) {
  return CHANNEL_CONFIGS[channel]?.bgColor || 'bg-gray-500';
}

export function getTextLimit(channel: ChannelType) {
  return CHANNEL_CONFIGS[channel]?.textLimit || 1000;
}

export function getSupportedSubtypes(channel: ChannelType): MessageSubtype[] {
  return CHANNEL_CONFIGS[channel]?.supportedSubtypes || ['text'];
}
