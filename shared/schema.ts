import { pgTable, text, serial, integer, boolean, timestamp, jsonb, pgEnum, uuid } from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth";

// Channel types enum for multi-channel contact identity
export const channelTypeEnum = pgEnum("channel_type", [
  "messenger",
  "whatsapp", 
  "instagram",
  "webchat",
  "sms",
  "email",
  "telegram",
  "wechat",
  "tiktok"
]);

// Contact status enum
export const contactStatusEnum = pgEnum("contact_status", [
  "active",
  "inactive",
  "blocked",
  "merged"
]);

// Footprint event types
export const footprintEventEnum = pgEnum("footprint_event", [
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
]);

export * from "./models/auth";
export * from "./models/chat";
import { conversations } from "./models/chat";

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
// Flow folders for organizing flows
export const flowFolders = pgTable("flow_folders", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id),
  name: text("name").notNull(),
  color: text("color").default("#6366f1"),
  parentId: integer("parent_id"),
  position: integer("position").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const flows = pgTable("flows", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id),
  name: text("name").notNull().default("Main Flow"),
  folderId: integer("folder_id").references(() => flowFolders.id),
  isEnabled: boolean("is_enabled").default(true),
  position: integer("position").default(0),
  nodes: jsonb("nodes").default([]).notNull(), // React Flow nodes
  edges: jsonb("edges").default([]).notNull(), // React Flow edges
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Error logs for tracking outbound message delivery failures
export const errorLogs = pgTable("error_logs", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id),
  flowId: integer("flow_id").references(() => flows.id),
  channel: text("channel").notNull(), // whatsapp, messenger, etc.
  contactId: text("contact_id"),
  errorType: text("error_type").notNull(), // delivery_failed, api_error, rate_limited, invalid_recipient, etc.
  errorCode: text("error_code"),
  errorMessage: text("error_message").notNull(),
  payload: jsonb("payload").default({}), // Original message payload
  metadata: jsonb("metadata").default({}), // Additional context
  createdAt: timestamp("created_at").defaultNow(),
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
export const insertFlowFolderSchema = createInsertSchema(flowFolders).omit({ id: true, createdAt: true, updatedAt: true });
export const insertErrorLogSchema = createInsertSchema(errorLogs).omit({ id: true, createdAt: true });

// Types
export type Bot = typeof bots.$inferSelect;
export type InsertBot = z.infer<typeof insertBotSchema>;
export type Flow = typeof flows.$inferSelect;
export type InsertFlow = z.infer<typeof insertFlowSchema>;
export type FlowFolder = typeof flowFolders.$inferSelect;
export type InsertFlowFolder = z.infer<typeof insertFlowFolderSchema>;
export type ErrorLog = typeof errorLogs.$inferSelect;
export type InsertErrorLog = z.infer<typeof insertErrorLogSchema>;

// API Types
export type CreateBotRequest = InsertBot;
export type UpdateFlowRequest = Partial<InsertFlow>;

// ==========================================
// CONTACTS - Multi-Channel Identity System
// ==========================================

// Unified contacts with system-generated ID
export const contacts = pgTable("contacts", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: "cascade" }),
  
  // Unified profile (merged from all channel identities)
  displayName: text("display_name"),
  email: text("email"),
  phone: text("phone"),
  avatarUrl: text("avatar_url"),
  
  // Tags and custom fields
  tags: jsonb("tags").default([]), // Array of tag strings
  customFields: jsonb("custom_fields").default({}), // Key-value pairs
  
  // Status and metadata
  status: contactStatusEnum("status").default("active"),
  notes: text("notes"),
  assignedTo: text("assigned_to"), // User ID of assigned agent
  
  // Subscription status
  subscribed: boolean("subscribed").default(true),
  subscribedAt: timestamp("subscribed_at"),
  unsubscribedAt: timestamp("unsubscribed_at"),
  
  // Timestamps
  firstSeenAt: timestamp("first_seen_at").defaultNow(),
  lastSeenAt: timestamp("last_seen_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Channel-specific identities linked to unified contact
export const contactIdentities = pgTable("contact_identities", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  contactId: uuid("contact_id").notNull().references(() => contacts.id, { onDelete: "cascade" }),
  
  // Channel identification
  channel: channelTypeEnum("channel").notNull(),
  channelContactId: text("channel_contact_id").notNull(), // The ID from the external channel
  
  // Channel-specific profile snapshot
  channelUsername: text("channel_username"),
  channelDisplayName: text("channel_display_name"),
  channelAvatarUrl: text("channel_avatar_url"),
  channelProfileData: jsonb("channel_profile_data").default({}), // Any additional channel-specific data
  
  // Channel-specific metadata
  locale: text("locale"),
  timezone: text("timezone"),
  
  // Engagement metrics for this channel
  messagesSent: integer("messages_sent").default(0),
  messagesReceived: integer("messages_received").default(0),
  
  // Timestamps for this channel
  firstInteractionAt: timestamp("first_interaction_at").defaultNow(),
  lastInteractionAt: timestamp("last_interaction_at").defaultNow(),
  
  // Status
  isActive: boolean("is_active").default(true),
  blockedAt: timestamp("blocked_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Activity footprints per channel identity
export const contactFootprints = pgTable("contact_footprints", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  identityId: uuid("identity_id").notNull().references(() => contactIdentities.id, { onDelete: "cascade" }),
  contactId: uuid("contact_id").notNull().references(() => contacts.id, { onDelete: "cascade" }),
  
  // Event information
  eventType: footprintEventEnum("event_type").notNull(),
  eventData: jsonb("event_data").default({}), // Event-specific payload
  
  // Context
  channel: channelTypeEnum("channel").notNull(),
  flowId: integer("flow_id"), // If triggered by a flow
  conversationId: text("conversation_id"),
  
  // Timestamps
  occurredAt: timestamp("occurred_at").defaultNow(),
});

// Merge history for audit trail
export const contactMergeEvents = pgTable("contact_merge_events", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  targetContactId: uuid("target_contact_id").notNull().references(() => contacts.id, { onDelete: "cascade" }),
  sourceContactId: uuid("source_contact_id").notNull(), // Original ID before merge (contact may be deleted)
  
  // Merge details
  mergedBy: text("merged_by"), // User ID who performed merge
  mergeReason: text("merge_reason"),
  sourceSnapshot: jsonb("source_snapshot").default({}), // Snapshot of source contact before merge
  identitiesMoved: jsonb("identities_moved").default([]), // Array of identity IDs that were moved
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations for contacts
export const contactsRelations = relations(contacts, ({ one, many }) => ({
  bot: one(bots, {
    fields: [contacts.botId],
    references: [bots.id],
  }),
  identities: many(contactIdentities),
  footprints: many(contactFootprints),
  mergeEvents: many(contactMergeEvents),
}));

export const contactIdentitiesRelations = relations(contactIdentities, ({ one, many }) => ({
  contact: one(contacts, {
    fields: [contactIdentities.contactId],
    references: [contacts.id],
  }),
  footprints: many(contactFootprints),
}));

export const contactFootprintsRelations = relations(contactFootprints, ({ one }) => ({
  contact: one(contacts, {
    fields: [contactFootprints.contactId],
    references: [contacts.id],
  }),
  identity: one(contactIdentities, {
    fields: [contactFootprints.identityId],
    references: [contactIdentities.id],
  }),
}));

export const contactMergeEventsRelations = relations(contactMergeEvents, ({ one }) => ({
  targetContact: one(contacts, {
    fields: [contactMergeEvents.targetContactId],
    references: [contacts.id],
  }),
}));

// Insert schemas for contacts
export const insertContactSchema = createInsertSchema(contacts).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  firstSeenAt: true,
  lastSeenAt: true
});

export const insertContactIdentitySchema = createInsertSchema(contactIdentities).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  firstInteractionAt: true,
  lastInteractionAt: true,
  messagesSent: true,
  messagesReceived: true
});

