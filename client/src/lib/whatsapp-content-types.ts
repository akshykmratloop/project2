import { 
  Type, 
  Image, 
  CreditCard, 
  Keyboard, 
  Video, 
  List, 
  FileText,
  Clock,
  Paperclip,
  Zap,
  ShoppingCart,
  Store,
  MapPin,
  MessageSquare,
  Volume2,
  File,
  Tag,
  UserPlus,
  UserMinus,
  Bell,
  Hash,
  Database,
  Table2,
  BarChart3,
  MessageCircle,
  Send,
  GitBranch,
  Calendar,
  Shuffle,
  ArrowRight,
  MapPinned,
  Inbox,
  UserCog,
  Users,
  Star,
  Archive,
  Ban,
  Webhook,
  Link,
  Globe,
  LucideIcon
} from 'lucide-react';

export interface ContentBlock {
  id: string;
  type: ContentBlockType;
  payload: Record<string, any>;
}

export interface ActionItem {
  id: string;
  type: ActionItemType;
  config: Record<string, any>;
}

export type ContentBlockType = 
  | 'text'
  | 'image'
  | 'card'
  | 'user_input'
  | 'video'
  | 'options_list'
  | 'template_message'
  | 'typing'
  | 'audio'
  | 'file'
  | 'whatsapp_flows'
  | 'catalog'
  | 'products'
  | 'location';

export type ActionItemType =
  | 'add_tag'
  | 'remove_tag'
  | 'notify_admins'
  | 'set_custom_field'
  | 'clear_custom_field'
  | 'pipelines'
  | 'google_sheets'
  | 'log_events'
  | 'send_sms'
  | 'send_messenger'
  | 'send_instagram'
  | 'subscribe_broadcast'
  | 'unsubscribe_broadcast'
  | 'delete_contact'
  | 'api_request'
  | 'trigger_zapier'
  | 'trigger_make'
  | 'trigger_pabbly'
  | 'transfer_human'
  | 'transfer_bot'
  | 'assign_admin'
  | 'round_robin'
  | 'remove_assignment'
  | 'add_notes'
  | 'mark_follow_up'
  | 'archive'
  | 'block_contact'
  | 'start_flow'
  | 'start_step'
  | 'json_parse'
  | 'format_date'
  | 'random_generate'
  | 'char_count';

export interface ContentTypeConfig {
  id: ContentBlockType;
  name: string;
  icon: LucideIcon;
  description: string;
  hasSubmenu?: boolean;
  isPro?: boolean;
}

export interface ActionTypeConfig {
  id: ActionItemType;
  name: string;
  icon: LucideIcon;
  category: 'inbox' | 'tags' | 'fields' | 'integrations' | 'subscriptions' | 'contacts' | 'triggers' | 'flow' | 'tools';
}

export const CONTENT_TYPES: ContentTypeConfig[] = [
  { id: 'text', name: 'Text', icon: Type, description: 'Send a text message' },
  { id: 'image', name: 'Image', icon: Image, description: 'Send an image' },
  { id: 'card', name: 'Card', icon: CreditCard, description: 'Rich card with buttons' },
  { id: 'user_input', name: 'Get User Data', icon: Keyboard, description: 'Collect input from user' },
  { id: 'video', name: 'Video', icon: Video, description: 'Send a video' },
  { id: 'options_list', name: 'Options List', icon: List, description: 'Interactive list selection' },
  { id: 'template_message', name: 'Template Message', icon: FileText, description: 'Pre-approved template', isPro: true },
  { id: 'typing', name: 'Typing', icon: Clock, description: 'Show typing indicator' },
  { id: 'audio', name: 'Audio', icon: Volume2, description: 'Send audio file' },
  { id: 'file', name: 'File', icon: File, description: 'Send document or file' },
  { id: 'whatsapp_flows', name: 'WhatsApp Flows', icon: GitBranch, description: 'Interactive WhatsApp Flow' },
  { id: 'catalog', name: 'View Catalog', icon: Store, description: 'Show product catalog' },
  { id: 'products', name: 'Send Products', icon: ShoppingCart, description: 'Send specific products' },
  { id: 'location', name: 'Location', icon: MapPin, description: 'Send or request location' },
];

