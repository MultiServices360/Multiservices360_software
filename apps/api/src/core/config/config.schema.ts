// apps/api/src/core/config/config.schema.ts
import { z } from 'zod';
import {
  NodeEnvironmentList,
  DatabaseProviderList,
  MailerProviderList,
  DATABASE_PROVIDER,
  MAILER_PROVIDER,
} from '../types/index';

const parseCorsOrigins = (value: string | undefined): string[] => {
  if (!value) return [];
  return value
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

const parsePositiveInt = (value: string): number => {
  const parsed = parseInt(value, 10);
  if (isNaN(parsed) || parsed < 1) {
    throw new Error(`"${value}" debe ser un número entero positivo`);
  }
  return parsed;
};

export const envConfigSchema = z
  .object({
    // * Port
    PORT: z
      .string()
      .default('3000')
      .transform(parsePositiveInt)
      .pipe(z.number().min(1).max(65535)),

    // * Database
    DATABASE_SSL: z
      .string()
      .default('false')
      .transform((value) => value.toLowerCase() === 'true'),

    DATABASE_URL: z.url().refine(
      (url) => {
        const parsedUrl = new URL(url);
        return (
          parsedUrl.protocol === 'postgres:' ||
          parsedUrl.protocol === 'postgresql:'
        );
      },
      { error: 'DATABASE_URL debe usar postgres:// o postgresql://' },
    ),

    // * Frontend
    FRONTEND_URL: z.url(),

    DATABASE_PROVIDER: z
      .enum(DatabaseProviderList)
      .default(DATABASE_PROVIDER.POSTGRESQL),

    // * Cors
    CORS_ALLOWED_ORIGINS: z
      .string()
      .min(1, { error: 'CORS_ALLOWED_ORIGINS no puede estar vacío' })
      .default('http://localhost:5173')
      .transform(parseCorsOrigins),

    //* Mailer
    MAILER_PROVIDER: z.enum(MailerProviderList).default(MAILER_PROVIDER.RESEND),

    MAILER_API_KEY: z
      .string({ error: 'MAILER_API_KEY es requerido' })
      .optional(),

    MAILER_FROM_EMAIL: z.email(),

    MAILER_FROM_NAME: z
      .string()
      .min(1, { error: 'MAILER_FROM_NAME es requerido' })
      .default('Multiservices 360'),

    // * JWT
    JWT_SECRET_KEY: z.string().min(32, {
      error: 'JWT_SECRET_KEY debe tener al menos 32 caracteres',
    }),

    JWT_EXPIRATION_TIME: z
      .string()
      .min(1, { error: 'JWT_EXPIRATION_TIME no puede estar vacío' })
      .default('1h'),

    JWT_REFRESH_SECRET_KEY: z.string().min(32, {
      error: 'JWT_REFRESH_SECRET_KEY debe tener al menos 32 caracteres',
    }),

    JWT_REFRESH_EXPIRATION_TIME: z
      .string()
      .min(1, { error: 'JWT_REFRESH_EXPIRATION_TIME no puede estar vacío' })
      .default('7d'),

    // * Encryption
    ENCRYPTION_KEY: z.string().min(32, {
      error: 'ENCRYPTION_KEY debe tener al menos 32 caracteres',
    }),

    // * Rate Limit
    RATE_LIMIT_MAX: z
      .string()
      .min(1, { error: 'RATE_LIMIT_MAX no puede estar vacío' })
      .default('100')
      .transform(parsePositiveInt)
      .pipe(z.number().min(1)),

    RATE_LIMIT_TTL: z
      .string()
      .min(1, { error: 'RATE_LIMIT_TTL no puede estar vacío' })
      .default('60')
      .transform(parsePositiveInt)
      .pipe(z.number().min(1)),

    // * Node Environment
    NODE_ENVIRONMENT: z.enum(NodeEnvironmentList).default('development'),

    // * Green-API (WhatsApp)
    GREEN_API_URL: z.string().default('https://7107.api.greenapi.com'),
    GREEN_API_ID_INSTANCE: z.string().default('710722764044'),
    GREEN_API_TOKEN_INSTANCE: z.string().optional(),
    GREEN_API_WEBHOOK_SECRET: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    //* NOTE: Revisar en producción para evitar errores
    if (data.NODE_ENVIRONMENT === 'production') {
      if (data.CORS_ALLOWED_ORIGINS.length === 0) {
        ctx.addIssue({
          code: 'custom',
          message: 'CORS_ALLOWED_ORIGINS no puede estar vacío en producción',
          path: ['CORS_ALLOWED_ORIGINS'],
        });
      }

      const isLocalhost =
        data.FRONTEND_URL.includes('localhost') ||
        data.FRONTEND_URL.includes('127.0.0.1');
      if (isLocalhost) {
        ctx.addIssue({
          code: 'custom',
          message:
            'FRONTEND_URL no puede ser un URL de localhost en producción',
          path: ['FRONTEND_URL'],
        });
      }

      if (data.MAILER_PROVIDER === 'resend' && !data.MAILER_API_KEY) {
        ctx.addIssue({
          code: 'custom',
          message: 'MAILER_API_KEY es requerido cuando MAILER_PROVIDER=resend',
          path: ['MAILER_API_KEY'],
        });
      }
    }
  });

export type EnvConfig = z.infer<typeof envConfigSchema>;