export const insertContactFootprintSchema = createInsertSchema(contactFootprints).omit({ 
  id: true, 
  occurredAt: true 
});

export const insertContactMergeEventSchema = createInsertSchema(contactMergeEvents).omit({ 
  id: true, 
  createdAt: true 
});

// Types for contacts
export type Contact = typeof contacts.$inferSelect;
export type InsertContact = z.infer<typeof insertContactSchema>;
export type ContactIdentity = typeof contactIdentities.$inferSelect;
export type InsertContactIdentity = z.infer<typeof insertContactIdentitySchema>;
export type ContactFootprint = typeof contactFootprints.$inferSelect;
export type InsertContactFootprint = z.infer<typeof insertContactFootprintSchema>;
export type ContactMergeEvent = typeof contactMergeEvents.$inferSelect;
export type InsertContactMergeEvent = z.infer<typeof insertContactMergeEventSchema>;

// Channel type helper
export type ChannelType = "messenger" | "whatsapp" | "instagram" | "webchat" | "sms" | "email" | "telegram" | "wechat" | "tiktok";
export type ContactStatus = "active" | "inactive" | "blocked" | "merged";
export type FootprintEvent = "first_contact" | "message_sent" | "message_received" | "flow_triggered" | "subscription_changed" | "tag_added" | "tag_removed" | "custom_field_updated" | "merged_from" | "channel_linked";

// Contact with identities (for API responses)
export type ContactWithIdentities = Contact & {
  identities: ContactIdentity[];
};

// Contact search/filter params
export const contactSearchSchema = z.object({
  botId: z.number(),
  query: z.string().optional(),
  channel: z.enum(["messenger", "whatsapp", "instagram", "webchat", "sms", "email", "telegram", "wechat", "tiktok"]).optional(),
  status: z.enum(["active", "inactive", "blocked", "merged"]).optional(),
  tags: z.array(z.string()).optional(),
  subscribed: z.boolean().optional(),
  limit: z.number().min(1).max(100).default(50),
  offset: z.number().min(0).default(0),
});
export type ContactSearchParams = z.infer<typeof contactSearchSchema>;

// Merge contacts request
export const mergeContactsSchema = z.object({
  sourceContactId: z.string().uuid(),
  targetContactId: z.string().uuid(),
  mergeReason: z.string().optional(),
});
export type MergeContactsRequest = z.infer<typeof mergeContactsSchema>;

// ==========================================
// TAGS & CUSTOM FIELDS SYSTEM
// ==========================================

// Tag category enum
export const tagCategoryEnum = pgEnum("tag_category", [
  "behavior",      // Auto-tagged based on user behavior
  "engagement",    // Engagement-related tags
  "flow",          // Flow/journey-related tags
  "channel",       // Channel-specific tags
  "custom"         // User-defined tags
]);

// Entity type enum for polymorphic assignments
export const entityTypeEnum = pgEnum("entity_type", [
  "contact",
  "conversation", 
  "flow",
  "message"
]);

// Tag source enum
export const tagSourceEnum = pgEnum("tag_source", [
  "system",     // Auto-tagged by system
  "flow",       // Tagged via flow action
  "manual",     // Manually tagged by user
  "rule"        // Tagged by behavior rule
]);

// Custom field type enum
export const fieldTypeEnum = pgEnum("field_type", [
  "text",
  "number",
  "date",
  "boolean",
  "select",     // Dropdown with options
  "multiselect" // Multiple selection
]);

// Behavior rule trigger enum
export const ruleTriggerEnum = pgEnum("rule_trigger", [
  "message_received",
  "message_sent",
  "flow_started",
  "flow_completed",
  "flow_abandoned",
  "link_clicked",
  "button_clicked",
  "subscription_changed",
  "first_contact",
  "response_time",
  "inactivity",
  "custom_event"
]);

