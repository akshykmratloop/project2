import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth";

export * from "./models/auth";
export * from "./models/chat";

// Bots created by users
export const bots = pgTable("bots", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(), // References users.id (auth table uses string ids)
  name: text("name").notNull(),
  description: text("description"),
  
  // Channel Configuration
  metaPageToken: text("meta_page_token"),
  metaVerifyToken: text("meta_verify_token"),
  xApiKey: text("x_api_key"),
  xApiSecret: text("x_api_secret"),
  xAccessToken: text("x_access_token"),
  xAccessSecret: text("x_access_secret"),

  // Facebook Messenger Settings
  messengerWelcomeFlowId: integer("messenger_welcome_flow_id"),
  messengerGreeting: text("messenger_greeting"),
  messengerConversationStarters: jsonb("messenger_conversation_starters").default([]),
  messengerPersistentMenu: jsonb("messenger_persistent_menu").default([]),
  messengerBotName: text("messenger_bot_name"),
  messengerBotImageUrl: text("messenger_bot_image_url"),

  // WhatsApp Settings
  whatsappPhoneNumberId: text("whatsapp_phone_number_id"),
  whatsappBusinessAccountId: text("whatsapp_business_account_id"),
  whatsappAccessToken: text("whatsapp_access_token"),
  whatsappVerifyToken: text("whatsapp_verify_token"),
  whatsappWelcomeFlowId: integer("whatsapp_welcome_flow_id"),
  whatsappGreeting: text("whatsapp_greeting"),
  whatsappQuickReplies: jsonb("whatsapp_quick_replies").default([]),
  whatsappBusinessProfile: jsonb("whatsapp_business_profile").default({}),

  // Instagram Settings
  instagramWelcomeFlowId: integer("instagram_welcome_flow_id"),
  instagramIcebreakers: jsonb("instagram_icebreakers").default([]),
  instagramStoryReplies: jsonb("instagram_story_replies").default([]),
  instagramAutoReplyKeywords: jsonb("instagram_auto_reply_keywords").default([]),
  instagramDmAutoReplyEnabled: boolean("instagram_dm_auto_reply_enabled").default(false),

  // Web Chat Widget Settings
  webchatEnabled: boolean("webchat_enabled").default(false),
  webchatWidgetName: text("webchat_widget_name"),
  webchatWelcomeHeading: text("webchat_welcome_heading"),
  webchatWelcomeTagline: text("webchat_welcome_tagline"),
  webchatReplyTime: text("webchat_reply_time").default("In a few minutes"),
  webchatBrandColor: text("webchat_brand_color").default("#6366f1"),
  webchatBubblePosition: text("webchat_bubble_position").default("right"),
  webchatBubbleType: text("webchat_bubble_type").default("standard"),
  webchatBubbleTitle: text("webchat_bubble_title").default("Chat with us"),
  webchatAvatarUrl: text("webchat_avatar_url"),
  webchatShowHeader: boolean("webchat_show_header").default(true),
  webchatShowComposer: boolean("webchat_show_composer").default(true),
  webchatShowLogoAsPersona: boolean("webchat_show_logo_as_persona").default(false),
  webchatSocialLinks: jsonb("webchat_social_links").default([]),
  webchatHeaderText: jsonb("webchat_header_text").default({}),
  webchatBusinessHours: jsonb("webchat_business_hours").default([]),
  webchatLiveModeEnabled: boolean("webchat_live_mode_enabled").default(true),
  webchatBodyShortcuts: jsonb("webchat_body_shortcuts").default([]),
  webchatFooterText: text("webchat_footer_text"),
  webchatAuthorizedDomains: jsonb("webchat_authorized_domains").default([]),
  webchatConversationStarters: jsonb("webchat_conversation_starters").default([]),
  webchatCustomCss: text("webchat_custom_css"),
  webchatWelcomeFlowId: integer("webchat_welcome_flow_id"),

  // SMS Channel Settings
  smsEnabled: boolean("sms_enabled").default(false),
  smsTwilioAccountSid: text("sms_twilio_account_sid"),
  smsTwilioAuthToken: text("sms_twilio_auth_token"),
  smsTwilioPhoneNumber: text("sms_twilio_phone_number"),
  smsWelcomeFlowId: integer("sms_welcome_flow_id"),
  smsWelcomeMessage: text("sms_welcome_message"),
  smsOptInKeywords: jsonb("sms_opt_in_keywords").default(['START', 'SUBSCRIBE', 'YES']),
  smsOptOutKeywords: jsonb("sms_opt_out_keywords").default(['STOP', 'UNSUBSCRIBE', 'CANCEL']),
  smsHelpKeywords: jsonb("sms_help_keywords").default(['HELP', 'INFO']),
  smsOptInMessage: text("sms_opt_in_message").default('You are now subscribed! Reply STOP to unsubscribe.'),
  smsOptOutMessage: text("sms_opt_out_message").default('You have been unsubscribed. Reply START to subscribe again.'),
  smsHelpMessage: text("sms_help_message").default('Reply STOP to unsubscribe or START to subscribe.'),
  smsQuietHoursEnabled: boolean("sms_quiet_hours_enabled").default(false),
  smsQuietHoursStart: text("sms_quiet_hours_start").default('21:00'),
  smsQuietHoursEnd: text("sms_quiet_hours_end").default('09:00'),
  smsQuietHoursTimezone: text("sms_quiet_hours_timezone").default('America/New_York'),
  smsMessageTemplates: jsonb("sms_message_templates").default([]),
  smsAutoReplies: jsonb("sms_auto_replies").default([]),
  smsComplianceDisclaimer: text("sms_compliance_disclaimer"),
  smsMaxMessagesPerDay: integer("sms_max_messages_per_day").default(100),

  // Email Channel Settings
  emailEnabled: boolean("email_enabled").default(false),
  emailProvider: text("email_provider").default("custom"), // gmail, microsoft, zoho, custom
  emailSmtpHost: text("email_smtp_host"),
  emailSmtpPort: integer("email_smtp_port").default(587),
  emailSmtpSecure: boolean("email_smtp_secure").default(true),
  emailSmtpUser: text("email_smtp_user"),
  emailSmtpPassword: text("email_smtp_password"),
  emailFromName: text("email_from_name"),
  emailFromAddress: text("email_from_address"),
  emailReplyToAddress: text("email_reply_to_address"),
  emailImapHost: text("email_imap_host"),
  emailImapPort: integer("email_imap_port").default(993),
  emailImapSecure: boolean("email_imap_secure").default(true),
  emailSignature: text("email_signature"),
  emailAutoReplyEnabled: boolean("email_auto_reply_enabled").default(false),
  emailAutoReplyMessage: text("email_auto_reply_message"),
  emailAutoReplySubject: text("email_auto_reply_subject"),
  emailWelcomeFlowId: integer("email_welcome_flow_id"),
  emailTemplates: jsonb("email_templates").default([]),
  emailForwardingRules: jsonb("email_forwarding_rules").default([]),
  emailFilters: jsonb("email_filters").default([]),

  // Telegram Channel Settings
  telegramEnabled: boolean("telegram_enabled").default(false),
  telegramBotToken: text("telegram_bot_token"),
  telegramBotUsername: text("telegram_bot_username"),
  telegramWelcomeFlowId: integer("telegram_welcome_flow_id"),
  telegramWelcomeMessage: text("telegram_welcome_message"),
  telegramCommands: jsonb("telegram_commands").default([]), // { command, description, flowId }
  telegramInlineKeyboards: jsonb("telegram_inline_keyboards").default([]),
  telegramGroupChatEnabled: boolean("telegram_group_chat_enabled").default(false),
  telegramChannelPostsEnabled: boolean("telegram_channel_posts_enabled").default(false),
  telegramWebhookSecret: text("telegram_webhook_secret"),
  telegramParseMode: text("telegram_parse_mode").default("HTML"), // HTML or Markdown
  telegramDisableNotification: boolean("telegram_disable_notification").default(false),
  telegramProtectContent: boolean("telegram_protect_content").default(false),

  // WeChat Channel Settings
  wechatEnabled: boolean("wechat_enabled").default(false),
  wechatAccountType: text("wechat_account_type").default("official"), // official, mini_program
  wechatAppId: text("wechat_app_id"),
  wechatAppSecret: text("wechat_app_secret"),
  wechatToken: text("wechat_token"),
  wechatEncodingAesKey: text("wechat_encoding_aes_key"),
  wechatWelcomeFlowId: integer("wechat_welcome_flow_id"),
  wechatWelcomeMessage: text("wechat_welcome_message"),
  wechatMenus: jsonb("wechat_menus").default([]), // Custom menu structure
  wechatAutoReplies: jsonb("wechat_auto_replies").default([]), // { keyword, replyType, content }
  wechatSubscribeReply: text("wechat_subscribe_reply"),
  wechatTemplateMessages: jsonb("wechat_template_messages").default([]),
  wechatMiniProgramAppId: text("wechat_mini_program_app_id"),
  wechatPayEnabled: boolean("wechat_pay_enabled").default(false),
  wechatPayMerchantId: text("wechat_pay_merchant_id"),

  // TikTok Channel Settings
  tiktokEnabled: boolean("tiktok_enabled").default(false),
  tiktokClientKey: text("tiktok_client_key"),
  tiktokClientSecret: text("tiktok_client_secret"),
  tiktokAccessToken: text("tiktok_access_token"),
  tiktokRefreshToken: text("tiktok_refresh_token"),
  tiktokOpenId: text("tiktok_open_id"),
  tiktokWelcomeFlowId: integer("tiktok_welcome_flow_id"),
  tiktokAutoReplyEnabled: boolean("tiktok_auto_reply_enabled").default(false),
  tiktokCommentAutoReply: jsonb("tiktok_comment_auto_reply").default([]), // { keyword, reply }
  tiktokDmAutoReply: text("tiktok_dm_auto_reply"),
  tiktokVideoKeywords: jsonb("tiktok_video_keywords").default([]), // Keywords to trigger on video comments
  tiktokFollowerWelcome: text("tiktok_follower_welcome"),
  tiktokLiveAutoReply: jsonb("tiktok_live_auto_reply").default([]),
  tiktokMentionAutoReply: text("tiktok_mention_auto_reply"),

  // Third-party Integrations
  // Stores only connection status and non-sensitive metadata (IDs, connection timestamps)
  // Sensitive credentials are stored in Replit secrets or encrypted storage
  integrations: jsonb("integrations").default({}),
  connectedIntegrations: jsonb("connected_integrations").default([]), // Array of connected integration IDs

  createdAt: timestamp("created_at").defaultNow(),
});

// Flow versions for the bots (nodes and edges)
export const flows = pgTable("flows", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id),
  name: text("name").notNull().default("Main Flow"),
  nodes: jsonb("nodes").default([]).notNull(), // React Flow nodes
  edges: jsonb("edges").default([]).notNull(), // React Flow edges
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const botsRelations = relations(bots, ({ many }) => ({
  flows: many(flows),
}));

export const flowsRelations = relations(flows, ({ one }) => ({
  bot: one(bots, {
    fields: [flows.botId],
    references: [bots.id],
  }),
}));

// Schemas
export const insertBotSchema = createInsertSchema(bots).omit({ id: true, createdAt: true });
export const insertFlowSchema = createInsertSchema(flows).omit({ id: true, updatedAt: true });

// Types
export type Bot = typeof bots.$inferSelect;
export type InsertBot = z.infer<typeof insertBotSchema>;
export type Flow = typeof flows.$inferSelect;
export type InsertFlow = z.infer<typeof insertFlowSchema>;

// API Types
export type CreateBotRequest = InsertBot;
export type UpdateFlowRequest = Partial<InsertFlow>;