export const ACTION_TYPES: ActionTypeConfig[] = [
  { id: 'transfer_human', name: 'Transfer to Human', icon: UserCog, category: 'inbox' },
  { id: 'transfer_bot', name: 'Transfer to Bot', icon: MessageSquare, category: 'inbox' },
  { id: 'assign_admin', name: 'Assign to Admin', icon: Users, category: 'inbox' },
  { id: 'round_robin', name: 'Round Robin', icon: Shuffle, category: 'inbox' },
  { id: 'remove_assignment', name: 'Remove Assignment', icon: UserMinus, category: 'inbox' },
  { id: 'add_notes', name: 'Add Notes', icon: FileText, category: 'inbox' },
  { id: 'mark_follow_up', name: 'Mark as Follow Up', icon: Star, category: 'inbox' },
  { id: 'archive', name: 'Archive', icon: Archive, category: 'inbox' },
  { id: 'block_contact', name: 'Block Contact', icon: Ban, category: 'inbox' },
  
  { id: 'add_tag', name: 'Add Tag', icon: Tag, category: 'tags' },
  { id: 'remove_tag', name: 'Remove Tag', icon: Tag, category: 'tags' },
  
  { id: 'notify_admins', name: 'Notify Admins', icon: Bell, category: 'fields' },
  { id: 'set_custom_field', name: 'Set Custom Field', icon: Hash, category: 'fields' },
  { id: 'clear_custom_field', name: 'Clear Custom Field', icon: Hash, category: 'fields' },
  
  { id: 'pipelines', name: 'Pipelines', icon: Database, category: 'integrations' },
  { id: 'google_sheets', name: 'Google Sheets', icon: Table2, category: 'integrations' },
  { id: 'log_events', name: 'Log Custom Events', icon: BarChart3, category: 'integrations' },
  { id: 'send_sms', name: 'SMS', icon: MessageCircle, category: 'integrations' },
  { id: 'send_messenger', name: 'Messenger', icon: Send, category: 'integrations' },
  { id: 'send_instagram', name: 'Instagram', icon: Send, category: 'integrations' },
  
  { id: 'subscribe_broadcast', name: 'Subscribe to Broadcasts', icon: UserPlus, category: 'subscriptions' },
  { id: 'unsubscribe_broadcast', name: 'Unsubscribe from Broadcasts', icon: UserMinus, category: 'subscriptions' },
  
  { id: 'delete_contact', name: 'Delete Contact', icon: UserMinus, category: 'contacts' },
  
  { id: 'api_request', name: 'External API Request', icon: Webhook, category: 'triggers' },
  { id: 'trigger_zapier', name: 'Trigger Zapier', icon: Zap, category: 'triggers' },
  { id: 'trigger_make', name: 'Trigger Make', icon: Link, category: 'triggers' },
  { id: 'trigger_pabbly', name: 'Trigger Pabbly', icon: Globe, category: 'triggers' },
  
  { id: 'start_flow', name: 'Start Another Flow', icon: GitBranch, category: 'flow' },
  { id: 'start_step', name: 'Start Another Step', icon: ArrowRight, category: 'flow' },
  { id: 'json_parse', name: 'Get Data from JSON', icon: FileText, category: 'tools' },
  { id: 'format_date', name: 'Format Date', icon: Calendar, category: 'tools' },
  { id: 'random_generate', name: 'Generate Random', icon: Shuffle, category: 'tools' },
  { id: 'char_count', name: 'Character Counter', icon: Hash, category: 'tools' },
];

export const ACTION_CATEGORIES = [
  { id: 'inbox', name: 'Inbox' },
  { id: 'tags', name: 'Tags' },
  { id: 'fields', name: 'Custom Fields' },
  { id: 'integrations', name: 'Integrations' },
  { id: 'subscriptions', name: 'Subscriptions' },
  { id: 'contacts', name: 'Contacts' },
  { id: 'triggers', name: 'Triggers' },
  { id: 'flow', name: 'Flow Control' },
  { id: 'tools', name: 'Tools' },
] as const;

export function getActionsByCategory(category: string): ActionTypeConfig[] {
  return ACTION_TYPES.filter(a => a.category === category);
}

export function createContentBlock(type: ContentBlockType): ContentBlock {
  return {
    id: `block-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    type,
    payload: getDefaultPayload(type),
  };
}

export function getDefaultPayload(type: ContentBlockType): Record<string, any> {
  switch (type) {
    case 'text':
      return { text: '' };
    case 'image':
      return { url: '', caption: '' };
    case 'card':
      return { title: '', subtitle: '', imageUrl: '', buttons: [] };
    case 'user_input':
      return { variable: '', prompt: '' };
    case 'video':
      return { url: '', caption: '' };
    case 'options_list':
      return { header: '', body: '', button: 'Select', sections: [] };
    case 'template_message':
      return { templateId: '', variables: [] };
    case 'typing':
      return { duration: 2000 };
    case 'audio':
      return { url: '' };
    case 'file':
      return { url: '', filename: '' };
    case 'whatsapp_flows':
      return { flowId: '' };
    case 'catalog':
      return {};
    case 'products':
      return { productIds: [] };
    case 'location':
      return { latitude: 0, longitude: 0, name: '' };
    default:
      return {};
  }
}