// Tags definition table
export const tags = pgTable("tags", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: "cascade" }),
  
  name: text("name").notNull(),
  description: text("description"),
  color: text("color").default("#6366f1"), // Hex color for UI display
  category: tagCategoryEnum("category").default("custom"),
  
  // System vs custom
  isSystem: boolean("is_system").default(false), // System tags cannot be deleted
  
  // Auto-tagging rule (JSON: { trigger, conditions, ... })
  autoRule: jsonb("auto_rule").default(null),
  
  // Metadata
  usageCount: integer("usage_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Tag assignments (polymorphic - can tag any entity)
export const tagAssignments = pgTable("tag_assignments", {
  id: serial("id").primaryKey(),
  tagId: integer("tag_id").notNull().references(() => tags.id, { onDelete: "cascade" }),
  
  // Polymorphic reference
  entityType: entityTypeEnum("entity_type").notNull(),
  entityId: text("entity_id").notNull(), // UUID or integer ID as string
  
  // Assignment metadata
  source: tagSourceEnum("source").default("manual"),
  assignedBy: text("assigned_by"), // User ID or "system"
  
  // Context (optional)
  flowId: integer("flow_id"),
  ruleId: integer("rule_id"),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Custom field definitions
export const customFieldDefinitions = pgTable("custom_field_definitions", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: "cascade" }),
  
  key: text("key").notNull(), // Internal key (e.g., "customer_tier")
  label: text("label").notNull(), // Display label (e.g., "Customer Tier")
  description: text("description"),
  
  fieldType: fieldTypeEnum("field_type").default("text"),
  
  // Type-specific options
  options: jsonb("options").default([]), // For select/multiselect: [{ value, label }]
  defaultValue: text("default_value"),
  
  // Validation
  isRequired: boolean("is_required").default(false),
  validationRegex: text("validation_regex"),
  minValue: integer("min_value"), // For number type
  maxValue: integer("max_value"), // For number type
  
  // System vs custom
  isSystem: boolean("is_system").default(false),
  isCalculated: boolean("is_calculated").default(false), // System-calculated fields
  
  // Display order
  displayOrder: integer("display_order").default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Custom field values (per contact)
export const customFieldValues = pgTable("custom_field_values", {
  id: serial("id").primaryKey(),
  definitionId: integer("definition_id").notNull().references(() => customFieldDefinitions.id, { onDelete: "cascade" }),
  contactId: uuid("contact_id").notNull().references(() => contacts.id, { onDelete: "cascade" }),
  
  // Typed values (only one will be set based on field type)
  valueText: text("value_text"),
  valueNumber: integer("value_number"),
  valueDate: timestamp("value_date"),
  valueBoolean: boolean("value_boolean"),
  valueJson: jsonb("value_json").default(null), // For multiselect or complex values
  
  // Update tracking
  source: tagSourceEnum("source").default("manual"),
  lastUpdatedBy: text("last_updated_by"),
  
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Behavior rules for auto-tagging and field updates
export const behaviorRules = pgTable("behavior_rules", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: "cascade" }),
  
  name: text("name").notNull(),
  description: text("description"),
  
  // Trigger
  trigger: ruleTriggerEnum("trigger").notNull(),
  
  // Conditions (JSON: { field, operator, value }[])
  conditions: jsonb("conditions").default([]),
  
  // Actions (JSON: [{ type: "add_tag" | "remove_tag" | "set_field", ... }])
  actions: jsonb("actions").default([]),
  
  // Status
  isActive: boolean("is_active").default(true),
  
  // Stats
  timesTriggered: integer("times_triggered").default(0),
  lastTriggeredAt: timestamp("last_triggered_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations for tags system
export const tagsRelations = relations(tags, ({ one, many }) => ({
  bot: one(bots, {
    fields: [tags.botId],
    references: [bots.id],
  }),
  assignments: many(tagAssignments),
}));

export const tagAssignmentsRelations = relations(tagAssignments, ({ one }) => ({
  tag: one(tags, {
    fields: [tagAssignments.tagId],
    references: [tags.id],
  }),
}));

export const customFieldDefinitionsRelations = relations(customFieldDefinitions, ({ one, many }) => ({
  bot: one(bots, {
    fields: [customFieldDefinitions.botId],
    references: [bots.id],
  }),
  values: many(customFieldValues),
}));

export const customFieldValuesRelations = relations(customFieldValues, ({ one }) => ({
  definition: one(customFieldDefinitions, {
    fields: [customFieldValues.definitionId],
    references: [customFieldDefinitions.id],
  }),
  contact: one(contacts, {
    fields: [customFieldValues.contactId],
    references: [contacts.id],
  }),
}));

export const behaviorRulesRelations = relations(behaviorRules, ({ one }) => ({
  bot: one(bots, {
    fields: [behaviorRules.botId],
    references: [bots.id],
  }),
}));

// Insert schemas for tags system
export const insertTagSchema = createInsertSchema(tags).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  usageCount: true,
});

export const insertTagAssignmentSchema = createInsertSchema(tagAssignments).omit({
  id: true,
  createdAt: true,
});

export const insertCustomFieldDefinitionSchema = createInsertSchema(customFieldDefinitions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCustomFieldValueSchema = createInsertSchema(customFieldValues).omit({
  id: true,
  updatedAt: true,
});

export const insertBehaviorRuleSchema = createInsertSchema(behaviorRules).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  timesTriggered: true,
  lastTriggeredAt: true,
});

// Types for tags system
export type Tag = typeof tags.$inferSelect;
export type InsertTag = z.infer<typeof insertTagSchema>;
export type TagAssignment = typeof tagAssignments.$inferSelect;
export type InsertTagAssignment = z.infer<typeof insertTagAssignmentSchema>;
export type CustomFieldDefinition = typeof customFieldDefinitions.$inferSelect;
export type InsertCustomFieldDefinition = z.infer<typeof insertCustomFieldDefinitionSchema>;
export type CustomFieldValue = typeof customFieldValues.$inferSelect;
export type InsertCustomFieldValue = z.infer<typeof insertCustomFieldValueSchema>;
export type BehaviorRule = typeof behaviorRules.$inferSelect;
export type InsertBehaviorRule = z.infer<typeof insertBehaviorRuleSchema>;

// Helper types
export type TagCategory = "behavior" | "engagement" | "flow" | "channel" | "custom";
export type EntityType = "contact" | "conversation" | "flow" | "message";
export type TagSource = "system" | "flow" | "manual" | "rule";
export type FieldType = "text" | "number" | "date" | "boolean" | "select" | "multiselect";
export type RuleTrigger = "message_received" | "message_sent" | "flow_started" | "flow_completed" | "flow_abandoned" | "link_clicked" | "button_clicked" | "subscription_changed" | "first_contact" | "response_time" | "inactivity" | "custom_event";

// Tag with assignment count for UI
export type TagWithCount = Tag & {
  assignmentCount: number;
};

// Custom field with value for contact display
export type CustomFieldWithValue = CustomFieldDefinition & {
  value?: CustomFieldValue;
};

// Webhook event type enum
export const webhookEventEnum = pgEnum("webhook_event", [
  "message.received",
  "message.sent",
  "contact.created",
  "contact.updated",
  "flow.started",
  "flow.completed",
  "tag.added",
  "subscription.changed"
]);

// Webhooks table
export const webhooks = pgTable("webhooks", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: "cascade" }),
  
  name: text("name").notNull(),
  url: text("url").notNull(),
  secret: text("secret").notNull(),
  
  events: jsonb("events").default([]).$type<string[]>(),
  
  enabled: boolean("enabled").default(true),
  
  failCount: integer("fail_count").default(0),
  lastTriggeredAt: timestamp("last_triggered_at"),
  lastError: text("last_error"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Entry points table for trackable links
export const entryPoints = pgTable("entry_points", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: "cascade" }),
  
  name: text("name").notNull(),
  channel: text("channel").notNull(),
  url: text("url").notNull(),
  
  utmSource: text("utm_source"),
  utmMedium: text("utm_medium"),
  utmCampaign: text("utm_campaign"),
  
  clicks: integer("clicks").default(0),
  conversions: integer("conversions").default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations for webhooks and entry points
