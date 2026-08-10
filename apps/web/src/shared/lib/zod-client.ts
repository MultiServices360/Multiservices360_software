import { ZodError, type z } from 'zod';

import { ApiError } from '../api/client';
import { firstZodErrorMessage } from './zod-error';

export { firstZodErrorMessage } from './zod-error';

/**
 * Parse with a shared Zod schema before calling the API.
 * Throws ZodError on failure (pages catch via getErrorMessage).
 */
export function parseClient<TSchema extends z.ZodType>(
  schema: TSchema,
  data: unknown,
): z.infer<TSchema> {
  if (schema == null || typeof schema.parse !== 'function') {
    throw new Error('Schema de validación no disponible. Recargá la página.');
  }
  return schema.parse(data);
}

export type SafeParseClientResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string };

/**
 * Non-throwing parse for forms that prefer an early message without try/catch.
 */
export function safeParseClient<TSchema extends z.ZodType>(
  schema: TSchema,
  data: unknown,
): SafeParseClientResult<z.infer<TSchema>> {
  const result = schema.safeParse(data);
  if (result.success) {
    return { ok: true, data: result.data };
  }
  return { ok: false, message: firstZodErrorMessage(result.error) };
}

/** Unify Zod / API / generic Error into one Spanish-facing message. */
export function getErrorMessage(
  err: unknown,
  fallback = 'Ocurrió un error',
): string {
  if (err instanceof ZodError) {
    return firstZodErrorMessage(err);
  }
  if (err instanceof ApiError) {
    return err.message;
  }
  if (err instanceof Error && err.message.trim()) {
    return err.message;
  }
  return fallback;
}
