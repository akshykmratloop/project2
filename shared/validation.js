import { z } from 'zod';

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

// Zod Schemas for validation
export const insertBotSchema = z.object({
  name: z.string().min(1, "Bot name is required"),
  description: z.string().optional(),
  
  // Channel Configuration
  metaPageToken: z.string().optional(),
  metaVerifyToken: z.string().optional(),
  xApiKey: z.string().optional(),
  xApiSecret: z.string().optional(),
  xAccessToken: z.string().optional(),
  xAccessSecret: z.string().optional(),

  // Facebook Messenger Settings
  messengerWelcomeFlowId: z.number().optional(),
  messengerGreeting: z.string().optional(),
  messengerConversationStarters: z.array(z.any()).optional(),
  messengerPersistentMenu: z.array(z.any()).optional(),
  messengerBotName: z.string().optional(),
  messengerBotImageUrl: z.string().optional(),

  // WhatsApp Settings
  whatsappPhoneNumberId: z.string().optional(),
  whatsappBusinessAccountId: z.string().optional(),
  whatsappAccessToken: z.string().optional(),
  whatsappVerifyToken: z.string().optional(),
  whatsappWelcomeFlowId: z.number().optional(),
  whatsappGreeting: z.string().optional(),
  whatsappQuickReplies: z.array(z.any()).optional(),
  whatsappBusinessProfile: z.record(z.any()).optional(),

  // Instagram Settings
  instagramWelcomeFlowId: z.number().optional(),
  instagramIcebreakers: z.array(z.any()).optional(),
  instagramStoryReplies: z.array(z.any()).optional(),
  instagramAutoReplyKeywords: z.array(z.any()).optional(),
  instagramDmAutoReplyEnabled: z.boolean().optional(),

  // Web Chat Widget Settings
  webchatEnabled: z.boolean().optional(),
  webchatWidgetName: z.string().optional(),
  webchatWelcomeHeading: z.string().optional(),
  webchatWelcomeTagline: z.string().optional(),
  webchatReplyTime: z.string().optional(),
  webchatBrandColor: z.string().optional(),
  webchatBrandType: z.string().optional(),
  webchatBrandGradient: z.string().optional(),
  webchatBrandImageUrl: z.string().optional(),
  webchatBubblePosition: z.string().optional(),
  webchatBubbleType: z.string().optional(),
  webchatBubbleTitle: z.string().optional(),
  webchatAvatarUrl: z.string().optional(),
  webchatShowHeader: z.boolean().optional(),
  webchatAutoOpen: z.boolean().optional(),
  webchatAutoOpenDelay: z.number().optional(),
  webchatChatSounds: z.boolean().optional(),
  webchatMobileBreakpoint: z.number().optional(),
  webchatQuickReplies: z.array(z.any()).optional(),
  webchatWelcomeFlowId: z.number().optional(),
  webchatOfflineMessage: z.string().optional(),
  webchatOnlineStatus: z.string().optional(),
  webchatPreChatForm: z.record(z.any()).optional(),
  webchatFaqs: z.array(z.any()).optional(),
  webchatFaqSearchEnabled: z.boolean().optional(),

  // SMS Settings
  smsProviderAccountSid: z.string().optional(),
  smsProviderAuthToken: z.string().optional(),
  smsPhoneNumber: z.string().optional(),
  smsWelcomeFlowId: z.number().optional(),
  smsAutoReplyEnabled: z.boolean().optional(),
  smsKeywords: z.array(z.any()).optional(),

  // Email Settings
  emailSmtpHost: z.string().optional(),
  emailSmtpPort: z.number().optional(),
  emailSmtpUser: z.string().optional(),
  emailSmtpPass: z.string().optional(),
  emailFromAddress: z.string().optional(),
  emailFromName: z.string().optional(),
  emailWelcomeFlowId: z.number().optional(),
  emailSignature: z.string().optional(),

  // Telegram Settings
  telegramBotToken: z.string().optional(),
  telegramBotUsername: z.string().optional(),
  telegramWelcomeFlowId: z.number().optional(),
  telegramCommands: z.array(z.any()).optional(),
  telegramInlineMode: z.boolean().optional(),

  // WeChat Settings
  wechatAppId: z.string().optional(),
  wechatAppSecret: z.string().optional(),
  wechatWelcomeFlowId: z.number().optional(),
  wechatMenuConfig: z.record(z.any()).optional(),

  // TikTok Settings
  tiktokAccessToken: z.string().optional(),
  tiktokOpenId: z.string().optional(),
  tiktokWelcomeFlowId: z.number().optional(),
  tiktokAutoReplyEnabled: z.boolean().optional(),

  // AI Settings
  aiEnabled: z.boolean().optional(),
  aiProvider: z.string().optional(),
  aiModel: z.string().optional(),
  aiApiKey: z.string().optional(),
  aiSystemPrompt: z.string().optional(),
  aiTemperature: z.number().optional(),
  aiMaxTokens: z.number().optional(),
  aiKnowledgeBase: z.array(z.any()).optional(),
  aiFallbackFlowId: z.number().optional(),
  aiIntentDetection: z.boolean().optional(),
  aiSentimentAnalysis: z.boolean().optional(),

  // Global Bot Settings
  defaultFlowId: z.number().optional(),
  timezone: z.string().optional(),
  language: z.string().optional(),
  businessHours: z.record(z.any()).optional(),
  awayMessage: z.string().optional(),
  rateLimiting: z.record(z.any()).optional(),
  analytics: z.record(z.any()).optional(),
});

export const contactSearchSchema = z.object({
  botId: z.string().optional(),
  query: z.string().optional(),
  channel: z.enum(CHANNEL_TYPES).optional(),
  status: z.enum(CONTACT_STATUS).optional(),
  tags: z.array(z.string()).optional(),
  subscribed: z.boolean().optional(),
  limit: z.number().optional(),
  offset: z.number().optional()
});

export const mergeContactsSchema = z.object({
  sourceContactId: z.string(),
  targetContactId: z.string(),
  mergeReason: z.string().optional()
});