export const webhooksRelations = relations(webhooks, ({ one }) => ({
  bot: one(bots, {
    fields: [webhooks.botId],
    references: [bots.id],
  }),
}));

export const entryPointsRelations = relations(entryPoints, ({ one }) => ({
  bot: one(bots, {
    fields: [entryPoints.botId],
    references: [bots.id],
  }),
}));

// Insert schemas for webhooks and entry points
export const insertWebhookSchema = createInsertSchema(webhooks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  failCount: true,
  lastTriggeredAt: true,
  lastError: true,
});

export const insertEntryPointSchema = createInsertSchema(entryPoints).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  clicks: true,
  conversions: true,
});

// Types for webhooks and entry points
export type Webhook = typeof webhooks.$inferSelect;
export type InsertWebhook = z.infer<typeof insertWebhookSchema>;
export type EntryPoint = typeof entryPoints.$inferSelect;
export type InsertEntryPoint = z.infer<typeof insertEntryPointSchema>;

// Triggers table for automation rules
export const triggers = pgTable("triggers", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: "cascade" }),
  
  name: text("name").notNull(),
  description: text("description"),
  
  triggerType: text("trigger_type").notNull(), // message_received, keyword, button_click, time_based, etc.
  triggerConfig: jsonb("trigger_config").default({}).$type<Record<string, any>>(),
  
  actionType: text("action_type").notNull(), // send_message, start_flow, add_tag, set_field, etc.
  actionConfig: jsonb("action_config").default({}).$type<Record<string, any>>(),
  
  conditions: jsonb("conditions").default([]).$type<any[]>(), // Additional conditions to check
  
  enabled: boolean("enabled").default(true),
  priority: integer("priority").default(0),
  
  executionCount: integer("execution_count").default(0),
  lastExecutedAt: timestamp("last_executed_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Drip campaigns table
export const dripCampaigns = pgTable("drip_campaigns", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: "cascade" }),
  
  name: text("name").notNull(),
  description: text("description"),
  
  steps: jsonb("steps").default([]).$type<{
    id: string;
    delayMinutes: number;
    messageType: string;
    content: any;
    conditions?: any[];
  }[]>(),
  
  enrollmentTrigger: text("enrollment_trigger"), // tag_added, flow_completed, manual, etc.
  enrollmentConfig: jsonb("enrollment_config").default({}).$type<Record<string, any>>(),
  
  exitConditions: jsonb("exit_conditions").default([]).$type<any[]>(),
  
  enabled: boolean("enabled").default(false),
  
  enrolledCount: integer("enrolled_count").default(0),
  completedCount: integer("completed_count").default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Drip campaign enrollments
export const dripEnrollments = pgTable("drip_enrollments", {
  id: serial("id").primaryKey(),
  campaignId: integer("campaign_id").notNull().references(() => dripCampaigns.id, { onDelete: "cascade" }),
  contactId: uuid("contact_id").notNull().references(() => contacts.id, { onDelete: "cascade" }),
  
  currentStepIndex: integer("current_step_index").default(0),
  status: text("status").default("active"), // active, paused, completed, exited
  
  nextStepAt: timestamp("next_step_at"),
  
  enrolledAt: timestamp("enrolled_at").defaultNow(),
  completedAt: timestamp("completed_at"),
  exitedAt: timestamp("exited_at"),
  exitReason: text("exit_reason"),
});

// Magic links for deep linking
export const magicLinks = pgTable("magic_links", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: "cascade" }),
  
  name: text("name").notNull(),
  shortCode: text("short_code").notNull().unique(),
  
  targetFlowId: integer("target_flow_id"),
  targetUrl: text("target_url"),
  
  channel: text("channel"), // messenger, whatsapp, telegram, etc.
  
  tags: jsonb("tags").default([]).$type<string[]>(), // Tags to add when clicked
  customFields: jsonb("custom_fields").default({}).$type<Record<string, any>>(), // Fields to set
  
  expiresAt: timestamp("expires_at"),
  maxUses: integer("max_uses"),
  
  clicks: integer("clicks").default(0),
  uniqueClicks: integer("unique_clicks").default(0),
  conversions: integer("conversions").default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations for new tables
