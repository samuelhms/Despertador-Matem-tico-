import { z } from 'zod';
import { insertAlarmSchema, alarms } from './schema';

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
};

export const api = {
  alarms: {
    list: {
      method: 'GET' as const,
      path: '/api/alarms' as const,
      responses: {
        200: z.array(z.custom<typeof alarms.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/alarms/:id' as const,
      responses: {
        200: z.custom<typeof alarms.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/alarms' as const,
      input: insertAlarmSchema,
      responses: {
        201: z.custom<typeof alarms.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/alarms/:id' as const,
      input: insertAlarmSchema.partial(),
      responses: {
        200: z.custom<typeof alarms.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/alarms/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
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

export type AlarmInput = z.infer<typeof api.alarms.create.input>;
export type AlarmResponse = z.infer<typeof api.alarms.create.responses[201]>;
export type AlarmUpdateInput = z.infer<typeof api.alarms.update.input>;
export type AlarmsListResponse = z.infer<typeof api.alarms.list.responses[200]>;
export type ValidationError = z.infer<typeof errorSchemas.validation>;
export type NotFoundError = z.infer<typeof errorSchemas.notFound>;
export type InternalError = z.infer<typeof errorSchemas.internal>;
