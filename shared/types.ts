export type ChannelType = "messenger" | "whatsapp" | "instagram" | "webchat" | "sms" | "email" | "telegram" | "wechat" | "tiktok";

export interface Bot {
  id: string;
  userId: string;
  name: string;
  description?: string;
  hasMetaIntegration?: boolean;
  hasXIntegration?: boolean;
  connectedIntegrations?: string[];
  createdAt?: string;
  [key: string]: any;
}

export interface Flow {
  id: string;
  botId: string;
  name: string;
  folderId?: string | null;
  isEnabled: boolean;
  position: number;
  nodes: any[];
  edges: any[];
  updatedAt?: string;
}

export interface FlowFolder {
  id: string;
  botId: string;
  name: string;
  color?: string;
  parentId?: string | null;
  position: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ErrorLog {
  id: string;
  botId: string;
  flowId?: string | null;
  channel: string;
  contactId?: string;
  errorType: string;
  errorCode?: string;
  errorMessage: string;
  payload?: any;
  metadata?: any;
  createdAt?: string;
}

export interface Contact {
  id: string;
  botId: string;
  displayName?: string;
  email?: string;
  phone?: string;
  avatarUrl?: string;
  tags: string[];
  customFields: Record<string, any>;
  status: string;
  notes?: string;
  assignedTo?: string;
  subscribed: boolean;
  subscribedAt?: string;
  unsubscribedAt?: string;
  firstSeenAt?: string;
  lastSeenAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ContactIdentity {
  id: string;
  contactId: string;
  channel: ChannelType;
  channelContactId: string;
  channelUsername?: string;
  channelDisplayName?: string;
  channelAvatarUrl?: string;
  channelProfileData?: any;
  locale?: string;
  timezone?: string;
  messagesSent: number;
  messagesReceived: number;
  firstInteractionAt?: string;
  lastInteractionAt?: string;
  isActive: boolean;
  blockedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ContactWithIdentities extends Contact {
  identities?: ContactIdentity[];
}

export interface Tag {
  id: string;
  botId: string;
  name: string;
  description?: string;
  color?: string;
  category?: string;
  isSystem?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CustomFieldDefinition {
  id: string;
  botId: string;
  name: string;
  description?: string;
  fieldType: string;
  options?: string[];
  defaultValue?: any;
  isRequired?: boolean;
  isSystem?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Webhook {
  id: string;
  botId: string;
  name: string;
  url: string;
  method?: string;
  headers?: Record<string, string>;
  events?: string[];
  isEnabled: boolean;
  secret?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface EntryPoint {
  id: string;
  botId: string;
  name: string;
  type: string;
  flowId?: string;
  config?: any;
  clicks?: number;
  isEnabled: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Trigger {
  id: string;
  botId: string;
  name: string;
  type: string;
  flowId?: string;
  conditions?: any;
  isEnabled: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface DripCampaign {
  id: string;
  botId: string;
  name: string;
  description?: string;
  steps?: any[];
  isEnabled: boolean;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface MagicLink {
  id: string;
  botId: string;
  name: string;
  shortCode: string;
  destinationUrl: string;
  flowId?: string;
  clicks?: number;
  isEnabled: boolean;
  expiresAt?: string;
  createdAt?: string;
  updatedAt?: string;
}