export const triggersRelations = relations(triggers, ({ one }) => ({
  bot: one(bots, {
    fields: [triggers.botId],
    references: [bots.id],
  }),
}));

export const dripCampaignsRelations = relations(dripCampaigns, ({ one, many }) => ({
  bot: one(bots, {
    fields: [dripCampaigns.botId],
    references: [bots.id],
  }),
  enrollments: many(dripEnrollments),
}));

export const dripEnrollmentsRelations = relations(dripEnrollments, ({ one }) => ({
  campaign: one(dripCampaigns, {
    fields: [dripEnrollments.campaignId],
    references: [dripCampaigns.id],
  }),
  contact: one(contacts, {
    fields: [dripEnrollments.contactId],
    references: [contacts.id],
  }),
}));

export const magicLinksRelations = relations(magicLinks, ({ one }) => ({
  bot: one(bots, {
    fields: [magicLinks.botId],
    references: [bots.id],
  }),
}));

// Insert schemas for new tables
export const insertTriggerSchema = createInsertSchema(triggers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  executionCount: true,
  lastExecutedAt: true,
});

export const insertDripCampaignSchema = createInsertSchema(dripCampaigns).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  enrolledCount: true,
  completedCount: true,
});

export const insertDripEnrollmentSchema = createInsertSchema(dripEnrollments).omit({
  id: true,
  enrolledAt: true,
  completedAt: true,
  exitedAt: true,
});

export const insertMagicLinkSchema = createInsertSchema(magicLinks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  clicks: true,
  uniqueClicks: true,
  conversions: true,
});

// Types for new tables
export type Trigger = typeof triggers.$inferSelect;
export type InsertTrigger = z.infer<typeof insertTriggerSchema>;
export type DripCampaign = typeof dripCampaigns.$inferSelect;
export type InsertDripCampaign = z.infer<typeof insertDripCampaignSchema>;
export type DripEnrollment = typeof dripEnrollments.$inferSelect;
export type InsertDripEnrollment = z.infer<typeof insertDripEnrollmentSchema>;
export type MagicLink = typeof magicLinks.$inferSelect;
export type InsertMagicLink = z.infer<typeof insertMagicLinkSchema>;

// ==========================================
// WAVE 1: Internal Tools Schemas
// ==========================================

// Audience Segments for targeted messaging
export const audienceSegments = pgTable("audience_segments", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: "cascade" }),
  
  name: text("name").notNull(),
  description: text("description"),
  
  filters: jsonb("filters").default([]).$type<{
    field: string;
    operator: string;
    value: any;
  }[]>(),
  
  matchType: text("match_type").default("all"), // all, any
  
  contactCount: integer("contact_count").default(0),
  lastCalculatedAt: timestamp("last_calculated_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Polls for interactive engagement
export const polls = pgTable("polls", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: "cascade" }),
  
  title: text("title").notNull(),
  description: text("description"),
  
  options: jsonb("options").default([]).$type<{
    id: string;
    text: string;
    votes: number;
  }[]>(),
  
  allowMultiple: boolean("allow_multiple").default(false),
  showResults: boolean("show_results").default(true),
  
  status: text("status").default("draft"), // draft, active, closed
  
  totalVotes: integer("total_votes").default(0),
  
  startsAt: timestamp("starts_at"),
  endsAt: timestamp("ends_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Poll responses
export const pollResponses = pgTable("poll_responses", {
  id: serial("id").primaryKey(),
  pollId: integer("poll_id").notNull().references(() => polls.id, { onDelete: "cascade" }),
  contactId: uuid("contact_id").references(() => contacts.id, { onDelete: "set null" }),
  
  selectedOptions: jsonb("selected_options").default([]).$type<string[]>(),
  
  respondedAt: timestamp("responded_at").defaultNow(),
});

// Surveys for detailed feedback
export const surveys = pgTable("surveys", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: "cascade" }),
  
  title: text("title").notNull(),
  description: text("description"),
  
  questions: jsonb("questions").default([]).$type<{
    id: string;
    type: string; // text, rating, multiple_choice, scale
    text: string;
    options?: string[];
    required?: boolean;
  }[]>(),
  
  thankYouMessage: text("thank_you_message"),
  
  status: text("status").default("draft"), // draft, active, closed
  
  responseCount: integer("response_count").default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Survey responses
export const surveyResponses = pgTable("survey_responses", {
  id: serial("id").primaryKey(),
  surveyId: integer("survey_id").notNull().references(() => surveys.id, { onDelete: "cascade" }),
  contactId: uuid("contact_id").references(() => contacts.id, { onDelete: "set null" }),
  
  answers: jsonb("answers").default({}).$type<Record<string, any>>(),
  
  completedAt: timestamp("completed_at").defaultNow(),
});

// Flow versions for versioning
export const flowVersions = pgTable("flow_versions", {
  id: serial("id").primaryKey(),
  flowId: integer("flow_id").notNull().references(() => flows.id, { onDelete: "cascade" }),
  
  versionNumber: integer("version_number").notNull(),
  name: text("name"),
  
  nodes: jsonb("nodes").default([]),
  edges: jsonb("edges").default([]),
  
  publishedAt: timestamp("published_at"),
  publishedBy: text("published_by"),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Contact scoring
export const contactScores = pgTable("contact_scores", {
  id: serial("id").primaryKey(),
  contactId: uuid("contact_id").notNull().references(() => contacts.id, { onDelete: "cascade" }),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: "cascade" }),
  
  score: integer("score").default(0),
  
  engagementScore: integer("engagement_score").default(0),
  conversionScore: integer("conversion_score").default(0),
  
  lastUpdated: timestamp("last_updated").defaultNow(),
});

