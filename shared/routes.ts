import { z } from 'zod';
import { 
  insertBotSchema, insertFlowSchema, bots, flows,
  insertContactSchema, insertContactIdentitySchema, insertContactFootprintSchema,
  contacts, contactIdentities, contactFootprints,
  contactSearchSchema, mergeContactsSchema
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
