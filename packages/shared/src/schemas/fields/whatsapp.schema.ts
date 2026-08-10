import { z } from "zod";

/** Strip spaces, hyphens, parentheses — keep leading + and digits. */
export function normalizeWhatsapp(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return trimmed;
  const hasPlus = trimmed.startsWith("+");
  const digits = trimmed.replace(/\D/g, "");
  return hasPlus || digits.length > 0 ? `+${digits}` : trimmed;
}

const e164Regex = /^\+[1-9]\d{1,14}$/;

export const whatsappSchema = z
  .string({ error: "El WhatsApp es requerido" })
  .trim()
  .transform(normalizeWhatsapp)
  .pipe(
    z.string().regex(e164Regex, {
      error:
        "WhatsApp inválido. Seleccioná el país y el número, por ejemplo Bolivia +591…",
    }),
  );

export type Whatsapp = z.infer<typeof whatsappSchema>;