// Automation jobs for scheduled tasks
export const automationJobs = pgTable("automation_jobs", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: "cascade" }),
  
  type: text("type").notNull(), // send_message, trigger_flow, add_tag, etc.
  
  payload: jsonb("payload").default({}),
  
  scheduledFor: timestamp("scheduled_for").notNull(),
  
  status: text("status").default("pending"), // pending, processing, completed, failed
  
  attempts: integer("attempts").default(0),
  lastError: text("last_error"),
  
  completedAt: timestamp("completed_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Appointments / Booking
export const appointments = pgTable("appointments", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: "cascade" }),
  contactId: uuid("contact_id").references(() => contacts.id, { onDelete: "set null" }),
  
  title: text("title").notNull(),
  description: text("description"),
  
  startsAt: timestamp("starts_at").notNull(),
  endsAt: timestamp("ends_at").notNull(),
  
  timezone: text("timezone").default("UTC"),
  
  status: text("status").default("scheduled"), // scheduled, confirmed, cancelled, completed
  
  reminderSent: boolean("reminder_sent").default(false),
  
  metadata: jsonb("metadata").default({}),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// A/B Tests
export const abTests = pgTable("ab_tests", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: "cascade" }),
  
  name: text("name").notNull(),
  description: text("description"),
  
  variants: jsonb("variants").default([]).$type<{
    id: string;
    name: string;
    weight: number;
    flowId?: number;
    content?: any;
    views: number;
    conversions: number;
  }[]>(),
  
  goal: text("goal"), // click, reply, conversion, custom
  
  status: text("status").default("draft"), // draft, running, paused, completed
  
  winningVariantId: text("winning_variant_id"),
  
  startsAt: timestamp("starts_at"),
  endsAt: timestamp("ends_at"),
  
  totalParticipants: integer("total_participants").default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Broadcasts for mass messaging
export const broadcasts = pgTable("broadcasts", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: "cascade" }),
  
  name: text("name").notNull(),
  
  channel: text("channel").notNull(), // messenger, whatsapp, sms, email, telegram
  
  content: jsonb("content").default({}), // Message content
  
  segmentId: integer("segment_id").references(() => audienceSegments.id, { onDelete: "set null" }),
  
  status: text("status").default("draft"), // draft, scheduled, sending, sent, failed
  
  scheduledFor: timestamp("scheduled_for"),
  sentAt: timestamp("sent_at"),
  
  recipientCount: integer("recipient_count").default(0),
  deliveredCount: integer("delivered_count").default(0),
  readCount: integer("read_count").default(0),
  clickCount: integer("click_count").default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Flow templates for quick start
export const flowTemplates = pgTable("flow_templates", {
  id: serial("id").primaryKey(),
  
  name: text("name").notNull(),
  description: text("description"),
  category: text("category").notNull(), // welcome, support, sales, engagement, etc.
  
  thumbnail: text("thumbnail"),
  
  nodes: jsonb("nodes").default([]),
  edges: jsonb("edges").default([]),
  
  isPublic: boolean("is_public").default(true),
  createdBy: text("created_by"),
  
  usageCount: integer("usage_count").default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Smart delays for timed actions
export const smartDelays = pgTable("smart_delays", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: "cascade" }),
  
  name: text("name").notNull(),
  
  delayType: text("delay_type").notNull(), // fixed, optimal_time, user_timezone
  delayMinutes: integer("delay_minutes"),
  
  optimalTimeWindow: jsonb("optimal_time_window").default({}).$type<{
    startHour?: number;
    endHour?: number;
    timezone?: string;
    daysOfWeek?: number[];
  }>(),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Keywords for auto-replies
export const keywords = pgTable("keywords", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: "cascade" }),
  
  keyword: text("keyword").notNull(),
  matchType: text("match_type").default("contains"), // exact, contains, starts_with, regex
  
  responseType: text("response_type").default("flow"), // flow, message, action
  responseFlowId: integer("response_flow_id"),
  responseMessage: text("response_message"),
  responseAction: jsonb("response_action").default({}),
  
  enabled: boolean("enabled").default(true),
  priority: integer("priority").default(0),
  
  triggerCount: integer("trigger_count").default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Bot comments/notes
export const botNotes = pgTable("bot_notes", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: "cascade" }),
  contactId: uuid("contact_id").references(() => contacts.id, { onDelete: "cascade" }),
  
  content: text("content").notNull(),
  
  createdBy: text("created_by"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Random generators for dynamic content
export const randomGenerators = pgTable("random_generators", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: "cascade" }),
  
  name: text("name").notNull(),
  
  type: text("type").notNull(), // list, number, weighted
  
  items: jsonb("items").default([]).$type<{
    value: string;
    weight?: number;
  }[]>(),
  
  numberMin: integer("number_min"),
  numberMax: integer("number_max"),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Notifications for admin alerts
export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  botId: integer("bot_id").references(() => bots.id, { onDelete: "cascade" }),
  
  type: text("type").notNull(), // new_message, error, milestone, reminder
  title: text("title").notNull(),
  message: text("message"),
  
  data: jsonb("data").default({}),
  
  read: boolean("read").default(false),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Live chat sessions
export const liveChatSessions = pgTable("live_chat_sessions", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: "cascade" }),
  contactId: uuid("contact_id").notNull().references(() => contacts.id, { onDelete: "cascade" }),
  conversationId: integer("conversation_id").references(() => conversations.id, { onDelete: "set null" }),
  
  assignedTo: text("assigned_to"), // Admin user ID
  
  status: text("status").default("waiting"), // waiting, active, resolved, abandoned
  
  priority: text("priority").default("normal"), // low, normal, high, urgent
  
  tags: jsonb("tags").default([]).$type<string[]>(),
  
  startedAt: timestamp("started_at").defaultNow(),
  endedAt: timestamp("ended_at"),
  
  resolution: text("resolution"),
  rating: integer("rating"),
  feedback: text("feedback"),
});

// Comment automation rules
export const commentAutomation = pgTable("comment_automation", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: "cascade" }),
  
  name: text("name").notNull(),
  platform: text("platform").notNull(), // facebook, instagram, tiktok, youtube
  
  triggerType: text("trigger_type").notNull(), // keyword, all_comments, first_comment
  keywords: jsonb("keywords").default([]).$type<string[]>(),
  
  responseType: text("response_type").default("reply"), // reply, dm, both
  responseMessage: text("response_message"),
  responseFlowId: integer("response_flow_id"),
  
  enabled: boolean("enabled").default(true),
  
  replyCount: integer("reply_count").default(0),
  dmCount: integer("dm_count").default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// JSON API configurations
