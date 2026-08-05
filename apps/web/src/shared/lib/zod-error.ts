import type { ZodError } from 'zod';

/** First user-facing message from a Zod validation failure. */
export function firstZodErrorMessage(error: ZodError): string {
  const issue = error.issues[0];
  return issue?.message ?? 'Datos inválidos';
}
