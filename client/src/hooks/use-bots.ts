import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export interface Bot {
  id: number;
  userId: string;
  name: string;
  description?: string;
  messengerWelcomeFlowId?: number;
  messengerGreeting?: string;
  messengerConversationStarters?: any[];
  messengerPersistentMenu?: any[];
  messengerBotName?: string;
  messengerBotImageUrl?: string;
  whatsappPhoneNumberId?: string;
  whatsappBusinessAccountId?: string;
  whatsappAccessToken?: string;
  whatsappVerifyToken?: string;
  whatsappWelcomeFlowId?: number;
  whatsappGreeting?: string;
  whatsappQuickReplies?: any[];
  whatsappBusinessProfile?: any;
  instagramWelcomeFlowId?: number;
  instagramIcebreakers?: any[];
  instagramStoryReplies?: any[];
  instagramAutoReplyKeywords?: any[];
  instagramDmAutoReplyEnabled?: boolean;
  webchatEnabled?: boolean;
  webchatWidgetName?: string;
  webchatWelcomeHeading?: string;
  webchatWelcomeTagline?: string;
  webchatReplyTime?: string;
  webchatBrandColor?: string;
  webchatBubblePosition?: string;
  webchatBubbleType?: string;
  webchatBubbleTitle?: string;
  webchatAvatarUrl?: string;
  webchatShowHeader?: boolean;
  webchatShowComposer?: boolean;
  webchatShowLogoAsPersona?: boolean;
  webchatSocialLinks?: any[];
  webchatHeaderText?: any;
  webchatBusinessHours?: any[];
  webchatLiveModeEnabled?: boolean;
  webchatBodyShortcuts?: any[];
  webchatFooterText?: string;
  webchatAuthorizedDomains?: string[];
  webchatConversationStarters?: any[];
  webchatCustomCss?: string;
  webchatWelcomeFlowId?: number;
  smsEnabled?: boolean;
  smsTwilioAccountSid?: string;
  smsTwilioAuthToken?: string;
  smsTwilioPhoneNumber?: string;
  smsWelcomeFlowId?: number;
  smsWelcomeMessage?: string;
  smsOptInKeywords?: string[];
  smsOptOutKeywords?: string[];
  smsHelpKeywords?: string[];
  smsOptInMessage?: string;
  smsOptOutMessage?: string;
  smsHelpMessage?: string;
  smsQuietHoursEnabled?: boolean;
  smsQuietHoursStart?: string;
  smsQuietHoursEnd?: string;
  smsQuietHoursTimezone?: string;
  smsMessageTemplates?: any[];
  smsAutoReplies?: any[];
  smsComplianceDisclaimer?: string;
  smsMaxMessagesPerDay?: number;
  emailEnabled?: boolean;
  emailProvider?: string;
  emailSmtpHost?: string;
  emailSmtpPort?: number;
  emailSmtpSecure?: boolean;
  emailSmtpUser?: string;
  emailSmtpPassword?: string;
  emailFromName?: string;
  emailFromAddress?: string;
  emailReplyToAddress?: string;
  emailImapHost?: string;
  emailImapPort?: number;
  emailImapSecure?: boolean;
  emailSignature?: string;
  emailAutoReplyEnabled?: boolean;
  emailAutoReplyMessage?: string;
  emailAutoReplySubject?: string;
  emailWelcomeFlowId?: number;
  emailTemplates?: any[];
  emailForwardingRules?: any[];
  emailFilters?: any[];
  telegramEnabled?: boolean;
  telegramBotToken?: string;
  telegramBotUsername?: string;
  telegramWelcomeFlowId?: number;
  telegramWelcomeMessage?: string;
  telegramCommands?: any[];
  telegramInlineKeyboards?: any[];
  telegramGroupChatEnabled?: boolean;
  telegramChannelPostsEnabled?: boolean;
  telegramWebhookSecret?: string;
  telegramParseMode?: string;
  telegramDisableNotification?: boolean;
  telegramProtectContent?: boolean;
  wechatEnabled?: boolean;
  wechatAccountType?: string;
  wechatAppId?: string;
  wechatAppSecret?: string;
  wechatToken?: string;
  wechatEncodingAesKey?: string;
  wechatWelcomeFlowId?: number;
  wechatWelcomeMessage?: string;
  wechatMenus?: any[];
  wechatAutoReplies?: any[];
  wechatSubscribeReply?: string;
  wechatTemplateMessages?: any[];
  wechatMiniProgramAppId?: string;
  wechatPayEnabled?: boolean;
  wechatPayMerchantId?: string;
  tiktokEnabled?: boolean;
  tiktokClientKey?: string;
  tiktokClientSecret?: string;
  tiktokAccessToken?: string;
  tiktokRefreshToken?: string;
  tiktokOpenId?: string;
  tiktokWelcomeFlowId?: number;
  tiktokAutoReplyEnabled?: boolean;
  tiktokCommentAutoReply?: any[];
  tiktokDmAutoReply?: string;
  tiktokVideoKeywords?: any[];
  tiktokFollowerWelcome?: string;
  tiktokLiveAutoReply?: any[];
  tiktokMentionAutoReply?: string;
  integrations?: any;
  connectedIntegrations?: string[];
  hasMetaIntegration?: boolean;
  hasXIntegration?: boolean;
  createdAt?: string;
}

export interface CreateBotRequest {
  name: string;
  description?: string;
}

export function useBots() {
  return useQuery<Bot[]>({
    queryKey: [api.bots.list.path],
    queryFn: async () => {
      const res = await fetch(api.bots.list.path, { credentials: "include" });
      if (res.status === 401) throw new Error("Unauthorized");
      if (!res.ok) throw new Error("Failed to fetch bots");
      return res.json();
    },
  });
}

export function useBot(id: number) {
  return useQuery<Bot | null>({
    queryKey: [api.bots.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.bots.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (res.status === 401) throw new Error("Unauthorized");
      if (!res.ok) throw new Error("Failed to fetch bot");
      return res.json();
    },
    enabled: !!id && !isNaN(id),
  });
}

export function useCreateBot() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateBotRequest) => {
      const res = await fetch(api.bots.create.path, {
        method: api.bots.create.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 401) throw new Error("Unauthorized");
        if (res.status === 400) {
          const error = await res.json();
          throw new Error(error.message || "Invalid request");
        }
        throw new Error("Failed to create bot");
      }
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.bots.list.path] }),
  });
}

export function useDeleteBot() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.bots.delete.path, { id });
      const res = await fetch(url, { 
        method: api.bots.delete.method, 
        credentials: "include" 
      });
      
      if (!res.ok) {
        if (res.status === 401) throw new Error("Unauthorized");
        if (res.status === 404) throw new Error("Bot not found");
        throw new Error("Failed to delete bot");
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.bots.list.path] }),
  });
}

export function useUpdateBot() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<CreateBotRequest> }) => {
      const url = buildUrl(api.bots.get.path, { id });
      const res = await fetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 401) throw new Error("Unauthorized");
        if (res.status === 404) throw new Error("Bot not found");
        throw new Error("Failed to update bot");
      }
      return res.json();
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: [api.bots.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.bots.get.path, id] });
    },
  });
}