export const jsonApiConfigs = pgTable("json_api_configs", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: "cascade" }),
  
  name: text("name").notNull(),
  
  url: text("url").notNull(),
  method: text("method").default("GET"),
  headers: jsonb("headers").default({}),
  body: jsonb("body").default({}),
  
  responseMapping: jsonb("response_mapping").default({}).$type<{
    path: string;
    targetField: string;
  }[]>(),
  
  cacheMinutes: integer("cache_minutes").default(0),
  
  lastCallAt: timestamp("last_call_at"),
  lastResponse: jsonb("last_response").default({}),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Wave 3: Data exports tracking
export const dataExports = pgTable("data_exports", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull(),
  
  exportType: text("export_type").notNull(), // contacts, conversations, analytics
  format: text("format").notNull().default("csv"), // csv, json
  fields: jsonb("fields").default([]).$type<string[]>(),
  
  status: text("status").default("pending"), // pending, processing, completed, failed
  
  fileUrl: text("file_url"),
  recordCount: integer("record_count").default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

// Wave 3: Bulk imports tracking
export const bulkImports = pgTable("bulk_imports", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull(),
  
  importType: text("import_type").notNull(), // contacts
  
  status: text("status").default("pending"), // pending, mapping, importing, completed, failed
  
  totalRecords: integer("total_records").default(0),
  importedRecords: integer("imported_records").default(0),
  failedRecords: integer("failed_records").default(0),
  
  columnMapping: jsonb("column_mapping").default({}).$type<Record<string, string>>(),
  errors: jsonb("errors").default([]).$type<{ row: number; error: string }[]>(),
  
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

// Wave 3: UTM campaign tracking
export const utmCampaigns = pgTable("utm_campaigns", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: "cascade" }),
  
  name: text("name").notNull(),
  
  utmSource: text("utm_source").notNull(),
  utmMedium: text("utm_medium").notNull(),
  utmCampaign: text("utm_campaign").notNull(),
  utmContent: text("utm_content"),
  utmTerm: text("utm_term"),
  
  baseUrl: text("base_url").notNull(),
  generatedUrl: text("generated_url").notNull(),
  
  clicks: integer("clicks").default(0),
  conversions: integer("conversions").default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Wave 3: GDPR data requests
export const gdprRequests = pgTable("gdpr_requests", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: "cascade" }),
  
  requestType: text("request_type").notNull(), // access, export, deletion
  email: text("email").notNull(),
  
  status: text("status").default("pending"), // pending, processing, completed
  
  requestedBy: text("requested_by").notNull(),
  requestedAt: timestamp("requested_at").defaultNow(),
  processedAt: timestamp("processed_at"),
  
  notes: text("notes"),
});

// Wave 1 Relations
export const audienceSegmentsRelations = relations(audienceSegments, ({ one }) => ({
  bot: one(bots, { fields: [audienceSegments.botId], references: [bots.id] }),
}));

export const pollsRelations = relations(polls, ({ one, many }) => ({
  bot: one(bots, { fields: [polls.botId], references: [bots.id] }),
  responses: many(pollResponses),
}));

export const pollResponsesRelations = relations(pollResponses, ({ one }) => ({
  poll: one(polls, { fields: [pollResponses.pollId], references: [polls.id] }),
  contact: one(contacts, { fields: [pollResponses.contactId], references: [contacts.id] }),
}));

export const surveysRelations = relations(surveys, ({ one, many }) => ({
  bot: one(bots, { fields: [surveys.botId], references: [bots.id] }),
  responses: many(surveyResponses),
}));

export const surveyResponsesRelations = relations(surveyResponses, ({ one }) => ({
  survey: one(surveys, { fields: [surveyResponses.surveyId], references: [surveys.id] }),
  contact: one(contacts, { fields: [surveyResponses.contactId], references: [contacts.id] }),
}));

export const flowVersionsRelations = relations(flowVersions, ({ one }) => ({
  flow: one(flows, { fields: [flowVersions.flowId], references: [flows.id] }),
}));

export const abTestsRelations = relations(abTests, ({ one }) => ({
  bot: one(bots, { fields: [abTests.botId], references: [bots.id] }),
}));

export const broadcastsRelations = relations(broadcasts, ({ one }) => ({
  bot: one(bots, { fields: [broadcasts.botId], references: [bots.id] }),
  segment: one(audienceSegments, { fields: [broadcasts.segmentId], references: [audienceSegments.id] }),
}));

export const liveChatSessionsRelations = relations(liveChatSessions, ({ one }) => ({
  bot: one(bots, { fields: [liveChatSessions.botId], references: [bots.id] }),
  contact: one(contacts, { fields: [liveChatSessions.contactId], references: [contacts.id] }),
  conversation: one(conversations, { fields: [liveChatSessions.conversationId], references: [conversations.id] }),
}));

// Wave 1 Insert Schemas
export const insertAudienceSegmentSchema = createInsertSchema(audienceSegments).omit({
  id: true, createdAt: true, updatedAt: true, contactCount: true, lastCalculatedAt: true,
});

export const insertPollSchema = createInsertSchema(polls).omit({
  id: true, createdAt: true, updatedAt: true, totalVotes: true,
});

export const insertPollResponseSchema = createInsertSchema(pollResponses).omit({
  id: true, respondedAt: true,
});

export const insertSurveySchema = createInsertSchema(surveys).omit({
  id: true, createdAt: true, updatedAt: true, responseCount: true,
});

export const insertSurveyResponseSchema = createInsertSchema(surveyResponses).omit({
  id: true, completedAt: true,
});

export const insertFlowVersionSchema = createInsertSchema(flowVersions).omit({
  id: true, createdAt: true,
});

