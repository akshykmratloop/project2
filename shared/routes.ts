import { z } from 'zod';
import { 
  insertBotSchema, insertFlowSchema, bots, flows,
  insertContactSchema, insertContactIdentitySchema, insertContactFootprintSchema,
  contacts, contactIdentities, contactFootprints,
  contactSearchSchema, mergeContactsSchema,
  insertTagSchema, insertCustomFieldDefinitionSchema, insertBehaviorRuleSchema,
  insertFlowFolderSchema, insertErrorLogSchema, insertWebhookSchema, insertEntryPointSchema,
  insertTriggerSchema, insertDripCampaignSchema, insertMagicLinkSchema,
  insertAudienceSegmentSchema, insertPollSchema, insertSurveySchema, insertAbTestSchema,
  insertBroadcastSchema, insertAppointmentSchema, insertKeywordSchema, insertLiveChatSessionSchema,
  insertCommentAutomationSchema, insertJsonApiConfigSchema, insertBotNoteSchema,
  insertFlowVersionSchema, insertFlowTemplateSchema, insertNotificationSchema,
  insertSmartDelaySchema, insertRandomGeneratorSchema,
  insertDataExportSchema, insertBulkImportSchema, insertUtmCampaignSchema, insertGdprRequestSchema,
  tags, customFieldDefinitions, behaviorRules, tagAssignments, customFieldValues,
  flowFolders, errorLogs, webhooks, entryPoints, triggers, dripCampaigns, magicLinks,
  audienceSegments, polls, surveys, abTests, broadcasts, appointments, keywords,
  liveChatSessions, commentAutomation, jsonApiConfigs, botNotes, flowVersions,
  flowTemplates, notifications, smartDelays, randomGenerators,
  dataExports, bulkImports, utmCampaigns, gdprRequests
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  bots: {
    list: {
      method: 'GET' as const,
      path: '/api/bots',
      responses: {
        200: z.array(z.custom<typeof bots.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bots',
      input: insertBotSchema,
      responses: {
        201: z.custom<typeof bots.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/bots/:id',
      responses: {
        200: z.custom<typeof bots.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/bots/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/bots/:id',
      input: insertBotSchema.partial(),
      responses: {
        200: z.custom<typeof bots.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  flows: {
    get: {
      method: 'GET' as const,
      path: '/api/bots/:botId/flow',
      responses: {
        200: z.custom<typeof flows.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/bots/:botId/flows',
      responses: {
        200: z.array(z.custom<typeof flows.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bots/:botId/flows',
      input: insertFlowSchema.omit({ botId: true }),
      responses: {
        201: z.custom<typeof flows.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/bots/:botId/flow',
      input: insertFlowSchema.omit({ botId: true }).partial(),
      responses: {
        200: z.custom<typeof flows.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    updateStatus: {
      method: 'PATCH' as const,
      path: '/api/flows/:id/status',
      input: z.object({ isEnabled: z.boolean() }),
      responses: {
        200: z.custom<typeof flows.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    moveToFolder: {
      method: 'PATCH' as const,
      path: '/api/flows/:id/folder',
      input: z.object({ folderId: z.number().nullable() }),
      responses: {
        200: z.custom<typeof flows.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    duplicate: {
      method: 'POST' as const,
      path: '/api/flows/:id/duplicate',
      responses: {
        201: z.custom<typeof flows.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    rename: {
      method: 'PATCH' as const,
      path: '/api/flows/:id/rename',
      input: z.object({ name: z.string().min(1) }),
      responses: {
        200: z.custom<typeof flows.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/flows/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  flowFolders: {
    list: {
      method: 'GET' as const,
      path: '/api/bots/:botId/folders',
      responses: {
        200: z.array(z.custom<typeof flowFolders.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bots/:botId/folders',
      input: insertFlowFolderSchema.omit({ botId: true }),
      responses: {
        201: z.custom<typeof flowFolders.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/folders/:id',
      input: insertFlowFolderSchema.partial(),
      responses: {
        200: z.custom<typeof flowFolders.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/folders/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  errorLogs: {
    list: {
      method: 'GET' as const,
      path: '/api/bots/:botId/error-logs',
      responses: {
        200: z.object({
          logs: z.array(z.custom<typeof errorLogs.$inferSelect>()),
          total: z.number(),
        }),
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/error-logs/:id',
      responses: {
        200: z.custom<typeof errorLogs.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  contacts: {
    list: {
      method: 'GET' as const,
      path: '/api/bots/:botId/contacts',
      input: contactSearchSchema.omit({ botId: true }),
      responses: {
        200: z.object({
          contacts: z.array(z.custom<typeof contacts.$inferSelect & { identities: (typeof contactIdentities.$inferSelect)[] }>()),
          total: z.number(),
        }),
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/contacts/:id',
      responses: {
        200: z.custom<typeof contacts.$inferSelect & { identities: (typeof contactIdentities.$inferSelect)[] }>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bots/:botId/contacts',
      input: insertContactSchema.omit({ botId: true }),
      responses: {
        201: z.custom<typeof contacts.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/contacts/:id',
      input: insertContactSchema.partial(),
      responses: {
        200: z.custom<typeof contacts.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/contacts/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    merge: {
      method: 'POST' as const,
      path: '/api/contacts/merge',
      input: mergeContactsSchema,
      responses: {
        200: z.custom<typeof contacts.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    footprints: {
      method: 'GET' as const,
      path: '/api/contacts/:id/footprints',
      responses: {
        200: z.array(z.custom<typeof contactFootprints.$inferSelect>()),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  contactIdentities: {
    list: {
      method: 'GET' as const,
      path: '/api/contacts/:contactId/identities',
      responses: {
        200: z.array(z.custom<typeof contactIdentities.$inferSelect>()),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/contacts/:contactId/identities',
      input: insertContactIdentitySchema.omit({ contactId: true }),
      responses: {
        201: z.custom<typeof contactIdentities.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/identities/:id',
      input: insertContactIdentitySchema.partial(),
      responses: {
        200: z.custom<typeof contactIdentities.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/identities/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    link: {
      method: 'POST' as const,
      path: '/api/identities/:id/link',
      input: z.object({ contactId: z.string().uuid() }),
      responses: {
        200: z.custom<typeof contactIdentities.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  tags: {
    list: {
      method: 'GET' as const,
      path: '/api/bots/:botId/tags',
      responses: {
        200: z.array(z.custom<typeof tags.$inferSelect & { assignmentCount: number }>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bots/:botId/tags',
      input: insertTagSchema.omit({ botId: true }),
      responses: {
        201: z.custom<typeof tags.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/tags/:id',
      responses: {
        200: z.custom<typeof tags.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/tags/:id',
      input: insertTagSchema.partial(),
      responses: {
        200: z.custom<typeof tags.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/tags/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    assign: {
      method: 'POST' as const,
      path: '/api/tags/:id/assign',
      input: z.object({
        entityType: z.enum(['contact', 'conversation', 'flow', 'message']),
        entityId: z.string(),
        source: z.enum(['system', 'flow', 'manual', 'rule']).optional(),
      }),
      responses: {
        200: z.custom<typeof tagAssignments.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    unassign: {
      method: 'DELETE' as const,
      path: '/api/tags/:id/assign',
      input: z.object({
        entityType: z.enum(['contact', 'conversation', 'flow', 'message']),
        entityId: z.string(),
      }),
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    getAssignments: {
      method: 'GET' as const,
      path: '/api/entities/:entityType/:entityId/tags',
      responses: {
        200: z.array(z.custom<typeof tagAssignments.$inferSelect & { tag: typeof tags.$inferSelect }>()),
        401: errorSchemas.unauthorized,
      },
    },
  },
  customFields: {
    list: {
      method: 'GET' as const,
      path: '/api/bots/:botId/fields',
      responses: {
        200: z.array(z.custom<typeof customFieldDefinitions.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bots/:botId/fields',
      input: insertCustomFieldDefinitionSchema.omit({ botId: true }),
      responses: {
        201: z.custom<typeof customFieldDefinitions.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/fields/:id',
      responses: {
        200: z.custom<typeof customFieldDefinitions.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/fields/:id',
      input: insertCustomFieldDefinitionSchema.partial(),
      responses: {
        200: z.custom<typeof customFieldDefinitions.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/fields/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    getContactValues: {
      method: 'GET' as const,
      path: '/api/contacts/:contactId/fields',
      responses: {
        200: z.array(z.custom<typeof customFieldValues.$inferSelect & { definition: typeof customFieldDefinitions.$inferSelect }>()),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    setContactValue: {
      method: 'PUT' as const,
      path: '/api/contacts/:contactId/fields/:fieldId',
      input: z.object({ value: z.any() }),
      responses: {
        200: z.custom<typeof customFieldValues.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    clearContactValue: {
      method: 'DELETE' as const,
      path: '/api/contacts/:contactId/fields/:fieldId',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  behaviorRules: {
    list: {
      method: 'GET' as const,
      path: '/api/bots/:botId/rules',
      responses: {
        200: z.array(z.custom<typeof behaviorRules.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bots/:botId/rules',
      input: insertBehaviorRuleSchema.omit({ botId: true }),
      responses: {
        201: z.custom<typeof behaviorRules.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/rules/:id',
      responses: {
        200: z.custom<typeof behaviorRules.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/rules/:id',
      input: insertBehaviorRuleSchema.partial(),
      responses: {
        200: z.custom<typeof behaviorRules.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/rules/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  webhooks: {
    list: {
      method: 'GET' as const,
      path: '/api/bots/:botId/webhooks',
      responses: {
        200: z.array(z.custom<typeof webhooks.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bots/:botId/webhooks',
      input: insertWebhookSchema.omit({ botId: true }),
      responses: {
        201: z.custom<typeof webhooks.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/webhooks/:id',
      responses: {
        200: z.custom<typeof webhooks.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/webhooks/:id',
      input: insertWebhookSchema.partial(),
      responses: {
        200: z.custom<typeof webhooks.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/webhooks/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  entryPoints: {
    list: {
      method: 'GET' as const,
      path: '/api/bots/:botId/entry-points',
      responses: {
        200: z.array(z.custom<typeof entryPoints.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bots/:botId/entry-points',
      input: insertEntryPointSchema.omit({ botId: true }),
      responses: {
        201: z.custom<typeof entryPoints.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/entry-points/:id',
      responses: {
        200: z.custom<typeof entryPoints.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/entry-points/:id',
      input: insertEntryPointSchema.partial(),
      responses: {
        200: z.custom<typeof entryPoints.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/entry-points/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  triggers: {
    list: {
      method: 'GET' as const,
      path: '/api/bots/:botId/triggers',
      responses: {
        200: z.array(z.custom<typeof triggers.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bots/:botId/triggers',
      input: insertTriggerSchema.omit({ botId: true }),
      responses: {
        201: z.custom<typeof triggers.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/triggers/:id',
      responses: {
        200: z.custom<typeof triggers.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/triggers/:id',
      input: insertTriggerSchema.partial(),
      responses: {
        200: z.custom<typeof triggers.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/triggers/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  dripCampaigns: {
    list: {
      method: 'GET' as const,
      path: '/api/bots/:botId/drip-campaigns',
      responses: {
        200: z.array(z.custom<typeof dripCampaigns.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bots/:botId/drip-campaigns',
      input: insertDripCampaignSchema.omit({ botId: true }),
      responses: {
        201: z.custom<typeof dripCampaigns.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/drip-campaigns/:id',
      responses: {
        200: z.custom<typeof dripCampaigns.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/drip-campaigns/:id',
      input: insertDripCampaignSchema.partial(),
      responses: {
        200: z.custom<typeof dripCampaigns.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/drip-campaigns/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  magicLinks: {
    list: {
      method: 'GET' as const,
      path: '/api/bots/:botId/magic-links',
      responses: {
        200: z.array(z.custom<typeof magicLinks.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bots/:botId/magic-links',
      input: insertMagicLinkSchema.omit({ botId: true }),
      responses: {
        201: z.custom<typeof magicLinks.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/magic-links/:id',
      responses: {
        200: z.custom<typeof magicLinks.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/magic-links/:id',
      input: insertMagicLinkSchema.partial(),
      responses: {
        200: z.custom<typeof magicLinks.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/magic-links/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  audienceSegments: {
    list: {
      method: 'GET' as const,
      path: '/api/bots/:botId/segments',
      responses: {
        200: z.array(z.custom<typeof audienceSegments.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bots/:botId/segments',
      input: insertAudienceSegmentSchema.omit({ botId: true }),
      responses: {
        201: z.custom<typeof audienceSegments.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/segments/:id',
      responses: {
        200: z.custom<typeof audienceSegments.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/segments/:id',
      input: insertAudienceSegmentSchema.partial(),
      responses: {
        200: z.custom<typeof audienceSegments.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/segments/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  polls: {
    list: {
      method: 'GET' as const,
      path: '/api/bots/:botId/polls',
      responses: {
        200: z.array(z.custom<typeof polls.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bots/:botId/polls',
      input: insertPollSchema.omit({ botId: true }),
      responses: {
        201: z.custom<typeof polls.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/polls/:id',
      responses: {
        200: z.custom<typeof polls.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/polls/:id',
      input: insertPollSchema.partial(),
      responses: {
        200: z.custom<typeof polls.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/polls/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  surveys: {
    list: {
      method: 'GET' as const,
      path: '/api/bots/:botId/surveys',
      responses: {
        200: z.array(z.custom<typeof surveys.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bots/:botId/surveys',
      input: insertSurveySchema.omit({ botId: true }),
      responses: {
        201: z.custom<typeof surveys.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/surveys/:id',
      responses: {
        200: z.custom<typeof surveys.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/surveys/:id',
      input: insertSurveySchema.partial(),
      responses: {
        200: z.custom<typeof surveys.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/surveys/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  abTests: {
    list: {
      method: 'GET' as const,
      path: '/api/bots/:botId/ab-tests',
      responses: {
        200: z.array(z.custom<typeof abTests.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bots/:botId/ab-tests',
      input: insertAbTestSchema.omit({ botId: true }),
      responses: {
        201: z.custom<typeof abTests.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/ab-tests/:id',
      responses: {
        200: z.custom<typeof abTests.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/ab-tests/:id',
      input: insertAbTestSchema.partial(),
      responses: {
        200: z.custom<typeof abTests.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/ab-tests/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  broadcasts: {
    list: {
      method: 'GET' as const,
      path: '/api/bots/:botId/broadcasts',
      responses: {
        200: z.array(z.custom<typeof broadcasts.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bots/:botId/broadcasts',
      input: insertBroadcastSchema.omit({ botId: true }),
      responses: {
        201: z.custom<typeof broadcasts.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/broadcasts/:id',
      responses: {
        200: z.custom<typeof broadcasts.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/broadcasts/:id',
      input: insertBroadcastSchema.partial(),
      responses: {
        200: z.custom<typeof broadcasts.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/broadcasts/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  appointments: {
    list: {
      method: 'GET' as const,
      path: '/api/bots/:botId/appointments',
      responses: {
        200: z.array(z.custom<typeof appointments.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bots/:botId/appointments',
      input: insertAppointmentSchema.omit({ botId: true }),
      responses: {
        201: z.custom<typeof appointments.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/appointments/:id',
      responses: {
        200: z.custom<typeof appointments.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/appointments/:id',
      input: insertAppointmentSchema.partial(),
      responses: {
        200: z.custom<typeof appointments.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/appointments/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  keywords: {
    list: {
      method: 'GET' as const,
      path: '/api/bots/:botId/keywords',
      responses: {
        200: z.array(z.custom<typeof keywords.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bots/:botId/keywords',
      input: insertKeywordSchema.omit({ botId: true }),
      responses: {
        201: z.custom<typeof keywords.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/keywords/:id',
      responses: {
        200: z.custom<typeof keywords.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/keywords/:id',
      input: insertKeywordSchema.partial(),
      responses: {
        200: z.custom<typeof keywords.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/keywords/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  liveChatSessions: {
    list: {
      method: 'GET' as const,
      path: '/api/bots/:botId/live-chat',
      responses: {
        200: z.array(z.custom<typeof liveChatSessions.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bots/:botId/live-chat',
      input: insertLiveChatSessionSchema.omit({ botId: true }),
      responses: {
        201: z.custom<typeof liveChatSessions.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/live-chat/:id',
      input: insertLiveChatSessionSchema.partial(),
      responses: {
        200: z.custom<typeof liveChatSessions.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  commentAutomation: {
    list: {
      method: 'GET' as const,
      path: '/api/bots/:botId/comment-automation',
      responses: {
        200: z.array(z.custom<typeof commentAutomation.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bots/:botId/comment-automation',
      input: insertCommentAutomationSchema.omit({ botId: true }),
      responses: {
        201: z.custom<typeof commentAutomation.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/comment-automation/:id',
      responses: {
        200: z.custom<typeof commentAutomation.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/comment-automation/:id',
      input: insertCommentAutomationSchema.partial(),
      responses: {
        200: z.custom<typeof commentAutomation.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/comment-automation/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  jsonApiConfigs: {
    list: {
      method: 'GET' as const,
      path: '/api/bots/:botId/json-api',
      responses: {
        200: z.array(z.custom<typeof jsonApiConfigs.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bots/:botId/json-api',
      input: insertJsonApiConfigSchema.omit({ botId: true }),
      responses: {
        201: z.custom<typeof jsonApiConfigs.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/json-api/:id',
      responses: {
        200: z.custom<typeof jsonApiConfigs.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/json-api/:id',
      input: insertJsonApiConfigSchema.partial(),
      responses: {
        200: z.custom<typeof jsonApiConfigs.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/json-api/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  botNotes: {
    list: {
      method: 'GET' as const,
      path: '/api/bots/:botId/notes',
      responses: {
        200: z.array(z.custom<typeof botNotes.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bots/:botId/notes',
      input: insertBotNoteSchema.omit({ botId: true }),
      responses: {
        201: z.custom<typeof botNotes.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/notes/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  flowVersions: {
    list: {
      method: 'GET' as const,
      path: '/api/flows/:flowId/versions',
      responses: {
        200: z.array(z.custom<typeof flowVersions.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/flows/:flowId/versions',
      input: insertFlowVersionSchema.omit({ flowId: true }),
      responses: {
        201: z.custom<typeof flowVersions.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
  },
  flowTemplates: {
    list: {
      method: 'GET' as const,
      path: '/api/flow-templates',
      responses: {
        200: z.array(z.custom<typeof flowTemplates.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/flow-templates',
      input: insertFlowTemplateSchema,
      responses: {
        201: z.custom<typeof flowTemplates.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    use: {
      method: 'POST' as const,
      path: '/api/flow-templates/:id/use',
      input: z.object({ botId: z.number(), name: z.string().optional() }),
      responses: {
        201: z.custom<typeof flows.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  notifications: {
    list: {
      method: 'GET' as const,
      path: '/api/notifications',
      responses: {
        200: z.array(z.custom<typeof notifications.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    markRead: {
      method: 'PATCH' as const,
      path: '/api/notifications/:id/read',
      responses: {
        200: z.custom<typeof notifications.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  smartDelays: {
    list: {
      method: 'GET' as const,
      path: '/api/bots/:botId/smart-delays',
      responses: {
        200: z.array(z.custom<typeof smartDelays.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bots/:botId/smart-delays',
      input: insertSmartDelaySchema.omit({ botId: true }),
      responses: {
        201: z.custom<typeof smartDelays.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/smart-delays/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  randomGenerators: {
    list: {
      method: 'GET' as const,
      path: '/api/bots/:botId/random-generators',
      responses: {
        200: z.array(z.custom<typeof randomGenerators.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bots/:botId/random-generators',
      input: insertRandomGeneratorSchema.omit({ botId: true }),
      responses: {
        201: z.custom<typeof randomGenerators.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/random-generators/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  dataExports: {
    list: {
      method: 'GET' as const,
      path: '/api/bots/:botId/data-exports',
      responses: {
        200: z.array(z.custom<typeof dataExports.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bots/:botId/data-exports',
      input: insertDataExportSchema.omit({ botId: true }),
      responses: {
        201: z.custom<typeof dataExports.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/data-exports/:id',
      input: insertDataExportSchema.partial(),
      responses: {
        200: z.custom<typeof dataExports.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  bulkImports: {
    list: {
      method: 'GET' as const,
      path: '/api/bots/:botId/bulk-imports',
      responses: {
        200: z.array(z.custom<typeof bulkImports.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bots/:botId/bulk-imports',
      input: insertBulkImportSchema.omit({ botId: true }),
      responses: {
        201: z.custom<typeof bulkImports.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/bulk-imports/:id',
      input: insertBulkImportSchema.partial(),
      responses: {
        200: z.custom<typeof bulkImports.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  utmCampaigns: {
    list: {
      method: 'GET' as const,
      path: '/api/bots/:botId/utm-campaigns',
      responses: {
        200: z.array(z.custom<typeof utmCampaigns.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bots/:botId/utm-campaigns',
      input: insertUtmCampaignSchema.omit({ botId: true }),
      responses: {
        201: z.custom<typeof utmCampaigns.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/utm-campaigns/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  gdprRequests: {
    list: {
      method: 'GET' as const,
      path: '/api/bots/:botId/gdpr-requests',
      responses: {
        200: z.array(z.custom<typeof gdprRequests.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bots/:botId/gdpr-requests',
      input: insertGdprRequestSchema.omit({ botId: true }),
      responses: {
        201: z.custom<typeof gdprRequests.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/gdpr-requests/:id',
      input: insertGdprRequestSchema.partial(),
      responses: {
        200: z.custom<typeof gdprRequests.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
