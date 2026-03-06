import mongoose from 'mongoose';
import { z } from 'zod';

const { Schema } = mongoose;

// Channel types
export const CHANNEL_TYPES = [
  "messenger",
  "whatsapp", 
  "instagram",
  "webchat",
  "sms",
  "email",
  "telegram",
  "wechat",
  "tiktok"
];

export const CONTACT_STATUS = ["active", "inactive", "blocked", "merged"];

export const FOOTPRINT_EVENTS = [
  "first_contact",
  "message_sent",
  "message_received",
  "flow_triggered",
  "subscription_changed",
  "tag_added",
  "tag_removed",
  "custom_field_updated",
  "merged_from",
  "channel_linked"
];

// White-Label Partner Schema
const whitelabelPartnerSchema = new Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  ownerId: { type: String, required: true },
  status: { type: String, enum: ['active', 'inactive', 'suspended', 'trial'], default: 'trial' },
  domain: String,
  subdomain: String,
  contactEmail: String,
  contactPhone: String,
  companyName: String,
  companyWebsite: String,
  branding: {
    logoUrl: String,
    faviconUrl: String,
    appName: { type: String, default: 'Chatter-Box.ai' },
    tagline: String,
    lightTheme: {
      primary: { type: String, default: '195 90% 42%' },
      primaryForeground: { type: String, default: '0 0% 100%' },
      background: { type: String, default: '210 25% 98%' },
      foreground: { type: String, default: '215 25% 12%' },
      card: { type: String, default: '0 0% 100%' },
      cardForeground: { type: String, default: '215 25% 12%' },
      secondary: { type: String, default: '210 20% 96%' },
      secondaryForeground: { type: String, default: '215 25% 12%' },
      muted: { type: String, default: '210 20% 96%' },
      mutedForeground: { type: String, default: '215 16% 50%' },
      accent: { type: String, default: '195 80% 95%' },
      accentForeground: { type: String, default: '195 90% 30%' },
      destructive: { type: String, default: '0 84% 60%' },
      destructiveForeground: { type: String, default: '0 0% 100%' },
      border: { type: String, default: '210 20% 90%' },
      input: { type: String, default: '210 20% 90%' },
      ring: { type: String, default: '195 90% 42%' },
      radius: { type: String, default: '0.625rem' }
    },
    darkTheme: {
      primary: { type: String, default: '195 85% 50%' },
      primaryForeground: { type: String, default: '215 28% 10%' },
      background: { type: String, default: '215 28% 10%' },
      foreground: { type: String, default: '210 20% 96%' },
      card: { type: String, default: '215 28% 13%' },
      cardForeground: { type: String, default: '210 20% 96%' },
      secondary: { type: String, default: '215 25% 18%' },
      secondaryForeground: { type: String, default: '210 20% 96%' },
      muted: { type: String, default: '215 25% 18%' },
      mutedForeground: { type: String, default: '215 20% 60%' },
      accent: { type: String, default: '215 25% 18%' },
      accentForeground: { type: String, default: '195 85% 60%' },
      destructive: { type: String, default: '0 62% 40%' },
      destructiveForeground: { type: String, default: '210 20% 96%' },
      border: { type: String, default: '215 25% 20%' },
      input: { type: String, default: '215 25% 20%' },
      ring: { type: String, default: '195 85% 50%' },
      radius: { type: String, default: '0.625rem' }
    },
    fontFamily: { type: String, default: 'Plus Jakarta Sans' },
    fontFamilyDisplay: { type: String, default: 'Outfit' },
    customFontUrl: String,
    customCss: String
  },
  layout: {
    sidebarPosition: { type: String, enum: ['left', 'right'], default: 'left' },
    sidebarWidth: { type: Number, default: 240 },
    sidebarCollapsed: { type: Boolean, default: false },
    headerHeight: { type: Number, default: 64 },
    panelOrder: { type: [String], default: ['dashboard', 'inbox', 'contacts', 'broadcasts', 'ai-center', 'flows', 'tools', 'voice', 'analytics', 'settings'] },
    hiddenPanels: { type: [String], default: [] },
    dashboardWidgets: { type: [Object], default: [] },
    compactMode: { type: Boolean, default: false }
  },
  limits: {
    maxUsers: { type: Number, default: 50 },
    maxBots: { type: Number, default: 10 },
    maxContacts: { type: Number, default: 10000 },
    maxFlows: { type: Number, default: 100 }
  },
  stats: {
    totalUsers: { type: Number, default: 0 },
    totalBots: { type: Number, default: 0 },
    totalContacts: { type: Number, default: 0 },
    totalFlows: { type: Number, default: 0 }
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const WhitelabelPartner = mongoose.models.WhitelabelPartner || mongoose.model('WhitelabelPartner', whitelabelPartnerSchema);

// User Schema
const userSchema = new Schema({
  tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
  id: { type: String, required: true, unique: true },
  email: { type: String, sparse: true },
  passwordHash: String,
  firstName: String,
  lastName: String,
  profileImageUrl: String,
  authProvider: { type: String, enum: ['email', 'google', 'microsoft', 'apple', 'replit'], default: 'email' },
  googleId: { type: String, sparse: true },
  microsoftId: { type: String, sparse: true },
  appleId: { type: String, sparse: true },
  role: { type: String, enum: ['SYSTEM_ADMIN', 'SUPER_ADMIN', 'TENANT_OWNER', 'ADMIN', 'CX_MANAGER', 'AGENT', 'ANALYST', 'user'], default: 'user' },
  assignedRoleId: { type: Schema.Types.ObjectId, ref: 'AccessRole' },
  partnerId: { type: Schema.Types.ObjectId, ref: 'WhitelabelPartner' },
  resetToken: String,
  resetTokenExpiry: Date,
  emailVerified: { type: Boolean, default: false },
  phone: String,
  phoneVerified: { type: Boolean, default: false },
  emailVerificationCode: String,
  emailVerificationExpiry: Date,
  phoneVerificationCode: String,
  phoneVerificationExpiry: Date,
  twoFactorEnabled: { type: Boolean, default: false },
  twoFactorSecret: String,
  twoFactorBackupCodes: [String],
  suspendedAt: Date,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const User = mongoose.models.User || mongoose.model('User', userSchema);

// Bot Schema
const botSchema = new Schema({
  tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
  userId: { type: String, required: true },
  name: { type: String, required: true },
  description: String,
  
  // Channel Configuration
  metaPageToken: String,
  metaVerifyToken: String,
  xApiKey: String,
  xApiSecret: String,
  xAccessToken: String,
  xAccessSecret: String,

  // Facebook Messenger Settings
  messengerWelcomeFlowId: Number,
  messengerGreeting: String,
  messengerConversationStarters: { type: Array, default: [] },
  messengerPersistentMenu: { type: Array, default: [] },
  messengerBotName: String,
  messengerBotImageUrl: String,

  // WhatsApp Settings
  whatsappPhoneNumberId: String,
  whatsappBusinessAccountId: String,
  whatsappAccessToken: String,
  whatsappVerifyToken: String,
  whatsappWelcomeFlowId: Number,
  whatsappGreeting: String,
  whatsappQuickReplies: { type: Array, default: [] },
  whatsappBusinessProfile: { type: Object, default: {} },

  // Instagram Settings
  instagramWelcomeFlowId: Number,
  instagramIcebreakers: { type: Array, default: [] },
  instagramStoryReplies: { type: Array, default: [] },
  instagramAutoReplyKeywords: { type: Array, default: [] },
  instagramDmAutoReplyEnabled: { type: Boolean, default: false },

  // Web Chat Widget Settings
  webchatEnabled: { type: Boolean, default: false },
  webchatWidgetName: String,
  webchatWelcomeHeading: String,
  webchatWelcomeTagline: String,
  webchatReplyTime: { type: String, default: "In a few minutes" },
  webchatBrandColor: { type: String, default: "#6366f1" },
  webchatBrandType: { type: String, default: "color" },
  webchatBrandGradient: String,
  webchatBrandImageUrl: String,
  webchatBubblePosition: { type: String, default: "right" },
  webchatBubbleType: { type: String, default: "standard" },
  webchatBubbleTitle: { type: String, default: "Chat with us" },
  webchatAvatarUrl: String,
  webchatShowHeader: { type: Boolean, default: true },
  webchatShowComposer: { type: Boolean, default: true },
  webchatShowLogoAsPersona: { type: Boolean, default: false },
  webchatSocialLinks: { type: Array, default: [] },
  webchatHeaderText: { type: Object, default: {} },
  webchatBusinessHours: { type: Array, default: [] },
  webchatLiveModeEnabled: { type: Boolean, default: true },
  webchatBodyShortcuts: { type: Array, default: [] },
  webchatFooterText: String,
  webchatAuthorizedDomains: { type: Array, default: [] },
  webchatConversationStarters: { type: Array, default: [] },
  webchatCustomCss: String,
  webchatWelcomeFlowId: Number,

  // SMS Channel Settings
  smsEnabled: { type: Boolean, default: false },
  smsTwilioAccountSid: String,
  smsTwilioAuthToken: String,
  smsTwilioPhoneNumber: String,
  smsWelcomeFlowId: Number,
  smsWelcomeMessage: String,
  smsOptInKeywords: { type: Array, default: ['START', 'SUBSCRIBE', 'YES'] },
  smsOptOutKeywords: { type: Array, default: ['STOP', 'UNSUBSCRIBE', 'CANCEL'] },
  smsHelpKeywords: { type: Array, default: ['HELP', 'INFO'] },
  smsOptInMessage: { type: String, default: 'You are now subscribed! Reply STOP to unsubscribe.' },
  smsOptOutMessage: { type: String, default: 'You have been unsubscribed. Reply START to subscribe again.' },
  smsHelpMessage: { type: String, default: 'Reply STOP to unsubscribe or START to subscribe.' },
  smsQuietHoursEnabled: { type: Boolean, default: false },
  smsQuietHoursStart: { type: String, default: '21:00' },
  smsQuietHoursEnd: { type: String, default: '09:00' },
  smsQuietHoursTimezone: { type: String, default: 'America/New_York' },
  smsMessageTemplates: { type: Array, default: [] },
  smsAutoReplies: { type: Array, default: [] },
  smsComplianceDisclaimer: String,
  smsMaxMessagesPerDay: { type: Number, default: 100 },

  // Email Channel Settings
  emailEnabled: { type: Boolean, default: false },
  emailProvider: { type: String, default: "custom" },
  emailSmtpHost: String,
  emailSmtpPort: { type: Number, default: 587 },
  emailSmtpSecure: { type: Boolean, default: true },
  emailSmtpUser: String,
  emailSmtpPassword: String,
  emailFromName: String,
  emailFromAddress: String,
  emailReplyToAddress: String,
  emailImapHost: String,
  emailImapPort: { type: Number, default: 993 },
  emailImapSecure: { type: Boolean, default: true },
  emailSignature: String,
  emailAutoReplyEnabled: { type: Boolean, default: false },
  emailAutoReplyMessage: String,
  emailAutoReplySubject: String,
  emailWelcomeFlowId: Number,
  emailTemplates: { type: Array, default: [] },
  emailForwardingRules: { type: Array, default: [] },
  emailFilters: { type: Array, default: [] },

  // Telegram Channel Settings
  telegramEnabled: { type: Boolean, default: false },
  telegramBotToken: String,
  telegramBotUsername: String,
  telegramWelcomeFlowId: Number,
  telegramWelcomeMessage: String,
  telegramCommands: { type: Array, default: [] },
  telegramInlineKeyboards: { type: Array, default: [] },
  telegramGroupChatEnabled: { type: Boolean, default: false },
  telegramChannelPostsEnabled: { type: Boolean, default: false },
  telegramWebhookSecret: String,
  telegramParseMode: { type: String, default: "HTML" },
  telegramDisableNotification: { type: Boolean, default: false },
  telegramProtectContent: { type: Boolean, default: false },

  // WeChat Channel Settings
  wechatEnabled: { type: Boolean, default: false },
  wechatAccountType: { type: String, default: "official" },
  wechatAppId: String,
  wechatAppSecret: String,
  wechatToken: String,
  wechatEncodingAesKey: String,
  wechatWelcomeFlowId: Number,
  wechatWelcomeMessage: String,
  wechatMenus: { type: Array, default: [] },
  wechatAutoReplies: { type: Array, default: [] },
  wechatSubscribeReply: String,
  wechatTemplateMessages: { type: Array, default: [] },
  wechatMiniProgramAppId: String,
  wechatPayEnabled: { type: Boolean, default: false },
  wechatPayMerchantId: String,

  // TikTok Channel Settings
  tiktokEnabled: { type: Boolean, default: false },
  tiktokClientKey: String,
  tiktokClientSecret: String,
  tiktokAccessToken: String,
  tiktokRefreshToken: String,
  tiktokOpenId: String,
  tiktokWelcomeFlowId: Number,
  tiktokAutoReplyEnabled: { type: Boolean, default: false },
  tiktokCommentAutoReply: { type: Array, default: [] },
  tiktokDmAutoReply: String,
  tiktokVideoKeywords: { type: Array, default: [] },
  tiktokFollowerWelcome: String,
  tiktokLiveAutoReply: { type: Array, default: [] },
  tiktokMentionAutoReply: String,

  // Voice / IVR Channel Settings
  voiceEnabled: { type: Boolean, default: false },
  voicePlatform: { type: String, default: 'chatterbox' },
  voicePhoneNumber: String,
  voiceWelcomeMessage: { type: String, default: 'Thank you for calling. Please listen to the following options.' },
  voiceType: { type: String, default: 'alice' },
  voiceLanguage: { type: String, default: 'en-US' },
  voiceWelcomeFlowId: Number,
  voiceRecordCalls: { type: Boolean, default: false },
  voiceTranscribeEnabled: { type: Boolean, default: false },
  voiceMaxCallDuration: { type: Number, default: 3600 },
  voiceFallbackNumber: String,
  voiceMenuOptions: { type: Array, default: [] },

  // Chatter-Box.ai Native Voice
  cbVoicePhoneNumber: String,
  cbApiKey: String,
  cbAiAssistEnabled: { type: Boolean, default: true },
  cbSentimentAnalysis: { type: Boolean, default: false },
  cbSmartRouting: { type: Boolean, default: true },
  cbQueueMusic: { type: String, default: 'default' },

  // Third-party Voice Provider Credentials
  twilioAccountSid: String,
  twilioAuthToken: String,
  vonageApiKey: String,
  vonageApiSecret: String,
  vonageAppId: String,
  asteriskHost: String,
  asteriskPort: { type: String, default: '5060' },
  asteriskUsername: String,
  asteriskPassword: String,
  ciscoHost: String,
  ciscoUsername: String,
  ciscoPassword: String,

  // Third-party Integrations
  integrations: { type: Object, default: {} },
  connectedIntegrations: { type: Array, default: [] },

  createdAt: { type: Date, default: Date.now }
});

export const Bot = mongoose.models.Bot || mongoose.model('Bot', botSchema);

// Flow Folder Schema
const flowFolderSchema = new Schema({
  botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
  name: { type: String, required: true },
  color: { type: String, default: "#6366f1" },
  parentId: { type: Schema.Types.ObjectId, ref: 'FlowFolder' },
  position: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const FlowFolder = mongoose.models.FlowFolder || mongoose.model('FlowFolder', flowFolderSchema);

// Flow Schema
const flowSchema = new Schema({
  tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
  botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
  name: { type: String, default: "Main Flow" },
  folderId: { type: Schema.Types.ObjectId, ref: 'FlowFolder' },
  isEnabled: { type: Boolean, default: true },
  position: { type: Number, default: 0 },
  nodes: { type: Array, default: [] },
  edges: { type: Array, default: [] },
  updatedAt: { type: Date, default: Date.now }
});

export const Flow = mongoose.models.Flow || mongoose.model('Flow', flowSchema);

// Error Log Schema
const errorLogSchema = new Schema({
  botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
  flowId: { type: Schema.Types.ObjectId, ref: 'Flow' },
  channel: { type: String, required: true },
  contactId: String,
  errorType: { type: String, required: true },
  errorCode: String,
  errorMessage: { type: String, required: true },
  payload: { type: Object, default: {} },
  metadata: { type: Object, default: {} },
  createdAt: { type: Date, default: Date.now }
});

export const ErrorLog = mongoose.models.ErrorLog || mongoose.model('ErrorLog', errorLogSchema);

// Contact Schema
const contactSchema = new Schema({
  botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
  displayName: String,
  email: String,
  phone: String,
  avatarUrl: String,
  tags: { type: Array, default: [] },
  customFields: { type: Object, default: {} },
  status: { type: String, enum: CONTACT_STATUS, default: "active" },
  notes: String,
  assignedTo: String,
  subscribed: { type: Boolean, default: true },
  subscribedAt: Date,
  unsubscribedAt: Date,
  externalCrmId: String,
  crmSyncStatus: { type: String, enum: ['synced', 'pending', 'failed', 'not_synced'], default: 'not_synced' },
  crmLastSyncedAt: Date,
  firstSeenAt: { type: Date, default: Date.now },
  lastSeenAt: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const Contact = mongoose.models.Contact || mongoose.model('Contact', contactSchema);

// Contact Identity Schema
const contactIdentitySchema = new Schema({
  contactId: { type: Schema.Types.ObjectId, ref: 'Contact', required: true },
  channel: { type: String, enum: CHANNEL_TYPES, required: true },
  channelContactId: { type: String, required: true },
  channelUsername: String,
  channelDisplayName: String,
  channelAvatarUrl: String,
  channelProfileData: { type: Object, default: {} },
  locale: String,
  timezone: String,
  messagesSent: { type: Number, default: 0 },
  messagesReceived: { type: Number, default: 0 },
  firstInteractionAt: { type: Date, default: Date.now },
  lastInteractionAt: { type: Date, default: Date.now },
  isActive: { type: Boolean, default: true },
  blockedAt: Date,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const ContactIdentity = mongoose.models.ContactIdentity || mongoose.model('ContactIdentity', contactIdentitySchema);

// Contact Footprint Schema
const contactFootprintSchema = new Schema({
  identityId: { type: Schema.Types.ObjectId, ref: 'ContactIdentity', required: true },
  contactId: { type: Schema.Types.ObjectId, ref: 'Contact', required: true },
  eventType: { type: String, enum: FOOTPRINT_EVENTS, required: true },
  eventData: { type: Object, default: {} },
  channel: { type: String, enum: CHANNEL_TYPES, required: true },
  flowId: Number,
  conversationId: String,
  occurredAt: { type: Date, default: Date.now }
});

export const ContactFootprint = mongoose.models.ContactFootprint || mongoose.model('ContactFootprint', contactFootprintSchema);

// Contact Merge Event Schema
const contactMergeEventSchema = new Schema({
  targetContactId: { type: Schema.Types.ObjectId, ref: 'Contact', required: true },
  sourceContactId: { type: String, required: true },
  mergedBy: String,
  mergeReason: String,
  sourceSnapshot: { type: Object, default: {} },
  identitiesMoved: { type: Array, default: [] },
  createdAt: { type: Date, default: Date.now }
});

export const ContactMergeEvent = mongoose.models.ContactMergeEvent || mongoose.model('ContactMergeEvent', contactMergeEventSchema);

// Tag Schema
const tagSchema = new Schema({
  tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
  botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
  name: { type: String, required: true },
  description: String,
  color: { type: String, default: "#6366f1" },
  category: { type: String, enum: ["behavior", "engagement", "flow", "channel", "custom"], default: "custom" },
  isSystem: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const Tag = mongoose.models.Tag || mongoose.model('Tag', tagSchema);

// Tag Assignment Schema
const tagAssignmentSchema = new Schema({
  tagId: { type: Schema.Types.ObjectId, ref: 'Tag', required: true },
  entityType: { type: String, enum: ["contact", "conversation", "flow", "message"], required: true },
  entityId: { type: String, required: true },
  source: { type: String, enum: ["system", "flow", "manual", "rule"], default: "manual" },
  assignedBy: String,
  assignedAt: { type: Date, default: Date.now }
});

export const TagAssignment = mongoose.models.TagAssignment || mongoose.model('TagAssignment', tagAssignmentSchema);

// Custom Field Definition Schema
const customFieldDefinitionSchema = new Schema({
  tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
  botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
  name: { type: String, required: true },
  description: String,
  fieldType: { type: String, enum: ["text", "number", "date", "boolean", "select", "multiselect"], required: true },
  options: { type: Array, default: [] },
  defaultValue: Schema.Types.Mixed,
  isRequired: { type: Boolean, default: false },
  isSystem: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const CustomFieldDefinition = mongoose.models.CustomFieldDefinition || mongoose.model('CustomFieldDefinition', customFieldDefinitionSchema);

// Custom Field Value Schema
const customFieldValueSchema = new Schema({
  definitionId: { type: Schema.Types.ObjectId, ref: 'CustomFieldDefinition', required: true },
  contactId: { type: Schema.Types.ObjectId, ref: 'Contact', required: true },
  value: Schema.Types.Mixed,
  source: { type: String, enum: ["system", "flow", "manual", "rule"], default: "manual" },
  updatedBy: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const CustomFieldValue = mongoose.models.CustomFieldValue || mongoose.model('CustomFieldValue', customFieldValueSchema);

// Behavior Rule Schema
const behaviorRuleSchema = new Schema({
  botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
  name: { type: String, required: true },
  description: String,
  trigger: { type: String, required: true },
  conditions: { type: Object, default: {} },
  actions: { type: Array, default: [] },
  isEnabled: { type: Boolean, default: true },
  priority: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const BehaviorRule = mongoose.models.BehaviorRule || mongoose.model('BehaviorRule', behaviorRuleSchema);

// Webhook Schema
const webhookSchema = new Schema({
  botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
  name: { type: String, required: true },
  url: { type: String, required: true },
  method: { type: String, default: "POST" },
  headers: { type: Object, default: {} },
  events: { type: Array, default: [] },
  isEnabled: { type: Boolean, default: true },
  secret: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const Webhook = mongoose.models.Webhook || mongoose.model('Webhook', webhookSchema);

// Entry Point Schema
const entryPointSchema = new Schema({
  botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
  name: { type: String, required: true },
  type: { type: String, required: true },
  flowId: { type: Schema.Types.ObjectId, ref: 'Flow' },
  config: { type: Object, default: {} },
  clicks: { type: Number, default: 0 },
  isEnabled: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const EntryPoint = mongoose.models.EntryPoint || mongoose.model('EntryPoint', entryPointSchema);

// Trigger Schema
const triggerSchema = new Schema({
  botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
  name: { type: String, required: true },
  type: { type: String, required: true },
  flowId: { type: Schema.Types.ObjectId, ref: 'Flow' },
  conditions: { type: Object, default: {} },
  isEnabled: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const Trigger = mongoose.models.Trigger || mongoose.model('Trigger', triggerSchema);

// Drip Campaign Schema
const dripCampaignSchema = new Schema({
  botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
  name: { type: String, required: true },
  description: String,
  steps: { type: Array, default: [] },
  isEnabled: { type: Boolean, default: true },
  status: { type: String, default: "draft" },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const DripCampaign = mongoose.models.DripCampaign || mongoose.model('DripCampaign', dripCampaignSchema);

// Magic Link Schema
const magicLinkSchema = new Schema({
  botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
  name: { type: String, required: true },
  shortCode: { type: String, required: true, unique: true },
  destinationUrl: { type: String, required: true },
  flowId: { type: Schema.Types.ObjectId, ref: 'Flow' },
  clicks: { type: Number, default: 0 },
  isEnabled: { type: Boolean, default: true },
  expiresAt: Date,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const MagicLink = mongoose.models.MagicLink || mongoose.model('MagicLink', magicLinkSchema);

// Audience Segment Schema
const audienceSegmentSchema = new Schema({
  botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
  name: { type: String, required: true },
  description: String,
  conditions: { type: Object, default: {} },
  contactCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const AudienceSegment = mongoose.models.AudienceSegment || mongoose.model('AudienceSegment', audienceSegmentSchema);

// Poll Schema
const pollSchema = new Schema({
  botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
  name: { type: String, required: true },
  question: { type: String, required: true },
  options: { type: Array, default: [] },
  responses: { type: Object, default: {} },
  isEnabled: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const Poll = mongoose.models.Poll || mongoose.model('Poll', pollSchema);

// Survey Schema
const surveySchema = new Schema({
  botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
  name: { type: String, required: true },
  description: String,
  questions: { type: Array, default: [] },
  responses: { type: Array, default: [] },
  isEnabled: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const Survey = mongoose.models.Survey || mongoose.model('Survey', surveySchema);

// A/B Test Schema
const abTestSchema = new Schema({
  botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
  name: { type: String, required: true },
  description: String,
  variants: { type: Array, default: [] },
  metrics: { type: Object, default: {} },
  status: { type: String, default: "draft" },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const AbTest = mongoose.models.AbTest || mongoose.model('AbTest', abTestSchema);

// Broadcast Schema
const broadcastSchema = new Schema({
  tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
  botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
  name: { type: String, required: true },
  content: { type: Object, default: {} },
  channel: { type: String, enum: CHANNEL_TYPES },
  segmentId: { type: Schema.Types.ObjectId, ref: 'AudienceSegment' },
  scheduledAt: Date,
  sentAt: Date,
  status: { type: String, default: "draft" },
  stats: { type: Object, default: {} },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const Broadcast = mongoose.models.Broadcast || mongoose.model('Broadcast', broadcastSchema);

// Appointment Schema
const appointmentSchema = new Schema({
  botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
  contactId: { type: Schema.Types.ObjectId, ref: 'Contact' },
  title: { type: String, required: true },
  description: String,
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  status: { type: String, default: "scheduled" },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const Appointment = mongoose.models.Appointment || mongoose.model('Appointment', appointmentSchema);

// Keyword Schema
const keywordSchema = new Schema({
  botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
  keyword: { type: String, required: true },
  flowId: { type: Schema.Types.ObjectId, ref: 'Flow' },
  response: String,
  matchType: { type: String, default: "exact" },
  isEnabled: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const Keyword = mongoose.models.Keyword || mongoose.model('Keyword', keywordSchema);

// Live Chat Session Schema
const liveChatSessionSchema = new Schema({
  botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
  contactId: { type: Schema.Types.ObjectId, ref: 'Contact', required: true },
  agentId: String,
  status: { type: String, default: "waiting" },
  startedAt: { type: Date, default: Date.now },
  endedAt: Date,
  messages: { type: Array, default: [] },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const LiveChatSession = mongoose.models.LiveChatSession || mongoose.model('LiveChatSession', liveChatSessionSchema);

// Comment Automation Schema
const commentAutomationSchema = new Schema({
  botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
  name: { type: String, required: true },
  platform: { type: String, required: true },
  trigger: { type: Object, default: {} },
  response: { type: Object, default: {} },
  isEnabled: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const CommentAutomation = mongoose.models.CommentAutomation || mongoose.model('CommentAutomation', commentAutomationSchema);

// JSON API Config Schema
const jsonApiConfigSchema = new Schema({
  botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
  name: { type: String, required: true },
  endpoint: { type: String, required: true },
  method: { type: String, default: "GET" },
  headers: { type: Object, default: {} },
  body: { type: Object, default: {} },
  responseMapping: { type: Object, default: {} },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const JsonApiConfig = mongoose.models.JsonApiConfig || mongoose.model('JsonApiConfig', jsonApiConfigSchema);

// Bot Note Schema
const botNoteSchema = new Schema({
  botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
  userId: { type: String, required: true },
  content: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

export const BotNote = mongoose.models.BotNote || mongoose.model('BotNote', botNoteSchema);

// Flow Version Schema
const flowVersionSchema = new Schema({
  flowId: { type: Schema.Types.ObjectId, ref: 'Flow', required: true },
  version: { type: Number, required: true },
  nodes: { type: Array, default: [] },
  edges: { type: Array, default: [] },
  createdBy: String,
  createdAt: { type: Date, default: Date.now }
});

export const FlowVersion = mongoose.models.FlowVersion || mongoose.model('FlowVersion', flowVersionSchema);

// Flow Template Schema
const flowTemplateSchema = new Schema({
  name: { type: String, required: true },
  description: String,
  category: String,
  nodes: { type: Array, default: [] },
  edges: { type: Array, default: [] },
  thumbnail: String,
  isPublic: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

export const FlowTemplate = mongoose.models.FlowTemplate || mongoose.model('FlowTemplate', flowTemplateSchema);

// Notification Schema
const notificationSchema = new Schema({
  userId: { type: String, required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, default: "info" },
  isRead: { type: Boolean, default: false },
  link: String,
  createdAt: { type: Date, default: Date.now }
});

export const Notification = mongoose.models.Notification || mongoose.model('Notification', notificationSchema);

// Smart Delay Schema
const smartDelaySchema = new Schema({
  botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
  name: { type: String, required: true },
  delayType: { type: String, required: true },
  delayValue: { type: Number, required: true },
  conditions: { type: Object, default: {} },
  createdAt: { type: Date, default: Date.now }
});

export const SmartDelay = mongoose.models.SmartDelay || mongoose.model('SmartDelay', smartDelaySchema);

// Random Generator Schema
const randomGeneratorSchema = new Schema({
  botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
  name: { type: String, required: true },
  type: { type: String, required: true },
  options: { type: Array, default: [] },
  createdAt: { type: Date, default: Date.now }
});

export const RandomGenerator = mongoose.models.RandomGenerator || mongoose.model('RandomGenerator', randomGeneratorSchema);

// Contact Score Schema
const contactScoreSchema = new Schema({
  contactId: { type: Schema.Types.ObjectId, ref: 'Contact', required: true },
  botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
  score: { type: Number, default: 0 },
  factors: { type: Object, default: {} },
  updatedAt: { type: Date, default: Date.now }
});

export const ContactScore = mongoose.models.ContactScore || mongoose.model('ContactScore', contactScoreSchema);

// Data Export Schema
const dataExportSchema = new Schema({
  botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
  type: { type: String, required: true },
  status: { type: String, default: "pending" },
  fileUrl: String,
  filters: { type: Object, default: {} },
  createdAt: { type: Date, default: Date.now },
  completedAt: Date
});

export const DataExport = mongoose.models.DataExport || mongoose.model('DataExport', dataExportSchema);

// Bulk Import Schema
const bulkImportSchema = new Schema({
  botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
  type: { type: String, required: true },
  status: { type: String, default: "pending" },
  fileUrl: String,
  results: { type: Object, default: {} },
  createdAt: { type: Date, default: Date.now },
  completedAt: Date
});

export const BulkImport = mongoose.models.BulkImport || mongoose.model('BulkImport', bulkImportSchema);

// UTM Campaign Schema
const utmCampaignSchema = new Schema({
  botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
  name: { type: String, required: true },
  source: String,
  medium: String,
  campaign: String,
  term: String,
  content: String,
  clicks: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

export const UtmCampaign = mongoose.models.UtmCampaign || mongoose.model('UtmCampaign', utmCampaignSchema);

// GDPR Request Schema
const gdprRequestSchema = new Schema({
  botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
  contactId: { type: Schema.Types.ObjectId, ref: 'Contact', required: true },
  type: { type: String, required: true },
  status: { type: String, default: "pending" },
  requestedAt: { type: Date, default: Date.now },
  completedAt: Date
});

export const GdprRequest = mongoose.models.GdprRequest || mongoose.model('GdprRequest', gdprRequestSchema);

// Conversation Schema
const conversationSchema = new Schema({
  tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
  botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
  contactId: { type: Schema.Types.ObjectId, ref: 'Contact', required: true },
  channel: { type: String, enum: CHANNEL_TYPES, required: true },
  status: { type: String, default: "open" },
  messages: { type: Array, default: [] },
  resolvedByAI: { type: Boolean, default: null },
  escalatedToAgent: { type: Boolean, default: false },
  resolvedAt: { type: Date, default: null },
  revenueAssisted: { type: Number, default: 0 },
  flowId: { type: Schema.Types.ObjectId, ref: 'Flow' },
  flowDroppedOff: { type: Boolean, default: false },
  flowStepReached: { type: Number, default: 0 },
  flowTotalSteps: { type: Number, default: 0 },
  lastMessageAt: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const Conversation = mongoose.models.Conversation || mongoose.model('Conversation', conversationSchema);

// Message Schema
const messageSchema = new Schema({
  tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
  conversationId: { type: Schema.Types.ObjectId, ref: 'Conversation', required: true },
  senderId: String,
  senderType: { type: String, enum: ["user", "bot", "agent"], required: true },
  content: { type: Object, required: true },
  channel: { type: String, enum: CHANNEL_TYPES, required: true },
  status: { type: String, default: "sent" },
  metadata: { type: Object, default: {} },
  createdAt: { type: Date, default: Date.now }
});

export const Message = mongoose.models.Message || mongoose.model('Message', messageSchema);

// ============================================
// VocalFlow - IVR Voice Module Schemas
// ============================================

// Voice Call Log Schema
const voiceCallSchema = new Schema({
  botId: { type: String, required: true },
  userId: { type: String, required: true },
  callSid: String,
  callerNumber: String,
  calledNumber: String,
  direction: { type: String, enum: ['inbound', 'outbound'], default: 'inbound' },
  status: { type: String, enum: ['queued', 'ringing', 'in-progress', 'completed', 'failed', 'busy', 'no-answer', 'canceled'], default: 'queued' },
  duration: { type: Number, default: 0 },
  recordingUrl: String,
  transcription: String,
  sentiment: { type: String, enum: ['positive', 'neutral', 'negative', 'unknown'], default: 'unknown' },
  agentId: String,
  agentName: String,
  campaignId: String,
  flowId: String,
  flowPath: { type: Array, default: [] },
  ivrInputs: { type: Array, default: [] },
  tags: { type: Array, default: [] },
  notes: String,
  metadata: { type: Object, default: {} },
  startedAt: { type: Date, default: Date.now },
  answeredAt: Date,
  endedAt: Date,
  createdAt: { type: Date, default: Date.now }
});

export const VoiceCall = mongoose.models.VoiceCall || mongoose.model('VoiceCall', voiceCallSchema);

// Voice Agent Schema
const voiceAgentSchema = new Schema({
  botId: { type: String, required: true },
  userId: { type: String, required: true },
  name: { type: String, required: true },
  email: String,
  extension: String,
  status: { type: String, enum: ['online', 'offline', 'busy', 'away', 'on-call'], default: 'offline' },
  skills: { type: Array, default: [] },
  maxConcurrentCalls: { type: Number, default: 1 },
  currentCalls: { type: Number, default: 0 },
  totalCallsHandled: { type: Number, default: 0 },
  avgHandleTime: { type: Number, default: 0 },
  avatar: String,
  isActive: { type: Boolean, default: true },
  lastActiveAt: Date,
  createdAt: { type: Date, default: Date.now }
});

export const VoiceAgent = mongoose.models.VoiceAgent || mongoose.model('VoiceAgent', voiceAgentSchema);

// Voice IVR Flow Schema
const voiceFlowSchema = new Schema({
  botId: { type: String, required: true },
  userId: { type: String, required: true },
  name: { type: String, required: true },
  description: String,
  status: { type: String, enum: ['draft', 'active', 'paused', 'archived'], default: 'draft' },
  nodes: { type: Array, default: [] },
  edges: { type: Array, default: [] },
  welcomeMessage: String,
  voiceType: { type: String, default: 'alice' },
  language: { type: String, default: 'en-US' },
  isDefault: { type: Boolean, default: false },
  totalCalls: { type: Number, default: 0 },
  avgDuration: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const VoiceFlow = mongoose.models.VoiceFlow || mongoose.model('VoiceFlow', voiceFlowSchema);

// Voice Campaign Schema
const voiceCampaignSchema = new Schema({
  botId: { type: String, required: true },
  userId: { type: String, required: true },
  name: { type: String, required: true },
  description: String,
  type: { type: String, enum: ['outbound', 'blast', 'survey', 'reminder'], default: 'outbound' },
  status: { type: String, enum: ['draft', 'scheduled', 'running', 'paused', 'completed', 'canceled'], default: 'draft' },
  flowId: String,
  callerNumber: String,
  contacts: { type: Array, default: [] },
  totalContacts: { type: Number, default: 0 },
  contactsReached: { type: Number, default: 0 },
  contactsAnswered: { type: Number, default: 0 },
  avgDuration: { type: Number, default: 0 },
  scheduledAt: Date,
  startedAt: Date,
  completedAt: Date,
  settings: {
    maxRetries: { type: Number, default: 2 },
    retryInterval: { type: Number, default: 3600 },
    callsPerMinute: { type: Number, default: 5 },
    maxConcurrent: { type: Number, default: 3 },
    timeZone: { type: String, default: 'America/New_York' },
    callWindowStart: { type: String, default: '09:00' },
    callWindowEnd: { type: String, default: '17:00' }
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const VoiceCampaign = mongoose.models.VoiceCampaign || mongoose.model('VoiceCampaign', voiceCampaignSchema);

// SIP Trunk Schema
const sipTrunkSchema = new Schema({
  userId: { type: String, required: true },
  name: { type: String, required: true },
  provider: { type: String, enum: ['airtel_business', 'jio_enterprise', 'vi_business', 'custom'], required: true },
  status: { type: String, enum: ['active', 'inactive', 'configuring', 'error'], default: 'configuring' },
  host: { type: String, required: true },
  port: { type: Number, default: 5060 },
  transport: { type: String, enum: ['udp', 'tcp', 'tls'], default: 'udp' },
  username: String,
  password: String,
  realm: String,
  domain: String,
  outboundProxy: String,
  registrationEnabled: { type: Boolean, default: true },
  registrationInterval: { type: Number, default: 3600 },
  registrationExpires: { type: Number, default: 3600 },
  codecPreferences: { type: [String], default: ['G.711 (PCMU)', 'G.711 (PCMA)', 'G.729'] },
  dtmfMode: { type: String, enum: ['rfc2833', 'inband', 'info'], default: 'rfc2833' },
  maxChannels: { type: Number, default: 30 },
  activeChannels: { type: Number, default: 0 },
  callerIdName: String,
  callerIdNumber: String,
  providerConfig: {
    accountId: String,
    circuitId: String,
    region: { type: String, default: 'IN' },
    supportContact: String,
    contractId: String,
    bandwidthMbps: Number,
    qosEnabled: { type: Boolean, default: true }
  },
  lastRegisteredAt: Date,
  lastErrorMessage: String,
  notes: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const SIPTrunk = mongoose.models.SIPTrunk || mongoose.model('SIPTrunk', sipTrunkSchema);

// Virtual Number Schema
const virtualNumberSchema = new Schema({
  userId: { type: String, required: true },
  number: { type: String, required: true },
  displayNumber: String,
  countryCode: { type: String, default: '+91' },
  provider: { type: String, enum: ['airtel_business', 'jio_enterprise', 'vi_business', 'custom'], required: true },
  numberType: { type: String, enum: ['did', 'tollfree', 'mobile', 'landline', 'virtual'], default: 'did' },
  status: { type: String, enum: ['available', 'assigned', 'reserved', 'porting', 'suspended', 'released'], default: 'available' },
  sipTrunkId: { type: Schema.Types.ObjectId, ref: 'SIPTrunk' },
  assignedBotId: String,
  assignedBotName: String,
  assignedAgentId: String,
  assignedAgentName: String,
  assignedFlowId: String,
  capabilities: {
    voice: { type: Boolean, default: true },
    sms: { type: Boolean, default: false },
    fax: { type: Boolean, default: false },
    mms: { type: Boolean, default: false }
  },
  routing: {
    type: { type: String, enum: ['flow', 'agent', 'queue', 'external'], default: 'flow' },
    destination: String,
    fallbackNumber: String,
    ringTimeout: { type: Number, default: 30 },
    voicemailEnabled: { type: Boolean, default: false }
  },
  porting: {
    status: { type: String, enum: ['none', 'requested', 'pending', 'approved', 'completed', 'rejected'], default: 'none' },
    requestedAt: Date,
    completedAt: Date,
    fromProvider: String,
    toProvider: String,
    portingReference: String,
    notes: String
  },
  region: String,
  city: String,
  monthlyRate: { type: Number, default: 0 },
  currency: { type: String, default: 'INR' },
  tags: { type: [String], default: [] },
  notes: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const VirtualNumber = mongoose.models.VirtualNumber || mongoose.model('VirtualNumber', virtualNumberSchema);

// Access Role Schema - Custom roles with feature permissions
const accessRoleSchema = new Schema({
  name: { type: String, required: true },
  description: String,
  createdBy: { type: String, required: true },
  isSystem: { type: Boolean, default: false },
  permissions: {
    analytics: { view: { type: Boolean, default: false }, manage: { type: Boolean, default: false } },
    dashboard: { view: { type: Boolean, default: false }, manage: { type: Boolean, default: false } },
    inbox: { view: { type: Boolean, default: false }, reply: { type: Boolean, default: false }, assign: { type: Boolean, default: false }, manage: { type: Boolean, default: false } },
    contacts: { view: { type: Boolean, default: false }, create: { type: Boolean, default: false }, edit: { type: Boolean, default: false }, delete: { type: Boolean, default: false }, merge: { type: Boolean, default: false }, manage: { type: Boolean, default: false } },
    flows: { view: { type: Boolean, default: false }, create: { type: Boolean, default: false }, edit: { type: Boolean, default: false }, delete: { type: Boolean, default: false }, manage: { type: Boolean, default: false } },
    bots: { view: { type: Boolean, default: false }, create: { type: Boolean, default: false }, edit: { type: Boolean, default: false }, delete: { type: Boolean, default: false }, manage: { type: Boolean, default: false } },
    broadcasts: { view: { type: Boolean, default: false }, create: { type: Boolean, default: false }, send: { type: Boolean, default: false }, manage: { type: Boolean, default: false } },
    aiCenter: { view: { type: Boolean, default: false }, manage: { type: Boolean, default: false } },
    tools: { view: { type: Boolean, default: false }, configure: { type: Boolean, default: false }, manage: { type: Boolean, default: false } },
    settings: { view: { type: Boolean, default: false }, manage: { type: Boolean, default: false } },
    admins: { view: { type: Boolean, default: false }, inviteMembers: { type: Boolean, default: false }, manageRoles: { type: Boolean, default: false }, manage: { type: Boolean, default: false } },
    voice: { view: { type: Boolean, default: false }, campaigns: { type: Boolean, default: false }, settings: { type: Boolean, default: false }, manage: { type: Boolean, default: false } },
    whiteLabel: { view: { type: Boolean, default: false }, manage: { type: Boolean, default: false } },
    integrations: { view: { type: Boolean, default: false }, connect: { type: Boolean, default: false }, manage: { type: Boolean, default: false } },
    billing: { view: { type: Boolean, default: false }, manage: { type: Boolean, default: false } }
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const AccessRole = mongoose.models.AccessRole || mongoose.model('AccessRole', accessRoleSchema);

const tenantSchema = new Schema({
  name: { type: String, required: true },
  plan: { type: String, default: 'basic' },
  isActive: { type: Boolean, default: true },
  usageLimits: { type: Schema.Types.Mixed, default: {} },
  branding: { type: Schema.Types.Mixed, default: {} },
}, { timestamps: true });

export const Tenant = mongoose.models.Tenant || mongoose.model('Tenant', tenantSchema);

const usageMeterSchema = new Schema({
  tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
  metricType: { type: String, enum: ['AI_CALL', 'MESSAGE_SENT', 'ACTIVE_CONTACT'], required: true },
  quantity: { type: Number, required: true, default: 0 },
  period: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

usageMeterSchema.index({ tenantId: 1, metricType: 1, period: 1 }, { unique: true });

export const UsageMeter = mongoose.models.UsageMeter || mongoose.model('UsageMeter', usageMeterSchema);

const aiUsageLogSchema = new Schema({
  tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
  modelUsed: { type: String, required: true },
  tokensUsed: { type: Number, required: true, default: 0 },
  estimatedCost: { type: Number, required: true, default: 0 },
  conversationId: { type: String },
  createdAt: { type: Date, default: Date.now }
});

aiUsageLogSchema.index({ tenantId: 1, createdAt: -1 });

export const AIUsageLog = mongoose.models.AIUsageLog || mongoose.model('AIUsageLog', aiUsageLogSchema);

const featureFlagSchema = new Schema({
  tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
  featureName: { type: String, required: true },
  enabled: { type: Boolean, default: false }
});

featureFlagSchema.index({ tenantId: 1, featureName: 1 }, { unique: true });

export const FeatureFlag = mongoose.models.FeatureFlag || mongoose.model('FeatureFlag', featureFlagSchema);

// Custom Dashboard Schema
const customDashboardSchema = new Schema({
  tenantId: { type: String, required: true },
  userId: { type: String, required: true },
  name: { type: String, required: true },
  description: { type: String, default: '' },
  isDefault: { type: Boolean, default: false },
  isShared: { type: Boolean, default: false },
  layout: { type: String, enum: ['grid'], default: 'grid' },
  filters: {
    dateRange: { type: String, default: '30d' },
    botId: { type: String },
    channel: { type: String }
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

customDashboardSchema.index({ tenantId: 1, userId: 1 });

export const CustomDashboard = mongoose.models.CustomDashboard || mongoose.model('CustomDashboard', customDashboardSchema);

// Dashboard Widget Schema
const WIDGET_TYPES = ['kpi', 'bar_chart', 'line_chart', 'pie_chart', 'donut_chart', 'table', 'text', 'funnel', 'gauge', 'heatmap'];
const WIDGET_DATA_SOURCES = ['contacts', 'conversations', 'messages', 'bots', 'tags', 'custom_fields', 'flows', 'voice_calls', 'broadcasts', 'manual'];

const dashboardWidgetSchema = new Schema({
  tenantId: { type: String, required: true },
  dashboardId: { type: Schema.Types.ObjectId, ref: 'CustomDashboard', required: true },
  type: { type: String, enum: WIDGET_TYPES, required: true },
  title: { type: String, required: true },
  dataSource: { type: String, enum: WIDGET_DATA_SOURCES, default: 'manual' },
  metric: { type: String, default: 'count' },
  field: { type: String },
  groupBy: { type: String },
  filters: { type: Schema.Types.Mixed, default: {} },
  config: { type: Schema.Types.Mixed, default: {} },
  position: {
    x: { type: Number, default: 0 },
    y: { type: Number, default: 0 },
    w: { type: Number, default: 4 },
    h: { type: Number, default: 3 }
  },
  refreshInterval: { type: Number, default: 0 },
  content: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

dashboardWidgetSchema.index({ tenantId: 1, dashboardId: 1 });

export const DashboardWidget = mongoose.models.DashboardWidget || mongoose.model('DashboardWidget', dashboardWidgetSchema);

// Zod validation schemas for API requests
export const insertBotSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional()
});

export const insertFlowSchema = z.object({
  botId: z.string(),
  name: z.string().default("Main Flow"),
  nodes: z.array(z.any()).default([]),
  edges: z.array(z.any()).default([])
});

export const contactSearchSchema = z.object({
  botId: z.string(),
  query: z.string().optional(),
  channel: z.enum(CHANNEL_TYPES).optional(),
  status: z.enum(CONTACT_STATUS).optional(),
  tags: z.array(z.string()).optional(),
  subscribed: z.boolean().optional(),
  limit: z.number().min(1).max(100).default(50),
  offset: z.number().min(0).default(0)
});

export const mergeContactsSchema = z.object({
  sourceContactId: z.string(),
  targetContactId: z.string(),
  mergeReason: z.string().optional()
});

const loginActivitySchema = new Schema({
  userId: { type: String, required: true },
  email: { type: String, required: true },
  ipAddress: String,
  userAgent: String,
  status: { type: String, enum: ['success', 'failed'], required: true },
  failureReason: String,
  sessionId: String,
  location: Schema.Types.Mixed,
  tenantId: String,
  role: String,
  createdAt: { type: Date, default: Date.now }
});
loginActivitySchema.index({ userId: 1, createdAt: -1 });
loginActivitySchema.index({ tenantId: 1, createdAt: -1 });
loginActivitySchema.index({ email: 1, createdAt: -1 });
loginActivitySchema.index({ createdAt: 1 }, { expireAfterSeconds: 7776000 });
export const LoginActivity = mongoose.model('LoginActivity', loginActivitySchema);

const auditLogSchema = new Schema({
  userId: { type: String, required: true },
  email: String,
  tenantId: String,
  action: { type: String, required: true },
  targetType: String,
  targetId: String,
  details: Schema.Types.Mixed,
  ipAddress: String,
  createdAt: { type: Date, default: Date.now }
});
auditLogSchema.index({ tenantId: 1, createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });
auditLogSchema.index({ userId: 1, createdAt: -1 });
export const AuditLog = mongoose.model('AuditLog', auditLogSchema);

const systemSettingsSchema = new Schema({
  key: { type: String, required: true, unique: true },
  value: { type: Schema.Types.Mixed, required: true },
  updatedBy: String,
  updatedAt: { type: Date, default: Date.now }
});
export const SystemSettings = mongoose.model('SystemSettings', systemSettingsSchema);

const crmIntegrationSchema = new Schema({
  tenantId: { type: String, required: true },
  crmAppUrl: { type: String, required: true },
  apiKey: { type: String, required: true },
  inboundApiKey: { type: String, required: true },
  syncEnabled: { type: Boolean, default: true },
  syncDirection: { type: String, enum: ['bidirectional', 'push', 'pull'], default: 'bidirectional' },
  lastSyncAt: Date,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});
crmIntegrationSchema.index({ tenantId: 1 }, { unique: true });
export const CrmIntegration = mongoose.models.CrmIntegration || mongoose.model('CrmIntegration', crmIntegrationSchema);

const crmSyncLogSchema = new Schema({
  tenantId: String,
  direction: { type: String, enum: ['push', 'pull'] },
  contactId: Schema.Types.ObjectId,
  externalCrmId: String,
  status: { type: String, enum: ['success', 'failed', 'skipped', 'conflict'] },
  action: { type: String, enum: ['create', 'update', 'skip'] },
  errorMessage: String,
  contactEmail: String,
  contactName: String,
  createdAt: { type: Date, default: Date.now }
});
crmSyncLogSchema.index({ tenantId: 1, createdAt: -1 });
export const CrmSyncLog = mongoose.models.CrmSyncLog || mongoose.model('CrmSyncLog', crmSyncLogSchema);
