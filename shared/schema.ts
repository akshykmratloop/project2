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