export const insertContactScoreSchema = createInsertSchema(contactScores).omit({
  id: true, lastUpdated: true,
});

export const insertAutomationJobSchema = createInsertSchema(automationJobs).omit({
  id: true, createdAt: true, completedAt: true, attempts: true, lastError: true,
});

export const insertAppointmentSchema = createInsertSchema(appointments).omit({
  id: true, createdAt: true, updatedAt: true, reminderSent: true,
});

export const insertAbTestSchema = createInsertSchema(abTests).omit({
  id: true, createdAt: true, updatedAt: true, totalParticipants: true, winningVariantId: true,
});

export const insertBroadcastSchema = createInsertSchema(broadcasts).omit({
  id: true, createdAt: true, updatedAt: true, sentAt: true, recipientCount: true, deliveredCount: true, readCount: true, clickCount: true,
});

export const insertFlowTemplateSchema = createInsertSchema(flowTemplates).omit({
  id: true, createdAt: true, usageCount: true,
});

export const insertSmartDelaySchema = createInsertSchema(smartDelays).omit({
  id: true, createdAt: true,
});

export const insertKeywordSchema = createInsertSchema(keywords).omit({
  id: true, createdAt: true, triggerCount: true,
});

export const insertBotNoteSchema = createInsertSchema(botNotes).omit({
  id: true, createdAt: true,
});

export const insertRandomGeneratorSchema = createInsertSchema(randomGenerators).omit({
  id: true, createdAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true, createdAt: true,
});

export const insertLiveChatSessionSchema = createInsertSchema(liveChatSessions).omit({
  id: true, startedAt: true, endedAt: true,
});

export const insertCommentAutomationSchema = createInsertSchema(commentAutomation).omit({
  id: true, createdAt: true, replyCount: true, dmCount: true,
});

export const insertJsonApiConfigSchema = createInsertSchema(jsonApiConfigs).omit({
  id: true, createdAt: true, lastCallAt: true, lastResponse: true,
});

// Wave 3 Insert Schemas
export const insertDataExportSchema = createInsertSchema(dataExports).omit({
  id: true, createdAt: true, completedAt: true, recordCount: true, fileUrl: true,
});

export const insertBulkImportSchema = createInsertSchema(bulkImports).omit({
  id: true, createdAt: true, completedAt: true, importedRecords: true, failedRecords: true,
});

export const insertUtmCampaignSchema = createInsertSchema(utmCampaigns).omit({
  id: true, createdAt: true, clicks: true, conversions: true,
});

export const insertGdprRequestSchema = createInsertSchema(gdprRequests).omit({
  id: true, requestedAt: true, processedAt: true,
});

// Wave 1 Types
export type AudienceSegment = typeof audienceSegments.$inferSelect;
export type InsertAudienceSegment = z.infer<typeof insertAudienceSegmentSchema>;
export type Poll = typeof polls.$inferSelect;
export type InsertPoll = z.infer<typeof insertPollSchema>;
export type PollResponse = typeof pollResponses.$inferSelect;
export type InsertPollResponse = z.infer<typeof insertPollResponseSchema>;
export type Survey = typeof surveys.$inferSelect;
export type InsertSurvey = z.infer<typeof insertSurveySchema>;
export type SurveyResponse = typeof surveyResponses.$inferSelect;
export type InsertSurveyResponse = z.infer<typeof insertSurveyResponseSchema>;
export type FlowVersion = typeof flowVersions.$inferSelect;
export type InsertFlowVersion = z.infer<typeof insertFlowVersionSchema>;
export type ContactScore = typeof contactScores.$inferSelect;
export type InsertContactScore = z.infer<typeof insertContactScoreSchema>;
export type AutomationJob = typeof automationJobs.$inferSelect;
export type InsertAutomationJob = z.infer<typeof insertAutomationJobSchema>;
export type Appointment = typeof appointments.$inferSelect;
export type InsertAppointment = z.infer<typeof insertAppointmentSchema>;
export type AbTest = typeof abTests.$inferSelect;
export type InsertAbTest = z.infer<typeof insertAbTestSchema>;
export type Broadcast = typeof broadcasts.$inferSelect;
export type InsertBroadcast = z.infer<typeof insertBroadcastSchema>;
export type FlowTemplate = typeof flowTemplates.$inferSelect;
export type InsertFlowTemplate = z.infer<typeof insertFlowTemplateSchema>;
export type SmartDelay = typeof smartDelays.$inferSelect;
export type InsertSmartDelay = z.infer<typeof insertSmartDelaySchema>;
export type Keyword = typeof keywords.$inferSelect;
export type InsertKeyword = z.infer<typeof insertKeywordSchema>;
export type BotNote = typeof botNotes.$inferSelect;
export type InsertBotNote = z.infer<typeof insertBotNoteSchema>;
export type RandomGenerator = typeof randomGenerators.$inferSelect;
export type InsertRandomGenerator = z.infer<typeof insertRandomGeneratorSchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type LiveChatSession = typeof liveChatSessions.$inferSelect;
export type InsertLiveChatSession = z.infer<typeof insertLiveChatSessionSchema>;
export type CommentAutomation = typeof commentAutomation.$inferSelect;
export type InsertCommentAutomation = z.infer<typeof insertCommentAutomationSchema>;
export type JsonApiConfig = typeof jsonApiConfigs.$inferSelect;
export type InsertJsonApiConfig = z.infer<typeof insertJsonApiConfigSchema>;

// Wave 3 Types
export type DataExport = typeof dataExports.$inferSelect;
export type InsertDataExport = z.infer<typeof insertDataExportSchema>;
export type BulkImport = typeof bulkImports.$inferSelect;
export type InsertBulkImport = z.infer<typeof insertBulkImportSchema>;
export type UtmCampaign = typeof utmCampaigns.$inferSelect;
export type InsertUtmCampaign = z.infer<typeof insertUtmCampaignSchema>;
export type GdprRequest = typeof gdprRequests.$inferSelect;
export type InsertGdprRequest = z.infer<typeof insertGdprRequestSchema>;
