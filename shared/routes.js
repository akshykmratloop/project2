import { z } from 'zod';
import { insertBotSchema, contactSearchSchema, mergeContactsSchema } from './validation.js';

export function buildUrl(path, params = {}) {
  let url = path;
  for (const [key, value] of Object.entries(params)) {
    url = url.replace(`:${key}`, encodeURIComponent(String(value)));
  }
  return url;
}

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
      method: 'GET',
      path: '/api/bots',
    },
    create: {
      method: 'POST',
      path: '/api/bots',
      input: insertBotSchema,
    },
    get: {
      method: 'GET',
      path: '/api/bots/:id',
    },
    delete: {
      method: 'DELETE',
      path: '/api/bots/:id',
    },
    update: {
      method: 'PATCH',
      path: '/api/bots/:id',
      input: insertBotSchema.partial(),
    },
  },
  flows: {
    get: {
      method: 'GET',
      path: '/api/bots/:botId/flow',
    },
    list: {
      method: 'GET',
      path: '/api/bots/:botId/flows',
    },
    create: {
      method: 'POST',
      path: '/api/bots/:botId/flows',
      input: z.object({
        name: z.string().optional(),
        folderId: z.string().nullable().optional(),
        nodes: z.array(z.any()).optional(),
        edges: z.array(z.any()).optional(),
      }),
    },
    update: {
      method: 'PUT',
      path: '/api/bots/:botId/flow',
      input: z.object({
        name: z.string().optional(),
        nodes: z.array(z.any()).optional(),
        edges: z.array(z.any()).optional(),
      }),
    },
    updateStatus: {
      method: 'PATCH',
      path: '/api/flows/:id/status',
      input: z.object({ isEnabled: z.boolean() }),
    },
    moveToFolder: {
      method: 'PATCH',
      path: '/api/flows/:id/folder',
      input: z.object({ folderId: z.string().nullable() }),
    },
    duplicate: {
      method: 'POST',
      path: '/api/flows/:id/duplicate',
    },
    rename: {
      method: 'PATCH',
      path: '/api/flows/:id/rename',
      input: z.object({ name: z.string().min(1) }),
    },
    delete: {
      method: 'DELETE',
      path: '/api/flows/:id',
    },
  },
  flowFolders: {
    list: {
      method: 'GET',
      path: '/api/bots/:botId/folders',
    },
    create: {
      method: 'POST',
      path: '/api/bots/:botId/folders',
      input: z.object({
        name: z.string().min(1),
        color: z.string().optional(),
        parentId: z.string().nullable().optional(),
      }),
    },
    update: {
      method: 'PATCH',
      path: '/api/folders/:id',
      input: z.object({
        name: z.string().optional(),
        color: z.string().optional(),
      }),
    },
    delete: {
      method: 'DELETE',
      path: '/api/folders/:id',
    },
  },
  errorLogs: {
    list: {
      method: 'GET',
      path: '/api/bots/:botId/error-logs',
    },
    get: {
      method: 'GET',
      path: '/api/error-logs/:id',
    },
  },
  contacts: {
    list: {
      method: 'GET',
      path: '/api/bots/:botId/contacts',
      input: contactSearchSchema.omit({ botId: true }),
    },
    get: {
      method: 'GET',
      path: '/api/contacts/:id',
    },
    create: {
      method: 'POST',
      path: '/api/bots/:botId/contacts',
      input: z.object({
        displayName: z.string().optional(),
        email: z.string().email().optional(),
        phone: z.string().optional(),
        tags: z.array(z.string()).optional(),
        customFields: z.record(z.any()).optional(),
      }),
    },
    update: {
      method: 'PATCH',
      path: '/api/contacts/:id',
      input: z.object({
        displayName: z.string().optional(),
        email: z.string().email().optional(),
        phone: z.string().optional(),
        tags: z.array(z.string()).optional(),
        customFields: z.record(z.any()).optional(),
        status: z.enum(['active', 'inactive', 'blocked']).optional(),
        notes: z.string().optional(),
        subscribed: z.boolean().optional(),
      }),
    },
    delete: {
      method: 'DELETE',
      path: '/api/contacts/:id',
    },
    merge: {
      method: 'POST',
      path: '/api/contacts/merge',
      input: mergeContactsSchema,
    },
    footprints: {
      method: 'GET',
      path: '/api/contacts/:id/footprints',
    },
  },
  contactIdentities: {
    list: {
      method: 'GET',
      path: '/api/contacts/:contactId/identities',
    },
    create: {
      method: 'POST',
      path: '/api/contacts/:contactId/identities',
      input: z.object({
        channel: z.enum(['messenger', 'whatsapp', 'instagram', 'webchat', 'sms', 'email', 'telegram', 'wechat', 'tiktok']),
        channelContactId: z.string(),
        channelUsername: z.string().optional(),
        channelDisplayName: z.string().optional(),
      }),
    },
    update: {
      method: 'PATCH',
      path: '/api/identities/:id',
    },
    delete: {
      method: 'DELETE',
      path: '/api/identities/:id',
    },
    link: {
      method: 'POST',
      path: '/api/identities/:id/link',
      input: z.object({ contactId: z.string() }),
    },
  },
  tags: {
    list: {
      method: 'GET',
      path: '/api/bots/:botId/tags',
    },
    create: {
      method: 'POST',
      path: '/api/bots/:botId/tags',
      input: z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        color: z.string().optional(),
        category: z.enum(['behavior', 'engagement', 'flow', 'channel', 'custom']).optional(),
      }),
    },
    get: {
      method: 'GET',
      path: '/api/tags/:id',
    },
    update: {
      method: 'PATCH',
      path: '/api/tags/:id',
    },
    delete: {
      method: 'DELETE',
      path: '/api/tags/:id',
    },
    assign: {
      method: 'POST',
      path: '/api/tags/:id/assign',
      input: z.object({
        entityType: z.enum(['contact', 'conversation', 'flow', 'message']),
        entityId: z.string(),
        source: z.enum(['system', 'flow', 'manual', 'rule']).optional(),
      }),
    },
    unassign: {
      method: 'DELETE',
      path: '/api/tags/:id/assign',
      input: z.object({
        entityType: z.enum(['contact', 'conversation', 'flow', 'message']),
        entityId: z.string(),
      }),
    },
    getAssignments: {
      method: 'GET',
      path: '/api/entities/:entityType/:entityId/tags',
    },
  },
  customFields: {
    list: {
      method: 'GET',
      path: '/api/bots/:botId/fields',
    },
    create: {
      method: 'POST',
      path: '/api/bots/:botId/fields',
      input: z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        fieldType: z.enum(['text', 'number', 'date', 'boolean', 'select', 'multiselect']),
        options: z.array(z.string()).optional(),
        defaultValue: z.any().optional(),
        isRequired: z.boolean().optional(),
      }),
    },
    get: {
      method: 'GET',
      path: '/api/fields/:id',
    },
    update: {
      method: 'PATCH',
      path: '/api/fields/:id',
    },
    delete: {
      method: 'DELETE',
      path: '/api/fields/:id',
    },
    getContactValues: {
      method: 'GET',
      path: '/api/contacts/:contactId/fields',
    },
    setContactValue: {
      method: 'PUT',
      path: '/api/contacts/:contactId/fields/:fieldId',
      input: z.object({ value: z.any() }),
    },
    clearContactValue: {
      method: 'DELETE',
      path: '/api/contacts/:contactId/fields/:fieldId',
    },
  },
  behaviorRules: {
    list: {
      method: 'GET',
      path: '/api/bots/:botId/rules',
    },
    create: {
      method: 'POST',
      path: '/api/bots/:botId/rules',
      input: z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        trigger: z.string(),
        conditions: z.record(z.any()).optional(),
        actions: z.array(z.any()).optional(),
        isEnabled: z.boolean().optional(),
        priority: z.number().optional(),
      }),
    },
    get: {
      method: 'GET',
      path: '/api/rules/:id',
    },
    update: {
      method: 'PATCH',
      path: '/api/rules/:id',
    },
    delete: {
      method: 'DELETE',
      path: '/api/rules/:id',
    },
  },
  webhooks: {
    list: {
      method: 'GET',
      path: '/api/bots/:botId/webhooks',
    },
    create: {
      method: 'POST',
      path: '/api/bots/:botId/webhooks',
      input: z.object({
        name: z.string().min(1),
        url: z.string().url(),
        method: z.string().optional(),
        headers: z.record(z.string()).optional(),
        events: z.array(z.string()).optional(),
        isEnabled: z.boolean().optional(),
      }),
    },
    get: {
      method: 'GET',
      path: '/api/webhooks/:id',
    },
    update: {
      method: 'PATCH',
      path: '/api/webhooks/:id',
    },
    delete: {
      method: 'DELETE',
      path: '/api/webhooks/:id',
    },
  },
  entryPoints: {
    list: {
      method: 'GET',
      path: '/api/bots/:botId/entry-points',
    },
    create: {
      method: 'POST',
      path: '/api/bots/:botId/entry-points',
      input: z.object({
        name: z.string().min(1),
        type: z.string(),
        flowId: z.string().optional(),
        config: z.record(z.any()).optional(),
        isEnabled: z.boolean().optional(),
      }),
    },
    get: {
      method: 'GET',
      path: '/api/entry-points/:id',
    },
    update: {
      method: 'PATCH',
      path: '/api/entry-points/:id',
    },
    delete: {
      method: 'DELETE',
      path: '/api/entry-points/:id',
    },
  },
  triggers: {
    list: {
      method: 'GET',
      path: '/api/bots/:botId/triggers',
    },
    create: {
      method: 'POST',
      path: '/api/bots/:botId/triggers',
      input: z.object({
        name: z.string().min(1),
        type: z.string(),
        flowId: z.string().optional(),
        conditions: z.record(z.any()).optional(),
        isEnabled: z.boolean().optional(),
      }),
    },
    get: {
      method: 'GET',
      path: '/api/triggers/:id',
    },
    update: {
      method: 'PATCH',
      path: '/api/triggers/:id',
    },
    delete: {
      method: 'DELETE',
      path: '/api/triggers/:id',
    },
  },
  dripCampaigns: {
    list: {
      method: 'GET',
      path: '/api/bots/:botId/drip-campaigns',
    },
    create: {
      method: 'POST',
      path: '/api/bots/:botId/drip-campaigns',
      input: z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        steps: z.array(z.any()).optional(),
        isEnabled: z.boolean().optional(),
      }),
    },
    get: {
      method: 'GET',
      path: '/api/drip-campaigns/:id',
    },
    update: {
      method: 'PATCH',
      path: '/api/drip-campaigns/:id',
    },
    delete: {
      method: 'DELETE',
      path: '/api/drip-campaigns/:id',
    },
  },
  magicLinks: {
    list: {
      method: 'GET',
      path: '/api/bots/:botId/magic-links',
    },
    create: {
      method: 'POST',
      path: '/api/bots/:botId/magic-links',
      input: z.object({
        name: z.string().min(1),
        shortCode: z.string(),
        destinationUrl: z.string().url(),
        flowId: z.string().optional(),
        isEnabled: z.boolean().optional(),
      }),
    },
    get: {
      method: 'GET',
      path: '/api/magic-links/:id',
    },
    update: {
      method: 'PATCH',
      path: '/api/magic-links/:id',
    },
    delete: {
      method: 'DELETE',
      path: '/api/magic-links/:id',
    },
  },
  segments: {
    list: {
      method: 'GET',
      path: '/api/bots/:botId/segments',
    },
    create: {
      method: 'POST',
      path: '/api/bots/:botId/segments',
      input: z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        conditions: z.record(z.any()).optional(),
      }),
    },
    get: {
      method: 'GET',
      path: '/api/segments/:id',
    },
    update: {
      method: 'PATCH',
      path: '/api/segments/:id',
    },
    delete: {
      method: 'DELETE',
      path: '/api/segments/:id',
    },
  },
  polls: {
    list: {
      method: 'GET',
      path: '/api/bots/:botId/polls',
    },
    create: {
      method: 'POST',
      path: '/api/bots/:botId/polls',
      input: z.object({
        name: z.string().min(1),
        question: z.string(),
        options: z.array(z.string()).optional(),
        isEnabled: z.boolean().optional(),
      }),
    },
    get: {
      method: 'GET',
      path: '/api/polls/:id',
    },
    update: {
      method: 'PATCH',
      path: '/api/polls/:id',
    },
    delete: {
      method: 'DELETE',
      path: '/api/polls/:id',
    },
  },
  surveys: {
    list: {
      method: 'GET',
      path: '/api/bots/:botId/surveys',
    },
    create: {
      method: 'POST',
      path: '/api/bots/:botId/surveys',
      input: z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        questions: z.array(z.any()).optional(),
        isEnabled: z.boolean().optional(),
      }),
    },
    get: {
      method: 'GET',
      path: '/api/surveys/:id',
    },
    update: {
      method: 'PATCH',
      path: '/api/surveys/:id',
    },
    delete: {
      method: 'DELETE',
      path: '/api/surveys/:id',
    },
  },
  abTests: {
    list: {
      method: 'GET',
      path: '/api/bots/:botId/ab-tests',
    },
    create: {
      method: 'POST',
      path: '/api/bots/:botId/ab-tests',
      input: z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        variants: z.array(z.any()).optional(),
      }),
    },
    get: {
      method: 'GET',
      path: '/api/ab-tests/:id',
    },
    update: {
      method: 'PATCH',
      path: '/api/ab-tests/:id',
    },
    delete: {
      method: 'DELETE',
      path: '/api/ab-tests/:id',
    },
  },
  broadcasts: {
    list: {
      method: 'GET',
      path: '/api/bots/:botId/broadcasts',
    },
    create: {
      method: 'POST',
      path: '/api/bots/:botId/broadcasts',
      input: z.object({
        name: z.string().min(1),
        content: z.record(z.any()).optional(),
        channel: z.enum(['messenger', 'whatsapp', 'instagram', 'webchat', 'sms', 'email', 'telegram', 'wechat', 'tiktok']).optional(),
        segmentId: z.string().optional(),
        scheduledAt: z.string().optional(),
      }),
    },
    get: {
      method: 'GET',
      path: '/api/broadcasts/:id',
    },
    update: {
      method: 'PATCH',
      path: '/api/broadcasts/:id',
    },
    delete: {
      method: 'DELETE',
      path: '/api/broadcasts/:id',
    },
  },
  appointments: {
    list: {
      method: 'GET',
      path: '/api/bots/:botId/appointments',
    },
    create: {
      method: 'POST',
      path: '/api/bots/:botId/appointments',
      input: z.object({
        title: z.string().min(1),
        description: z.string().optional(),
        contactId: z.string().optional(),
        startTime: z.string(),
        endTime: z.string(),
      }),
    },
    get: {
      method: 'GET',
      path: '/api/appointments/:id',
    },
    update: {
      method: 'PATCH',
      path: '/api/appointments/:id',
    },
    delete: {
      method: 'DELETE',
      path: '/api/appointments/:id',
    },
  },
  keywords: {
    list: {
      method: 'GET',
      path: '/api/bots/:botId/keywords',
    },
    create: {
      method: 'POST',
      path: '/api/bots/:botId/keywords',
      input: z.object({
        keyword: z.string().min(1),
        flowId: z.string().optional(),
        response: z.string().optional(),
        matchType: z.string().optional(),
        isEnabled: z.boolean().optional(),
      }),
    },
    get: {
      method: 'GET',
      path: '/api/keywords/:id',
    },
    update: {
      method: 'PATCH',
      path: '/api/keywords/:id',
    },
    delete: {
      method: 'DELETE',
      path: '/api/keywords/:id',
    },
  },
  liveChatSessions: {
    list: {
      method: 'GET',
      path: '/api/bots/:botId/live-chat',
    },
    get: {
      method: 'GET',
      path: '/api/live-chat/:id',
    },
    create: {
      method: 'POST',
      path: '/api/bots/:botId/live-chat',
      input: z.object({
        contactId: z.string(),
        agentId: z.string().optional(),
      }),
    },
    update: {
      method: 'PATCH',
      path: '/api/live-chat/:id',
    },
  },
  commentAutomation: {
    list: {
      method: 'GET',
      path: '/api/bots/:botId/comment-automation',
    },
    create: {
      method: 'POST',
      path: '/api/bots/:botId/comment-automation',
      input: z.object({
        name: z.string().min(1),
        platform: z.string(),
        trigger: z.record(z.any()).optional(),
        response: z.record(z.any()).optional(),
        isEnabled: z.boolean().optional(),
      }),
    },
    get: {
      method: 'GET',
      path: '/api/comment-automation/:id',
    },
    update: {
      method: 'PATCH',
      path: '/api/comment-automation/:id',
    },
    delete: {
      method: 'DELETE',
      path: '/api/comment-automation/:id',
    },
  },
  jsonApiConfigs: {
    list: {
      method: 'GET',
      path: '/api/bots/:botId/json-api',
    },
    create: {
      method: 'POST',
      path: '/api/bots/:botId/json-api',
      input: z.object({
        name: z.string().min(1),
        endpoint: z.string().url(),
        method: z.string().optional(),
        headers: z.record(z.string()).optional(),
        body: z.record(z.any()).optional(),
        responseMapping: z.record(z.any()).optional(),
      }),
    },
    get: {
      method: 'GET',
      path: '/api/json-api/:id',
    },
    update: {
      method: 'PATCH',
      path: '/api/json-api/:id',
    },
    delete: {
      method: 'DELETE',
      path: '/api/json-api/:id',
    },
  },
  botNotes: {
    list: {
      method: 'GET',
      path: '/api/bots/:botId/notes',
    },
    create: {
      method: 'POST',
      path: '/api/bots/:botId/notes',
      input: z.object({
        content: z.string().min(1),
      }),
    },
    delete: {
      method: 'DELETE',
      path: '/api/notes/:id',
    },
  },
  flowVersions: {
    list: {
      method: 'GET',
      path: '/api/flows/:flowId/versions',
    },
    create: {
      method: 'POST',
      path: '/api/flows/:flowId/versions',
      input: z.object({
        version: z.number(),
        nodes: z.array(z.any()),
        edges: z.array(z.any()),
      }),
    },
  },
  flowTemplates: {
    list: {
      method: 'GET',
      path: '/api/templates',
    },
    get: {
      method: 'GET',
      path: '/api/templates/:id',
    },
    use: {
      method: 'POST',
      path: '/api/templates/:id/use',
      input: z.object({
        botId: z.string(),
        name: z.string(),
      }),
    },
  },
  notifications: {
    list: {
      method: 'GET',
      path: '/api/notifications',
    },
    markRead: {
      method: 'PATCH',
      path: '/api/notifications/:id/read',
    },
  },
  smartDelays: {
    list: {
      method: 'GET',
      path: '/api/bots/:botId/smart-delays',
    },
    create: {
      method: 'POST',
      path: '/api/bots/:botId/smart-delays',
      input: z.object({
        name: z.string().min(1),
        delayType: z.string(),
        delayValue: z.number(),
        conditions: z.record(z.any()).optional(),
      }),
    },
    delete: {
      method: 'DELETE',
      path: '/api/smart-delays/:id',
    },
  },
  randomGenerators: {
    list: {
      method: 'GET',
      path: '/api/bots/:botId/random-generators',
    },
    create: {
      method: 'POST',
      path: '/api/bots/:botId/random-generators',
      input: z.object({
        name: z.string().min(1),
        type: z.string(),
        options: z.array(z.any()).optional(),
      }),
    },
    delete: {
      method: 'DELETE',
      path: '/api/random-generators/:id',
    },
  },
  dataExports: {
    list: {
      method: 'GET',
      path: '/api/bots/:botId/exports',
    },
    create: {
      method: 'POST',
      path: '/api/bots/:botId/exports',
      input: z.object({
        type: z.string(),
        filters: z.record(z.any()).optional(),
      }),
    },
    get: {
      method: 'GET',
      path: '/api/exports/:id',
    },
  },
  bulkImports: {
    list: {
      method: 'GET',
      path: '/api/bots/:botId/imports',
    },
    create: {
      method: 'POST',
      path: '/api/bots/:botId/imports',
      input: z.object({
        type: z.string(),
        fileUrl: z.string().optional(),
      }),
    },
    get: {
      method: 'GET',
      path: '/api/imports/:id',
    },
  },
  utmCampaigns: {
    list: {
      method: 'GET',
      path: '/api/bots/:botId/utm',
    },
    create: {
      method: 'POST',
      path: '/api/bots/:botId/utm',
      input: z.object({
        name: z.string().min(1),
        source: z.string().optional(),
        medium: z.string().optional(),
        campaign: z.string().optional(),
        term: z.string().optional(),
        content: z.string().optional(),
      }),
    },
    delete: {
      method: 'DELETE',
      path: '/api/utm/:id',
    },
  },
  gdprRequests: {
    list: {
      method: 'GET',
      path: '/api/bots/:botId/gdpr',
    },
    create: {
      method: 'POST',
      path: '/api/bots/:botId/gdpr',
      input: z.object({
        contactId: z.string(),
        type: z.string(),
      }),
    },
    get: {
      method: 'GET',
      path: '/api/gdpr/:id',
    },
    update: {
      method: 'PATCH',
      path: '/api/gdpr/:id',
    },
  },
};
